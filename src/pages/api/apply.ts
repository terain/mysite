import type { APIRoute } from 'astro';
import { env } from '../../server/env';

export const prerender = false;

// Заявка из формы «Познакомиться» (главная). Сохраняется в таблицу applications;
// если заданы TELEGRAM_BOT_TOKEN и TELEGRAM_CHAT_ID — ещё и уведомление в Telegram.
// Защита от спама: скрытое поле-ловушка + не больше 3 заявок в час с одного IP и 30 в сутки всего.

const TEXT = 200;
const MARITAL = ['Не замужем', 'Разведена', 'Другое'];

type Fields = {
  name: string; age: number; marital: string; location: string; education: string; language: string;
  height: number | null; habits: string; character: string; communication: string; contact: string; message: string;
};

function str(f: FormData, key: string, max = TEXT): string {
  return String(f.get(key) ?? '').replace(/\s+/g, ' ').trim().slice(0, max);
}

function parse(f: FormData): Fields | string {
  const v: Fields = {
    name: str(f, 'name', 60),
    age: Number(str(f, 'age', 3)),
    marital: str(f, 'marital', 40),
    location: str(f, 'location'),
    education: str(f, 'education'),
    language: str(f, 'language'),
    height: str(f, 'height', 3) ? Number(str(f, 'height', 3)) : null,
    habits: str(f, 'habits'),
    character: str(f, 'character'),
    communication: str(f, 'communication'),
    contact: str(f, 'contact', 120),
    message: String(f.get('message') ?? '').trim().slice(0, 1000),
  };
  if (!v.name) return 'Укажите имя.';
  if (!Number.isInteger(v.age) || v.age < 18 || v.age > 99) return 'Укажите возраст: от 18 лет.';
  if (!MARITAL.includes(v.marital)) return 'Выберите семейное положение.';
  if (!v.location) return 'Укажите место проживания.';
  if (v.height !== null && (!Number.isInteger(v.height) || v.height < 120 || v.height > 230)) return 'Рост — в сантиметрах.';
  if (v.contact.length < 3) return 'Укажите, как с вами связаться.';
  return v;
}

function clientIp(request: Request, fallback: string): string {
  // Caddy передаёт адрес посетителя в X-Forwarded-For; сам сайт слушает только 127.0.0.1.
  return request.headers.get('x-forwarded-for')?.split(',')[0].trim() || fallback;
}

async function notify(v: Fields, id: number) {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chat = process.env.TELEGRAM_CHAT_ID;
  if (!token || !chat) return;
  const lines = [
    `Заявка №${id} с strokov.me`,
    `${v.name}, ${v.age}`,
    `Семейное положение: ${v.marital}`,
    `Место проживания: ${v.location}`,
    v.education && `Образование: ${v.education}`,
    v.language && `Язык: ${v.language}`,
    v.height && `Рост: ${v.height} см`,
    v.habits && `Привычки: ${v.habits}`,
    v.character && `Характер: ${v.character}`,
    v.communication && `Общение: ${v.communication}`,
    `Связь: ${v.contact}`,
    v.message && `\n${v.message}`,
  ].filter(Boolean);
  try {
    await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: chat, text: lines.join('\n') }),
      signal: AbortSignal.timeout(5000),
    });
  } catch (e) {
    console.error('apply: telegram notify failed', (e as Error).message);
  }
}

export const POST: APIRoute = async ({ request, clientAddress }) => {
  const f = await request.formData();
  // Ловушка для ботов: людям поле не видно. Делаем вид, что всё хорошо.
  if (str(f, 'website')) return Response.json({ ok: true });

  const v = parse(f);
  if (typeof v === 'string') return Response.json({ ok: false, error: v }, { status: 400 });

  const ip = clientIp(request, clientAddress);
  const recent = await env.DB.prepare(
    "SELECT (SELECT count(*) FROM applications WHERE ip = ? AND created_at > datetime('now', '-1 hour')) AS mine, " +
      "(SELECT count(*) FROM applications WHERE created_at > datetime('now', '-1 day')) AS total",
  )
    .bind(ip)
    .first<{ mine: number; total: number }>();
  if ((recent?.mine ?? 0) >= 3 || (recent?.total ?? 0) >= 30) {
    return Response.json({ ok: false, error: 'Слишком много заявок. Попробуйте позже.' }, { status: 429 });
  }

  const r = await env.DB.prepare(
    `INSERT INTO applications (name, age, marital, location, education, language, height, habits, character, communication, contact, message, ip)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
  )
    .bind(v.name, v.age, v.marital, v.location, v.education || null, v.language || null, v.height, v.habits || null,
      v.character || null, v.communication || null, v.contact, v.message || null, ip)
    .run();
  await notify(v, r.meta.last_row_id);
  return Response.json({ ok: true });
};
