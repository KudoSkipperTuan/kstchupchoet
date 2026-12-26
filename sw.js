/* Lưu trang để xem khi mất mạng. Có mạng thì luôn lấy bản mới. */
const C = 'canh-quay-5';
const PICS = 'chua lang langnghe lehoi disan bien vinh nui ruong doiche songnuoc sen mua tinhyeu aodai phoco phodem kientruc nhatho noithat amthuc laodong sukien rung dinh thac cuoi sanpham thethao dongvat'.split(' ').concat('aodai aodainam baba tuthan cophuc mong cuoi vest maxi duongpho thethao kyyeu'.split(' ').map((n) => 'dang-' + n)).map((n) => `img/${n}.jpg`);
const CORE = ['./', 'css/style.css', 'icon.svg', 'manifest.webmanifest', ...['photos', 'figure', 'scenes', 'topics', 'know', 'outfits', 'cues', 'doll', 'sim', 'light', 'app'].map((n) => `js/${n}.js`)];
self.addEventListener('install', (e) => e.waitUntil(caches.open(C).then(async (c) => { await c.addAll(CORE); await Promise.allSettled(PICS.map((p) => c.add(p))); }).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('canh-quay-') && k !== C).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url), font = /fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);
  if (e.request.method !== 'GET' || (u.origin !== location.origin && !font)) return;
  e.respondWith((async () => {
    const c = await caches.open(C), hit = await c.match(e.request, { ignoreSearch: !font });
    if (hit && (font || u.pathname.includes('/img/'))) return hit;
    try { const r = await fetch(e.request); if (r.ok || r.type === 'opaque') c.put(e.request, r.clone()); return r; } catch (err) { if (hit) return hit; if (e.request.mode === 'navigate') return c.match('./'); throw err; }
  })());
});
