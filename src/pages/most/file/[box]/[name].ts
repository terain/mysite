import type { APIRoute } from 'astro';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { ADMIN_COOKIE, isAdmin } from '../../../../server/admin';
import { boxDir, isBox, safeName, TYPES } from '../../../../server/bridge';
import { env } from '../../../../server/env';

export const prerender = false;

// /most/file/<out|in>/<имя> — картинка из «Моста», только после входа.
export const GET: APIRoute = async ({ params, cookies }) => {
  if (!(await isAdmin(env, cookies.get(ADMIN_COOKIE)?.value))) return new Response('Forbidden', { status: 403 });
  const name = safeName(params.name ?? '');
  if (!isBox(params.box) || !name) return new Response('Not found', { status: 404 });
  try {
    const body = await readFile(join(boxDir(params.box), name));
    return new Response(new Uint8Array(body), {
      headers: {
        'Content-Type': TYPES[name.split('.').pop()!.toLowerCase()],
        'Cache-Control': 'private, max-age=3600',
      },
    });
  } catch {
    return new Response('Not found', { status: 404 });
  }
};
