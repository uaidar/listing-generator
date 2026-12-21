// Сервер для фото и документов генератора объявлений (Cloudflare Worker).
// Секреты задаются в панели Cloudflare, в коде их нет:
//   BOT_TOKEN  — токен бота от @BotFather
//   OWNER_ID   — Telegram ID владельца (только он может загружать и смотреть файлы)
//   CHANNEL_ID — необязательно: приватный канал для файлов; без него файлы идут в чат владельца с ботом
import { DurableObject } from 'cloudflare:workers';
const ORIGINS = ['https://uaidar.github.io'];
const DAY = 86400000;

// Хранилище для утренних напоминаний: короткая сводка объектов без данных собственников
export class Store extends DurableObject {
  async put(v) { await this.ctx.storage.put('state', v); }
  async read() { return (await this.ctx.storage.get('state')) || null; }
}
// Вызов Bot API: повтор, если Телеграм просит подождать (429) или временно недоступен (5xx), и ответ всегда объект
async function tgCall(env, method, body) {
  for (let n = 0; ; n++) {
    let r;
    try {
      const res = await fetch(`https://api.telegram.org/bot${env.BOT_TOKEN}/${method}`, { method: 'POST', body });
      r = await res.json().catch(() => ({ ok: false, error_code: res.status, description: 'HTTP ' + res.status }));
    } catch (e) { r = { ok: false, error_code: 0, description: 'network' }; }
    const again = !r.ok && (r.error_code === 429 || r.error_code >= 500 || r.error_code === 0) && n < 2;
    if (!again) return r;
    const wait = r.error_code === 429 ? Math.min((r.parameters && r.parameters.retry_after) || 3, 20) : 2 * (n + 1);
    await new Promise(ok => setTimeout(ok, wait * 1000));
  }
}
const store = env => env.STORE ? env.STORE.get(env.STORE.idFromName('main')) : null;

export default {
  async scheduled(event, env, ctx) {
    ctx.waitUntil(remind(env).then(ok => { if (!ok) console.log('remind: nothing sent'); }).catch(e => console.error('remind failed', e)));
  },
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
    catch (e) {
      // Текст ошибки только в лог: в нём может оказаться адрес api.telegram.org с токеном
      console.error('server error', e);
      return json({ ok: false, error: 'server' }, 502);
    }
  }
};

