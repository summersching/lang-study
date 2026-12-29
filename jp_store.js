/* jp_store.js — 日文的學習紀錄(單一來源)· v1(2026-12-23)
   ------------------------------------------------------------------
   每天做了幾題、錯題本和單字本的複習排程、連續天數、每天目標、備份、給「我的基地」卡片看的摘要。
   複習排程:答錯 → 隔 1 天再考;之後每答對一次,間隔變成 3、7、14 天;14 天那次也答對就「熟了」。又答錯就回到 1 天。
             還沒到期就先練:答對不會提早跳級,答錯會回到 1 天。
   連續天數:漏掉一天不歸零,連續兩天沒練才重算(壓力太大反而學不久)。
   題目代號:q:課程:題號(課程測驗)· w:字典鍵(單字)· n:種類:值(數字聽力)· d:日記:題號(旅行日記)· g:文法點:題號 · c:詞:形(變化)· k: s:(五十音、發音)· h:章:題號(講義)· t:回:題號(模擬小測)
   儲存(全部在手機裡,不上傳):
     lang_jp_log   { 日期: { q 題數, ok 答對, n 新學單字數, k: { 種類: [題數, 答對] } } }
     lang_jp_srs   { 代號: { a 加入日, b 連續答對幾次, d 下次日期, w 答錯次數, r 答對次數, l 最後一次, m 1=熟了 } }
     lang_jp_star  { 字典鍵: 加入日 }(單字本)
     lang_jp_goal  每天目標題數(每天的份量在 ST.PLAN:一輪最多複習幾題、新單字幾個、數字聽力幾題、文法幾個)
     lang_card     給我的基地卡片的摘要 { v 版本, d 哪一天存的, q 那天做了幾題, g 每天目標, s 連續天數, l 最後練習日, dl { 日期: 那天到期幾題 } }
                   (存日期而不是存「還剩幾題」,隔天才打開我的基地也算得對)
     lang_ver      看過第幾版的版本紀錄(versions.js 用;不放進備份檔)
   開發工具(Node)也能載入:只用到日期和排程的部分。 */
