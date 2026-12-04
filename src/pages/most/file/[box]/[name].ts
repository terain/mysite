import type { APIRoute } from 'astro';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { boxDir, isBox, safeName, TYPES } from '../../../../server/bridge';

export const prerender = false;

// /most/file/<out|in>/<имя> — картинка из «Моста», без пароля.
export const GET: APIRoute = async ({ params }) => {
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
