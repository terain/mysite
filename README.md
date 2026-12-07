# mysite

Личный сайт: Astro на Node.js, свой сервер Hetzner за Caddy. База — SQLite, файлы и бэкапы — pCloud.
Как всё устроено, наглядно: страница `/backend/device`.
Адрес: https://strokov.me.

## Разделы

| Путь | Что там | Где править |
| --- | --- | --- |
| `/` | Визитка: фото (`public/me.webp`), возраст считается от даты рождения | `src/pages/index.astro` |
| `/media/*` | Файлы из pCloud `<PCLOUD_ROOT>/media/` с кэшем на диске | `src/pages/media/[...path].ts` |
| `/api/apply` | Приём заявок из формы «Познакомиться» (таблица `applications`; Telegram, если заданы `TELEGRAM_BOT_TOKEN` и `TELEGRAM_CHAT_ID`). Посмотреть: `scripts/inbox.mjs` | `src/pages/api/apply.ts` |
| `/api/backup` | Бэкап базы в pCloud (только с сервера, токен `BACKUP_TOKEN`) | `src/pages/api/backup.ts` |
| `/yt_project` | yt_project: карточки ниш YouTube-канала | список `src/yt_project/niches.ts`, картинки `public/yt_project/` |
| `/yt_project/<slug>` | Визитка ниши (картинка) | `src/pages/yt_project/[slug].astro` |
| `/backend` | Бэкенд: карточки-категории (`/server` перенаправляет сюда) | `src/pages/backend/index.astro` (список `categories`) |
| `/backend/cooking` | Кулинария: разделы «Кладовка» (чек-лист и список покупок) и «Десерты» (карточки рецептов, открываются поверх страницы), разделы сворачиваются | `src/cooking/pantry.ts`, `src/cooking/recipes.ts`, фото `public/cooking/` |
| `/backend/costs` | Расходы: «стакан» месячного бюджета от базового дохода, zł/€ | `src/pages/backend/costs.astro` (`BASE`, `RATE`, список `categories`) |
| `/backend/device` | Устройство: схема работы сайта и сервера + карта всех ссылок (`src/sitemap/`); редиректы — `src/redirects.mjs` | `src/pages/backend/device.astro` |
| `/uluchshayzer` | «Улучшайзер Pro»: розыгрыш под видом улучшения фото, пиксели собираются в портрет (картинка-цель зашита в страницу) | `src/pages/uluchshayzer.astro` |

Визитка под печать и превью ссылки (`public/og.jpg`) — `scripts/vizitka/make.py` (reportlab, шрифт Noto Sans).
Возраст на них статичный: после 18 января перегенерировать:

```sh
python3 scripts/vizitka/make.py   # vizitka.pdf (90×50 мм) и vizitka-a4.pdf рядом со скриптом
magick -density 1000 scripts/vizitka/vizitka.pdf -background white -flatten -resize 1110x600 \
  -gravity center -extent 1200x630 -quality 92 public/og.jpg
```

Проверка ссылок после сборки: `python3 scripts/check-links.py` — все внутренние ссылки должны вести на страницы, а не на редиректы.

## Локально

```sh
npm install
cp .env.example .env   # PCLOUD_TOKEN нужен для /media и бэкапов
npm run dev            # база создаётся в ./data/site.db, миграции применяются сами
```

## Сервер

Hetzner, Ubuntu, 2.29.204.181. Всё лежит в одной папке `~/mysite` (пользователь `tera`), включая Node.js и Caddy:

```
~/mysite/
  current -> releases/<sha>   работающая версия (3 последние в releases/)
  data/site.db                база; data/cache/ — кэш картинок
  env                         пароли и настройки (PCLOUD_TOKEN, BACKUP_TOKEN, DEPLOY_BRANCH…)
  Caddyfile, caddy/           настройки и сертификаты Caddy
  node/, bin/caddy            Node.js и Caddy
  bin/update|import|secrets|uninstall
  systemd/                    службы; в /etc/systemd/system на них только ссылки
```

- Установка: `curl -fsSL https://raw.githubusercontent.com/terain/mysite/main/deploy/setup.sh -o /tmp/setup.sh && sudo bash /tmp/setup.sh main`
- Автодеплой: таймер `mysite-update` раз в 2 минуты запускает `bin/update`.
- `~/mysite/bin/import` — залить бэкап из pCloud в базу; `~/mysite/bin/secrets` — сменить пароль или токен.
- Убрать всё: `sudo ~/mysite/bin/uninstall && rm -rf ~/mysite` (вне папки остаются только ссылки на службы и правила ufw, их убирает uninstall).

## pCloud

- Папка в pCloud: `/site/media/` для картинок, `/site/backup/db/` для бэкапов (корень меняется в `PCLOUD_ROOT`).
- Регион API: `eapi.pcloud.com` для EU-аккаунтов, `api.pcloud.com` для US (`PCLOUD_API_HOST`).
- Бэкап базы каждый день в 03:00 UTC (таймер `mysite-backup`), хранятся последние `BACKUP_KEEP_DAYS` файлов.

## Схема базы

Миграции в `migrations/`. Новое изменение схемы — новый файл `000N_*.sql`, старые не править.
Миграции применяются сами при первом запросе к базе после старта.
