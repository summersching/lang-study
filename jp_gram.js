/* jp_gram.js — 文法區的共用程式:找文法點、出題、進度、公式、圖解 · v1(2026-12-25)
   ------------------------------------------------------------------
   內容在 jp_grammar.js(JPGRAM),動詞和形容詞怎麼變在 jp_conj.js(CONJ),畫面在 pg_grammar.js。
   GRAM.pts() 全部文法點(加上 ch 章、n 第幾個)· GRAM.find(代號) · GRAM.href(代號)
   GRAM.q('g:文法點:題目') 由代號做出一題(錯題本、今天的練習用)
   GRAM.done() { n 過關幾個, t 全部幾個 } · GRAM.next() 接著學哪一個 · GRAM.fresh(n) 還沒過關的前 n 個 · GRAM.today() 今天考過幾個 · GRAM.state(代號) 0 沒看過 / 1 看過 / 2 過關
   GRAM.seen(代號) · GRAM.save(代號, 答對, 題數) · GRAM.need(題數) 幾題算過關(可以錯一題)
   GRAM.intro(文法點) 一句話 + 說明 + 公式的卡片 · GRAM.formula(公式) 公式一行 · GRAM.form(字典鍵, 形) 變化後的樣子(變掉的那一截標主色)· GRAM.pic(名稱) 助詞小圖
   圖解登記在 UI.FIG(jp_ui.js 的 UI.extra 會用):train 句子火車 · four 四種時態 · dan 五段月台 · te て形分組 · fork 岔路 · forms 變化對照 · pic 小圖 · line 時間線 · sure 有幾分把握
   進度存 lang_jp_gram { 文法點: { b 最高分, t 那次幾題, n 考過幾次, l 最後一天, s 看過 } }
   小圖都是自己畫的;貓用 cars.js 的臉。 */
