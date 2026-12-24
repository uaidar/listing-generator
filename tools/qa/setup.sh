#!/bin/bash
# Готовит проверки к запуску: копия в /tmp/qa (пути внутри файлов рассчитаны на неё) и тестовые фото.
# Нужны Node 20+, Playwright с Chromium, curl. Запуск из любой папки: bash tools/qa/setup.sh
set -e
D=$(cd "$(dirname "$0")" && pwd); REPO=$(cd "$D/../.." && pwd)
mkdir -p /tmp/qa /tmp/fc /tmp/a/a02/s /tmp/agt/al /tmp/yt/{ph,ph2,ph5,cv,cov,vf,st,ed,mix,sh,s4}
cp -r "$D"/. /tmp/qa/
ln -sfn "$REPO" /tmp/qa/src
cp "$D/critics/seed.mjs" /tmp/a/a02/seed.mjs
cd /tmp/qa
if [ ! -e node_modules/playwright ]; then
  if [ -d "$(npm root -g)/playwright" ]; then ln -sfn "$(npm root -g)" node_modules
  else npm install --no-save --prefix /tmp/qa playwright && npx playwright install chromium; fi
fi
ln -sfn /tmp/qa/node_modules /tmp/a/a02/node_modules
# настоящий скрипт Телеграма для send.mjs и webkit.mjs
[ -d sdk/package ] || { mkdir -p sdk; (cd sdk && tar xzf "$(npm pack --silent @twa-dev/sdk@8.0.2)"); }
node mkph.mjs && node mkph2.mjs && cp /tmp/yt/ph/*.jpg /tmp/yt/ph5/
echo "Готово. Пример: cd /tmp/qa && bash run.sh 'worker worker.mjs' 'quick quick.mjs' 'day day.mjs ios'"
