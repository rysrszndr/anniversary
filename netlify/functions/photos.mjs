// GET /api/photos?key=YOUR_ADMIN_KEY            -> private gallery of saved photos
// GET /api/photos?key=YOUR_ADMIN_KEY&id=...     -> one photo
// GET /api/photos?key=YOUR_ADMIN_KEY&delete=... -> delete one photo
// Set ADMIN_KEY (12+ random characters) in Netlify: Site configuration > Environment variables.
import { getStore } from '@netlify/blobs';
import { createHash, timingSafeEqual } from 'node:crypto';

const env = (k) => globalThis.Netlify?.env?.get(k) ?? process.env[k];
const sha = (s) => createHash('sha256').update(String(s ?? '')).digest();
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const NO_STORE = { 'cache-control': 'private, no-store', 'x-robots-tag': 'noindex' };

export default async (req) => {
  const adminKey = env('ADMIN_KEY');
  if (!adminKey || adminKey.length < 12) {
    return new Response('Set an ADMIN_KEY environment variable (12+ characters) to view photos.', { status: 503, headers: NO_STORE });
  }
  const url = new URL(req.url);
  const given = url.searchParams.get('key');
  if (!timingSafeEqual(sha(adminKey), sha(given))) return new Response('Not found', { status: 404, headers: NO_STORE });

  const store = getStore({ name: 'anniversary-photos', consistency: 'strong' });
  const q = `key=${encodeURIComponent(given)}`;

  const id = url.searchParams.get('id');
  if (id) {
    const found = await store.getWithMetadata(id, { type: 'arrayBuffer' });
    if (!found) return new Response('Not found', { status: 404, headers: NO_STORE });
    return new Response(found.data, { headers: { ...NO_STORE, 'content-type': found.metadata?.type || 'image/jpeg' } });
  }

  const del = url.searchParams.get('delete');
  if (del) {
    await store.delete(del);
    return new Response(null, { status: 303, headers: { ...NO_STORE, location: `/api/photos?${q}` } });
  }

  const { blobs } = await store.list();
  const keys = blobs.map((b) => b.key).sort().reverse();
  const items = keys.map((k) => `
    <figure>
      <a href="/api/photos?${q}&id=${encodeURIComponent(k)}" target="_blank"><img src="/api/photos?${q}&id=${encodeURIComponent(k)}" alt="" loading="lazy"></a>
      <figcaption>${esc(k.slice(0, 19).replace(/T(\d\d)-(\d\d)-(\d\d)/, ' $1:$2:$3'))} UTC
        <a href="/api/photos?${q}&delete=${encodeURIComponent(k)}" onclick="return confirm('Delete this photo?')">delete</a></figcaption>
    </figure>`).join('');

  const html = `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="robots" content="noindex"><meta name="referrer" content="no-referrer"><title>Saved photos</title>
  <style>body{font:16px/1.5 system-ui,sans-serif;background:#FFF0F4;color:#3A1A28;margin:0;padding:20px}
  h1{font-size:1.4rem}.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(160px,1fr));gap:14px}
  figure{margin:0;background:#fff;padding:8px;border-radius:12px;box-shadow:0 4px 14px -8px #3A1A28}
  img{width:100%;aspect-ratio:1;object-fit:cover;border-radius:8px;display:block}
  figcaption{font-size:.8rem;color:#7A4B5C;margin-top:6px;display:flex;justify-content:space-between;gap:6px}
  a{color:#C2185B}</style></head><body>
  <h1>Saved photos (${keys.length})</h1>
  ${keys.length ? `<div class="grid">${items}</div>` : '<p>No photos yet.</p>'}
  </body></html>`;
  return new Response(html, { headers: { ...NO_STORE, 'content-type': 'text/html; charset=utf-8' } });
};

export const config = { path: '/api/photos' };
