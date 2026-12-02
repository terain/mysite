// @ts-check
import { defineConfig } from 'astro/config';
import node from '@astrojs/node';

// Страницы по умолчанию статические. Серверные помечаются `export const prerender = false`.
// Сайт работает как обычный Node-сервер за Caddy (см. deploy/).
export default defineConfig({
  site: 'https://strokov.me',
  output: 'static',
  adapter: node({ mode: 'standalone' }),
  // Схема переехала в раздел «Бэкенд».
  redirects: { '/server': '/backend/device', '/backend/yt_project': '/yt_project',
    // Старый адрес ниши «Хобби за 100 часов».
    '/yt_project/hobby-100h': '/yt_project/100h',
    '/yt_project/ai-reality': '/yt_project/ai-plays',
    '/yt_project/100h/production/3d-printing': '/yt_project/100h/production/tools',
  },
  security: {
    // Caddy передаёт X-Forwarded-Host/Proto: доверяем им только для своих адресов,
    // иначе проверка Origin у POST-форм сравнивала бы https с http.
    allowedDomains: [
      { hostname: 'strokov.me', protocol: 'https' },
      { hostname: 'www.strokov.me', protocol: 'https' },
      // Временный адрес для проверки сервера до переключения DNS.
      { hostname: '2-29-204-181.sslip.io', protocol: 'https' },
    ],
  },
});
