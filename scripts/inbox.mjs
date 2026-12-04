// Заявки из формы «Познакомиться»: node scripts/inbox.mjs [--all]
// На сервере: cd ~/mysite/current && DATA_DIR=~/mysite/data ~/mysite/node/bin/node scripts/inbox.mjs
// Без --all показывает только новые и помечает их просмотренными.
import { DatabaseSync } from 'node:sqlite';
import { join, resolve } from 'node:path';

const all = process.argv.includes('--all');
const db = new DatabaseSync(join(resolve(process.env.DATA_DIR || './data'), 'site.db'));
// Таблица появляется, когда сайт впервые откроет базу (при первой заявке).
const exists = db.prepare("SELECT 1 FROM sqlite_master WHERE type = 'table' AND name = 'applications'").get();
const rows = exists ? db.prepare(`SELECT * FROM applications ${all ? '' : "WHERE status = 'new'"} ORDER BY id`).all() : [];
if (!rows.length) console.log(all ? 'Заявок нет.' : 'Новых заявок нет.');
const L = {
  marital: 'Семейное положение', location: 'Место проживания', education: 'Образование', language: 'Язык',
  height: 'Рост, см', habits: 'Привычки', character: 'Характер', communication: 'Общение', contact: 'Связь', message: 'Сообщение',
};
for (const r of rows) {
  console.log(`\n№${r.id} · ${r.created_at} UTC · ${r.name}, ${r.age}`);
  for (const [k, label] of Object.entries(L)) if (r[k]) console.log(`  ${label}: ${r[k]}`);
}
if (!all && rows.length) db.prepare("UPDATE applications SET status = 'seen' WHERE status = 'new'").run();
