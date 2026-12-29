/* jp_bank.js — 日文題庫:由「代號」做出一題 · v1(2026-12-23)
   ------------------------------------------------------------------
   今天的練習、錯題本、單字本都只記代號(jp_store.js),要考的時候才由這裡做出題目,內容改了題目也會跟著改。
   代號:q:課程:題目id(課程測驗)· w:字典鍵(單字,自動出題)· n:種類:值(數字聽力)· d:日記:題目id(旅行日記)· k:假名(五十音)· s:…(拼音、連音、重音,見 jp_sound.js)· g:文法點:題目id(文法,見 jp_gram.js)· c:詞:形(變化題,見 jp_conj.js)· h:章:題目id(講義,見 jp_kogi.js)· t:回:題號(模擬小測,見 jp_test.js)
   BANK.get(代號, 型) 做出一題(內容已經拿掉的回傳 null)· BANK.info(代號) 清單上顯示的類別與文字
   BANK.daily() 今日一句 · BANK.numLevel() 數字聽力出哪一級
   BANK.words() 可以學的單字(課程、日記、講義)· BANK.fresh(n) 還沒學過的 n 個(照級數地圖的路線,一站一站出)· BANK.gloss(鍵) 簡短的中文
   BANK.stop(站) 這一站的單字(站的寫法見 jp_kogi.js 的 route)· BANK.line(級數) 這條線上所有的單字(不重複)
   單字題有四型:j2z 看日文選中文 · listen 聽音選意思 · z2j 看中文選日文 · yomi 漢字選讀音;越熟越難(依複習次數換題型) */
