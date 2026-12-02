import { createSessionCookie, jsonResponse, safeEqual } from '../../_lib/auth.js';

export async function onRequestPost({ request, env }) {
  if (!env.ADMIN_PASSWORD) {
    return jsonResponse(
      { error: 'ADMIN_PASSWORD belum diatur di Environment Variables Cloudflare Pages.' },
      503
    );
  }
  let body;
  try {
    body = await request.json();
  } catch {
    return jsonResponse({ error: 'Format data tidak valid.' }, 400);
  }
  const expectedUser = (env.ADMIN_USERNAME || 'pakedi').trim();
  const user = String(body?.username || '').trim();
  const pass = String(body?.password || '');

  if (!safeEqual(user, expectedUser) || !safeEqual(pass, env.ADMIN_PASSWORD)) {
    return jsonResponse({ error: 'Username atau password salah.' }, 401);
  }

  const cookie = await createSessionCookie(expectedUser, request, env);
  return jsonResponse(
    { ok: true, username: expectedUser },
    200,
    { 'Set-Cookie': cookie }
  );
}
