# Сборка музыки

Ubuntu или Debian, Python 3:

```
sudo apt install fluidsynth musescore-general-soundfont sonic-pi-samples flite ffmpeg
python3 -m venv /tmp/mv && /tmp/mv/bin/pip install -r tools/music/requirements.txt
mkdir -p /tmp/realto-music/{w,o} && cp tools/music/*.py /tmp/realto-music/ && cd /tmp/realto-music
/tmp/mv/bin/python ten.py hop        # одна мелодия из десяти; второй аргумент любой = версия без голоса
/tmp/mv/bin/python songs.py 0 1      # все 15; «i n» = каждая n-я начиная с i
```

Результат в `/tmp/realto-music/o`: wav, m4a, mp3 и json с длиной такта `F`.

Чтобы добавить мелодию в приложение: положить `m4a` в `video/`, вписать ключ и `F` в `TRACKS` (`video/video.js`), дать название в списке музыки `index.html` и перевод в `i18n.js`, увеличить числа `?v=` и `APPV`. Проверить `ytmus.mjs` и `ytrun.mjs`, дать владельцу послушать.
