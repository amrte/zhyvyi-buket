// Сторож публічної сторінки: з інтернетом віддає найсвіжішу версію, без нього — ту, що збережена на телефоні.
// Списки нижче підставляє tools/site.mjs.
const PAGE = 'storinka', PICTURES = 'icons-mw9xmjh+places-1', FILES = ['icons-mw9xmjh/00.webp', 'icons-mw9xmjh/01.webp', 'icons-mw9xmjh/02.webp', 'icons-mw9xmjh/03.webp', 'icons-mw9xmjh/04.webp', 'icons-mw9xmjh/05.webp', 'icons-mw9xmjh/06.webp', 'icons-mw9xmjh/07.webp', 'icons-mw9xmjh/08.webp', 'icons-mw9xmjh/09.webp', 'icons-mw9xmjh/10.webp', 'icons-mw9xmjh/11.webp', 'icons-mw9xmjh/12.webp', 'icons-mw9xmjh/13.webp', 'icons-mw9xmjh/14.webp', 'icons-mw9xmjh/15.webp', 'icons-mw9xmjh/16.webp', 'icons-mw9xmjh/17.webp', 'icons-mw9xmjh/18.webp', 'icons-mw9xmjh/19.webp', 'icons-mw9xmjh/20.webp', 'icons-mw9xmjh/21.webp', 'icons-mw9xmjh/22.webp', 'icons-mw9xmjh/23.webp', 'icons-mw9xmjh/24.webp', 'icons-mw9xmjh/25.webp', 'icons-mw9xmjh/26.webp', 'icons-mw9xmjh/27.webp', 'icons-mw9xmjh/28.webp', 'icons-mw9xmjh/29.webp', 'icons-mw9xmjh/30.webp', 'icons-mw9xmjh/31.webp', 'icons-mw9xmjh/32.webp', 'icons-mw9xmjh/33.webp', 'icons-mw9xmjh/34.webp', 'icons-mw9xmjh/35.webp', 'icons-mw9xmjh/36.webp', 'icons-mw9xmjh/37.webp', 'icons-mw9xmjh/38.webp', 'icons-mw9xmjh/39.webp', 'icons-mw9xmjh/40.webp', 'icons-mw9xmjh/41.webp', 'icons-mw9xmjh/42.webp', 'icons-mw9xmjh/43.webp', 'icons-mw9xmjh/44.webp', 'icons-mw9xmjh/45.webp', 'icons-mw9xmjh/46.webp', 'icons-mw9xmjh/47.webp', 'icons-mw9xmjh/48.webp', 'icons-mw9xmjh/49.webp', 'places-1/alps.jpg', 'places-1/atelier.jpg', 'places-1/autumn.jpg', 'places-1/cafe.jpg', 'places-1/garden.jpg', 'places-1/glasshouse.jpg', 'places-1/jungle.jpg', 'places-1/karoo.jpg', 'places-1/lake.jpg', 'places-1/library.jpg', 'places-1/lounge.jpg', 'places-1/meadow.jpg', 'places-1/mist.jpg', 'places-1/parlour.jpg', 'places-1/pines.jpg', 'places-1/salon.jpg', 'places-1/shore.jpg', 'places-1/snow.jpg', 'places-1/styles.webp', 'places-1/thaw.jpg', 'places-1/tiles.webp', 'places-1/veranda.jpg', 'icon-peony.png'], PATIENCE = 4000;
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
