// Сторож публічної сторінки: з інтернетом віддає найсвіжішу версію, без нього — ту, що збережена на телефоні.
// Списки нижче підставляє tools/site.mjs: кожна картинка зі своїм відбитком, тож змінену на місці телефон завантажить наново, а решту залишить.
const PAGE = 'zhyvyi-buket:storinka', PICTURES = 'zhyvyi-buket:kartynky', FILES = { 'guests-1/blue.webp': 'db6cf628bc', 'guests-1/peacock.webp': '8925f2b921', 'guests-1/white.webp': 'e1a65fcaed', 'horizons-1/alps.webp': '1ac5d01a7c', 'horizons-1/field.webp': '809fcca67b', 'horizons-1/hill.webp': '459e5a08cf', 'horizons-1/steppe.webp': 'bc5fdede19', 'horizons-1/tiles.webp': '002ddbf349', 'icons-un0krh/00.webp': '2103d33c72', 'icons-un0krh/01.webp': 'ab9cad32eb', 'icons-un0krh/02.webp': '0c456d9ad4', 'icons-un0krh/03.webp': '144db07a06', 'icons-un0krh/04.webp': '2c9f6449ec', 'icons-un0krh/05.webp': '9fab3588d4', 'icons-un0krh/06.webp': 'f4aeb25691', 'icons-un0krh/07.webp': '8b10b62dfd', 'icons-un0krh/08.webp': '4793462733', 'icons-un0krh/09.webp': '6701f0a0d2', 'icons-un0krh/10.webp': 'dc3b4a46dd', 'icons-un0krh/11.webp': '4b7320e18c', 'icons-un0krh/12.webp': '54718d1605', 'icons-un0krh/13.webp': '77ecc05f3a', 'icons-un0krh/14.webp': '80ec54f6ca', 'icons-un0krh/15.webp': '60fb48a842', 'icons-un0krh/16.webp': 'd879dff58a', 'icons-un0krh/17.webp': '4cff9cacaf', 'icons-un0krh/18.webp': '7faa997ac0', 'icons-un0krh/19.webp': '930ecba06a', 'icons-un0krh/20.webp': '737710f9b2', 'icons-un0krh/21.webp': '7f5c7a009c', 'icons-un0krh/22.webp': '663dee70ec', 'icons-un0krh/23.webp': '66996bed42', 'icons-un0krh/24.webp': 'fab3a68b1c', 'icons-un0krh/25.webp': 'bbda83d0d7', 'icons-un0krh/26.webp': '5ceae79274', 'icons-un0krh/27.webp': 'fe0f4649c0', 'icons-un0krh/28.webp': '6782c912e1', 'icons-un0krh/29.webp': '7b7732aed0', 'icons-un0krh/30.webp': '10fb85f34a', 'icons-un0krh/31.webp': 'd02d427aca', 'icons-un0krh/32.webp': '231e4d5730', 'icons-un0krh/33.webp': 'acfd9b7974', 'icons-un0krh/34.webp': 'e329327e50', 'icons-un0krh/35.webp': '943bf83bce', 'icons-un0krh/36.webp': 'c17d046fe5', 'icons-un0krh/37.webp': 'e81c7026e7', 'icons-un0krh/38.webp': '2904f0c6f3', 'icons-un0krh/39.webp': '1d4a7ecf42', 'icons-un0krh/40.webp': '88a641ba44', 'icons-un0krh/41.webp': 'a46903f722', 'icons-un0krh/42.webp': 'ceb78f1a39', 'icons-un0krh/43.webp': '631bdfbeff', 'icons-un0krh/44.webp': 'a2735f491e', 'icons-un0krh/45.webp': '0cf1d42528', 'icons-un0krh/46.webp': 'c00e580252', 'icons-un0krh/47.webp': '9e7b6b08e5', 'icons-un0krh/48.webp': '5306e81cda', 'icons-un0krh/49.webp': 'e20f1e6509', 'places-1/alps.jpg': '0ea9187202', 'places-1/atelier.jpg': '0d706c939b', 'places-1/autumn.jpg': 'ce3fedfa9c', 'places-1/cafe.jpg': '29490cff13', 'places-1/flight-side.webp': 'f19f54abd7', 'places-1/flight-top.webp': '6cae9830ec', 'places-1/garden.jpg': '5fdaa73561', 'places-1/glasshouse.jpg': 'ef4795b776', 'places-1/jungle.jpg': '6dc05858b7', 'places-1/karoo.jpg': '6475ff56ea', 'places-1/lake.jpg': 'faff8fd298', 'places-1/library.jpg': '2156a59ce4', 'places-1/lounge.jpg': 'e97384311d', 'places-1/meadow.jpg': '35446a0e4a', 'places-1/mist.jpg': '207ee5fcc6', 'places-1/parlour.jpg': 'f59d0fedfc', 'places-1/pines.jpg': '6f41ddc88d', 'places-1/room-3.webp': '8a1619406c', 'places-1/salon.jpg': '6e8c95f6ae', 'places-1/shore.jpg': '6de7813731', 'places-1/snow.jpg': '049c90fd81', 'places-1/styles.webp': '1c4c0d02af', 'places-1/thaw.jpg': '46a356670b', 'places-1/tiles.webp': '04a1ba9569', 'places-1/tokonoma.jpg': 'f1500322fa', 'places-1/veranda.jpg': 'e4f919ec91', 'places-1/vessels-2.webp': 'e8feb35b79', 'sets-1/folk.webp': '4ce86b6f00', 'sets-1/history.webp': 'dac98be0c2', 'sets-1/holidays.webp': '0a180eea0e', 'sets-1/lands.webp': 'afaabdc2ca', 'sets-1/myths.webp': '9cb7a7e100', 'sets-1/schools.webp': 'a370366c71', 'sets-1/techniques.webp': 'bd55c27490', 'sets-1/tunes-40.webp': '6656aadea0', 'sets-1/wilds.webp': '1f0fca392b', 'sets-1/works.webp': 'a77f50a2e5', 'icon-peony.png': 'c178131d8a' }, PATIENCE = 4000;
// Великі фото краєвидів наперед не качаємо: вони зберігаються, коли їх уперше відкрили.
const LATE = /^horizons-\d+\/(?!tiles)/;
const home = new URL('./', self.location).href, marked = (f) => `${home}${f}?v=${FILES[f]}`;

