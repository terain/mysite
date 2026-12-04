"""Проверка внутренних ссылок собранного сайта: python3 scripts/check-links.py [dist/client]
Каждая ссылка/картинка с адресом на сайте должна вести на настоящую страницу или файл —
не на редирект из src/redirects.mjs и не в пустоту. Запускать из корня репозитория после npm run build."""
import html
import os
import re
import sys
from collections import defaultdict
root = sys.argv[1] if len(sys.argv) > 1 else 'dist/client'
redir = dict(re.findall(r"'(/[^']*)':\s*'(/[^']*)'", open('src/redirects.mjs').read()))
pages, files = set(), set()
for d, _, fs in os.walk(root):
    for f in fs:
        rel = '/' + os.path.relpath(os.path.join(d, f), root).replace(os.sep, '/')
        files.add(rel)
        if f == 'index.html':
            p = rel[:-len('index.html')].rstrip('/') or '/'
            if p not in redir: pages.add(p)
        elif f.endswith('.html'):
            pages.add(rel[:-5])
dynamic = ('/api/', '/media/', '/most')  # серверные страницы, в dist их нет
bad = defaultdict(set); total = 0
for d, _, fs in os.walk(root):
    for f in fs:
        if not f.endswith('.html'): continue
        src = '/' + os.path.relpath(os.path.join(d, f), root).replace(os.sep, '/')
        if any(src.startswith('/' + r.strip('/') + '/') for r in redir): continue  # сами страницы-редиректы
        s = open(os.path.join(d, f), encoding='utf8').read()
        for attr, url in re.findall(r'\b(href|src|action|content)="([^"]+)"', s):
            url = html.unescape(url)
            if url.startswith('https://strokov.me'): url = url[len('https://strokov.me'):] or '/'
            if not url.startswith('/') or url.startswith('//'): continue
            if attr == 'content' and not re.match(r'^/[\w./-]+\.(jpg|png|webp|svg)$', url): continue
            total += 1
            u = url.split('#')[0].split('?')[0]
            u2 = u.rstrip('/') or '/'
            if u2 in redir: bad[f'РЕДИРЕКТ {u2} -> {redir[u2]}'].add(src)
            elif u in files or u2 in pages or u.startswith(dynamic) or u.startswith('/_astro/'): pass
            else: bad[f'НЕТ ТАКОГО {u}'].add(src)
print('страниц:', len(pages), 'ссылок проверено:', total)
for k, v in sorted(bad.items()): print(k, '<-', ', '.join(sorted(v))[:300])
print('ОК' if not bad else f'проблем: {len(bad)}')
sys.exit(1 if bad else 0)
