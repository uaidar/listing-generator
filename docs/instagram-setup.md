# Как подключить публикацию в Instagram

Делается один раз, лучше с компьютера. В конце получится ключ, его вписывают в Cloudflare, и в приложении появляется кнопка «Опубликовать в Instagram». Названия кнопок Meta меняет: если что-то выглядит иначе, остановитесь и разберитесь. Проверено по документации 23.12.2026, на настоящем аккаунте не пробовали.

## Чтобы реклама не пострадала

- Не меняйте тип аккаунта Instagram, связанную страницу Facebook и рекламный кабинет.
- Не создавайте бизнес-портфолио и не переносите в него Instagram: аккаунт может быть только в одном.
- Разрешения нужны только два: `instagram_business_basic` и `instagram_business_content_publish`. Ничего со словом ads.

## Шаги

1. [developers.facebook.com/apps](https://developers.facebook.com/apps), вход под своим Facebook → **Create App**, название Realto → **Use cases**: *Manage messaging & content on Instagram* → **Business**: *I don’t want to connect a business portfolio yet* → **Create app**.
2. **Use cases** → **Customize** рядом с Instagram → **Permissions and features** → добавить `instagram_business_content_publish`.
3. Слева **API setup with Instagram login**. Если есть только **Unified login**, остановитесь: тот путь требует портфолио.
4. **App roles** → **Roles** → **Add people** → **Instagram Tester** → аккаунт риелтора. Риелтор принимает приглашение в браузере: [instagram.com/accounts/manage_access](https://www.instagram.com/accounts/manage_access/) → **Tester Invites**.
5. **API setup with Instagram login** → **Generate access tokens** (если аккаунта нет, **Add account**) → **Generate token**. Ключ начинается с `IG` и показывается один раз. Никому его не отправляйте.
6. [dash.cloudflare.com](https://dash.cloudflare.com) → **Workers & Pages** → **listing-generator** → **Settings** → **Variables and Secrets** → **Add**: тип **Secret**, имя `IG_TOKEN`, значение — ключ → **Deploy**.
7. Заново открыть бота → карточка объекта → «Картинки для Instagram». Над кнопкой должно стоять имя аккаунта. Нажатие сразу публикует настоящий пост.

Ключ действует 60 дней, сервер продлевает его сам. Новый `IG_TOKEN` заменяет старый. Ключ, который начинается с `EAA`, выдан через Facebook, и ему дополнительно нужен `IG_USER_ID`.

Источники: [обзор платформы](https://developers.facebook.com/docs/instagram-platform/overview), [вход через Instagram](https://developers.facebook.com/docs/instagram-platform/instagram-api-with-instagram-login).