self.addEventListener('install', (e) => e.waitUntil((async () => {
  const page = await caches.open(PAGE), pictures = await caches.open(PICTURES);
  if (!(await page.match(home))) await page.add(home);
  // Значків півсотні: якщо якийсь не завантажився, сторінка працює й без нього.
  await Promise.allSettled(Object.keys(FILES).filter((f) => !LATE.test(f)).map(async (f) => { if (!(await pictures.match(marked(f)))) await pictures.add(new Request(marked(f), { cache: 'no-cache' })); }));
  await self.skipWaiting();
})()));

self.addEventListener('activate', (e) => e.waitUntil((async () => {
  // Чужих сховків на тій самій адресі не чіпаємо: прибираємо лише власні старі.
  for (const name of await caches.keys()) if (name === 'storinka' || /^(icons|places|guests)-/.test(name)) await caches.delete(name);
  const pictures = await caches.open(PICTURES), wanted = new Set(Object.keys(FILES).map(marked));
  for (const r of await pictures.keys()) if (!wanted.has(r.url)) await pictures.delete(r);
  await self.clients.claim();
})()));

self.addEventListener('fetch', (e) => {
  const { request } = e, url = new URL(request.url);
  if (request.method !== 'GET' || !url.href.startsWith(home)) return;
  if (request.mode === 'navigate') {
    // Свіжа сторінка йде на екран одразу, поки завантажується, а копія зберігається поруч. Справжня, а не вікно входу у вайфай готелю.
    const net = fetch(request.url.split('#')[0], { cache: 'no-cache' }).then((answer) => {
      if (!answer.ok || answer.redirected || !(answer.headers.get('content-type') || '').includes('text/html')) return { answer };
      const copy = answer.clone(); return { answer, saved: caches.open(PAGE).then((c) => c.put(home, copy)) };
    });
    e.waitUntil(net.then((r) => r.saved).catch(() => {}));
    e.respondWith((async () => {
      const kept = await (await caches.open(PAGE)).match(home), got = net.then((r) => r.answer);
      if (!kept) return got;
      // Поганий зв'язок не змушує чекати: за кілька секунд відкривається збережене, а свіже прийде наступного разу.
      return Promise.race([got, new Promise((_, no) => setTimeout(no, PATIENCE))]).then((r) => (r.ok ? r : kept), () => kept);
    })());
    return;
  }
  const file = decodeURIComponent(url.pathname.slice(new URL(home).pathname.length));
  e.respondWith((async () => {
    if (!Object.hasOwn(FILES, file)) return fetch(request);
    const pictures = await caches.open(PICTURES), kept = await pictures.match(marked(file)); if (kept) return kept;
    const answer = await fetch(request); if (answer.ok && LATE.test(file)) e.waitUntil(pictures.put(marked(file), answer.clone()).catch(() => {}));
    return answer;
  })());
});
