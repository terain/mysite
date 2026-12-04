// «Мост»: обмен картинками между Максимом и Claude без вставки в чат.
// Файлы лежат на диске сервера: <DATA_DIR>/bridge/in (загрузил Максим) и /out (выложил Claude, через scp).
import { mkdir, readdir, stat, unlink, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { env } from './env';

export const BOXES = ['out', 'in'] as const;
export type Box = (typeof BOXES)[number];

export const TYPES: Record<string, string> = {
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
  gif: 'image/gif',
  avif: 'image/avif',
};
export const MAX_SIZE = 50 * 1024 * 1024;
// Страница без пароля: храним только последние загрузки, чтобы чужие файлы не забили диск.
export const KEEP_IN = 100;

export function boxDir(box: Box): string {
  return join(env.DATA_DIR, 'bridge', box);
}

export function isBox(v: unknown): v is Box {
  return BOXES.includes(v as Box);
}

// Имя файла без путей и странных символов; расширение — только картинки.
export function safeName(name: string): string | null {
  if (!name || name.startsWith('.') || name.includes('/') || name.includes('\\') || name.includes('..')) return null;
  const ext = name.split('.').pop()?.toLowerCase() ?? '';
  return ext in TYPES ? name : null;
}

export interface BridgeFile {
  name: string;
  size: number;
  time: number;
}

export async function listBox(box: Box): Promise<BridgeFile[]> {
  let names: string[];
  try {
    names = await readdir(boxDir(box));
  } catch {
    return [];
  }
  const files = await Promise.all(
    names
      .filter((n) => safeName(n))
      .map(async (name) => {
        const s = await stat(join(boxDir(box), name));
        return { name, size: s.size, time: s.mtimeMs };
      }),
  );
  return files.sort((a, b) => b.time - a.time);
}

export async function saveUpload(file: File): Promise<string | null> {
  const ext = file.name.split('.').pop()?.toLowerCase() ?? '';
  if (!(ext in TYPES) || file.size > MAX_SIZE || file.size === 0) return null;
  const base = file.name
    .slice(0, -(ext.length + 1))
    .replace(/[^\p{L}\p{N}_-]+/gu, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60) || 'image';
  const stamp = new Date().toISOString().slice(0, 19).replace(/[-:]/g, '').replace('T', '-');
  const name = `${stamp}_${base}.${ext}`;
  await mkdir(boxDir('in'), { recursive: true });
  await writeFile(join(boxDir('in'), name), new Uint8Array(await file.arrayBuffer()));
  for (const old of (await listBox('in')).slice(KEEP_IN)) await removeFile('in', old.name);
  return name;
}

export async function removeFile(box: Box, name: string): Promise<void> {
  const safe = safeName(name);
  if (safe) await unlink(join(boxDir(box), safe)).catch(() => {});
}
