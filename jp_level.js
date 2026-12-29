/* jp_level.js — 級數地圖的共用程式:一站一站的狀態、這條線走了幾 % · v1(2026-12-28)
   ------------------------------------------------------------------
   路線(哪些站、什麼順序)寫在 jp_kogi.js 的 KOGI.BOOKS[].route;畫面在 pg_level.js,首頁的磚塊也用它。
   LV.all() 有路線的級數 · LV.book(級數) 這一級的資料 · LV.now() 現在走到哪一條線(第一條還沒走完的)
   LV.stops(級數) [{ c 代號, ty 種類, no 第幾站, t 站名, k 這一站是什麼, d 一句話, href, s 0 還沒到 / 1 走到一半 / 2 過站, g [文法點], w [單字的字典鍵], lc 顏色 }]
     過站的條件:五十音 = 平假名、片假名小考都到 8 分 · 講義 = 章末測驗過關 · 情境課 = 做完測驗蓋了章 · 只有文法的站 = 文法點全部過關 · 模擬小測 = 三回都過
   LV.here(級數) 下一個要去的站(都過了就是 null)
   LV.rows(級數) [[名稱, 做完幾個, 全部幾個, 單位, 網址]…] · LV.pct(級數) 每一項完成幾成,再平均
   LV.left(級數) { w 這條線還沒學的單字, g 還沒過關的文法 } · LV.days(級數, 目標題數) { w 單字要幾天, g 文法要幾天 } */
(function (root) {
  'use strict';
  function lessons() { return typeof JPLESSONS !== 'undefined' ? JPLESSONS : []; }
  function all() { return root.KOGI.BOOKS.filter(function (b) { return b.route.length; }); }
  function book(lv) { return all().filter(function (b) { return b.lv === lv; })[0] || all()[0]; }
  function lesson(id) { return lessons().filter(function (l) { return l.id === id; })[0]; }
  function inLv(p, lv) { return p.lv === lv || (lv === 'N5' && p.lv === '入門'); }
  function pts(lv) { return root.GRAM.pts().filter(function (p) { return inLv(p, lv); }); }

  function kana() {
    var K = root.ST.read('lang_jp_kana');
    function b(x) { return (K['quiz:' + x] || {}).b || 0; }
    return b('h') >= 8 && b('k') >= 8 ? 2 : Object.keys(K).some(function (k) { return k !== 'quiz:j'; }) ? 1 : 0;
  }
  function gramOf(c) { var a = []; c.sec.forEach(function (s) { s.b.forEach(function (b) { if (b[0] === 'g' && a.indexOf(b[1]) < 0) a.push(b[1]); }); }); return a; }
  function stop(code, lv) {
    var a = code.split(':'), o = { c: code, ty: a[0], s: 0, g: [], w: [], d: '' }, x, d;
    if (a[0] === 'k') { o.t = '五十音'; o.k = '起點站'; o.href = '日文假名.html'; o.s = kana(); o.d = '平假名、片假名的小考都到 8 分,就能出發。'; o.lc = 'orange'; }
    else if (a[0] === 'h') { x = root.KOGI.find(a[1]); if (!x) return null; o.t = x.t; o.jp = x.jp; o.k = '講義第 ' + x.no + ' 章'; o.href = root.KOGI.href(x.id); o.s = root.KOGI.state(x.id); o.d = x.d; o.g = gramOf(x); o.lc = x.c; }
    else if (a[0] === 'l') { x = lesson(a[1]); if (!x) return null; d = root.JP.prog(x.id); o.t = x.t; o.jp = x.jp; o.k = '下車走走 · 情境課第 ' + x.no + ' 課'; o.href = '日文課.html?id=' + encodeURIComponent(x.id); o.s = d.stamp ? 2 : Object.keys(d.s || {}).length ? 1 : 0; o.d = x.goal; o.lc = x.c; }
    else if (a[0] === 'g') { o.t = a[1]; o.k = '文法'; o.g = a[2].split(','); d = o.g.map(root.GRAM.state); o.s = d.every(function (v) { return v === 2; }) ? 2 : d.some(function (v) { return v; }) ? 1 : 0; }
    else { x = root.TEST ? root.TEST.done(lv) : { n: 0, t: 0 }; if (!x.t) return null; o.t = lv + ' 模擬小測'; o.k = '終點站'; o.href = '日文級數.html?lv=' + lv.toLowerCase() + '#test'; o.d = '三回都答對七成以上,這條線就走完了。'; o.s = x.n >= x.t ? 2 : root.TEST.sets(lv).some(function (s) { return root.TEST.state(s.id); }) ? 1 : 0; o.lc = 'purple'; }
    if (o.ty === 'g') { x = o.g.filter(function (id) { return root.GRAM.state(id) < 2; })[0] || o.g[0]; o.href = root.GRAM.href(x); o.d = '點下面的文法,一個一個學。'; o.lc = ''; }
    o.w = root.BANK.stop(code);
    return o;
  }
  function stops(lv) { var n = 0; return book(lv).route.map(function (c) { return stop(c, lv); }).filter(Boolean).map(function (o) { o.no = ++n; return o; }); }
  function here(lv) { return stops(lv).filter(function (s) { return s.s < 2; })[0] || null; }

  function rows(lv) {
    var S = root.ST.srs(), ws = root.BANK.line(lv), gs = pts(lv), k = root.KOGI.done(lv), ls = lessons().filter(function (l) { return l.lv === lv; }), t = root.TEST ? root.TEST.done(lv) : { n: 0, t: 0 }, at = lv.toLowerCase();
    return [
      ['單字', ws.filter(function (x) { return S['w:' + x]; }).length, ws.length, '個', '日文複習.html'],
      ['文法', gs.filter(function (p) { return root.GRAM.state(p.id) === 2; }).length, gs.length, '點', '日文文法.html'],
      ['講義', k.n, k.t, '章', '日文講義.html#' + at],
      ['情境課', ls.filter(function (l) { return root.JP.prog(l.id).stamp; }).length, ls.length, '課', '日文.html#lessons'],
      ['模擬小測', t.n, t.t, '回', '日文級數.html?lv=' + at + '#test']
    ].filter(function (r) { return r[2]; });
  }
  function pct(lv) { var r = rows(lv); return Math.round(r.reduce(function (s, x) { return s + x[1] / x[2]; }, 0) / r.length * 100); }
  function now() { return all().filter(function (b) { return here(b.lv); })[0] || all()[all().length - 1]; }
  function left(lv) { var S = root.ST.srs(); return { w: root.BANK.line(lv).filter(function (k) { return !S['w:' + k]; }).length, g: pts(lv).filter(function (p) { return root.GRAM.state(p.id) < 2; }).length }; }
  function days(lv, goal) { var P = root.ST.PLAN[goal], l = left(lv); return { w: Math.ceil(l.w / P[1]), g: Math.ceil(l.g / P[3]) }; }

  root.LV = { all: all, book: book, now: now, stops: stops, here: here, rows: rows, pct: pct, left: left, days: days, pts: pts };
})(typeof window !== 'undefined' ? window : globalThis);
