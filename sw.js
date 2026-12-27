// Сторож публічної сторінки: з інтернетом віддає найсвіжішу версію, без нього — ту, що збережена на телефоні.
// Списки нижче підставляє tools/site.mjs.
const PAGE = 'storinka', PICTURES = 'icons-6me6fl', FILES = ['icons-6me6fl/00.webp', 'icons-6me6fl/01.webp', 'icons-6me6fl/02.webp', 'icons-6me6fl/03.webp', 'icons-6me6fl/04.webp', 'icons-6me6fl/05.webp', 'icons-6me6fl/06.webp', 'icons-6me6fl/07.webp', 'icons-6me6fl/08.webp', 'icons-6me6fl/09.webp', 'icons-6me6fl/10.webp', 'icons-6me6fl/11.webp', 'icons-6me6fl/12.webp', 'icons-6me6fl/13.webp', 'icons-6me6fl/14.webp', 'icons-6me6fl/15.webp', 'icons-6me6fl/16.webp', 'icons-6me6fl/17.webp', 'icons-6me6fl/18.webp', 'icons-6me6fl/19.webp', 'icons-6me6fl/20.webp', 'icons-6me6fl/21.webp', 'icons-6me6fl/22.webp', 'icons-6me6fl/23.webp', 'icons-6me6fl/24.webp', 'icons-6me6fl/25.webp', 'icons-6me6fl/26.webp', 'icons-6me6fl/27.webp', 'icons-6me6fl/28.webp', 'icons-6me6fl/29.webp', 'icons-6me6fl/30.webp', 'icons-6me6fl/31.webp', 'icons-6me6fl/32.webp', 'icons-6me6fl/33.webp', 'icons-6me6fl/34.webp', 'icons-6me6fl/35.webp', 'icons-6me6fl/36.webp', 'icons-6me6fl/37.webp', 'icons-6me6fl/38.webp', 'icons-6me6fl/39.webp', 'icons-6me6fl/40.webp', 'icons-6me6fl/41.webp', 'icons-6me6fl/42.webp', 'icons-6me6fl/43.webp', 'icons-6me6fl/44.webp', 'icons-6me6fl/45.webp', 'icons-6me6fl/46.webp', 'icons-6me6fl/47.webp', 'icons-6me6fl/48.webp', 'icon.png'], PATIENCE = 4000;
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
