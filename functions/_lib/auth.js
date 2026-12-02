const COOKIE_NAME = 'spb_session';
const SESSION_TTL_SEC = 60 * 60 * 24 * 7; // 7 hari

const enc = new TextEncoder();

function toBase64Url(bytes) {
  let bin = '';
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

function fromBase64Url(str) {
  const pad = '='.repeat((4 - (str.length % 4)) % 4);
  const bin = atob(str.replace(/-/g, '+').replace(/_/g, '/') + pad);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return bytes;
}

export function safeEqual(a, b) {
  const ab = enc.encode(String(a ?? ''));
  const bb = enc.encode(String(b ?? ''));
  const len = Math.max(ab.length, bb.length);
  let diff = ab.length ^ bb.length;
  for (let i = 0; i < len; i++) {
    diff |= (ab[i] ?? 0) ^ (bb[i] ?? 0);
  }
  return diff === 0;
}

function getSecret(env) {
  return env.SESSION_SECRET || (env.ADMIN_PASSWORD ? `spb:${env.ADMIN_PASSWORD}` : '');
}

async function signPayload(payloadB64, secret) {
  const key = await crypto.subtle.importKey(
    'raw',
    enc.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const sig = await crypto.subtle.sign('HMAC', key, enc.encode(payloadB64));
  return toBase64Url(new Uint8Array(sig));
}

export function parseCookies(request) {
  const raw = request.headers.get('Cookie') || '';
  const out = {};
  for (const part of raw.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const k = part.slice(0, idx).trim();
    const v = part.slice(idx + 1).trim();
    if (k) out[k] = v;
  }
  return out;
}

export async function createSessionCookie(username, request, env) {
  const secret = getSecret(env);
  const exp = Math.floor(Date.now() / 1000) + SESSION_TTL_SEC;
  const payload = toBase64Url(enc.encode(JSON.stringify({ u: username, exp })));
  const sig = await signPayload(payload, secret);
  const isHttps = new URL(request.url).protocol === 'https:';
  return `${COOKIE_NAME}=${payload}.${sig}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${SESSION_TTL_SEC}${isHttps ? '; Secure' : ''}`;
}

export function clearSessionCookie(request) {
  const isHttps = new URL(request.url).protocol === 'https:';
  return `${COOKIE_NAME}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0${isHttps ? '; Secure' : ''}`;
}

export async function verifySession(request, env) {
  if (!env.ADMIN_PASSWORD) {
    return { ok: false, status: 503, error: 'ADMIN_PASSWORD belum diatur di Environment Variables Cloudflare Pages.' };
  }
  const secret = getSecret(env);
  const cookies = parseCookies(request);
  const token = cookies[COOKIE_NAME];
  if (!token || !token.includes('.')) {
    return { ok: false, status: 401, error: 'Silakan login terlebih dahulu.' };
  }
  const [payloadB64, sig] = token.split('.', 2);
  const expected = await signPayload(payloadB64, secret);
  if (!safeEqual(sig, expected)) {
    return { ok: false, status: 401, error: 'Sesi login tidak valid.' };
  }
  try {
    const parsed = JSON.parse(new TextDecoder().decode(fromBase64Url(payloadB64)));
    if (!parsed.u || !parsed.exp || parsed.exp < Math.floor(Date.now() / 1000)) {
      return { ok: false, status: 401, error: 'Sesi login sudah kedaluwarsa.' };
    }
    return { ok: true, username: parsed.u };
  } catch {
    return { ok: false, status: 401, error: 'Sesi login rusak.' };
  }
}

export function jsonResponse(data, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      ...extraHeaders,
    },
  });
}
