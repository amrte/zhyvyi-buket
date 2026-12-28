// Сторож публічної сторінки: з інтернетом віддає найсвіжішу версію, без нього — ту, що збережена на телефоні.
// Списки нижче підставляє tools/site.mjs.
const PAGE = 'storinka', PICTURES = 'icons-ppyt89+places-1', FILES = ['icons-ppyt89/00.webp', 'icons-ppyt89/01.webp', 'icons-ppyt89/02.webp', 'icons-ppyt89/03.webp', 'icons-ppyt89/04.webp', 'icons-ppyt89/05.webp', 'icons-ppyt89/06.webp', 'icons-ppyt89/07.webp', 'icons-ppyt89/08.webp', 'icons-ppyt89/09.webp', 'icons-ppyt89/10.webp', 'icons-ppyt89/11.webp', 'icons-ppyt89/12.webp', 'icons-ppyt89/13.webp', 'icons-ppyt89/14.webp', 'icons-ppyt89/15.webp', 'icons-ppyt89/16.webp', 'icons-ppyt89/17.webp', 'icons-ppyt89/18.webp', 'icons-ppyt89/19.webp', 'icons-ppyt89/20.webp', 'icons-ppyt89/21.webp', 'icons-ppyt89/22.webp', 'icons-ppyt89/23.webp', 'icons-ppyt89/24.webp', 'icons-ppyt89/25.webp', 'icons-ppyt89/26.webp', 'icons-ppyt89/27.webp', 'icons-ppyt89/28.webp', 'icons-ppyt89/29.webp', 'icons-ppyt89/30.webp', 'icons-ppyt89/31.webp', 'icons-ppyt89/32.webp', 'icons-ppyt89/33.webp', 'icons-ppyt89/34.webp', 'icons-ppyt89/35.webp', 'icons-ppyt89/36.webp', 'icons-ppyt89/37.webp', 'icons-ppyt89/38.webp', 'icons-ppyt89/39.webp', 'icons-ppyt89/40.webp', 'icons-ppyt89/41.webp', 'icons-ppyt89/42.webp', 'icons-ppyt89/43.webp', 'icons-ppyt89/44.webp', 'icons-ppyt89/45.webp', 'icons-ppyt89/46.webp', 'icons-ppyt89/47.webp', 'icons-ppyt89/48.webp', 'icons-ppyt89/49.webp', 'places-1/alps.jpg', 'places-1/atelier.jpg', 'places-1/autumn.jpg', 'places-1/cafe.jpg', 'places-1/garden.jpg', 'places-1/glasshouse.jpg', 'places-1/jungle.jpg', 'places-1/karoo.jpg', 'places-1/lake.jpg', 'places-1/library.jpg', 'places-1/lounge.jpg', 'places-1/meadow.jpg', 'places-1/mist.jpg', 'places-1/parlour.jpg', 'places-1/pines.jpg', 'places-1/salon.jpg', 'places-1/shore.jpg', 'places-1/snow.jpg', 'places-1/styles.webp', 'places-1/thaw.jpg', 'places-1/veranda.jpg', 'icon.png'], PATIENCE = 4000;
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
