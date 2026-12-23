/* 語言學習 — Service Worker(離線快取)· v1(2026-12-21)
   ------------------------------------------------------------------
   更新內容後把 CACHE 的版本號 +1(例 langstudy-v1 → langstudy-v2),手機重新整理就會換成新版。
   重要:這個網站和「我的基地 / 考照中心」在同一個網域(summersching.github.io),快取空間是共用的,
     · 這裡清舊快取時只刪自己的(名字開頭是 langstudy-),不碰別人的;
     · 如果別的網站把這裡的快取刪了,頁面每次打開會送 'heal'(pwa.js),這裡發現缺檔就補回來。
   抓檔方式:HTML 網路優先(有網路一律拿最新頁面,離線才用快取);lock_config.js 網路優先;其他(JS、CSS、圖)快取優先。 */
const CACHE = 'langstudy-v1';
const PREFIX = 'langstudy-';
const ASSETS = [
  './', 'index.html', '日文.html', '日文課.html', '出處與授權.html', 'manifest.json',
  'ui.css', 'lang.css', 'prefs.js', 'icons.js', 'art.js', 'lock_config.js', 'lock.js', 'pwa.js',
  'jp_dict.js', 'jp_core.js', 'jp_lessons.js', 'jp_lesson.js',
  'icon-192.png', 'icon-512.png', 'icon-maskable-512.png', 'apple-touch-icon.png'
];
function fill(c, onlyMissing) {
  return Promise.allSettled(ASSETS.map(u => (onlyMissing ? c.match(u) : Promise.resolve(null))
    .then(hit => hit || c.add(new Request(u, { cache: 'no-cache' })))));
}
self.addEventListener('install', e => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(c => fill(c, false)));
});
self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k.indexOf(PREFIX) === 0 && k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});
/* 頁面打開時送來 'heal':快取被別人刪掉或缺檔時補回來(有網路才補得到) */
self.addEventListener('message', e => {
  if (e.data && e.data.type === 'heal') e.waitUntil(caches.open(CACHE).then(c => fill(c, true)));
});
function put(req, res) {
  if (res && res.ok && res.type === 'basic') { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
  return res;
}
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  const isHTML = req.mode === 'navigate' || (req.headers.get('accept') || '').includes('text/html');
  if (isHTML) {
    /* 日文課.html?id=… 離線時用不看 ? 後面的快取(同一個頁面) */
    e.respondWith(fetch(req).then(res => put(req, res))
      .catch(() => caches.match(req).then(hit => hit || caches.match(req, { ignoreSearch: true })).then(hit => hit || caches.match('index.html'))));
    return;
  }
  if (/\/lock_config\.js$/.test(url.pathname)) {
    e.respondWith(fetch(req.url, { cache: 'no-cache' }).then(res => put(req, res)).catch(() => caches.match(req)));
    return;
  }
  e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(res => put(req, res))
    .catch(() => caches.match(req, { ignoreSearch: true }))));
});
