// Сторож публічної сторінки: з інтернетом віддає найсвіжішу версію, без нього — ту, що збережена на телефоні.
// Списки нижче підставляє tools/site.mjs.
const PAGE = 'storinka', PICTURES = 'icons-e1qafe+places-1', FILES = ['icons-e1qafe/00.webp', 'icons-e1qafe/01.webp', 'icons-e1qafe/02.webp', 'icons-e1qafe/03.webp', 'icons-e1qafe/04.webp', 'icons-e1qafe/05.webp', 'icons-e1qafe/06.webp', 'icons-e1qafe/07.webp', 'icons-e1qafe/08.webp', 'icons-e1qafe/09.webp', 'icons-e1qafe/10.webp', 'icons-e1qafe/11.webp', 'icons-e1qafe/12.webp', 'icons-e1qafe/13.webp', 'icons-e1qafe/14.webp', 'icons-e1qafe/15.webp', 'icons-e1qafe/16.webp', 'icons-e1qafe/17.webp', 'icons-e1qafe/18.webp', 'icons-e1qafe/19.webp', 'icons-e1qafe/20.webp', 'icons-e1qafe/21.webp', 'icons-e1qafe/22.webp', 'icons-e1qafe/23.webp', 'icons-e1qafe/24.webp', 'icons-e1qafe/25.webp', 'icons-e1qafe/26.webp', 'icons-e1qafe/27.webp', 'icons-e1qafe/28.webp', 'icons-e1qafe/29.webp', 'icons-e1qafe/30.webp', 'icons-e1qafe/31.webp', 'icons-e1qafe/32.webp', 'icons-e1qafe/33.webp', 'icons-e1qafe/34.webp', 'icons-e1qafe/35.webp', 'icons-e1qafe/36.webp', 'icons-e1qafe/37.webp', 'icons-e1qafe/38.webp', 'icons-e1qafe/39.webp', 'icons-e1qafe/40.webp', 'icons-e1qafe/41.webp', 'icons-e1qafe/42.webp', 'icons-e1qafe/43.webp', 'icons-e1qafe/44.webp', 'icons-e1qafe/45.webp', 'icons-e1qafe/46.webp', 'icons-e1qafe/47.webp', 'icons-e1qafe/48.webp', 'places-1/alps.jpg', 'places-1/atelier.jpg', 'places-1/autumn.jpg', 'places-1/cafe.jpg', 'places-1/garden.jpg', 'places-1/glasshouse.jpg', 'places-1/jungle.jpg', 'places-1/karoo.jpg', 'places-1/lake.jpg', 'places-1/library.jpg', 'places-1/lounge.jpg', 'places-1/meadow.jpg', 'places-1/mist.jpg', 'places-1/parlour.jpg', 'places-1/pines.jpg', 'places-1/salon.jpg', 'places-1/shore.jpg', 'places-1/snow.jpg', 'places-1/thaw.jpg', 'places-1/veranda.jpg', 'icon.png'], PATIENCE = 4000;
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