(function (root) {
  'use strict';
  var GAP = [1, 3, 7, 14], GOALS = [[20, '5 分鐘'], [45, '15 分鐘'], [90, '30 分鐘']];
  var PLAN = { 20: [10, 5, 3, 1], 45: [25, 8, 6, 1], 90: [50, 12, 10, 2] };
  var MEM = {};   /* 瀏覽器不給存(無痕模式)時先放這裡,至少這次能用 */
  function get(k) { try { var v = root.localStorage.getItem(k); return v == null && MEM[k] != null ? MEM[k] : v; } catch (e) { return MEM[k] == null ? null : MEM[k]; } }
  function set(k, v) { MEM[k] = v; try { root.localStorage.setItem(k, v); } catch (e) {} }
  function read(k) { try { var v = JSON.parse(get(k)); return v && typeof v === 'object' && !Array.isArray(v) ? v : {}; } catch (e) { return {}; } }
  function write(k, o) { set(k, JSON.stringify(o)); }

  /* ---- 日期(手機當地時間) ---- */
  function p2(n) { return (n < 10 ? '0' : '') + n; }
  function ymd(d) { return d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate()); }
  function today() { return ymd(API.now()); }
  function addDays(s, n) { var a = s.split('-'); return ymd(new Date(+a[0], a[1] - 1, +a[2] + n)); }
  function diff(a, b) { var x = a.split('-'), y = b.split('-'); return Math.round((Date.UTC(+y[0], y[1] - 1, +y[2]) - Date.UTC(+x[0], x[1] - 1, +x[2])) / 864e5); }
  function when(d) { var n = diff(today(), d); return n < 0 ? '該複習了' : n === 0 ? '今天' : n === 1 ? '明天' : n + ' 天後'; }

  /* ---- 每天的紀錄 ---- */
  function log() { return read('lang_jp_log'); }
  function rec(L) { var t = today(); return L[t] || (L[t] = { q: 0, ok: 0, n: 0, k: {} }); }
  function add(kind, ok) {
    var L = log(), x = rec(L); x.q++; if (ok) x.ok++;
    x.k = x.k || {}; var y = x.k[kind] || (x.k[kind] = [0, 0]); y[0]++; if (ok) y[1]++;
    write('lang_jp_log', L); card();
  }
  function addNew(n) { var L = log(), x = rec(L); x.n = (x.n || 0) + n; write('lang_jp_log', L); card(); }
  function day(d) { return log()[d || today()] || { q: 0, ok: 0, n: 0, k: {} }; }
  function active(x) { return !!(x && (x.q > 0 || x.n > 0)); }
  function streak() {
    var L = log(), t = today(), n = 0, miss = 0, d = t, total = 0;
    Object.keys(L).forEach(function (k) { if (active(L[k])) total++; });
    if (!active(L[d])) d = addDays(d, -1);           /* 今天還沒練:從昨天往回數 */
    while (miss < 2) { if (active(L[d])) { n++; miss = 0; } else miss++; d = addDays(d, -1); }
    return { n: n, total: total, today: active(L[t]) };
  }
  function goal() { var g = parseInt(get('lang_jp_goal'), 10); return GOALS.some(function (x) { return x[0] === g; }) ? g : GOALS[0][0]; }
  function setGoal(n) { set('lang_jp_goal', String(n)); card(); }

  /* ---- 複習排程 ---- */
  function srs() { return read('lang_jp_srs'); }
  function mark(id, ok) {
    var S = srs(), x = S[id], t = today();
    if (!ok) {
      if (!x) x = S[id] = { a: t, b: 0, w: 0, r: 0 };
      x.w = (x.w || 0) + 1; x.b = 0; x.d = addDays(t, GAP[0]); delete x.m;
    } else if (x) {
      x.r = (x.r || 0) + 1;
      if (!x.m && x.d <= t) { x.b = (x.b || 0) + 1; if (x.b >= GAP.length) { x.m = 1; x.d = ''; } else x.d = addDays(t, GAP[x.b]); }
    }
    if (x) { x.l = t; write('lang_jp_srs', S); card(); }
    return x || null;
  }
  /* 新學的單字、加進單字本的單字:從「隔 1 天」開始排 */
  function learn(id) { var S = srs(), t = today(); if (S[id]) return S[id]; S[id] = { a: t, b: 0, d: addDays(t, GAP[0]), w: 0, r: 0, l: t }; write('lang_jp_srs', S); card(); return S[id]; }
  function drop(id) { var S = srs(); if (S[id]) { delete S[id]; write('lang_jp_srs', S); card(); } }
  function due() { var S = srs(), t = today(); return Object.keys(S).filter(function (k) { return !S[k].m && S[k].d && S[k].d <= t; }).sort(function (a, b) { return S[a].d < S[b].d ? -1 : S[a].d > S[b].d ? 1 : (S[b].w || 0) - (S[a].w || 0); }); }
  /* 錯題本:答錯過、還沒熟的 */
  function wrong() { var S = srs(); return Object.keys(S).filter(function (k) { return S[k].w > 0 && !S[k].m; }).sort(function (a, b) { return S[a].d < S[b].d ? -1 : S[a].d > S[b].d ? 1 : 0; }); }

  /* ---- 單字本 ---- */
  function stars() { var S = read('lang_jp_star'); return Object.keys(S).sort(function (a, b) { return S[a] < S[b] ? 1 : S[a] > S[b] ? -1 : 0; }); }
  function starred(k) { return !!read('lang_jp_star')[k]; }
  function star(k, on) {
    var S = read('lang_jp_star');
    if (on) { S[k] = S[k] || today(); write('lang_jp_star', S); learn('w:' + k); }
    else { delete S[k]; write('lang_jp_star', S); var x = srs()['w:' + k]; if (x && !x.w && !x.r) drop('w:' + k); }
  }

  /* ---- 給「我的基地」卡片的摘要(同一個網域,考照那邊讀得到) ---- */
  function card() {
    var S = srs(), L = log(), ds = Object.keys(L).filter(function (k) { return active(L[k]); }).sort(), dl = {};
    Object.keys(S).forEach(function (k) { if (!S[k].m && S[k].d) dl[S[k].d] = (dl[S[k].d] || 0) + 1; });
    var o = { v: 1, d: today(), q: day().q, g: goal(), s: streak().n, l: ds[ds.length - 1] || '', dl: dl };
    set('lang_card', JSON.stringify(o)); return o;
  }

  /* ---- 備份:只有語言學習自己的紀錄(lang_ 開頭),不含密碼、不含考照的紀錄 ---- */
  var KEY = /^lang_[a-z0-9_]{1,40}$/, SKIP = { lang_card: 1, lang_ver: 1 };
  var OBJ = { lang_jp_log: 1, lang_jp_srs: 1, lang_jp_star: 1, lang_jp_prog: 1, lang_jp_diary: 1, lang_jp_num: 1, lang_jp_role: 1, lang_jp_kana: 1, lang_jp_cards: 1, lang_jp_gram: 1, lang_jp_kogi: 1, lang_jp_test: 1, lang_jp_trun: 1 };
  function backup() {
    var o = {};
    try { for (var i = 0; i < root.localStorage.length; i++) { var k = root.localStorage.key(i); if (KEY.test(k) && !SKIP[k]) o[k] = root.localStorage.getItem(k); } } catch (e) { o = {}; }
    return { app: 'langstudy', v: 1, at: today(), data: o };
  }
  /* 備份檔可能是別人傳來的:只留數字、是否、不含網頁標籤的短文字,其他丟掉 */
  function clean(o, deep) {
    if (typeof o === 'number') return isFinite(o) ? o : 0;
    if (typeof o === 'boolean') return o;
    if (typeof o === 'string') return o.replace(/[<>"'`\u0000-\u0008]/g, '').slice(0, 300);
    if (!o || typeof o !== 'object' || (deep || 0) > 4) return undefined;
    if (Array.isArray(o)) return o.slice(0, 200).map(function (v) { return clean(v, (deep || 0) + 1); }).filter(function (v) { return v !== undefined; });
    var r = {}; Object.keys(o).forEach(function (k) { if (k === '__proto__' || k === 'constructor' || k === 'prototype' || /[<>"'`]/.test(k)) return; var v = clean(o[k], (deep || 0) + 1); if (v !== undefined) r[k] = v; }); return r;
  }
  /* 兩份成績合在一起:次數、最高分、日期都取比較大(比較晚)的 */
  function top(p, q) {
    if (!p || !q || typeof p !== 'object' || typeof q !== 'object') return p;
    var r = Object.assign({}, p); Object.keys(q).forEach(function (f) { if (r[f] == null || (typeof r[f] === typeof q[f] && q[f] > r[f])) r[f] = q[f]; }); return r;
  }
  var TOP = { lang_jp_num: 1, lang_jp_role: 1, lang_jp_kana: 1, lang_jp_diary: 1, lang_jp_gram: 1, lang_jp_kogi: 1, lang_jp_test: 1 };
  function better(k, a, b) {   /* 合併同一種紀錄:a 手機上的、b 備份檔的 */
    var r = {}; [a, b].forEach(function (o) { Object.keys(o).forEach(function (x) { r[x] = 1; }); });
    Object.keys(r).forEach(function (x) {
      var p = a[x], q = b[x];
      if (p == null || q == null) { r[x] = p == null ? q : p; return; }
      if (k === 'lang_jp_log') r[x] = (q.q || 0) > (p.q || 0) ? q : p;                     /* 同一天:題數多的那份 */
      else if (k === 'lang_jp_srs') r[x] = (q.l || '') > (p.l || '') ? q : p;              /* 同一題:比較新的那份 */
      else if (k === 'lang_jp_star') r[x] = p < q ? p : q;
      else if (k === 'lang_jp_prog') { r[x] = { s: Object.assign({}, q.s, p.s) }; ['best', 'tot', 'last', 'gb', 'gt'].forEach(function (f) { var m = Math.max(p[f] || 0, q[f] || 0); if (m) r[x][f] = m; }); var st = p.stamp || q.stamp; if (st) r[x].stamp = st; }
      else if (k === 'lang_jp_cards') r[x] = Object.assign({}, q, p);                      /* 出示卡:手機上已經填的為準 */
      else r[x] = TOP[k] ? top(p, q) : p;
    });
    return r;
  }
  /* text:備份檔內容;mode:'merge' 合併(預設)/ 'replace' 整個換成備份檔的。回傳 { ok, msg, n } */
  function restore(text, mode) {
    var o; text = String(text == null ? '' : text).trim();
    if (!text) return { ok: false, msg: '沒有內容' };
    if (text.length > 4e6) return { ok: false, msg: '檔案太大,不像是備份檔' };
    try { o = JSON.parse(text); } catch (e) { return { ok: false, msg: '讀不懂這個檔案,可能沒有複製完整' }; }
    if (!o || o.app !== 'langstudy' || !o.data || typeof o.data !== 'object') return { ok: false, msg: '這不是語言學習的備份檔' };
    var keys = Object.keys(o.data).filter(function (k) { return KEY.test(k) && !SKIP[k] && typeof o.data[k] === 'string'; }), out = {};
    for (var i = 0; i < keys.length; i++) {
      var k = keys[i], v = o.data[k];
      if (OBJ[k] || /^\s*\{/.test(v)) {   /* 物件(包括以後新增的紀錄):解開來檢查;其他是短文字的設定 */
        var x; try { x = JSON.parse(v); } catch (e) { return { ok: false, msg: '備份檔有一部分壞掉了' }; }
        if (!x || typeof x !== 'object' || Array.isArray(x)) return { ok: false, msg: '備份檔有一部分壞掉了' };
        x = clean(x); out[k] = JSON.stringify(mode === 'replace' ? x : better(k, read(k), x));
      } else out[k] = clean(v);
    }
    if (!keys.length) return { ok: false, msg: '備份檔裡沒有學習紀錄' };
    if (mode === 'replace') { var seen = get('lang_ver'); wipe(); if (seen != null) set('lang_ver', seen); }   /* 看過第幾版的紀錄是這支手機自己的 */
    keys.forEach(function (k) { set(k, out[k]); });
    card();
    return { ok: true, n: keys.length, at: String(o.at || '').slice(0, 10), msg: '完成' };
  }
  function wipe() { var ks = []; try { for (var i = 0; i < root.localStorage.length; i++) { var k = root.localStorage.key(i); if (KEY.test(k)) ks.push(k); } ks.forEach(function (k) { root.localStorage.removeItem(k); }); } catch (e) {} MEM = {}; }

  var API = { now: function () { return new Date(); }, today: today, ymd: ymd, addDays: addDays, diff: diff, when: when, GAP: GAP, GOALS: GOALS, PLAN: PLAN,
    log: log, add: add, addNew: addNew, day: day, streak: streak, goal: goal, setGoal: setGoal,
    srs: srs, mark: mark, learn: learn, drop: drop, due: due, wrong: wrong, stars: stars, starred: starred, star: star,
    card: card, backup: backup, restore: restore, wipe: wipe, read: read, write: write, get: get, set: set };
  root.ST = API;
})(typeof window !== 'undefined' ? window : globalThis);