async function handle(req, env, url, json, cors) {
  {
    if (url.pathname === '/api/ping') return json({ ok: true, configured: !!(env.BOT_TOKEN && env.OWNER_ID) });
    if (!env.BOT_TOKEN || !env.OWNER_ID) return json({ ok: false, error: 'not_configured' }, 503);

    // Фото по подписанной ссылке: для браузера, куда объект передан из Телеграма. Ссылка живёт сутки.
    if (url.pathname === '/api/pub' && req.method === 'GET') {
      const fid = url.searchParams.get('f') || '', exp = url.searchParams.get('e') || '', sig = url.searchParams.get('s') || '';
      if (!/^[\w-]{10,250}$/.test(fid) || !/^\d{9,12}$/.test(exp) || +exp < Date.now() / 1000) return json({ ok: false, error: 'expired' }, 403);
      if (!safeEq(await sign(env.BOT_TOKEN, fid + '.' + exp), sig)) return json({ ok: false, error: 'bad_sig' }, 403);
      return fileResponse(env, fid, cors, json, true);
    }

    const user = await verifyInitData(req.headers.get('X-Init-Data') || '', env.BOT_TOKEN);
    if (!user) return json({ ok: false, error: 'bad_init' }, 401);
    if (String(user.id) !== String(env.OWNER_ID).trim()) return json({ ok: false, error: 'not_owner', your_id: user.id }, 403);

    const chat = String(env.CHANNEL_ID || env.OWNER_ID).trim();
    const tg = (method, body) => tgCall(env, method, body);

    if (url.pathname === '/api/whoami') {
      const me = await (await fetch(`https://api.telegram.org/bot${env.BOT_TOKEN}/getMe`)).json().catch(() => ({}));
      return json({ ok: true, id: user.id, chat, bot: (me.result && me.result.username) || '' });
    }

    if (url.pathname === '/api/sign' && req.method === 'POST') {
      const b = await req.json().catch(() => ({}));
      const ids = (Array.isArray(b.photos) ? b.photos : []).filter(x => typeof x === 'string' && /^[\w-]{10,250}$/.test(x)).slice(0, 300);
      const exp = String(Math.floor(Date.now() / 1000) + 86400);
      const out = [];
      for (const f of ids) out.push({ f, e: exp, s: await sign(env.BOT_TOKEN, f + '.' + exp) });
      return json({ ok: true, links: out });
    }

    if (url.pathname === '/api/prepare' && req.method === 'POST') {
      /* Готовое сообщение (главное фото + текст) для окна «Отправить в чат» Телеграма */
      const b = await req.json().catch(() => ({}));
      let text = String(b.text || '').slice(0, 4000);
      const photo = typeof b.photo === 'string' && /^[\w-]{10,250}$/.test(b.photo) ? b.photo : '';
      const id = 'p' + Date.now().toString(36);
      let result;
      if (photo) {
        if (text.length > 1024) {
          // сокращаем середину, а строки с телефоном риелтора в конце сохраняем
          const lines = text.split('\n'), tail = lines.filter(l => l.startsWith('📞')).join('\n');
          const room = 1020 - (tail ? tail.length + 2 : 0);
          const body = lines.filter(l => !l.startsWith('📞')).join('\n').slice(0, room);
          text = (body.slice(0, Math.max(body.lastIndexOf('\n'), room - 120)) + '…' + (tail ? '\n\n' + tail : '')).slice(0, 1024);
        }
        result = { type: 'photo', id, photo_file_id: photo, ...(text ? { caption: text } : {}) };
      } else {
        if (!text) return json({ ok: false, error: 'empty' }, 400);
        result = { type: 'article', id, title: text.split('\n')[0].slice(0, 100) || 'Объявление', input_message_content: { message_text: text } };
      }
      const fd = new FormData();
      fd.append('user_id', String(user.id));
      fd.append('result', JSON.stringify(result));
      for (const k of ['allow_user_chats', 'allow_group_chats', 'allow_channel_chats']) fd.append(k, 'true');
      let r = await tg('savePreparedInlineMessage', fd);
      if (!r.ok && photo && String(b.text || '').trim() && !/inline/i.test(r.description || '')) {
        // фото хранится как документ или недоступно: отправляем хотя бы текст
        const t2 = String(b.text || '').slice(0, 4000);
        fd.set('result', JSON.stringify({ type: 'article', id: id + 't', title: t2.split('\n')[0].slice(0, 100) || 'Объявление', input_message_content: { message_text: t2 } }));
        r = await tg('savePreparedInlineMessage', fd);
      }
      if (!r.ok) return json({ ok: false, error: 'telegram', detail: r.description }, 502);
      return json({ ok: true, id: r.result.id });
    }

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
      // как документ — только если Телеграм не принял сам файл как фото (400), а не при ограничениях или сбоях
      if (!r.ok && kind === 'photo' && (r.error_code === 400 || r.error_code === 413)) r = await send('document');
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
      if (!fid) return json({ ok: false, error: 'telegram', detail: 'no file in reply' }, 502);
      return json({ ok: true, fid, tfid, mid: m.message_id });
    }

    if (url.pathname === '/api/file' && req.method === 'GET') {
      const fid = url.searchParams.get('f') || '';
      if (!/^[\w-]{10,250}$/.test(fid)) return json({ ok: false, error: 'bad_id' }, 400);
      return fileResponse(env, fid, cors, json);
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
        let waits = 0;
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
          if (!r.ok && r.error_code === 429 && (waits = (waits || 0) + 1) <= 3) {
            // Телеграм просит подождать: ждём и повторяем, а не шлём файлами
            const wait = Math.min(((r.parameters && r.parameters.retry_after) || 3), 20);
            await new Promise(res => setTimeout(res, wait * 1000));
            i -= 10; continue;
          }
          if (!r.ok && fallback && r.error_code === 400) {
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

    if (url.pathname === '/api/state' && req.method === 'POST') {
      const b = await req.json().catch(() => ({}));
      const st = store(env); if (!st) return json({ ok: false, error: 'no_store' }, 501);
      if (!Array.isArray(b.items)) return json({ ok: false, error: 'bad_items' }, 400);
      const items = b.items.filter(x => x && typeof x === 'object').slice(0, 500).map(x => ({
        n: Number.isFinite(+x.n) ? +x.n : 0, title: String(x.title || '').slice(0, 120), status: String(x.status || 'sale').slice(0, 10),
        created: Number.isFinite(+x.created) ? +x.created : 0,
        sv: (Array.isArray(x.sv) ? x.sv : []).map(Number).filter(Number.isFinite).slice(0, 5),
        deal: Number.isFinite(+x.deal) ? +x.deal : 0,
        pub: Object.fromEntries(['house', 'lalafo', 'insta'].filter(k => x.pub && Number.isFinite(+x.pub[k]) && +x.pub[k] > 0).map(k => [k, +x.pub[k]]))
      }));
      const app = typeof b.app === 'string' && /^https:\/\/uaidar\.github\.io\//.test(b.app) ? b.app.slice(0, 200) : '';
      await st.put({ items, off: !!b.off, app, at: Date.now() });
      return json({ ok: true });
    }

    if (url.pathname === '/api/remind-test' && req.method === 'POST') {
      const r = await remind(env, true);
      return json({ ok: true, sent: r });
    }

    if (url.pathname === '/api/backup' && req.method === 'POST') {
      /* Резервная копия базы файлом в личный чат с ботом */
      if (+(req.headers.get('Content-Length') || 0) > 15 * 1024 * 1024) return json({ ok: false, error: 'bad_size' }, 400);
      const body = await req.text();
      if (!body || new TextEncoder().encode(body).length > 15 * 1024 * 1024) return json({ ok: false, error: 'bad_size' }, 400);
      let n = 0; try { const it = JSON.parse(body).items; n = Array.isArray(it) ? it.length : 0; } catch (e) { return json({ ok: false, error: 'bad_json' }, 400); }
      const d = new Date(Date.now() + 6 * 3600 * 1000).toISOString().slice(0, 10);
      const fd = new FormData();
      fd.append('chat_id', String(env.OWNER_ID).trim());
      fd.append('disable_notification', 'true');
      fd.append('caption', `Резервная копия базы: ${n} объектов, ${d}. Внутри телефоны собственников, никому не пересылайте. Восстановить: «База объектов» → «Загрузить из файла».`);
      fd.append('document', new Blob([body], { type: 'application/json' }), `baza-obektov-${d}.json`);
      const r = await tg('sendDocument', fd);
      if (!r.ok) return json({ ok: false, error: 'telegram', detail: r.description }, 502);
      return json({ ok: true, n });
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

// Утреннее напоминание: что пора поднять и где не отмечена публикация
async function remind(env, force) {
  const st = store(env); if (!st || !env.BOT_TOKEN || !env.OWNER_ID) return false;
  const v = await st.read(); if (!v || (v.off && !force)) return false;
  const now = Date.now(), NAMES = { house: 'house.kg', lalafo: 'lalafo', insta: 'Instagram' };
  const lines = [], today = [];
  // Конец сегодняшнего дня по Бишкеку (UTC+6)
  const TZ = 6 * 3600000, dayEnd = Math.floor((now + TZ) / DAY) * DAY + DAY - TZ;
  const hm = t => { const d = new Date(t + TZ); return String(d.getUTCHours()).padStart(2, '0') + ':' + String(d.getUTCMinutes()).padStart(2, '0'); };
  const ttl = it => String(it.title || '').replace(/\s+/g, ' ').trim();
  const dm = t => { const d = new Date(t + TZ); return String(d.getUTCDate()).padStart(2, '0') + '.' + String(d.getUTCMonth() + 1).padStart(2, '0'); };
  const td = [];
  for (const it of v.items || []) {
    for (const t of it.sv || []) if (t >= dayEnd - DAY && t < dayEnd) td.push([t, it.n, `• ${hm(t) === '12:00' ? 'сегодня' : 'в ' + hm(t)}: показ № ${it.n} ${ttl(it)}`]);
    if (it.deal && it.deal >= dayEnd - DAY && it.deal < dayEnd) td.push([it.deal, it.n, `• сегодня сделка: № ${it.n} ${ttl(it)}`]);
    else if (it.deal && it.deal < dayEnd - DAY && it.status === 'deposit' && now - it.deal < 30 * DAY) td.push([0, it.n, `• сделка была назначена на ${dm(it.deal)}, объект всё ещё на задатке: № ${it.n} ${ttl(it)}`]);
  }
  td.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  for (const x of td) today.push(x[2]);
  for (const it of v.items || []) {
    if (it.status !== 'sale') continue;
    const old = Object.entries(it.pub || {}).filter(([, t]) => now - t >= 7 * DAY).map(([k, t]) => `${NAMES[k]} ${Math.floor((now - t) / DAY)} дн.`);
    if (old.length) lines.push(`• № ${it.n} ${ttl(it)}: поднять на ${old.join(', ')}`);
    else if (!Object.keys(it.pub || {}).length && it.created && now - it.created >= 2 * DAY) lines.push(`• № ${it.n} ${ttl(it)}: отметьте, где опубликовано`);
  }
  if (!lines.length && !today.length && !force) return false;
  const parts = [];
  // Сообщение Телеграма не длиннее 4096 знаков: добавляем строки, пока помещаются
  const fit = (head, arr, room) => {
    let out = head, k = 0;
    for (; k < arr.length; k++) { const l = arr[k].length > 200 ? arr[k].slice(0, 199) + '…' : arr[k]; if (out.length + l.length + 30 > room) break; out += '\n' + l; }
    return k < arr.length ? out + `\n…и ещё ${arr.length - k}` : out;
  };
  if (today.length) parts[0] = fit('Сегодня:', today, 1500);
  if (lines.length) parts.push(fit('Поднять объявления:', lines, 3900 - (parts[0] || '').length));
  const text = parts.length ? 'Доброе утро!\n\n' + parts.join('\n\n') : 'Доброе утро! Сегодня поднимать нечего и показов нет.';
  const fd = new FormData();
  fd.append('chat_id', String(env.OWNER_ID).trim());
  fd.append('text', text);
  if (v.app) fd.append('reply_markup', JSON.stringify({ inline_keyboard: [[{ text: 'Открыть объекты', web_app: { url: v.app } }]] }));
  const r = await tgCall(env, 'sendMessage', fd);
  if (!r.ok) console.error('remind sendMessage failed', r.error_code, r.description);
  return !!r.ok;
}

async function fileResponse(env, fid, cors, json, pub) {
  const gr = await fetch(`https://api.telegram.org/bot${env.BOT_TOKEN}/getFile?file_id=${encodeURIComponent(fid)}`);
  const g = await gr.json().catch(() => ({ ok: false, description: 'HTTP ' + gr.status }));
  if (!g.ok || !g.result || !g.result.file_path) return json({ ok: false, error: 'telegram', detail: g.description || 'file_too_big' }, 502);
  const f = await fetch(`https://api.telegram.org/file/bot${env.BOT_TOKEN}/${g.result.file_path}`);
  if (!f.ok) return json({ ok: false, error: 'download' }, 502);
  const h = new Headers(cors);
  // Файловый сервер Телеграма почти всегда отдаёт application/octet-stream: тип берём по расширению
  const ext = (g.result.file_path.split('.').pop() || '').toLowerCase();
  const MIME = { jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp', heic: 'image/heic', pdf: 'application/pdf', mp4: 'video/mp4' };
  const ct = f.headers.get('Content-Type') || '';
  h.set('X-Content-Type-Options', 'nosniff');
  if (pub) {
    // открытая ссылка отдаёт только фото, PDF и видео; остальное — как файл для скачивания, без выполнения в браузере
    h.set('Content-Type', MIME[ext] || 'application/octet-stream');
    if (!MIME[ext]) h.set('Content-Disposition', 'attachment');
    h.set('Content-Security-Policy', "default-src 'none'; sandbox");
  } else h.set('Content-Type', MIME[ext] || (ct && ct !== 'application/octet-stream' ? ct : 'application/octet-stream'));
  h.set('Cache-Control', 'private, max-age=86400');
  return new Response(f.body, { headers: h });
}

// Подпись ссылок на фото ключом, выведенным из токена бота
async function sign(token, data) {
  const enc = new TextEncoder();
  const k = await crypto.subtle.importKey('raw', enc.encode('pub:' + token), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const sig = new Uint8Array(await crypto.subtle.sign('HMAC', k, enc.encode(data)));
  return [...sig].slice(0, 16).map(b => b.toString(16).padStart(2, '0')).join('');
}
function safeEq(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) return false;
  let d = 0; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
}

// Проверка подписи Telegram: страница открыта из этого бота и этим пользователем
export async function verifyInitData(init, token, maxAgeSec = 7 * 86400) {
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
  if (!ad || Date.now() / 1000 - ad > maxAgeSec || ad > Date.now() / 1000 + 300) return null;
  try { return JSON.parse(p.get('user')); } catch (e) { return null; }
}
