// Сервер для фото и документов генератора объявлений (Cloudflare Worker).
// Секреты задаются в панели Cloudflare, в коде их нет:
//   BOT_TOKEN  — токен бота от @BotFather
//   OWNER_ID   — Telegram ID владельца (только он может загружать и смотреть файлы)
//   CHANNEL_ID — необязательно: приватный канал для файлов; без него файлы идут в чат владельца с ботом
const ORIGINS = ['https://uaidar.github.io'];

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    const origin = req.headers.get('Origin') || '';
    const cors = {
      'Access-Control-Allow-Origin': ORIGINS.includes(origin) ? origin : ORIGINS[0],
      'Access-Control-Allow-Headers': 'X-Init-Data, Content-Type',
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Max-Age': '86400',
      'Vary': 'Origin'
    };
    const json = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { ...cors, 'Content-Type': 'application/json; charset=utf-8' } });
    if (req.method === 'OPTIONS') return new Response(null, { headers: cors });
    try { return await handle(req, env, url, json, cors); }
    catch (e) { return json({ ok: false, error: 'server', detail: String(e && e.message || e).slice(0, 200) }, 502); }
  }
};

async function handle(req, env, url, json, cors) {
  {
    if (url.pathname === '/api/ping') return json({ ok: true, configured: !!(env.BOT_TOKEN && env.OWNER_ID) });
    if (!env.BOT_TOKEN || !env.OWNER_ID) return json({ ok: false, error: 'not_configured' }, 503);

    const user = await verifyInitData(req.headers.get('X-Init-Data') || '', env.BOT_TOKEN);
    if (!user) return json({ ok: false, error: 'bad_init' }, 401);
    if (String(user.id) !== String(env.OWNER_ID).trim()) return json({ ok: false, error: 'not_owner', your_id: user.id }, 403);

    const chat = String(env.CHANNEL_ID || env.OWNER_ID).trim();
    const tg = (method, body) => fetch(`https://api.telegram.org/bot${env.BOT_TOKEN}/${method}`, { method: 'POST', body }).then(r => r.json());

    if (url.pathname === '/api/whoami') return json({ ok: true, id: user.id, chat });

    if (url.pathname === '/api/upload' && req.method === 'POST') {
      let fd; try { fd = await req.formData(); } catch (e) { return json({ ok: false, error: 'bad_form' }, 400); }
      const file = fd.get('file');
      const kind = fd.get('kind') === 'doc' ? 'doc' : 'photo';
      const caption = String(fd.get('caption') || '').slice(0, 200);
      if (!file || typeof file === 'string') return json({ ok: false, error: 'no_file' }, 400);
      if (file.size > 20 * 1024 * 1024) return json({ ok: false, error: 'too_big' }, 413);
      const send = async (as) => {
        const out = new FormData();
        out.append('chat_id', chat);
        out.append('disable_notification', 'true');
        if (caption) out.append('caption', caption);
        out.append(as, file, file.name || (as === 'photo' ? 'photo.jpg' : 'file'));
        return tg(as === 'photo' ? 'sendPhoto' : 'sendDocument', out);
      };
      let r = await send(kind === 'photo' ? 'photo' : 'document');
      if (!r.ok && kind === 'photo') r = await send('document');
      if (!r.ok) return json({ ok: false, error: 'telegram', detail: r.description }, 502);
      const m = r.result;
      let fid = '', tfid = '';
      if (m.photo && m.photo.length) {
        const ps = m.photo;
        fid = ps[ps.length - 1].file_id;
        tfid = (ps.find(p => p.width >= 320) || ps[0]).file_id;
      } else if (m.document) {
        fid = m.document.file_id;
        tfid = (m.document.thumbnail || m.document.thumb || {}).file_id || '';
      }
      return json({ ok: true, fid, tfid, mid: m.message_id });
    }

    if (url.pathname === '/api/file' && req.method === 'GET') {
      const fid = url.searchParams.get('f') || '';
      if (!/^[\w-]{10,250}$/.test(fid)) return json({ ok: false, error: 'bad_id' }, 400);
      const g = await (await fetch(`https://api.telegram.org/bot${env.BOT_TOKEN}/getFile?file_id=${encodeURIComponent(fid)}`)).json();
      if (!g.ok) return json({ ok: false, error: 'telegram', detail: g.description }, 502);
      const f = await fetch(`https://api.telegram.org/file/bot${env.BOT_TOKEN}/${g.result.file_path}`);
      if (!f.ok) return json({ ok: false, error: 'download' }, 502);
      const h = new Headers(cors);
      // Файловый сервер Телеграма почти всегда отдаёт application/octet-stream: тип берём по расширению
      const ext = (g.result.file_path.split('.').pop() || '').toLowerCase();
      const MIME = { jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp', heic: 'image/heic', pdf: 'application/pdf', mp4: 'video/mp4' };
      const ct = f.headers.get('Content-Type') || '';
      h.set('Content-Type', MIME[ext] || (ct && ct !== 'application/octet-stream' ? ct : 'application/octet-stream'));
      h.set('Cache-Control', 'private, max-age=86400');
      return new Response(f.body, { headers: h });
    }

    if (url.pathname === '/api/post' && req.method === 'POST') {
      /* Готовый пост: альбом фото с текстом объявления в личный чат владельца, чтобы переслать */
      const b = await req.json().catch(() => ({}));
      const ok = x => typeof x === 'string' && /^[\w-]{10,250}$/.test(x);
      const photos = (Array.isArray(b.photos) ? b.photos : []).filter(ok).slice(0, 30);
      const docs = (Array.isArray(b.docs) ? b.docs : []).filter(ok).slice(0, 20);
      const text = String(b.text || '').slice(0, 4000);
      if (!photos.length && !docs.length && !text) return json({ ok: false, error: 'empty' }, 400);
      const me = String(env.OWNER_ID).trim();
      const capOk = text && text.length <= 1024;
      let captionUsed = false;
      const group = async (ids, type, withCap, fallback) => {
        for (let i = 0; i < ids.length; i += 10) {
          const part = ids.slice(i, i + 10);
          const cap = withCap && i === 0 && capOk ? text : '';
          if (cap) captionUsed = true;
          const fd = new FormData(); fd.append('chat_id', me);
          let r;
          if (part.length === 1) {
            fd.append(type, part[0]); if (cap) fd.append('caption', cap);
            r = await tg(type === 'photo' ? 'sendPhoto' : 'sendDocument', fd);
          } else {
            fd.append('media', JSON.stringify(part.map((id, k) => ({ type, media: id, ...(k === 0 && cap ? { caption: cap } : {}) }))));
            r = await tg('sendMediaGroup', fd);
          }
          if (!r.ok && fallback) {
            if (cap) captionUsed = false;
            const again = await group(part, fallback, withCap && i === 0, null);
            if (!again.ok) return again;
            continue;
          }
          if (!r.ok) return r;
        }
        return { ok: true };
      };
      if (photos.length) {
        const r = await group(photos, 'photo', true, 'document');
        if (!r.ok) return json({ ok: false, error: 'telegram', detail: r.description }, 502);
      }
      if (text && !captionUsed) {
        const fd = new FormData(); fd.append('chat_id', me); fd.append('text', text);
        const r = await tg('sendMessage', fd);
        if (!r.ok) return json({ ok: false, error: 'telegram', detail: r.description }, 502);
      }
      if (docs.length) {
        const r = await group(docs, 'document', false);
        if (!r.ok) return json({ ok: false, error: 'telegram', detail: r.description }, 502);
      }
      return json({ ok: true, photos: photos.length, docs: docs.length });
    }

    if (url.pathname === '/api/delete' && req.method === 'POST') {
      const b = await req.json().catch(() => ({}));
      if (!Number.isInteger(b.mid)) return json({ ok: false, error: 'bad_id' }, 400);
      const fd = new FormData();
      fd.append('chat_id', chat);
      fd.append('message_id', String(b.mid));
      const r = await tg('deleteMessage', fd);
      return json({ ok: !!r.ok });
    }

    return json({ ok: false, error: 'not_found' }, 404);
  }
};

// Проверка подписи Telegram: страница открыта из этого бота и этим пользователем
export async function verifyInitData(init, token, maxAgeSec = 2 * 86400) {
  if (!init) return null;
  const p = new URLSearchParams(init);
  const hash = p.get('hash');
  if (!hash) return null;
  p.delete('hash');
  const dcs = [...p.entries()].sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0)).map(([k, v]) => `${k}=${v}`).join('\n');
  const enc = new TextEncoder();
  const k1 = await crypto.subtle.importKey('raw', enc.encode('WebAppData'), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const secret = await crypto.subtle.sign('HMAC', k1, enc.encode(token));
  const k2 = await crypto.subtle.importKey('raw', secret, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const sig = new Uint8Array(await crypto.subtle.sign('HMAC', k2, enc.encode(dcs)));
  const hex = [...sig].map(b => b.toString(16).padStart(2, '0')).join('');
  if (hex.length !== hash.length) return null;
  let diff = 0;
  for (let i = 0; i < hex.length; i++) diff |= hex.charCodeAt(i) ^ hash.charCodeAt(i);
  if (diff) return null;
  const ad = Number(p.get('auth_date'));
  if (!ad || Date.now() / 1000 - ad > maxAgeSec) return null;
  try { return JSON.parse(p.get('user')); } catch (e) { return null; }
}
