// POST /api/photo  — stores the face-check photo in a private Netlify Blobs store.
// Nothing here is public: the store can only be read by functions on this site
// (see photos.mjs, which requires your ADMIN_KEY).
import { getStore } from '@netlify/blobs';

const MAX_BYTES = 4 * 1024 * 1024;

function looksLikeImage(bytes) {
  const jpeg = bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  const png = bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47;
  return jpeg || png;
}

export default async (req) => {
  if (req.method !== 'POST') return new Response('Method not allowed', { status: 405 });

  const type = (req.headers.get('content-type') || '').split(';')[0].trim();
  if (type !== 'image/jpeg' && type !== 'image/png') return new Response('Unsupported type', { status: 415 });

  const buf = await req.arrayBuffer();
  if (!buf.byteLength || buf.byteLength > MAX_BYTES) return new Response('Bad size', { status: 413 });
  if (!looksLikeImage(new Uint8Array(buf, 0, Math.min(8, buf.byteLength)))) return new Response('Not an image', { status: 415 });

  const store = getStore({ name: 'anniversary-photos', consistency: 'strong' });
  const at = new Date().toISOString();
  const key = `${at.replace(/[:.]/g, '-')}-${crypto.randomUUID().slice(0, 8)}`;
  await store.set(key, buf, { metadata: { type, size: buf.byteLength, at } });

  return Response.json({ ok: true }, { headers: { 'cache-control': 'no-store' } });
};

export const config = { path: '/api/photo' };