(function (root) {
  'use strict';
  var KEY = 'lang_jp_gram', PTS = null, IX = null;
  function Z(s) { return root.JP.zh(s); }
  function R(s) { return root.JP.rich(s); }
  function H(m) { return root.JP.html(m, { noRo: true }); }

  /* ================= 找文法點 ================= */
  function chapters() { return typeof JPGRAM !== 'undefined' ? JPGRAM : []; }
  function pts() {
    if (PTS) return PTS;
    PTS = []; IX = {};
    chapters().forEach(function (c) { c.pts.forEach(function (p) { p.ch = c; p.n = PTS.length + 1; IX[p.id] = p; PTS.push(p); }); });
    return PTS;
  }
  function find(id) { pts(); return IX[id] || null; }
  function href(id) { return '日文文法.html?p=' + encodeURIComponent(id); }
  function qs(p) { return p.quiz.map(function (x) { return q('g:' + p.id + ':' + x.id); }); }
  function q(code) {
    var a = String(code).split(':'), p = find(a[1]), i, k, o;
    if (!p) return null;
    for (i = 0; i < p.quiz.length; i++) if (p.quiz[i].id === a[2]) {
      o = {}; for (k in p.quiz[i]) o[k] = p.quiz[i][k];
      o.id = 'g:' + p.id + ':' + a[2]; o.kind = 'g'; o.label = o.q; return o;
    }
    return null;
  }

  /* ================= 進度 ================= */
  function need(t) { return Math.max(1, t - 1); }
  function log() { return root.ST ? root.ST.read(KEY) : {}; }
  function state(id) { var x = log()[id], p = find(id); return !x ? 0 : p && x.b >= need(p.quiz.length) ? 2 : 1; }
  function done() { var L = log(), n = 0; pts().forEach(function (p) { var x = L[p.id]; if (x && x.b >= need(p.quiz.length)) n++; }); return { n: n, t: pts().length }; }
  function fresh(n) { return pts().filter(function (p) { return state(p.id) < 2; }).slice(0, n); }
  function next() { return fresh(1)[0] || null; }
  /* 今天考過幾個文法點(今天的練習:一天學一個) */
  function today() { var L = log(), t = root.ST ? root.ST.today() : ''; return Object.keys(L).filter(function (k) { return L[k].l === t && find(k); }).length; }
  function edit(id, fn) { var L = log(), x = L[id] || { b: 0, n: 0 }; fn(x); L[id] = x; root.ST.write(KEY, L); }
  function seen(id) { if (!(log()[id] || {}).s) edit(id, function (x) { x.s = 1; }); }
  function save(id, ok, t) { edit(id, function (x) { x.b = Math.max(x.b || 0, ok); x.t = t; x.n = (x.n || 0) + 1; x.l = root.ST.today(); x.s = 1; }); }

  /* ================= 公式:[槽] + 日文 + …;第1類:… → … ================= */
  var LAB = /^((?:第\d類|い形容詞|な形容詞|名詞|禁止)(?:、(?:第\d類|い形容詞|な形容詞|名詞))*)(?::|(?= → ))/;
  /* 是不是可以點的日文標記(都查得到字典);「い段」「〜た」「ない・れる」這種說明用的不是 */
  function isJp(x) {
    var b = x.replace(/\{[^}]*\}/g, '').replace(/=\S+/g, '');
    if (/[㐀-鿿〜()(),、:]/.test(b) || /\S・\S/.test(b)) return false;
    var D = root.JP.dict(); return root.JP.parse(x).every(function (t) { return t.t !== 'w' || D[t.k]; });
  }
  function pieces(s) { return s.split(' + ').map(function (x) { return x.trim(); }).filter(Boolean); }
  function side(s) {
    return pieces(s).map(function (x) {
      if (/^\[.*\]$/.test(x)) return '<span class="slot">' + Z(x.slice(1, -1)) + '</span>';
      return isJp(x) ? '<span class="fix jv">' + H(x) + '</span>' : '<span class="fix fz">' + Z(x) + '</span>';
    }).join('<span class="plus">+</span>');
  }
  function formula(f) {
    var m = LAB.exec(f), rest = m ? f.slice(m[0].length).replace(/^ → /, '') : f;
    return '<div class="pfr">' + (m ? '<span class="cond">' + Z(m[1].replace(/第(\d)類/g, '第 $1 類')) + '</span>' : '') + rest.split(' → ').map(side).join('<span class="plus arw">→</span>') + '</div>';
  }

  /* 一句話 + 說明 + 公式(文法點的頁面、今天的練習共用);more 放在卡片最下面 */
  function intro(p, more) { return '<section class="card gone"><p class="g1">' + R(p.one) + '</p><p class="gb">' + R(p.b) + '</p><div class="pform"><div class="pfl">公式</div>' + p.f.map(formula).join('') + '</div>' + (more || '') + '</section>'; }

  /* ================= 變化後的樣子:變掉的那一截標主色 ================= */
  function tail(o) {
    var h = o.how;
    return h.kind === 'dan' ? h.to + (h.tail || '') : h.kind === 'te' ? h.to : h.kind === 'cut' ? h.tail : h.kind === 'adj' ? String(h.to || '').split(' ')[0] : '';
  }
  function form(k, f) {
    var o = root.CONJ.make(k, f); if (!o) return '<span class="muted">—</span>';
    var h = H(o.m), ed = tail(o), i = ed ? h.lastIndexOf(ed + '</span>') : -1;   /* 從後面找:食べた 的「た」不要標到讀音「た」 */
    if (i > 0) h = h.slice(0, i) + '<b class="ed">' + ed + '</b>' + h.slice(i + ed.length);
    return '<span class="jv">' + h + '</span>';
  }

  /* ================= 圖解 ================= */
  var ROLE = { t: ['blue', '主題'], s: ['purple', '主語'], o: ['orange', '受詞'], w: ['yellow', '時間'], l: ['green', '地點'], c: ['pink', '對象'], h: ['sky', '工具'], m: ['brown', '修飾'], v: ['red', '動詞'] };
  /* 句子火車:一節車廂是一個詞,車鉤是助詞,最後一節是動詞(或「是…」「很…」) */
  function train(x) {
    return x.rows.map(function (r) {
      var say = r.zh ? '' : r.cars.map(function (c) { return c[1] + (c[2] ? ' ' + c[2] : ''); }).join(' ');
      return '<div class="gtr' + (r.zh ? ' zht' : '') + '">' + (r.l ? '<span class="gtl">' + Z(r.l) + '</span>' : '') + '<div class="gtc">' + r.cars.map(function (c) {
        var ro = ROLE[c[0]], last = r.zh ? null : root.JP.parse(c[1]).filter(function (t) { return t.t === 'w'; }).pop();
        var lab = c[3] || (c[0] === 'v' && last && /^(です|だ|じゃない)$/.test(last.k) ? '說明' : ro[1]);
        return '<span class="gseg" style="--k:var(--c-' + ro[0] + ');--kb:var(--c-' + ro[0] + '-bg)"><span class="gcar"><small>' + Z(lab) + '</small><span class="gw' + (r.zh ? '' : ' jv') + '">' + (r.zh ? Z(c[1]) : H(c[1])) + '</span></span>' +
          (c[2] ? '<span class="gcp jv' + (c[2].indexOf('{') >= 0 ? ' gcr' : '') + '">' + H(c[2]) + '</span>' : '') + '</span>';
      }).join('') + '</div>' + (say || r.z ? '<div class="gtz">' + (r.z ? '<span class="zh">' + R(r.z) + '</span>' : '<span></span>') + (say ? root.UI.sayBtn(say, true) : '') + '</div>' : '') + '</div>';
    }).join('');
  }

  /* 四種時態 × 普通 / 禮貌 */
  function four(x) {
    var V = [['現在、以後', 'ru', 'masu'], ['否定', 'nai', 'masen'], ['過去', 'ta', 'mashita'], ['過去否定', 'nakatta', 'masend']], A = [['現在', 'p0', 'm0'], ['否定', 'p1', 'm1'], ['過去', 'p2', 'm2'], ['過去否定', 'p3', 'm3']];
    return x.w.map(function (w) {
      var k = root.JP.parse(w)[0].k, T = typeof root.CONJ.type(k) === 'number' ? V : A;
      return '<div class="tbl-wrap"><table class="tbl gf4"><thead><tr><th class="gfw jv">' + H(root.JP.mk(k)) + '</th><th>普通</th><th>禮貌</th></tr></thead><tbody>' +
        T.map(function (r) { return '<tr><th scope="row">' + r[0] + '</th><td>' + form(k, r[1]) + '</td><td>' + form(k, r[2]) + '</td></tr>'; }).join('') + '</tbody></table></div>';
    }).join('');
  }

  /* 五段月台:最後一個音從「う段」走到要的那一段 */
  var DO = ['a', 'i', 'u', 'e', 'o'], DF = { a: ['nai', 'pas', 'cau'], i: ['masu', 'tai'], u: ['ru', 'pro'], e: ['pot', 'ba', 'imp'], o: ['vol'] };
  var DH = { a: 'ない・れる・せる', i: 'ます・たい', u: '原形', e: 'る・ば', o: 'う' };
  function dan(x) {
    var C = root.CONJ, k = x.v, o = C.make(k, 'masu'), row = o.how.row, to = DO.indexOf(x.on), full = !!x.full;
    return '<ol class="gdan' + (full ? ' full' : '') + '">' + DO.map(function (d, i) {
      var on = full || i === to, path = !full && i !== 2 && i !== to && (i - 2) * (i - to) < 0;
      var fs = full ? DF[d] : [x.f && DF[d].indexOf(x.f) >= 0 ? x.f : DF[d][0]];
      return '<li class="' + (on ? 'on' : i === 2 ? 'st' : path ? 'pth' : '') + (!full && to < 2 ? ' up' : '') + '"><span class="gds">' + Z(C.DN[d]) + '</span><button class="gdk" type="button" data-say="' + row[i] + '" lang="ja" aria-label="念' + row[i] + '">' + row[i] + '</button><span class="gdw">' +
        (on ? fs.map(function (f) { return '<span class="gdf">' + form(k, f) + (full ? '<small>' + Z(C.FORMS[f].t) + '</small>' : '') + '</span>'; }).join('') : i === 2 ? '<span class="gdh">從這裡出發:<span class="jv">' + H(root.JP.mk(k)) + '</span></span>' : '<span class="gdh">' + Z(DH[d]) + '</span>') + '</span></li>';
    }).join('') + '</ol>';
  }

  /* て形分組 */
  var TG = [[['う', 'つ', 'る'], 'って', ['買う', '待つ', '乗る'], 'red'], [['む', 'ぶ', 'ぬ'], 'んで', ['飲む', '遊ぶ', '死ぬ'], 'blue'], [['く'], 'いて', ['書く'], 'green'], [['ぐ'], 'いで', ['泳ぐ'], 'purple'], [['す'], 'して', ['話す'], 'orange']];
  function te() {
    return '<div class="gte">' + TG.map(function (g) {
      return '<div class="gtg" style="--k:var(--c-' + g[3] + ');--kb:var(--c-' + g[3] + '-bg)"><div class="gth" lang="ja">' + g[0].map(function (s) { return '<i>' + s + '</i>'; }).join('') + '<span class="arw">→</span><b>' + g[1] + '</b></div>' +
        g[2].map(function (k) { return '<div class="gtx"><span class="jv">' + H(root.JP.mk(k)) + '</span><span class="arw">→</span>' + form(k, 'te') + '</div>'; }).join('') + '</div>';
    }).join('') + '</div>';
  }

  /* 岔路:一個一個問,符合就下車 */
  function fork(x) {
    return '<ol class="gfk">' + x.rows.map(function (r, i) {
      return '<li><div class="gfq">' + (i < x.rows.length - 1 ? '<i>' + (i + 1) + '</i>' : '') + '<span>' + Z(r.q) + '</span></div><div class="gfy"><span class="gyes">' + (i < x.rows.length - 1 ? '是' : '就是') + '</span><b>' + Z(r.y) + '</b><span class="gwl">' +
        r.w.map(function (k) { return '<span class="jv">' + H(root.JP.mk(k)) + '</span>'; }).join('') + '</span></div>' + (i < x.rows.length - 1 ? '<div class="gno2">不是</div>' : '') + '</li>';
    }).join('') + '</ol>';
  }

  /* 幾個詞 × 幾種形 */
  function forms(x) {
    var C = root.CONJ;
    function nm(k, f) { var v = typeof C.type(k) === 'number'; return (v ? C.FORMS[f] : C.AFORMS[f === 'ru' ? 'p0' : f]).t; }
    function cell(k, f) { return '<td>' + form(k, typeof C.type(k) !== 'number' && f === 'ru' ? 'p0' : f) + '</td>'; }
    function kind(k) { var t = C.type(k); return typeof t === 'number' ? '第 ' + t + ' 類' : t === 'i' ? 'い形容詞' : t === 'na' ? 'な形容詞' : '名詞'; }
    if (x.flip) return '<div class="tbl-wrap"><table class="tbl gfm fl"><thead><tr><th></th>' + x.w.map(function (k) { return '<th>' + Z(kind(k)) + '</th>'; }).join('') + '</tr></thead><tbody>' +
      x.f.map(function (f) { return '<tr><th scope="row">' + Z(C.FORMS[f].t) + '</th>' + x.w.map(function (k) { return cell(k, f); }).join('') + '</tr>'; }).join('') + '</tbody></table></div>';
    return '<div class="tbl-wrap"><table class="tbl gfm"><thead><tr><th></th>' + x.f.map(function (f) { return '<th>' + Z(C.FORMS[f].t) + '</th>'; }).join('') + '</tr></thead><tbody>' +
      x.w.map(function (k) { return '<tr><th scope="row">' + Z(kind(k)) + '</th>' + x.f.map(function (f) { return cell(k, f); }).join('') + '</tr>'; }).join('') + '</tbody></table></div>';
  }

  /* 小圖 + 例子 */
  function pics(x) {
    return '<div class="gpc">' + x.rows.map(function (r) {
      return '<div class="gpr">' + pic(r.p) + '<div class="gpt"><b>' + Z(r.t) + '</b><div class="gpj"><span class="jv">' + H(r.j) + '</span>' + root.UI.sayBtn(r.j, true) + '</div><span class="zh">' + Z(r.z) + '</span></div></div>';
    }).join('') + '</div>';
  }

  /* 時間線:a~b 是一直持續;a=b 是期限前的某一點 */
  function line(x) {
    return x.rows.map(function (r) {
      var end = r.lim || r.b, dot = r.a === r.b;
      return '<div class="gln"><div class="gpj"><span class="jv">' + H(r.j) + '</span>' + root.UI.sayBtn(r.j, true) + '</div><div class="glb" role="img" aria-label="' + root.JP.esc(String(r.z).replace(/\*/g, '')) + '">' +
        (dot ? '<i class="ok" style="left:4%;width:' + (end - 4) + '%"></i><em style="left:' + r.a + '%"></em>' : '<i style="left:' + Math.max(r.a, 4) + '%;width:' + (r.b - Math.max(r.a, 4)) + '%"></i>') + '<span style="left:' + end + '%">' + Z(r.t) + '</span></div><span class="zh">' + R(r.z) + '</span></div>';
    }).join('');
  }

  /* 有幾分把握:長條越長越確定(長短是幫忙記的感覺,不是數字,所以不標百分比)*/
  function sure(x) {
    var n = x.rows.length;
    return '<div class="gsu">' + x.rows.map(function (r, i) {
      return '<div class="gsr"><div class="gpj"><span class="jv">' + H(r.j) + '</span>' + root.UI.sayBtn(r.j, true) + '</div><div class="gsb" role="img" aria-label="把握程度:由高到低第 ' + (i + 1) + ' 個,共 ' + n + ' 個"><i style="width:' + r.n + '%"></i></div><span class="zh">' + R(r.z) + '</span></div>';
    }).join('') + '</div>';
  }

  /* ================= 助詞小圖(84×66)================= */
  var S = 'var(--sub)', LN = 'var(--line)', RD = 'var(--c-red)', BL = 'var(--c-blue)', GR = 'var(--c-green)', OR = 'var(--c-orange)', PIN = '#e0433c';
  var _ = root.CAR ? root.CAR._ : null;
  function cat(w, x, y, k, o) { return _.face(w, x, y, k, Object.assign({ cheek: 0 }, o || {})); }
  function pin(x, y, k) { return _.g('translate(' + x + ' ' + y + ') scale(' + (k || 1) + ')', _.l('M0 0v-11', S, 2) + _.c(0, -16, 6.5, PIN) + _.c(-2.2, -18.2, 1.7, '#fff', 'opacity=".8"')); }
  function arrow(d, x, y, rot, col, dash) { return _.l(d, col || BL, 3, dash ? 'stroke-dasharray="5 5"' : '') + _.g('translate(' + x + ' ' + y + ') rotate(' + (rot || 0) + ')', _.p('M-7-6L4 0-7 6z', col || BL)); }
  function txt(x, y, s, size, f) { return _.t(x, y, s, size || 9, f || S); }
  function bread(x, y, k) { return _.g('translate(' + x + ' ' + y + ') scale(' + (k || 1) + ')', _.p('M-13-3q-2-7 5-8 8-4 16 0 7 1 5 8l-2 1v10q0 2-2 2H-9q-2 0-2-2V-2z', '#e0a458') + _.p('M-9-2q-2-6 4-6 5-2 10 0 6 0 4 6l-1 1v8H-8v-8z', '#fff0cf')); }
  function bubble(x, y, w, h, s, f) { return _.p('M' + (x - w / 2) + ' ' + (y - h / 2 + 6) + 'q0-6 6-6h' + (w - 12) + 'q6 0 6 6v' + (h - 12) + 'q0 6-6 6h-' + (w - 22) + 'l-8 7v-7q-8 0-8-6z', f || 'var(--card)', 'stroke="' + S + '" stroke-width="1.5" stroke-linejoin="round"') + txt(x, y + 5, s, 15, 'var(--ink)'); }
  function flag(x, y, f, s) { return _.l('M' + x + ' ' + y + 'v-26', S, 2.2) + _.p('M' + x + ' ' + (y - 27) + 'h17l-4 6.500 4 6.500h-17z', f) + txt(x + 7, y - 17, s, 9, '#fff'); }
  var PIC = {
    ko: function () { return near(24, 21); }, so: function () { return near(61, 21); },
    a: function () { return _.p('M22 26q20-24 42 0z', 'var(--c-green-bg)') + _.fish(43, 13, .85, OR) + near2(); },
    /* を:抓住、穿過、離開 */
    o: function () { return cat('tora', 42, 24, .72, { meow: 1 }) + bread(42, 51, .92) + _.paw(29, 52, '#c3ccd9', .95) + _.paw(55, 52, '#c3ccd9', .95); },
    thru: function () { return _.p('M4 58q10-5 19 0t19 0 19 0 19 0v8H4z', 'var(--c-sky-bg)') + _.l('M5 50q37-27 74 0', OR, 5) + _.l('M20 43v11M42 37v17M64 43v11', OR, 2.4) + cat('tora', 41, 22, .5) + arrow('M58 19h9', 72, 19, 0); },
    off: function () { return _.r(2, 14, 38, 40, GR, 8) + _.r(8, 20, 11, 13, '#fff', 3) + _.r(23, 20, 11, 28, 'var(--c-green-bg)', 3) + _.c(12, 56, 4, S) + _.c(30, 56, 4, S) + arrow('M38 38h12', 55, 38, 0) + cat('tora', 69, 36, .5); },
    /* に:時間點、存在的地方、到達的地方、對象 */
    nit: function () { return _.c(42, 38, 25, 'var(--card)', 'stroke="' + S + '" stroke-width="2.500"') + _.l('M42 38L32 55M42 38V21', S, 2.6) + txt(42, 24, '12', 0) + pin(31.500, 57, .95); },
    niz: function () { return _.p('M12 32L42 10l30 22z', RD) + _.r(18, 31, 48, 29, 'var(--c-yellow-bg)', 2) + _.r(34, 40, 17, 20, 'var(--card)', 2) + cat('mikan', 42.500, 52, .38) + pin(66, 30, .9); },
    ni: function () { return cat('tora', 15, 40, .5) + arrow('M31 44q14-13 26-3', 62, 44, 38, BL, 1) + _.el(68, 57, 12, 3.500, LN) + pin(68, 57, 1.150); },
    nip: function () { return cat('tora', 16, 42, .5) + _.l('M34 34q4 6 0 12M40 30q7 10 0 20M46 26q10 14 0 28', BL, 2.2) + cat('mike', 68, 46, .5) + pin(68, 32, .85); },
    /* で:舞台、交通工具、工具、總共 */
    de: function () { return _.r(6, 8, 72, 44, 'var(--c-purple-bg)', 4) + _.p('M6 8h72v7q-6 5-12 0t-12 0-12 0-12 0-12 0-12 0z', RD) + _.p('M6 14q12 14 0 38zM78 14q-12 14 0 38z', RD) + cat('tora', 42, 36, .62, { meow: 1 }) + _.r(2, 52, 80, 8, 'var(--c-brown)', 3) + _.l('M23 27v7M20 27l6-2M60 24v7M57 24l6-2', S, 1.6); },
    deh: function () { return _.r(6, 14, 72, 38, BL, 9) + _.r(12, 20, 17, 15, '#fff', 3) + _.r(33, 20, 17, 15, '#fff', 3) + _.r(55, 20, 16, 26, 'var(--c-blue-bg)', 3) + _.c(22, 54, 6, S) + _.c(61, 54, 6, S) + cat('tora', 41.500, 30, .34) + _.r(6, 40, 46, 3, '#fff', 0, 'opacity=".55"'); },
    det: function () { return cat('tora', 22, 44, .62, { meow: 1 }) + bubble(58, 22, 40, 26, 'あ'); },
    den: function () { return cat('tora', 21, 26, .56) + cat('mike', 61, 26, .56) + _.l('M10 45q0 6 7 6h18q7 0 7 6 0-6 7-6h18q7 0 7-6', OR, 2.4) + txt(42, 65, '2', 0); },
    /* へ:方向(沒有釘子) */
    e: function () { return _.p('M46 52q12-24 19-10 6-12 17 10z', 'var(--c-green-bg)') + _.l('M4 56h76', LN, 2.5) + cat('tora', 17, 37, .56) + arrow('M36 38h28', 72, 38, 0, OR); },
    /* 總覽用 */
    wa: function () { return _.p('M42 4L16 60h52z', 'var(--c-yellow-bg)') + _.p('M33 2h18l4 9H29z', S) + _.el(42, 59, 27, 5, '#ffd25a', 'opacity=".55"') + cat('tora', 42, 41, .66); },
    ga: function () { return _.g('translate(0 0)', cat('mike', 14, 44, .42) + cat('kuro', 70, 44, .42), 'opacity=".45"') + cat('tora', 42, 41, .6) + _.p('M42 21l-7-11h14z', PIN); },
    to: function () { return cat('tora', 21, 32, .62) + cat('mike', 63, 32, .62) + _.c(42, 50, 9, 'var(--c-pink-bg)') + _.p('M42 56q-8-6-5-10 3-3 5 1 2-4 5-1 3 4-5 10z', PIN); },
    mo: function () { return cat('tora', 21, 24, .56) + cat('mike', 63, 24, .56) + _.fish(21, 52, .95, OR) + _.fish(63, 52, .95, OR) + txt(42, 34, '=', 16, S); },
    no: function () { return cat('tora', 20, 36, .62) + _.l('M36 40q6 8 13 2', S, 2.4) + _.p('M50 30h24q4 0 4 4v18q0 4-4 4H50l-7-13z', 'var(--c-yellow-bg)', 'stroke="' + S + '" stroke-width="1.600" stroke-linejoin="round"') + _.fish(63, 43, .8, OR); },
    kara: function () { return _.l('M12 58h58', BL, 4) + flag(12, 57, '#1d7a4c', '起') + flag(62, 57, PIN, '終') + cat('tora', 40, 43, .46); },
    ya: function () { return _.fish(19, 24, 1.05, OR) + bread(47, 25, .85) + _.yarn(22, 50, 10, RD, '#fff') + _.c(48, 51, 3, S) + _.c(59, 51, 3, S) + _.c(70, 51, 3, S); },
    dake: function () { return _.el(42, 42, 34, 14, 'var(--card)', 'stroke="' + S + '" stroke-width="2"') + _.el(42, 41, 24, 8.500, 'none', 'stroke="' + LN + '" stroke-width="1.500"') + _.fish(42, 40, .8, OR) + cat('tora', 42, 14, .44); },
    yori: function () { return _.l('M42 14v42M26 58h32M14 26L70 14', S, 3) + _.p('M3 38h24q-2 10-12 10T3 38z', BL) + _.l('M14 26L4 38M14 26l12 12M70 14L60 26M70 14l11 12', S, 1.5) + _.p('M58 26h25q-2 10-12.500 10T58 26z', OR) + _.c(42, 13, 3.5, S); },
    ka: function () { return cat('tora', 22, 44, .62) + bubble(58, 22, 38, 27, '?'); },
    ne: function () { return cat('tora', 18, 46, .56) + bubble(50, 19, 30, 24, 'ね') + cat('mike', 68, 48, .5); },
    /* 看起來 / 聽說 / 快要…了 / 看線索推測 / 打比方 */
    look: function () { return cat('tora', 20, 40, .62, { look: 1.6 }) + _.l('M36 37h9M36 43h9', BL, 2.4, 'stroke-dasharray="3 4"') + cake(63, 50, 1) + _.l('M49 20l3 5M63 14v6M77 20l-3 5', OR, 2.4); },
    hear: function () { return cat('kuro', 17, 47, .52, { meow: 1 }) + bubble(33, 17, 46, 24, '') + cake(33, 23, .5) + cat('mikan', 66, 45, .56, { eye: 'happy' }) + _.l('M46 38q-4 6 0 12M40.500 34q-7 10 0 20', BL, 2.2); },
    fall: function () { return _.r(2, 40, 47, 6, 'var(--c-brown)', 2) + _.l('M10 46v17M40 46v17', S, 3) + cat('mike', 17, 24, .56) + _.paw(36, 36, '#fffaf1', .9) + _.g('translate(56 34) rotate(34)', _.p('M-7-9H7L5 9H-5z', BL) + _.el(0, -9, 7, 2.200, 'var(--c-blue-bg)')) + _.l('M66 22q6 4 6 11M71 16q9 6 9 17', OR, 2.2) + _.l('M58 54v5M66 50v5M50 55v4', S, 2, 'opacity=".6"'); },
    wet: function () { return _.p('M50 18q0-9 9-9 4-7 11-3 9 0 9 7 0 6-7 6H56q-6 0-6-1z', LN) + sunny(20, 16, 7.500) + _.l('M2 47h80', LN, 2.5) + _.el(24, 55, 19, 5, 'var(--c-blue-bg)', 'stroke="' + BL + '" stroke-width="1.500"') + _.el(64, 58, 14, 4, 'var(--c-blue-bg)', 'stroke="' + BL + '" stroke-width="1.500"') + cat('tora', 46, 37, .5, { look: -1.6 }) + _.l('M70 28v13q0 3-3 3t-3-3', S, 2) + _.p('M61 30l9-8 9 8z', RD); },
    like: function () { return _.p('M30 34q-9 0-9-7 0-6 6-7l-1-11q0-3 3-1l7 6q5-1.500 10 0l7-6q3-2 3 1l-1 11q7-1 10 4 3 8-6 10z', 'var(--card)', 'stroke="' + S + '" stroke-width="1.800" stroke-linejoin="round"') + _.l('M34 23v2M48 23v2M39 28q2 1.500 4 0', S, 2) + cat('kuro', 64, 51, .5, { eye: 'happy' }) + _.l('M56 40l-5-4', S, 1.8, 'stroke-dasharray="2 3"') + cat('mike', 20, 52, .46, { look: 1 }); },
    /* 第 7 章:可是/明明、出發前買/到了才買、一邊…一邊…、一…就… */
    kedo: function () { return cat('tora', 20, 42, .58, { eye: 'happy' }) + bowl(60, 46, 1) + tag(60, 16, '¥¥¥'); },
    noni: function () { return cat('kuro', 20, 42, .58, { look: 1.4 }) + bowl(60, 46, 1) + tag(60, 16, '¥¥¥') + _.l('M8 14q4-7 8-1t8-2 8 1M11 18.500q4-4 8 0t9-1', S, 2) + _.l('M60 61q-5-4-10 0M70 61q-5-4-10 0', S, 1.6, 'opacity=".6"'); },
    buy1: function () { return house(13, 47) + cat('tora', 33, 33, .44) + camera(33, 53, .8) + arrow('M46 38h4', 54, 38, 0, BL) + fuji(69, 47); },
    buy2: function () { return house(13, 47) + arrow('M27 40h6', 38, 40, 0, BL) + fuji(66, 32) + cat('tora', 54, 46, .44) + camera(72, 54, .85); },
    music: function () { return cat('mikan', 40, 26, .62, { eye: 'happy', ext: _.l('M-18-4q-1-20 18-20t18 20', S, 3.2) + _.r(-22, -6, 6, 11, BL, 3) + _.r(16, -6, 6, 11, BL, 3) }) + _.l('M33 41l-8 9 6 9M45 41l6 7 9-1M33 45l-10-3M47 44l9-6', '#f9ab48', 5) + note(70, 20) + note(13, 17) + _.l('M5 62h74', LN, 2.4) + _.l('M8 38h8M4 47h10', S, 1.8, 'opacity=".6"'); },
    tv: function () { return _.r(3, 9, 34, 25, '#39404f', 3) + _.r(6, 12, 28, 19, 'var(--c-sky-bg)', 2) + _.fish(20, 22, .8, OR) + _.l('M20 34v6M12 41h16', S, 2.4) + cat('mike', 61, 27, .58, { look: -1.6 }) + _.r(42, 48, 39, 4, 'var(--c-brown)', 2) + _.l('M47 52v11M76 52v11', S, 2.6) + rice(61, 43); },
    push: function () { return _.r(4, 10, 24, 34, LN, 4) + _.c(16, 27, 8, RD) + _.c(16, 25.5, 6.5, '#f0685c') + _.paw(25, 35, '#c3ccd9', 1) + arrow('M36 30h7', 47, 30, 0) + _.l('M54 14h14q6 0 6 6v5', S, 5) + _.p('M74 29q6 8 0 12-6-4 0-12z', BL) + _.p('M74 43q5 6.500 0 10-5-3.500 0-10z', BL) + _.p('M58 56h26l-3 8H61z', 'var(--c-blue-bg)', 'stroke="' + S + '" stroke-width="1.400"'); },
    haru: function () { return sunny(14, 15, 7) + arrow('M27 32h8', 39, 32, 0) + _.p('M60 62q3-16-1-26h7q-3 12 1 26z', 'var(--c-brown)') + [[50, 26], [62, 17], [75, 25], [56, 35], [70, 36]].map(function (a) { return sakura(a[0], a[1], 1); }).join('') + cat('tora', 14, 49, .46, { eye: 'happy' }) + _.l('M44 50l2 2M82 48l-2 3M49 58l3-1', '#ff9fb4', 2.4); },
    /* 往上走再右轉(箭頭方向要和「右」一致) */
    turn: function () { return _.p('M12 66V30q0-14 14-14h32v20H34q-2 0-2 2v28z', LN) + arrow('M22 46V34q0-8 8-8h13', 49, 26, 0, BL) + _.r(56, 22, 24, 23, 'var(--c-yellow-bg)', 2, 'stroke="' + S + '" stroke-width="1.400"') + _.p('M53 23L68 10l15 13z', RD) + txt(68, 36, '駅', 12, 'var(--ink)') + _.r(64, 38.500, 8, 6, S, 1) + cat('tora', 22, 56, .42); }
  };
  function cake(x, y, k) { return _.g('translate(' + x + ' ' + y + ') scale(' + k + ')', _.el(0, 9, 17, 3.500, LN) + _.p('M-13-4 6-12q8 0 8 6V8h-27z', '#fff3d6') + _.p('M-13-4 6-12q8 0 8 6v1.500h-27z', '#ff9fb4') + _.r(-13, 1, 27, 2.600, '#ff9fb4') + _.c(5, -14.500, 3.400, PIN) + _.l('M5.500-18q1-3 4-3', GR, 1.500)); }
  function sunny(x, y, q) { for (var i = 0, d = ''; i < 8; i++) { var a = i * Math.PI / 4; d += 'M' + (x + Math.cos(a) * q * 1.450).toFixed(1) + ' ' + (y + Math.sin(a) * q * 1.450).toFixed(1) + 'L' + (x + Math.cos(a) * q * 1.850).toFixed(1) + ' ' + (y + Math.sin(a) * q * 1.850).toFixed(1); } return _.l(d, '#f5a623', 2.200) + _.c(x, y, q, '#ffc63a'); }
  function bowl(x, y, k) { return _.g('translate(' + x + ' ' + y + ') scale(' + k + ')', _.el(0, 13, 16, 3, LN) + _.p('M-19-4h38q-1 15-12 17H-7Q-18 11-19-4z', RD) + _.el(0, -4, 19, 5.500, '#fff3d6') + _.l('M-13-3.500q3-2 6 0t6 0 6 0M-9-6q3-2 6 0t5 0', '#e6a93f', 1.600) + _.c(9, -4.500, 3.200, '#fff') + _.c(9, -4.500, 1.400, '#ff9fb4') + _.l('M-5-12q-2.500-2.500 0-5M4-12q-2.500-2.500 0-5', S, 1.500, 'opacity=".55"')); }
  function tag(x, y, s) { return _.p('M' + (x - 19) + ' ' + y + 'l7-8.500h27q3 0 3 3v11q0 3-3 3h-27z', 'var(--c-yellow-bg)', 'stroke="' + S + '" stroke-width="1.400" stroke-linejoin="round"') + _.c(x - 11.500, y, 1.700, S) + txt(x + 5, y + 4, s, 10.500, 'var(--ink)'); }
  function house(x, y) { return _.p('M' + (x - 11) + ' ' + y + 'v-13l11-9 11 9v13z', 'var(--c-yellow-bg)', 'stroke="' + S + '" stroke-width="1.400" stroke-linejoin="round"') + _.r(x - 3.500, y - 9, 7, 9, 'var(--c-brown)', 1); }
  function camera(x, y, k) { return _.g('translate(' + x + ' ' + y + ') scale(' + k + ')', _.r(-11, -7, 22, 15, '#39404f', 3) + _.r(-6, -10, 9, 5, '#39404f', 1.500) + _.c(0, .5, 5.500, '#dfe5ef') + _.c(0, .5, 3.400, BL) + _.c(7.500, -4, 1.300, PIN)); }
  function fuji(x, y) { return _.p('M' + (x - 14) + ' ' + y + 'l9-20q5-2 10 0l9 20z', BL) + _.p('M' + (x - 7.700) + ' ' + (y - 14) + 'l2.700-6q5-2 10 0l2.700 6-4-2-3.700 3-3.700-3z', '#fff'); }
  function note(x, y) { return _.el(x - 3, y + 6, 3.600, 2.700, BL) + _.l('M' + (x + .3) + ' ' + (y + 6) + 'v-13q1 4 5 5', BL, 2); }
  function rice(x, y) { return _.p('M' + (x - 9) + ' ' + y + 'q9-11 18 0z', '#fffdf8', 'stroke="' + S + '" stroke-width="1"') + _.p('M' + (x - 10) + ' ' + y + 'h20q-1 8-6 9h-8q-5-1-6-9z', BL); }
  function sakura(x, y) { for (var i = 0, s = ''; i < 5; i++) { var a = (i * 72 - 90) * Math.PI / 180; s += _.c((x + Math.cos(a) * 4.500).toFixed(1), (y + Math.sin(a) * 4.500).toFixed(1), 4.200, '#ffb0c3'); } return s + _.c(x, y, 2, '#e0688a'); }
  function near2() { return cat('tora', 24, 45, .5) + cat('mike', 61, 45, .5) + txt(24, 65, '我', 9.5) + txt(61, 65, '你', 9.5); }
  function near(x, y) { return _.c(x, y - 5, 12, 'var(--c-yellow-bg)') + _.fish(x, y - 5, .9, OR) + near2(); }
  function pic(n) { return PIC[n] && _ ? '<span class="gpi">' + _.svg('0 0 84 66', PIC[n](), 'gpv') + '</span>' : ''; }

  if (root.UI) { root.UI.FIG.train = train; root.UI.FIG.four = four; root.UI.FIG.dan = dan; root.UI.FIG.te = te; root.UI.FIG.fork = fork; root.UI.FIG.forms = forms; root.UI.FIG.pic = pics; root.UI.FIG.line = line; root.UI.FIG.sure = sure; }
  root.GRAM = { KEY: KEY, chapters: chapters, pts: pts, find: find, href: href, q: q, qs: qs, need: need, state: state, done: done, next: next, fresh: fresh, today: today, intro: intro, seen: seen, save: save, formula: formula, isJp: isJp, pieces: pieces, LAB: LAB, form: form, train: train, dan: dan, pic: pic, PICS: Object.keys(PIC) };
})(typeof window !== 'undefined' ? window : globalThis);
