// Дерево всех адресов сайта для /backend/device. Собирается при сборке из файлов src/pages:
// динамические страницы раскрываются через их getStaticPaths (подписи — из props),
// редиректы — из src/redirects.mjs и показываются под страницей, на которую ведут.
import { redirects } from '../redirects.mjs';

export interface RouteNode {
  path: string;
  label?: string;
  page: boolean; // есть ли страница по этому адресу (иначе — просто папка)
  service?: boolean; // служебный адрес (API, файлы), не страница для людей
  redirects: string[];
  children: RouteNode[];
}

const LABELS: Record<string, string> = {
  '/': 'Главная',
  '/backend': 'Backend',
  '/backend/device': 'Устройство',
  '/backend/costs': 'Расходы',
  '/yt_project': 'yt_project',
  '/uluchshayzer': 'Улучшайзер',
  '/api': 'API',
  '/api/apply': 'Заявки «Познакомиться»',
  '/api/backup': 'Бэкап базы (только с сервера)',
  '/media': 'Файлы',
  '/media/…': 'Картинки из pCloud',
  '/most': 'Мост (обмен картинками с Claude, без пароля)',
};

type Mod = { getStaticPaths?: () => Promise<Paths> | Paths };
type Paths = { params: Record<string, string | undefined>; props?: Record<string, { title?: string } | undefined> }[];

const SELF = '/src/pages/backend/device.astro';

export async function routeTree(): Promise<RouteNode> {
  const files = import.meta.glob<Mod>('/src/pages/**/*.{astro,ts}');
  const found: { path: string; label?: string; service: boolean }[] = [];

  for (const [file, load] of Object.entries(files)) {
    let pattern = file.replace('/src/pages', '').replace(/\.(astro|ts)$/, '').replace(/\/index$/, '') || '/';
    if (pattern === '/404') continue;
    const service = file.endsWith('.ts');
    if (!pattern.includes('[')) {
      found.push({ path: pattern, service });
      continue;
    }
    // Динамический адрес: [...rest] без списка страниц — показываем как «…».
    const mod = file === SELF ? {} : await load();
    if (!mod.getStaticPaths) {
      found.push({ path: pattern.replace(/\[\.\.\.[^\]]+\]/g, '…').replace(/\[[^\]]+\]/g, '…'), service });
      continue;
    }
    for (const { params, props = {} } of await mod.getStaticPaths()) {
      const path = pattern.replace(/\[(?:\.\.\.)?([^\]]+)\]/g, (_, k: string) => params[k] ?? '');
      // Подпись — заголовок самого «глубокого» объекта в props (карточка важнее ниши).
      const titled = Object.values(props).filter((v) => v && typeof v === 'object' && 'title' in v);
      found.push({ path, label: titled.at(-1)?.title, service });
    }
  }

  const nodes = new Map<string, RouteNode>();
  const node = (path: string): RouteNode => {
    let n = nodes.get(path);
    if (!n) {
      n = { path, label: LABELS[path], page: false, redirects: [], children: [] };
      nodes.set(path, n);
      if (path !== '/') node(path.slice(0, path.lastIndexOf('/')) || '/').children.push(n);
    }
    return n;
  };
  for (const r of found) {
    const n = node(r.path);
    n.page = true;
    n.service = r.service;
    n.label ??= r.path.endsWith('/production') ? 'Продакшн' : r.label;
  }
  for (const [from, to] of Object.entries(redirects)) node(to).redirects.push(from);
  // Папки без своей страницы (например /api) — служебные, если внутри только служебное.
  for (const n of nodes.values()) if (!n.page && n.children.length && n.children.every((c) => c.service)) n.service = true;
  // Порядок: страницы для людей раньше служебных, дальше по адресу.
  for (const n of nodes.values()) n.children.sort((a, b) => Number(!!a.service) - Number(!!b.service) || a.path.localeCompare(b.path));
  return node('/');
}

export function countPages(n: RouteNode): number {
  return n.children.reduce((s, c) => s + (c.page ? 1 : 0) + countPages(c), 0);
}
