// Сторож публічної сторінки: з інтернетом віддає найсвіжішу версію, без нього — ту, що збережена на телефоні.
// Списки нижче підставляє tools/site.mjs.
const PAGE = 'storinka', PICTURES = 'icons-mvzr8md', FILES = ['icons-mvzr8md/00.webp', 'icons-mvzr8md/01.webp', 'icons-mvzr8md/02.webp', 'icons-mvzr8md/03.webp', 'icons-mvzr8md/04.webp', 'icons-mvzr8md/05.webp', 'icons-mvzr8md/06.webp', 'icons-mvzr8md/07.webp', 'icons-mvzr8md/08.webp', 'icons-mvzr8md/09.webp', 'icons-mvzr8md/10.webp', 'icons-mvzr8md/11.webp', 'icons-mvzr8md/12.webp', 'icons-mvzr8md/13.webp', 'icons-mvzr8md/14.webp', 'icons-mvzr8md/15.webp', 'icons-mvzr8md/16.webp', 'icons-mvzr8md/17.webp', 'icons-mvzr8md/18.webp', 'icons-mvzr8md/19.webp', 'icons-mvzr8md/20.webp', 'icons-mvzr8md/21.webp', 'icons-mvzr8md/22.webp', 'icons-mvzr8md/23.webp', 'icons-mvzr8md/24.webp', 'icons-mvzr8md/25.webp', 'icons-mvzr8md/26.webp', 'icons-mvzr8md/27.webp', 'icons-mvzr8md/28.webp', 'icons-mvzr8md/29.webp', 'icons-mvzr8md/30.webp', 'icons-mvzr8md/31.webp', 'icons-mvzr8md/32.webp', 'icons-mvzr8md/33.webp', 'icons-mvzr8md/34.webp', 'icons-mvzr8md/35.webp', 'icons-mvzr8md/36.webp', 'icons-mvzr8md/37.webp', 'icons-mvzr8md/38.webp', 'icons-mvzr8md/39.webp', 'icons-mvzr8md/40.webp', 'icons-mvzr8md/41.webp', 'icons-mvzr8md/42.webp', 'icons-mvzr8md/43.webp', 'icons-mvzr8md/44.webp', 'icons-mvzr8md/45.webp', 'icons-mvzr8md/46.webp', 'icons-mvzr8md/47.webp', 'icons-mvzr8md/48.webp', 'icon.png'], PATIENCE = 4000;
const home = new URL('./', self.location).href;

self.addEventListener('install', (e) => e.waitUntil((async () => {
  const page = await caches.open(PAGE), pictures = await caches.open(PICTURES);
  if (!(await page.match(home))) await page.add(home);
  // Значків півсотні: якщо якийсь не завантажився, сторінка працює й без нього.
  await Promise.allSettled(FILES.map(async (f) => { if (!(await pictures.match(f))) await pictures.add(f); }));
  await self.skipWaiting();
})()));

self.addEventListener('activate', (e) => e.waitUntil((async () => {
  for (const name of await caches.keys()) if (name !== PAGE && name !== PICTURES) await caches.delete(name);
  await self.clients.claim();
})()));

/** Свіжа сторінка з мережі; справжня, а не вікно входу у вайфай готелю. */
async function fresh(request) {
  const answer = await fetch(request.url.split('#')[0], { cache: 'no-cache' });
  if (answer.ok && !answer.redirected && (answer.headers.get('content-type') || '').includes('text/html')) await (await caches.open(PAGE)).put(home, answer.clone());
  return answer;
}

self.addEventListener('fetch', (e) => {
  const { request } = e, url = new URL(request.url);
  if (request.method !== 'GET' || !url.href.startsWith(home)) return;
  if (request.mode === 'navigate') {
    const net = fresh(request);
    e.waitUntil(net.catch(() => {}));
    e.respondWith((async () => {
      const kept = await (await caches.open(PAGE)).match(home);
      if (!kept) return net;
      // Поганий зв'язок не змушує чекати: за кілька секунд відкривається збережене, а свіже прийде наступного разу.
      return Promise.race([net, new Promise((_, no) => setTimeout(no, PATIENCE))]).then((r) => (r.ok ? r : kept), () => kept);
    })());
    return;
  }
  e.respondWith(caches.match(request, { ignoreSearch: true }).then((kept) => kept || fetch(request)));
});
