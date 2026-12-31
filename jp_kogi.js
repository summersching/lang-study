/* jp_kogi.js — 日文講義的共用程式:找章節、出題、進度、講義單字 · v1(2026-12-27)
   ------------------------------------------------------------------
   內容分書放在 jp_kogi_n5.js、jp_kogi_n4.js、jp_kogi_n3.js,每個檔案用 KOGI.add([章, 章…], { 字典鍵: [例句, 中文] }) 加進來(後面那個是同一章找不到例句的單字);畫面在 pg_kogi.js,講義才有的圖在 jp_kogifig.js。
   和文法區的分工:文法區是「查」的(一點一頁),講義是「讀」的(一章一個主題,把單字、文法、會話、短文放在一起)。
   文法的說明不重寫:區塊 ['g', 文法點代號] 會把 jp_grammar.js 那一點的一句話、公式、例句拉進來,改一個地方兩邊一起變。

   一章的格式:
     { id 代號(n501 = 第 1 章、n411 = 第 11 章;只用小寫字母和數字), lv 級數, no 第幾章(整套連號), t 標題, jp 日文標題(標記), c 主色, tm 大約幾分鐘, d 一句話介紹,
       goal [學完會什麼],
       open { s 場景, l [[誰, 日文, 中文]…], f 會話後 ふく先生 說的話 },
       sec [ { h 小節標題, b [區塊…] } ],
       voc [ { t 分組名稱, w '一串日文標記(一個詞一個空格)', eg [[日文, 中文]…], n 補充 } ],
       use [ { s 情境, h 提示, a 答案, z 中文, alt [[日文, 中文]] } ],
       read { t 標題(標記), i 一句說明, p [[日文, 中文, 1=另起一段]…], q [[問題, 答案, 線索]…](先想再點開) },
       key [重點…], self [[問, 答]…], quiz [題目…](格式同課程測驗) }
   區塊:['p', 內文] · ['g', 文法點代號, 要放哪幾句例句(預設 [0, 1]), 這一章另外加的例句[[日文, 中文]…]] · ['gx', 文法點代號, 第幾張圖] · ['x', 圖解物件(同 UI.extra)]
         ['eg', [[日文, 中文]…]] · ['ng', [[日文, 為什麼錯]…]] · ['tip', 標題, 內文, [例句]] · ['mn', 口訣, 說明] · ['link', 網址, 文字]
   KOGI.chs() 全部的章 · KOGI.find(代號) · KOGI.href(代號) · KOGI.q('h:n501:a') 做出一題 · KOGI.qs(章) 章末測驗
   KOGI.state(代號) 0 沒看過 / 1 讀過 / 2 過關 · KOGI.done(級數) { n 過關, t 全部, s 讀過 } · KOGI.next() 接著讀哪一章
   KOGI.words() 講義的單字(題庫用;例句依序找:同一章 → 另外寫的 → 其他章和文法區)· KOGI.keys(章) 這一章的單字(字典鍵)
   KOGI.BOOKS 每一級一本:lv、t 書名、z 介紹、c 顏色、route 路線(級數地圖一站一站的順序;「今天的練習」的新單字也照這個順序出)
     站的寫法:'k' 五十音 · 'h:章代號' 講義 · 'l:課程代號' 情境課 · 'g:站名:文法,文法…' 還沒有講義、只有文法的站 · 't' 這一級的模擬小測
     規則:這一級的每個文法點都要在其中一站(check_jp.js 會檢查);還沒寫講義的級數先用 'g:…',寫好以後換成 'h:n411' 這樣
   進度存 lang_jp_kogi { 章: { s 讀過, b 最高分, t 那次幾題, n 考過幾次, l 最後一天 } } */
