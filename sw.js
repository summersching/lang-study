/* 語言學習 — Service Worker(離線快取)· v4(2026-12-27)
   ------------------------------------------------------------------
   版本號和 ASSETS 由 開發工具/release.py 自動產生,不要手改。
   重要:這個網站和「我的基地 / 考照中心」在同一個網域(summersching.github.io),快取空間是共用的,
     · 這裡清舊快取時只刪自己的(名字開頭是 langstudy-),不碰別人的;
     · 如果別的網站把這裡的快取刪了,頁面每次打開會送 'heal'(pwa.js),這裡發現缺檔就補回來。
   抓檔方式:全部先用手機裡存好的(在店裡訊號很弱、沒網路,都是一點就開),沒存到的才上網拿。
     · 頁面引用的 JS、CSS 後面有 ?v=版本號,頁面和程式一定是同一版;
     · lock_config.js:先用存好的,同時上網拿最新的存起來,下一頁就生效。
   更新:瀏覽器每次換頁都會檢查 sw.js 有沒有變。新版的檔案全部存好才換過去(中途斷線就先用舊版,下次再接著下載缺的),
     換過去以後頁面會跳「第幾版好了」(pwa.js 送 'ver' 來問這裡是第幾版,比頁面新就跳);再點任何一頁就是新版。
     上一版的快取多留一輪,正在開的舊頁面才不會缺檔。 */
const CACHE = 'langstudy-v18';
const PREFIX = 'langstudy-';
const num = k => +k.slice(PREFIX.length + 1) || 0;   /* langstudy-v12 → 12 */
const ASSETS = [
  './', 'index.html', '日文.html', '出處與授權.html', '日文假名.html', '日文出示卡.html', '日文數字.html', '日文文法.html', '日文日記.html', '日文漢字.html',
  '日文紀錄.html', '日文級數.html', '日文複習.html', '日文角色扮演.html', '日文課.html', '日文講義.html', '版本紀錄.html', 'manifest.json', 'lock_config.js',
  'apple-touch-icon.png', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png', 'lock.js?v=18', 'prefs.js?v=18',
  'icons.js?v=18', 'cars.js?v=18', 'jp_dict.js?v=18', 'jp_core.js?v=18', 'jp_store.js?v=18', 'jp_lessons.js?v=18',
  'versions.js?v=18', 'pwa.js?v=18', 'neko.css?v=18', 'lang.css?v=18', 'pages.css?v=18', 'art.js?v=18', 'jp_accent.js?v=18',
  'jp_conj.js?v=18', 'jp_num.js?v=18', 'jp_diary.js?v=18', 'jp_grammar.js?v=18', 'jp_grammar_n3.js?v=18', 'jp_kanji.js?v=18',
  'jp_kana.js?v=18', 'jp_sound.js?v=18', 'jp_bank.js?v=18', 'jp_quiz.js?v=18', 'jp_ui.js?v=18', 'jp_voice.js?v=18',
  'jp_gram.js?v=18', 'jp_kogi.js?v=18', 'jp_kogi_n5.js?v=18', 'jp_kogi_n4.js?v=18', 'jp_kogi_n3.js?v=18', 'jp_test.js?v=18',
  'jp_test_n5.js?v=18', 'jp_test_n4.js?v=18', 'jp_test_n3.js?v=18', 'jp_level.js?v=18', 'pg_home.js?v=18', 'pg_sound.js?v=18',
  'pg_kana.js?v=18', 'jp_cards.js?v=18', 'pg_cards.js?v=18', 'pg_num.js?v=18', 'gram.css?v=18', 'pg_grammar.js?v=18',
  'pg_diary.js?v=18', 'pg_kanji.js?v=18', 'pg_log.js?v=18', 'jp_test_tips.js?v=18', 'test.css?v=18', 'pg_exam.js?v=18',
  'pg_level.js?v=18', 'pg_review.js?v=18', 'pg_role.js?v=18', 'jp_kogifig.js?v=18', 'jp_lesson.js?v=18', 'kogi.css?v=18',
  'pg_kogi.js?v=18', 'pg_ver.js?v=18'
];
/* 頁面要是這一版的才收(裡面的檔案網址有這一版的 ?v=):剛上線的幾分鐘,有的地方還會拿到舊頁面,收了就變成「新程式配舊頁面」 */
function get(c, u) {
  const q = new Request(u, { cache: 'no-cache' });
  if (u !== './' && !/\.html$/.test(u)) return c.add(q);
  return fetch(q).then(r => {
    if (!r.ok) throw new Error('抓不到 ' + u);
    const keep = r.clone();
    return r.text().then(t => { if (t.indexOf('?v=' + num(CACHE)) < 0) throw new Error('還是舊的頁面 ' + u); return c.put(u, keep); });
  });
}
function fill(c) {
  return Promise.allSettled(ASSETS.map(u => c.match(u).then(hit => hit || get(c, u))));
}
self.addEventListener('install', e => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(fill).then(r => {
    if (r.some(x => x.status === 'rejected')) throw new Error('還有檔案沒存好,下次打開再接著下載');
    /* 存好的那一瞬間,頁面如果剛好送東西給舊版,瀏覽器會把正要結束的舊版叫回來,新版就得等它閒滿 30 秒才換過去、才跳通知。
       過 2.5 秒頁面安靜下來了,再催一次(瀏覽器只理存好以後的第一次催,所以不要太早) */
    setTimeout(() => self.skipWaiting(), 2500);
  }));
});
self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys => {
      const mine = keys.filter(k => k.indexOf(PREFIX) === 0 && k !== CACHE), last = Math.max(0, ...mine.map(num).filter(n => n < num(CACHE)));
      return Promise.all(mine.filter(k => num(k) !== last).map(k => caches.delete(k)));
    }).then(() => self.clients.claim())
  );
});
/* 頁面送來 'heal':快取被別人刪掉或缺檔時補回來(有網路才補得到);'ver':回答這裡是第幾版 */
self.addEventListener('message', e => {
  const t = e.data && e.data.type;
  if (t === 'heal') e.waitUntil(caches.open(CACHE).then(fill));
  if (t === 'ver' && e.ports[0]) e.ports[0].postMessage(num(CACHE));
});
const mine = (req, o) => caches.open(CACHE).then(c => c.match(req, o));
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  const isHTML = req.mode === 'navigate' || (req.headers.get('accept') || '').includes('text/html');
  if (isHTML) {
    /* 日文課.html?id=… 用不看 ? 後面的那一份(同一個頁面);沒存過又沒網路就回首頁 */
    e.respondWith(mine(req, { ignoreSearch: true }).then(hit => hit || fetch(req).catch(() => mine('index.html').then(x => x || Response.error()))));
    return;
  }
  if (/\/lock_config\.js$/.test(url.pathname)) {
    const net = fetch(req.url, { cache: 'no-cache' }).then(res => {
      if (!res.ok) return res;
      const copy = res.clone();
      return caches.open(CACHE).then(c => c.put(req, copy)).then(() => res);
    });
    e.waitUntil(net.catch(() => {}));
    e.respondWith(mine(req).then(hit => hit || net));
    return;
  }
  /* 完全一樣的網址(含 ?v=)才算;上一版留著的也找得到。都沒有就上網;沒網路時拿不看 ?v= 的頂著用 */
  e.respondWith(caches.match(req).then(hit => hit || fetch(req).catch(() => caches.match(req, { ignoreSearch: true }).then(x => x || Response.error()))));
});