(function (root) {
  'use strict';
  function lessons() { return typeof JPLESSONS !== 'undefined' ? JPLESSONS : []; }
  function diary() { return typeof JPDIARY !== 'undefined' ? JPDIARY : []; }
  function D() { return root.JP.dict(); }
  function find(a, id) { for (var i = 0; i < a.length; i++) if (a[i].id === id) return a[i]; return null; }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }

  /* ---- 可以學的單字 ---- */
  var W = null, WK = null;
  function words() {
    if (W) return W;
    W = []; WK = {};
    function add(w, from, href) {
      var t = root.JP.parse(w.w)[0];
      if (!t || t.t !== 'w' || !D()[t.k] || WK[t.k]) return;
      WK[t.k] = { k: t.k, m: w.w, eg: w.eg || '', z: w.z || '', from: from, href: href }; W.push(WK[t.k]);
    }
    lessons().forEach(function (L) { (L.words || []).forEach(function (w) { add(w, '第 ' + L.no + ' 課 ' + L.t, '日文課.html?id=' + encodeURIComponent(L.id) + '#words'); }); });
    diary().forEach(function (d) { (d.words || []).forEach(function (w) { add(w, '旅行日記 ' + d.no, '日文日記.html?d=' + encodeURIComponent(d.id)); }); });
    if (root.KOGI) root.KOGI.words().forEach(function (x) { if (WK[x.k] || !D()[x.k]) return; WK[x.k] = x; W.push(x); });   /* 講義的單字接在課程、日記後面 */
    return W;
  }
  function word(k) { words(); return WK[k] || null; }
  /* 新單字的順序 = 級數地圖的路線:N5 線一站一站 → N4 線 → 其他(日記)。學到哪一站,單字、講義、情境課都對得起來 */
  function key(m) { var t = root.JP.parse(m)[0]; return t && t.t === 'w' ? t.k : ''; }
  function uniq(a) { var g = {}; return a.filter(function (k) { return k && WK[k] && !g[k] && (g[k] = 1); }); }
  function stop(code) {
    var a = String(code).split(':'), x; words();
    if (a[0] === 'l') { x = find(lessons(), a[1]); return uniq((x ? x.words || [] : []).map(function (w) { return key(w.w); })); }
    if (a[0] === 'h') { x = root.KOGI && root.KOGI.find(a[1]); return x ? uniq(root.KOGI.keys(x)) : []; }
    return [];
  }
  function line(lv) { var a = []; (root.KOGI ? root.KOGI.BOOKS : []).forEach(function (b) { if (b.lv === lv) b.route.forEach(function (s) { a = a.concat(stop(s)); }); }); words(); return uniq(a); }
  var ORD = null;
  function order() { if (!ORD) { var a = []; (root.KOGI ? root.KOGI.BOOKS : []).forEach(function (b) { a = a.concat(line(b.lv)); }); ORD = uniq(a.concat(words().map(function (w) { return w.k; }))); } return ORD; }
  function fresh(n) { var S = root.ST.srs(); return order().filter(function (k) { return !S['w:' + k]; }).slice(0, n).map(function (k) { return WK[k]; }); }

  /* ---- 簡短的中文:字典有寫 s 就用 s;否則拿掉括號裡的說明、只取分號前面 ---- */
  function gloss(k) {
    var e = D()[k] || {};
    if (e.s) return e.s;
    var s = String(e.m || '').replace(/[((][^))]*[))]/g, '').split(/[;;]/)[0].replace(/^[、,\s]+|[、,\s]+$/g, '');
    return s || String(e.m || '').replace(/[()()]/g, '');
  }
  function pos(k) { return String((D()[k] || {}).p || '').split(/[・((]/)[0]; }
  function isGram(k) { return /助詞|助動詞|連體詞|感嘆詞/.test((D()[k] || {}).p || ''); }
  function kanji(s) { return String(s).match(/[㐀-鿿]/g) || []; }
  /* 兩個詞的意思太接近(會變成兩個都對)就不放在同一題 */
  function tooClose(a, b) {
    var x = gloss(a), y = gloss(b), i;
    if (x === y || x.indexOf(y) >= 0 || y.indexOf(x) >= 0) return true;
    for (i = 0; i < x.length - 1; i++) if (/[㐀-鿿]{2}/.test(x.substr(i, 2)) && y.indexOf(x.substr(i, 2)) >= 0) return true;
    var ka = kanji(a), same = kanji(b).some(function (c) { return ka.indexOf(c) >= 0; });
    return same && kanji(x).some(function (c) { return y.indexOf(c) >= 0; });
  }
  function others(k, n) {
    var p = pos(k), ws = words().map(function (w) { return w.k; }), all = Object.keys(D()).filter(function (x) { return x.indexOf(':') < 0 && ws.indexOf(x) < 0; }), out = [];
    function take(list, same) { shuffle(list).forEach(function (x) { if (out.length < n && x !== k && out.indexOf(x) < 0 && (!same || pos(x) === p) && (isGram(k) || !isGram(x)) && !tooClose(k, x) && !out.some(function (y) { return tooClose(x, y); })) out.push(x); }); }
    take(ws, true); take(all, true); take(ws, false); take(all, false);
    return out;
  }
  /* 讀音的錯誤選項:濁音 / 清音、長音、促音、拗音各改一個地方(都是學的人常犯的錯) */
  var VO = 'かがきぎくぐけげこごさざしじすずせぜそぞただちぢつづてでとどはばひびふぶへべほぼ';
  function wrongYomi(r, real) {
    var out = [], i, c, p;
    function put(x) { if (x !== r && x.length > 0 && out.indexOf(x) < 0 && real.indexOf(x) < 0) out.push(x); }
    for (i = 0; i < r.length; i++) {
      c = r.charAt(i); p = VO.indexOf(c);
      if (p >= 0 && !(c === 'つ' && i > 0)) put(r.slice(0, i) + VO.charAt(p % 2 ? p - 1 : p + 1) + r.slice(i + 1));
      if (c === 'う' && i > 0 && /[おこそとのほもよろごぞどぼぽょゅうくすつぬふむゆる]/.test(r.charAt(i - 1))) put(r.slice(0, i) + r.slice(i + 1));
      if (/[ょゅゃ]/.test(c)) put(r.slice(0, i) + { 'ょ': 'よ', 'ゅ': 'ゆ', 'ゃ': 'や' }[c] + r.slice(i + 1));
      if (c === 'っ') { put(r.slice(0, i) + 'つ' + r.slice(i + 1)); put(r.slice(0, i) + r.slice(i + 1)); }
      if (c === 'ん' && i < r.length - 1) put(r.slice(0, i) + r.slice(i + 1));
      if (/[こそとほもよろごぞどぼょ]/.test(c) && r.charAt(i + 1) !== 'う' && i === r.length - 1) put(r + 'う');
    }
    return shuffle(out);
  }

  /* ---- 單字題 ---- */
  function types(k) {
    var r = (D()[k] || {}).r || '', b = root.JP.base(k), t = ['j2z'];
    if (isGram(k)) return t;
    t.push('listen', 'z2j');
    if (r && kanji(b).length && !/[0-9A-Za-z]/.test(b) && r.length >= 3) t.push('yomi');
    return t;
  }
  function pickType(k) {
    var x = root.ST ? root.ST.srs()['w:' + k] : null, b = x ? x.b || 0 : 0, ok = types(k);
    var want = b === 0 ? ['j2z', 'listen'] : b === 1 ? ['listen', 'z2j'] : ['z2j', 'yomi', 'listen'];
    want = want.filter(function (t) { return ok.indexOf(t) >= 0; });
    return want.length ? want[Math.floor(Math.random() * want.length)] : 'j2z';
  }
  function explain(k) {
    var e = D()[k] || {}, w = word(k), m = w ? w.m : root.JP.mk(k), b = root.JP.base(k);
    return '〔' + m + '〕' + (e.r && e.r !== b ? '(' + e.r + ')' : '') + '=' + gloss(k) + '。' + (w && w.eg ? '例:〔' + w.eg + '〕' + w.z : '');
  }
  function wordQ(k, ty) {
    if (!D()[k]) return null;
    ty = ty && types(k).indexOf(ty) >= 0 ? ty : pickType(k);
    var m = word(k) ? word(k).m : root.JP.mk(k), e = D()[k], o = { id: 'w:' + k, kind: 'w', wt: ty, a: 0, ex: explain(k), label: '〔' + m + '〕\u2003' + gloss(k) }, ds;
    var sy = e.sy || root.JP.base(k);
    if (ty === 'yomi') {
      var real = Object.keys(D()).map(function (x) { return D()[x].r || ''; });
      ds = wrongYomi(e.r, real).slice(0, 3);
      if (ds.length < 3) ds = ds.concat(shuffle(real.filter(function (x) { return x && x !== e.r && ds.indexOf(x) < 0 && Math.abs(x.length - e.r.length) <= 1; })).slice(0, 3 - ds.length));
      if (ds.length < 3) return wordQ(k, 'j2z');
      o.q = '怎麼念?'; o.show = m; o.noRt = true; o.o = [e.r].concat(ds); o.sayAfter = sy;
      return o;
    }
    ds = others(k, 3);
    if (ty === 'z2j') { o.q = '「' + gloss(k) + '」的日文是?'; o.o = [m].concat(ds.map(function (x) { return word(x) ? word(x).m : root.JP.mk(x); })); o.sayAfter = sy; return o; }
    o.zh = true; o.o = [gloss(k)].concat(ds.map(gloss));
    if (ty === 'listen') { o.ty = 'listen'; o.q = '聽聽看,是什麼意思?'; o.say = sy; }
    else { o.q = '是什麼意思?'; o.show = m; o.sayAfter = sy; }
    return o;
  }

  /* ---- 由代號做出題目 ---- */
  function copy(q, x) { var r = {}, k; for (k in q) r[k] = q[k]; for (k in x) r[k] = x[k]; return r; }
  function get(id, ty) {
    id = String(id); var t = id.charAt(0), a = id.split(':'), s, q;
    if (t === 'w') return wordQ(id.slice(2), ty);
    if (t === 'n') return root.NUM ? root.NUM.q(id) : null;
    if (t === 'k') return root.KANA ? root.KANA.q(id) : null;
    if (t === 's') return root.SOUND ? root.SOUND.q(id) : null;
    if (t === 'g') return root.GRAM ? root.GRAM.q(id) : null;
    if (t === 'c') return root.CONJ ? root.CONJ.q(id) : null;
    if (t === 'h') return root.KOGI ? root.KOGI.q(id) : null;
    if (t === 't') return root.TEST ? root.TEST.q(id) : null;
    if (t === 'q' || t === 'd') {
      s = find(t === 'q' ? lessons() : diary(), a[1]); q = s && (find(s.quiz || [], a[2]) || (s.gram && find(s.gram.quiz, a[2])));
      return q ? copy(q, { id: id, kind: t, label: q.q }) : null;
    }
    return null;
  }
  /* ---- 今日一句:從句型例句、單字例句、生活情境的答案裡,每天換一句(同一天打開都是同一句)。
     對話裡的句子常要看前後文才懂(例:五つも?),不用;太短的也不用 ---- */
  function daily() {
    var pool = [];
    lessons().forEach(function (L) {
      var u = '日文課.html?id=' + encodeURIComponent(L.id);
      function put(j, z, at, from) { if (j.indexOf('→') < 0 && root.JP.parse(j).filter(function (t) { return t.t === 'w'; }).length >= 3) pool.push({ j: j, z: z, href: u + '#' + at, from: '第 ' + L.no + ' 課 ' + L.t + ' · ' + from }); }
      (L.pats || []).forEach(function (p) { (p.eg || []).forEach(function (e) { put(e[0], e[1], 'pats', '句型 ' + p.t); }); });
      (L.words || []).forEach(function (w) { put(w.eg, w.z, 'words', '單字'); });
      (L.gram ? L.gram.pts : []).forEach(function (p) { p.eg.forEach(function (e) { put(e[0], e[1], 'gram', '文法 ' + p.t); }); });
      (L.use || []).forEach(function (x) { put(x.a, x.z, 'use', '生活情境'); });
    });
    if (!pool.length) return null;
    var a = root.ST.today().split('-'), n = Math.floor(Date.UTC(+a[0], a[1] - 1, +a[2]) / 864e5);
    return pool[(n * 7 + 3) % pool.length];
  }
  /* 今天的練習裡,數字聽力出哪一級:同一級有兩種以上考到 8 分,就往上一級(成績由 日文數字.html 記在 lang_jp_num) */
  function numLevel() {
    var N = root.ST ? root.ST.read('lang_jp_num') : {};
    function pass(l) { return Object.keys(N).filter(function (k) { return k.split(':')[1] === String(l) && N[k] && N[k].b >= 8; }).length; }
    return pass(1) < 2 ? 1 : pass(2) < 2 ? 2 : 3;
  }
  var KIND = { q: '課程', w: '單字', n: '數字', d: '日記', k: '五十音', s: '發音', g: '文法', c: '變化', h: '講義', t: '模擬小測' };
  function info(id) { var q = get(id, 'j2z'); return q ? { k: KIND[id.charAt(0)] || '', t: q.label, q: q } : null; }

  root.BANK = { daily: daily, numLevel: numLevel, get: get, info: info, words: words, word: word, fresh: fresh, stop: stop, line: line, gloss: gloss, types: types, shuffle: shuffle, KIND: KIND };
})(typeof window !== 'undefined' ? window : globalThis);
