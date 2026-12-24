# Сверяет звук готового ролика с мелодией: стыки точно в долю, концовка на месте, щелчков нет.
# python3 check_mix.py ролик.mp4 мелодия  (рядом нужны o/мелодия.wav и o/мелодия.json)
import sys, json, subprocess, numpy as np, soundfile as sf
v, k = sys.argv[1:3]
F = json.load(open(f'/tmp/realto-music/o/{k}.json'))['F'] * 1024
src, _ = sf.read(f'/tmp/realto-music/o/{k}.wav')
src = src.mean(1)
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', v, '-vn', '-ac', '1', '-ar', '44100', '-f', 'f32le', '-'], capture_output=True).stdout
y = np.frombuffer(raw, np.float32).astype(float)
n = round(len(y) / F)
m = n - 1
want = [16 - (m - i) if m > 4 and m % 8 and i >= m - 2 else i % 16 for i in range(m)] + [16]
best = []
for off in (0, 1024, 2112, -1024):
    c = []
    for i, b in enumerate(want):
        a = y[max(0, i * F + off + 3000):i * F + off + F - 3000]
        s = src[b * F + 3000 + max(0, -(i * F + off + 3000)):][:len(a)]
        a = a[:len(s)]
        c.append(np.corrcoef(a, s)[0, 1])
    best.append((min(c), off))
q = max(best)
d = np.abs(np.diff(y))
print(k, 'тактов', n, 'порядок', want, 'мин. совпадение %.3f' % q[0], 'сдвиг', q[1], 'скачок %.2f (в мелодии %.2f)' % (d.max(), np.abs(np.diff(src)).max()), 'хвост %.0f дБ' % (20 * np.log10(np.abs(y[-2205:]).max() + 1e-6)), 'пик %.2f' % np.abs(y).max())