(function (root) {
  'use strict';
  var KEY = 'lang_jp_kogi', CH = [], IX = {}, EG = {}, WORDS = null;
  var BOOKS = [
    { lv: 'N5', t: '第一本 N5', z: '從「我是誰」到「昨天做了什麼」', c: 'green',
      route: ['k', 'h:n501', 'h:n502', 'l:konbini', 'h:n503', 'l:eki', 'h:n504', 'h:n505', 'l:michi', 'h:n506', 'l:resto', 'h:n507', 'l:hotel', 'h:n508', 'h:n509', 'l:shop', 'h:n510', 't'] },
    { lv: 'N4', t: '第二本 N4', z: '會、如果、幫我、好像、敬語', c: 'orange',
      route: ['h:n411', 'h:n412', 'l:kusuri', 'h:n413', 'h:n414', 'h:n415', 'l:onsen', 'h:n416', 'h:n417', 'h:n418', 'l:kuko', 'h:n419', 'h:n420', 't'] },
    { lv: 'N3', t: '第三本 N3', z: '把話說得更準、更像大人', c: 'purple',
      route: ['h:n321', 'h:n322', 'h:n323', 'h:n324', 'h:n325', 'h:n326', 'h:n327', 'h:n328', 'h:n329', 'h:n330', 't'] }
  ];
  function add(list, eg) { list.forEach(function (c) { IX[c.id] = c; CH.push(c); }); for (var k in eg || {}) EG[k] = eg[k]; WORDS = null; }
  function chs(lv) { return lv ? CH.filter(function (c) { return c.lv === lv; }) : CH; }
  function find(id) { return IX[id] || null; }
  function href(id, at) { return '日文講義.html?c=' + encodeURIComponent(id) + (at ? '#' + at : ''); }

  /* ================= 題目 ================= */
  function q(code) {
    var a = String(code).split(':'), c = find(a[1]), i, k, o;
    if (!c) return null;
    for (i = 0; i < c.quiz.length; i++) if (c.quiz[i].id === a[2]) {
      o = {}; for (k in c.quiz[i]) o[k] = c.quiz[i][k];
      o.id = 'h:' + c.id + ':' + a[2]; o.kind = 'h'; o.label = o.q; return o;
    }
    return null;
  }
  function qs(c) { return c.quiz.map(function (x) { return q('h:' + c.id + ':' + x.id); }); }

  /* ================= 進度 ================= */
  function need(t) { return Math.ceil(t * .8); }   /* 八成就過關 */
  function log() { return root.ST ? root.ST.read(KEY) : {}; }
  function state(id) { var x = log()[id], c = find(id); return !x ? 0 : c && x.b >= need(c.quiz.length) ? 2 : 1; }
  function done(lv) { var n = 0, s = 0, a = chs(lv); a.forEach(function (c) { var v = state(c.id); if (v > 0) s++; if (v > 1) n++; }); return { n: n, t: a.length, s: s }; }
  /* 接著讀哪一章:上次打開的那一章還沒過關就是它,過關了往後找;沒打開過、或後面都過關了,就從頭找第一個沒過關的 */
  var AT = 'lang_jp_kogi_at'; function ls() { return root.JP && root.JP.LS; }
  function next() {
    var un = CH.filter(function (c) { return state(c.id) < 2; }), at = ls() ? find(ls().get(AT)) : null, i = at ? CH.indexOf(at) : 0;
    return un.filter(function (c) { return CH.indexOf(c) >= i; })[0] || un[0] || null;
  }
  function edit(id, fn) { var L = log(), x = L[id] || { b: 0, n: 0 }; fn(x); L[id] = x; root.ST.write(KEY, L); }
  function seen(id) { if (ls()) ls().set(AT, id); if (!(log()[id] || {}).s) edit(id, function (x) { x.s = 1; }); }
  function save(id, ok, t) { edit(id, function (x) { x.b = Math.max(x.b || 0, ok); x.t = t; x.n = (x.n || 0) + 1; x.l = root.ST.today(); x.s = 1; }); }

  /* ================= 這一章所有的例句(找單字的例句、「聽這一章」都用它)================= */
  function gramEg(b) { var p = root.GRAM && root.GRAM.find(b[1]); return p ? (b[2] || [0, 1]).map(function (i) { return p.eg[i]; }).filter(Boolean).concat(b[3] || []) : []; }
  function lines(c) {
    var a = [];
    (c.open ? c.open.l : []).forEach(function (l) { a.push([l[1], l[2]]); });
    c.sec.forEach(function (s) { s.b.forEach(function (b) { if (b[0] === 'eg') b[1].forEach(function (e) { a.push(e); }); if (b[0] === 'g') gramEg(b).forEach(function (e) { a.push(e); }); if (b[0] === 'tip') (b[3] || []).forEach(function (e) { a.push(e); }); }); });
    (c.voc || []).forEach(function (v) { (v.eg || []).forEach(function (e) { a.push(e); }); });
    (c.read ? c.read.p : []).forEach(function (e) { a.push(e); });
    return a;
  }

  /* ================= 講義的單字 ================= */
  function tokens(m) { return root.JP.parse(m).filter(function (t) { return t.t === 'w'; }); }
  function keys(c) { var a = []; (c.voc || []).forEach(function (v) { v.w.trim().split(/\s+/).forEach(function (m) { var k = tokens(m)[0].k; if (a.indexOf(k) < 0) a.push(k); }); }); return a; }
  /* 例句要用到的時候才找(首頁一打開只要知道有哪些字):同一章的短句 → 另外寫的 → 同一章的長句 → 其他章和文法區最短的一句 */
  var LN = {}, MORE = null;
  function sort(a) { return a.filter(function (e) { return !/→|___/.test(e[0]); }).map(function (e) { return { e: e, k: tokens(e[0]).map(function (t) { return t.k; }) }; }).sort(function (x, y) { return x.k.length - y.k.length; }); }
  function pick(L, k, max) { var x = L.filter(function (x) { return x.k.length > 1 && x.k.length <= max && x.k.indexOf(k) >= 0; })[0]; return x && x.e; }
  function other(k) {
    if (!MORE) { MORE = []; CH.forEach(function (c) { MORE = MORE.concat(lines(c)); }); if (root.GRAM) root.GRAM.pts().forEach(function (p) { MORE = MORE.concat(p.eg); }); MORE = sort(MORE); }
    return pick(MORE, k, 99);
  }
  function egOf(c, k) { var L = LN[c.id] || (LN[c.id] = sort(lines(c))); return pick(L, k, 9) || EG[k] || pick(L, k, 99) || other(k) || ['', '']; }
  function words() {
    if (WORDS) return WORDS;
    WORDS = []; var got = {};
    CH.forEach(function (c) {
      (c.voc || []).forEach(function (v) {
        v.w.trim().split(/\s+/).forEach(function (m) {
          var t = tokens(m)[0]; if (got[t.k]) return; got[t.k] = 1; var e = null, w = { k: t.k, m: m, from: '講義第 ' + c.no + ' 章 ' + c.t, href: href(c.id, 'voc') };
          ['eg', 'z'].forEach(function (n, i) { Object.defineProperty(w, n, { enumerable: true, get: function () { e = e || egOf(c, t.k); return e[i]; } }); });
          WORDS.push(w);
        });
      });
    });
    return WORDS;
  }

  root.KOGI = { KEY: KEY, BOOKS: BOOKS, add: add, chs: chs, find: find, href: href, q: q, qs: qs, need: need, state: state, done: done, next: next, seen: seen, save: save, gramEg: gramEg, lines: lines, words: words, keys: keys, EG: EG };
})(typeof window !== 'undefined' ? window : globalThis);
