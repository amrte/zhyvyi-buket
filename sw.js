// Сторож публічної сторінки: з інтернетом віддає найсвіжішу версію, без нього — ту, що збережена на телефоні.
// Списки нижче підставляє tools/site.mjs.
const PAGE = 'storinka', PICTURES = 'icons-m7qeik4', FILES = ['icons-m7qeik4/00.webp', 'icons-m7qeik4/01.webp', 'icons-m7qeik4/02.webp', 'icons-m7qeik4/03.webp', 'icons-m7qeik4/04.webp', 'icons-m7qeik4/05.webp', 'icons-m7qeik4/06.webp', 'icons-m7qeik4/07.webp', 'icons-m7qeik4/08.webp', 'icons-m7qeik4/09.webp', 'icons-m7qeik4/10.webp', 'icons-m7qeik4/11.webp', 'icons-m7qeik4/12.webp', 'icons-m7qeik4/13.webp', 'icons-m7qeik4/14.webp', 'icons-m7qeik4/15.webp', 'icons-m7qeik4/16.webp', 'icons-m7qeik4/17.webp', 'icons-m7qeik4/18.webp', 'icons-m7qeik4/19.webp', 'icons-m7qeik4/20.webp', 'icons-m7qeik4/21.webp', 'icons-m7qeik4/22.webp', 'icons-m7qeik4/23.webp', 'icons-m7qeik4/24.webp', 'icons-m7qeik4/25.webp', 'icons-m7qeik4/26.webp', 'icons-m7qeik4/27.webp', 'icons-m7qeik4/28.webp', 'icons-m7qeik4/29.webp', 'icons-m7qeik4/30.webp', 'icons-m7qeik4/31.webp', 'icons-m7qeik4/32.webp', 'icons-m7qeik4/33.webp', 'icons-m7qeik4/34.webp', 'icons-m7qeik4/35.webp', 'icons-m7qeik4/36.webp', 'icons-m7qeik4/37.webp', 'icons-m7qeik4/38.webp', 'icons-m7qeik4/39.webp', 'icons-m7qeik4/40.webp', 'icons-m7qeik4/41.webp', 'icons-m7qeik4/42.webp', 'icons-m7qeik4/43.webp', 'icons-m7qeik4/44.webp', 'icons-m7qeik4/45.webp', 'icons-m7qeik4/46.webp', 'icons-m7qeik4/47.webp', 'icons-m7qeik4/48.webp', 'icon.png'], PATIENCE = 4000;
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
