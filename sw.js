// Сторож публічної сторінки: з інтернетом віддає найсвіжішу версію, без нього — ту, що збережена на телефоні.
// Списки нижче підставляє tools/site.mjs.
const PAGE = 'storinka', PICTURES = 'guests-1+icons-un0krh+places-1', FILES = ['guests-1/blue.webp', 'guests-1/peacock.webp', 'guests-1/white.webp', 'icons-un0krh/00.webp', 'icons-un0krh/01.webp', 'icons-un0krh/02.webp', 'icons-un0krh/03.webp', 'icons-un0krh/04.webp', 'icons-un0krh/05.webp', 'icons-un0krh/06.webp', 'icons-un0krh/07.webp', 'icons-un0krh/08.webp', 'icons-un0krh/09.webp', 'icons-un0krh/10.webp', 'icons-un0krh/11.webp', 'icons-un0krh/12.webp', 'icons-un0krh/13.webp', 'icons-un0krh/14.webp', 'icons-un0krh/15.webp', 'icons-un0krh/16.webp', 'icons-un0krh/17.webp', 'icons-un0krh/18.webp', 'icons-un0krh/19.webp', 'icons-un0krh/20.webp', 'icons-un0krh/21.webp', 'icons-un0krh/22.webp', 'icons-un0krh/23.webp', 'icons-un0krh/24.webp', 'icons-un0krh/25.webp', 'icons-un0krh/26.webp', 'icons-un0krh/27.webp', 'icons-un0krh/28.webp', 'icons-un0krh/29.webp', 'icons-un0krh/30.webp', 'icons-un0krh/31.webp', 'icons-un0krh/32.webp', 'icons-un0krh/33.webp', 'icons-un0krh/34.webp', 'icons-un0krh/35.webp', 'icons-un0krh/36.webp', 'icons-un0krh/37.webp', 'icons-un0krh/38.webp', 'icons-un0krh/39.webp', 'icons-un0krh/40.webp', 'icons-un0krh/41.webp', 'icons-un0krh/42.webp', 'icons-un0krh/43.webp', 'icons-un0krh/44.webp', 'icons-un0krh/45.webp', 'icons-un0krh/46.webp', 'icons-un0krh/47.webp', 'icons-un0krh/48.webp', 'icons-un0krh/49.webp', 'places-1/alps.jpg', 'places-1/atelier.jpg', 'places-1/autumn.jpg', 'places-1/cafe.jpg', 'places-1/garden.jpg', 'places-1/glasshouse.jpg', 'places-1/jungle.jpg', 'places-1/karoo.jpg', 'places-1/lake.jpg', 'places-1/library.jpg', 'places-1/lounge.jpg', 'places-1/meadow.jpg', 'places-1/mist.jpg', 'places-1/parlour.jpg', 'places-1/pines.jpg', 'places-1/salon.jpg', 'places-1/shore.jpg', 'places-1/snow.jpg', 'places-1/styles.webp', 'places-1/thaw.jpg', 'places-1/tiles.webp', 'places-1/tokonoma.jpg', 'places-1/veranda.jpg', 'icon-peony.png'], PATIENCE = 4000;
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
