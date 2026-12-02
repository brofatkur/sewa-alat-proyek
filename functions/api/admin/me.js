import { jsonResponse, verifySession } from '../../_lib/auth.js';

export async function onRequestGet({ request, env }) {
  const auth = await verifySession(request, env);
  if (!auth.ok) {
    return jsonResponse({ authenticated: false, error: auth.error }, auth.status);
  }
  return jsonResponse({
    authenticated: true,
    username: auth.username,
    storage: { d1: Boolean(env.DB), r2: Boolean(env.MEDIA) },
  });
}
