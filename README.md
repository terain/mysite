# mysite

Личный сайт: Astro в одном Cloudflare Worker. База — Cloudflare D1, файлы и бэкапы — pCloud.
Адрес: https://strokov.me. Подробная архитектура: [документ](https://claude.ai/artifact/QfbfKq9kmiX8jV8hrmoGTV).

## Разделы

| Путь | Что там | Где править |
| --- | --- | --- |
| `/` | Пустая заглушка (разделы только по прямой ссылке) | `src/pages/index.astro` |
| `/diaspora` | Карта диаспоры в Гливице | `src/pages/diaspora/`, таблица `places` в D1 |
| `/dnd` | DnD | Markdown в `src/content/dnd/` |
| `/dnd/map` | Карта мира DnD | `src/content/dnd-map/`, тайлы `public/dnd/map/` |
| `/quest` | Квест | Markdown в `src/content/quest/`, ответы в D1 |
| `/misc` | Другое | Markdown в `src/content/misc/` |
| `/улучшайзер` | «Улучшайзер Pro»: розыгрыш под видом улучшения фото, пиксели фото собираются в портрет (картинка-цель зашита в страницу) | `src/pages/улучшайзер.astro` |
| `/media/*` | Файлы из pCloud `<PCLOUD_ROOT>/media/` с кэшем | `src/pages/media/[...path].ts` |
| `/api/places` | Места для карты | `src/pages/api/places.ts` |
| `/api/suggestions` | Приём предложений мест с карты | `src/pages/api/suggestions.ts` |
| `/diaspora/admin` | Модерация предложений и правка мест (пароль `ADMIN_PASSWORD`) | `src/pages/diaspora/admin.astro` |

Карта диаспоры: вид карты (подложка, маска вокруг города, граница) — `src/diaspora/map.ts`,
категории — `src/diaspora/categories.ts`, граница Гливице — `src/diaspora/gliwice-boundary.json`
(официальная граница PRG ГУГиК, упрощена до ~4 м).

Карта мира DnD (`/dnd/map`):

- Подложка — тайлы `public/dnd/map/tiles/<уровень>/<x>/<y>.webp` и `public/dnd/map/map.json`
  (размер холста и число уровней). Целую `земля.svg` (55 МБ) браузер рисует по минуте,
  поэтому карта «запекается» в картинки: `scripts/dnd-map-tiles.py земля.svg public/dnd/map`
  (rsvg-convert в 2× размере холста, нарезка по 512 px, ~15 МиБ).
  `scripts/dnd-map-sync.sh [путь к земля.svg]` делает это и сразу commit + push.
- Слои — `src/content/dnd-map/layers.json`: `kind: zones` (области) или `icons` (значки).
- Объекты — `src/content/dnd-map/<id слоя>/<объект>.md`: `title`, `summary`, `icon`, `color`,
  `point: [x, y]` или `area: [[x, y], ...]` в единицах холста (viewBox `земля.svg`, как X/Y в Inkscape);
  текст файла — карточка справа. Координаты удобно снимать на `/dnd/map?edit`.
  `gmOnly: true` — объект на сайт не попадает.

## Локально

```sh
npm install
cp .dev.vars.example .dev.vars   # вписать PCLOUD_TOKEN, если нужен /media
npm run db:migrate:local
npm run dev
```

## Первый деплой

1. `npx wrangler login`
2. База `mysite-db` уже создана (EEUR), id в `wrangler.jsonc`, миграции 0001–0002 применены, 0003 нужно применить
3. `npm run db:migrate:remote`
4. `npx wrangler secret put PCLOUD_TOKEN` и `npx wrangler secret put ADMIN_PASSWORD`
5. `npm run deploy`

Дальше удобнее подключить репозиторий в Cloudflare (Workers → Settings → Builds), тогда каждый push в `main` деплоит сам.

## pCloud

- Папка в pCloud: `/site/media/` для картинок, `/site/backup/db/` для бэкапов (корень меняется в `PCLOUD_ROOT`).
- Регион API: `eapi.pcloud.com` для EU-аккаунтов, `api.pcloud.com` для US (`PCLOUD_API_HOST`).
- Бэкап D1 запускается cron-триггером каждый день в 03:00 UTC, хранятся последние `BACKUP_KEEP_DAYS` файлов.

## Схема базы

Миграции в `migrations/`. Новое изменение схемы — новый файл `000N_*.sql`, старые не править.
После правки `wrangler.jsonc` перегенерировать типы: `npx wrangler types`.
