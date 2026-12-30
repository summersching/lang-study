/* jp_gram.js — 文法區的共用程式:找文法點、出題、進度、公式、圖解 · v1(2026-12-25)
   ------------------------------------------------------------------
   內容在 jp_grammar.js(JPGRAM),動詞和形容詞怎麼變在 jp_conj.js(CONJ),畫面在 pg_grammar.js。
   GRAM.pts() 全部文法點(加上 ch 章、n 第幾個)· GRAM.find(代號) · GRAM.href(代號)
   GRAM.q('g:文法點:題目') 由代號做出一題(錯題本、今天的練習用)
   GRAM.done() { n 過關幾個, t 全部幾個 } · GRAM.next() 接著學哪一個 · GRAM.fresh(n) 還沒過關的前 n 個(先入門和 N5,再 N4;同一級照文法表的順序)· GRAM.today() 今天考過幾個 · GRAM.state(代號) 0 沒看過 / 1 看過 / 2 過關
   GRAM.seen(代號) · GRAM.save(代號, 答對, 題數) · GRAM.need(題數) 幾題算過關(可以錯一題)
   GRAM.intro(文法點) 一句話 + 說明 + 公式的卡片 · GRAM.formula(公式) 公式一行 · GRAM.form(字典鍵, 形) 變化後的樣子(變掉的那一截標主色)· GRAM.pic(名稱) 助詞小圖
   圖解登記在 UI.FIG(jp_ui.js 的 UI.extra 會用):train 句子火車 · four 四種時態 · dan 五段月台 · te て形分組 · fork 岔路 · forms 變化對照 · pic 小圖 · line 時間線 · sure 有幾分把握 · cells 位置小圖(點了會念)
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
  function href(id) { return root.JP.gramHref(id); }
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
  function fresh(n) { var a = pts().filter(function (p) { return state(p.id) < 2; }), o = []; ['入門N5', 'N4', 'N3'].forEach(function (g) { o = o.concat(a.filter(function (p) { return g.indexOf(p.lv) >= 0; })); }); return o.slice(0, n); }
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
  function side(s, arw) {   /* 「+」「→」和後面那一塊同一組,換行時不會落單在行尾 */
    return pieces(s).map(function (x, i) {
      var h = /^\[.*\]$/.test(x) ? '<span class="slot">' + Z(x.slice(1, -1)) + '</span>' : isJp(x) ? '<span class="fix jv">' + H(x) + '</span>' : '<span class="fix fz">' + Z(x) + '</span>';
      return i || arw ? '<span class="pgp"><span class="plus' + (i ? '">+' : ' arw">→') + '</span>' + h + '</span>' : h;
    }).join('');
  }
  function formula(f) {
    var m = LAB.exec(f), rest = m ? f.slice(m[0].length).replace(/^ → /, '') : f;
    return '<div class="pfr">' + (m ? '<span class="cond">' + Z(m[1].replace(/第(\d)類/g, '第 $1 類')) + '</span>' : '') + rest.split(' → ').map(side).join('') + '</div>';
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
    return '<span class="jv">' + H(o.m, { ed: tail(o) }) + '</span>';
  }

  /* ================= 圖解 ================= */
  var ROLE = { t: ['blue', '主題'], s: ['purple', '主語'], o: ['orange', '受詞'], w: ['yellow', '時間'], l: ['green', '地點'], c: ['pink', '對象'], h: ['sky', '工具'], m: ['brown', '修飾'], v: ['red', '動詞'] };
  /* 句子火車:一節車廂是一個詞,車鉤是助詞,最後一節是動詞(或「是…」「很…」) */
  /* 讀音比漢字寬很多(朝食 = ちょうしょく):車廂兩邊加寬,讀音才不會碰到框和車鉤 */
  function wide(j) { var w = 0; (j.match(/\{[^}]*\}/g) || []).forEach(function (m) { var a = m.slice(1, -1).split('|'); w = Math.max(w, ((a[1] || '').length * .56 - a[0].length) / 2 - .3); }); return w > .05 ? ' style="padding:0 ' + w.toFixed(2) + 'em"' : ''; }
  function train(x) {
    return x.rows.map(function (r) {
      var say = r.zh ? '' : r.cars.map(function (c) { return c[1] + (c[2] ? ' ' + c[2] : ''); }).join(' ');
      return '<div class="gtr' + (r.zh ? ' zht' : '') + '">' + (r.l ? '<span class="gtl">' + Z(r.l) + '</span>' : '') + '<div class="gtc">' + r.cars.map(function (c) {
        var ro = ROLE[c[0]], last = r.zh ? null : root.JP.parse(c[1]).filter(function (t) { return t.t === 'w'; }).pop();
        var lab = c[3] || (c[0] === 'v' && last && /^(です|だ|じゃない)$/.test(last.k) ? '說明' : ro[1]);
        return '<span class="gseg" style="--k:var(--c-' + ro[0] + ');--kb:var(--c-' + ro[0] + '-bg)"><span class="gcar"><small>' + Z(lab) + '</small><span class="gw' + (r.zh ? '"' : ' jv"' + wide(c[1])) + '>' + (r.zh ? Z(c[1]) : H(c[1])) + '</span></span>' +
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

  /* 一格一張小圖 + 一個詞(位置、方向),整格都能點來聽 */
  function cells(x) {
    return '<div class="gce">' + x.rows.map(function (r) { return '<button type="button" class="gcl" data-say="' + root.JP.esc(root.JP.plain(r.j)) + '">' + pic(r.p) + '<span class="jv">' + root.JP.html(r.j, { noRo: true, noTap: true }) + '</span><small>' + Z(r.z) + '</small></button>'; }).join('') + '</div>';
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
    turn: function () { return _.p('M12 66V30q0-14 14-14h32v20H34q-2 0-2 2v28z', LN) + arrow('M22 46V34q0-8 8-8h13', 49, 26, 0, BL) + _.r(56, 22, 24, 23, 'var(--c-yellow-bg)', 2, 'stroke="' + S + '" stroke-width="1.400"') + _.p('M53 23L68 10l15 13z', RD) + txt(68, 36, '駅', 12, 'var(--ink)') + _.r(64, 38.500, 8, 6, S, 1) + cat('tora', 22, 56, .42); },
    /* 第 8 章:東西和活的、位置、給來給去、幫忙、自己開和去開、開著和開好了(虎斑貓 = 我,三花貓 = 朋友)*/
    aru: function () { return cat('tora', 42, 17, .5, { eye: 'happy' }) + plate(42, 47, 1) + _.fish(42, 45, 1.700, OR) + _.l('M36 41l4 7M42 40l4 8M48 41l3 6', '#a85a14', 2) + _.paw(18, 38, '#c3ccd9', .8) + _.paw(66, 38, '#c3ccd9', .8); },
    iru: function () { return cat('tora', 63, 15, .46, { look: -1.6 }) + _.el(42, 45, 38, 18, 'var(--c-blue-bg)', 'stroke="' + BL + '" stroke-width="2"') + _.fish(34, 43, 1.450, OR) + _.l('M12 40q-2.500 4 0 8', BL, 2) + _.fish(60, 52, .8, RD) + _.c(53, 37, 2, '#fff', 'stroke="' + BL + '" stroke-width="1.200"') + _.c(58, 32.500, 1.400, '#fff', 'stroke="' + BL + '" stroke-width="1.200"') + _.l('M22 57q5-3 10 0', BL, 1.600); },
    pue: function () { return sit(40, 25, 1) + desk(37); },
    pshita: function () { return desk(15) + sit(40, 51, .9); },
    pnaka: function () { return _.p('M17 33l-9-8 14-2 8 9zM67 33l9-8-14-2-8 9z', '#c98d4e') + cat('tora', 42, 29, .74) + _.p('M16 36h52l-4 27H20z', '#dba262') + _.l('M42 37v25', '#b87a3c', 2.200) + _.paw(29, 37, '#c3ccd9', .95) + _.paw(55, 37, '#c3ccd9', .95); },
    pmae: function () { return home(42, 47, 1.250) + _.l('M4 60h76', LN, 2.400) + cat('tora', 42, 47, .66); },
    pushiro: function () { return _.l('M4 60h76', LN, 2.400) + cat('tora', 62, 27, .7, { look: 1.4 }) + home(37, 60, 1.250); },
    ptonari: function () { return _.l('M4 57h76', LN, 2.400) + cat('mike', 23, 43, .66) + cat('tora', 59, 43, .66) + _.p('M59 20l-6-9h12z', PIN); },
    paida: function () { return _.l('M4 57h76', LN, 2.400) + home(17, 57, .82) + home(67, 57, .82) + cat('tora', 42, 45, .58) + _.p('M42 25l-6-9h12z', PIN); },
    psoba: function () { return _.el(42, 38, 38, 25, 'none', 'stroke="' + BL + '" stroke-width="2" stroke-dasharray="4 5"') + home(30, 53, .92) + _.l('M12 53h60', LN, 2.400) + cat('tora', 62, 43, .46); },
    ageru: function () { return spot(20) + cat('tora', 20, 40, .66, { eye: 'happy' }) + cat('mike', 68, 44, .5) + _.fish(44, 19, 1, OR) + arrow('M35 33h11', 53, 33, 0); },
    kureru: function () { return spot(64) + cat('tora', 16, 44, .5) + cat('mike', 64, 40, .66) + fishL(40, 19) + arrow('M49 33H38', 31, 33, 180, OR); },
    morau: function () { return spot(20) + cat('tora', 20, 40, .66, { eye: 'happy' }) + cat('mike', 68, 44, .5) + fishL(44, 19) + arrow('M53 33H42', 35, 33, 180, OR); },
    tkureru: function () { return cat('tora', 16, 43, .56, { eye: 'happy' }) + cat('mike', 64, 27, .6) + trunk(64, 53, 1) + _.paw(64, 41, '#fffaf1', .85) + love(39, 23, 1) + arrow('M49 37H38', 31, 37, 180, OR); },
    tmorau: function () { return bubble(20, 13, 34, 20, '') + camera(20, 13.500, .62) + cat('tora', 18, 45, .62, { meow: 1 }) + cat('mike', 66, 30, .56) + camera(60, 47, 1) + _.paw(71, 50, '#fffaf1', .8) + _.l('M43 40l-5-3M42 47h-6M43 54l-5 3', '#f5a623', 2.400); },
    tageru: function () { return _.l('M26 37q8 1 11-5', '#c9d0dc', 5.500) + cat('tora', 18, 28, .62) + _.paw(38, 30, '#c3ccd9', .8) + cat('tora', 27, 53, .4, { look: 1.6 }) + arrow('M42 57h14q8 0 8-8v-4', 64, 40, -90) + home(64, 33, .82); },
    door1: function () { return _.r(8, 5, 68, 5, S, 2) + _.c(42, 7.500, 1.800, '#7fe0a0') + _.r(9, 11, 15, 49, 'var(--c-sky-bg)', 1, 'stroke="' + BL + '" stroke-width="1.600"') + _.r(60, 11, 15, 49, 'var(--c-sky-bg)', 1, 'stroke="' + BL + '" stroke-width="1.600"') + _.l('M40 12l-8 13M44 12l8 13', '#7fc89a', 1.600, 'stroke-dasharray="2 4"') + cat('tora', 42, 45, .6, { eye: 'happy' }) + arrow('M31 21h-1', 27, 21, 180, OR) + arrow('M53 21h1', 57, 21, 0, OR) + _.l('M4 61h76', LN, 2.400); },
    door2: function () { return _.r(37, 6, 38, 54, LN, 1) + _.r(41, 10, 30, 50, 'var(--c-yellow-bg)', 0) + _.p('M71 10L55 4v58l16-2z', 'var(--c-brown)') + _.c(58.500, 35, 2, '#ffd25a') + cat('tora', 20, 40, .62) + _.l('M34 45q9 1 19-8', '#c9d0dc', 6) + _.paw(54, 36, '#c3ccd9', .85) + _.l('M4 61h76', LN, 2.400); },
    mado1: function () { return win(46) + _.l('M2 18q5-4 8.500 0t8 0M1 31q5-4 9 0t9 0M3 44q5-4 8 0t8 0', BL, 2.400) + _.p('M24 9h16q3 13 17 19-9 4-17 0 3 10 9 13-12 4-21-3-3-14-4-29z', 'var(--c-pink-bg)', 'stroke="' + RD + '" stroke-width="1.300" stroke-linejoin="round"') + _.l('M31 11q2 12 9 17M28 12q1 14 4 26', RD, 1, 'opacity=".5"') + _.l('M19 8.500h54', S, 2.600) + _.p('M68 26q5-5 8 1-5 4-8-1z', GR); },
    mado2: function () { return win(30) + cat('tora', 69, 24, .44, { eye: 'happy' }) + _.pad(14, 60, .5, S, 84) + _.pad(30, 57, .5, S, 84) + _.pad(46, 61, .5, S, 80) + _.pad(61, 56, .5, S, 55) + _.pad(70, 45, .5, S, 12); },
    /* 第 9 章:圈圈裡外、電梯、行李誰拿(虎斑貓 = 我、店員,三花貓 = 對方、客人)*/
    uchi: function () { return _.c(30, 34, 28, 'var(--c-yellow-bg)', 'stroke="' + OR + '" stroke-width="2" stroke-dasharray="4 4"') + _.p('M22 14l-6-8h12z', PIN) + mama('tora', 22, 30, .6) + cat('tora', 41, 46, .42) + cat('mike', 71, 46, .42); },
    soto: function () { return _.c(17, 42, 15, 'var(--c-yellow-bg)', 'stroke="' + OR + '" stroke-width="2" stroke-dasharray="4 4"') + cat('tora', 17, 42, .46) + _.p('M55 14l-6-8h12z', PIN) + mama('mike', 55, 30, .6) + cat('mike', 73, 50, .4); },
    up: function () { return lift(8) + cat('mike', 42, 22, .56, { eye: 'happy' }) + arrow('M71 48V28', 71, 20, -90, RD); },
    down: function () { return lift(32) + cat('tora', 42, 47, .56) + _.p('M42 57.500l-7-3.500v7zM42 57.500l7-3.500v7z', PIN) + arrow('M13 18v20', 13, 46, 90, BL); },
    mochi1: function () { return cat('tora', 15, 26, .54, { eye: 'happy' }) + _.paw(31, 38, '#c3ccd9', .8) + trunk(43, 49, .9) + arrow('M55 26h-1', 60, 26, 0, OR) + _.l('M42 26h12', OR, 3) + cat('mike', 71, 43, .46); },
    mochi2: function () { return cat('tora', 14, 45, .5, { look: 1.6 }) + bubble(26, 16, 26, 21, '?') + cat('mike', 60, 25, .58) + trunk(60, 51, .95) + _.paw(60, 39, '#fffaf1', .85); },
    mochi3: function () { return cat('tora', 25, 25, .58, { eye: 'happy' }) + trunk(25, 51, .95) + _.paw(25, 39, '#c3ccd9', .85) + cat('mike', 66, 43, .54, { eye: 'happy' }) + _.l('M43 16l2 4M49 12v5M55 16l-2 4', '#f5a623', 2.200); },
    /* 第 10 章:超過線、好入口難入口、一碗麵的三站、去了回來、維持原樣、少做一步、誰決定的 */
    sugi1: function () { return _.l('M75 4v58', RD, 2.200, 'stroke-dasharray="4 4"') + _.fish(47, 23, 1.700, OR) + cat('tora', 40, 50, .58, { eye: 'happy' }) + _.paw(27, 36, '#c3ccd9', .8) + _.paw(54, 36, '#c3ccd9', .8); },
    sugi2: function () { return _.l('M58 4v58', RD, 2.200, 'stroke-dasharray="4 4"') + _.fish(49, 24, 2.900, OR) + cat('tora', 40, 55, .46, { eye: 'close' }) + _.paw(25, 41, '#c3ccd9', .8) + _.paw(55, 41, '#c3ccd9', .8) + drop(25, 55, 1) + _.l('M58 4v9M58 33v29', RD, 2.200, 'stroke-dasharray="4 4"'); },
    hone1: function () { return cat('tora', 42, 18, .54, { eye: 'happy' }) + plate(42, 48, 1) + _.fish(43, 46, 1.750, OR) + _.l('M66 22l3-5M72 27l5-2M15 22l-3-5M10 27l-5-2', '#f5a623', 2.200); },
    hone2: function () { return cat('tora', 42, 18, .54, { eye: 'close' }) + drop(59, 16, 1) + plate(42, 48, 1) + _.fish(43, 46, 1.750, OR) + _.l('M29 46h24M32 41l3 10M37 39l3 14M43 38l3 16M49 39l2 13', '#fff', 1.900) + _.l('M31 40l-4-7M38 37l-3-8M46 36l1-8M53 38l4-7', S, 1.500); },
    men1: function () { return bowl(38, 45, 1.300, 1) + cat('tora', 34, 18, .52) + sticks(66, 34, 20); },
    men2: function () { return bowl(38, 47, 1.300, 1) + cat('tora', 38, 17, .56, { meow: 1 }) + _.l('M35.500 26q-2 7 0 15M38.500 26q-1.500 7 0 15M41.500 26q-1 7 0 15', '#e6a93f', 1.900) + sticks(50, 33, 66); },
    men3: function () { return cat('tora', 34, 18, .52, { eye: 'happy' }) + bowl0(38, 45, 1.300) + _.g('translate(70 40) rotate(0)', _.l('M-3-12V14M3-12V14', 'var(--c-brown)', 2.200)) + _.l('M58 12l3-5M63 17l6-3M10 12l-3-5', '#f5a623', 2.200); },
    kuru1: function () { return home(18, 60, .92) + shop(65, 60, .92) + cat('tora', 41, 34, .42, { eye: 'happy' }) + arrow('M24 17q18-15 33-4', 61, 16, 42, OR) + arrow('M56 58q-14 7-24 1', 28, 57, 205, BL); },
    kuru2: function () { return cat('tora', 17, 42, .58, { eye: 'happy' }) + cat('mike', 68, 42, .5) + glass(46, 40, 1) + arrow('M52 19H36', 30, 19, 180, OR); },
    iku1: function () { return home(16, 59, .76) + _.l('M4 60h76', LN, 2.400) + cat('tora', 50, 43, .54, { look: 1.4 }) + shut(37, 38, 1) + _.paw(38, 48, '#c3ccd9', .8) + arrow('M66 43h7', 77, 43, 0, OR); },
    mama1: function () { return _.p('M42 14L18 58h48z', '#ffe58a', 'opacity=".55"') + _.l('M42 0v7', S, 1.800) + _.p('M33 14l4-7h10l4 7z', S) + _.c(42, 15, 3.400, '#ffd25a') + _.r(8, 47, 68, 13, BL, 5) + _.r(8, 41, 20, 12, '#fff', 5, 'stroke="' + LN + '" stroke-width="1.400"') + cat('tora', 24, 37, .5, { eye: 'close' }) + _.p('M34 47q14-9 32-2 9 3 9 9H34z', RD) + txt(46, 33, 'z', 9) + txt(54, 26, 'z', 12); },
    mama2: function () { return _.p('M4 63V59h24V48h52v15z', 'var(--c-yellow-bg)') + _.l('M4 59h24V48h52', 'var(--c-brown)', 2.400) + mud(34, 45.500) + mud(44, 45.500) + mud(9, 56.500) + mud(19, 56.500) + stand(62, 47, 1) + _.l('M75 14l5 5M80 14l-5 5', RD, 2.400); },
    kasa0: function () { return home(16, 60, 1.050) + _.l('M2 61h80', LN, 2.400) + shut(33, 46, .95) + cloud(62, 11, 1) + rain(62, 23) + cat('tora', 62, 47, .54) + drop(46, 40, .9); },
    asa0: function () { return _.r(4, 45, 39, 5, 'var(--c-brown)', 2) + _.l('M9 50v12M38 50v12', S, 2.600) + rice(16, 36) + soup(32, 37) + _.l('M13 25q-2-3 0-6M19 25q-2-3 0-6', S, 1.500, 'opacity=".55"') + _.l('M59 45l-6 7-6 0M67 45l4 8 7 2', '#aab4c6', 4.400) + _.el(63, 42, 9, 6.500, '#c9d0dc') + cat('tora', 66, 27, .54, { look: 1.4 }) + _.l('M50 27h-6M49 34h-8', S, 1.800, 'opacity=".6"'); },
    kime1: function () { return cat('tora', 24, 45, .66, { eye: 'happy' }) + _.c(39, 27, 2, S) + _.c(43, 22, 3, S) + bubble2(60, 17, 40, 27) + moon(52, 17, .9) + txt(66, 22, '+1', 13, 'var(--ink)') + _.paw(44, 48, '#c3ccd9', .95) + _.l('M49 41l3-4M52 48h5', '#f5a623', 2.200); },
    kime2: function () { return storm(20, 21, .9) + cat('tora', 22, 52, .42, { look: 1.4 }) + arrow('M37 19h3', 45, 19, 0, RD) + bubble2(65, 17, 32, 26) + moon(58, 17, .8) + txt(71, 21.500, '+1', 11.500, 'var(--ink)') + plane(61, 50, .95) + _.l('M51 41l21 18M72 41L51 59', RD, 3); },
    /* 第 11 章:就算下雨、趁現在、像春天、我想他做、還好和早知道、被逼、眼耳鼻 */
    ame1: function () { return _.r(4, 6, 76, 52, 'var(--c-yellow-bg)', 4) + _.r(36, 11, 38, 29, 'var(--c-sky-bg)', 2, 'stroke="' + S + '" stroke-width="2.200"') + _.g('translate(55 26)', _.l('M-14-10l-3 7M-4-12l-3 7M6-10l-3 7M15-12l-3 7M-10 1l-3 7M0 0l-3 7M10 2l-3 7', BL, 2)) + _.l('M55 11v29', S, 1.800) + cat('tora', 21, 42, .58, { eye: 'close' }) + _.r(36, 49, 40, 5, 'var(--c-brown)', 2) + mug(60, 44); },
    ame2: function () { return _.l('M8 8l-3 8M20 4l-3 8M70 6l-3 8M80 14l-3 8M10 30l-3 8M78 36l-3 8M6 50l-3 8', BL, 2) + open(40, 25, 1.150) + cat('tora', 34, 45, .56, { eye: 'happy' }) + _.l('M4 62h76', LN, 2.400) + arrow('M57 50h10', 72, 50, 0, OR); },
    kumo1: function () { return cloud(20, 14, 1.100) + _.l('M42 10h8M41 18h11', S, 1.800, 'opacity=".5"') + home(65, 58, .86) + _.l('M4 60h76', LN, 2.400) + cat('tora', 22, 43, .54, { look: 1.4 }) + arrow('M38 46h2', 45, 46, 0, OR) + _.l('M8 50H4M9 56H5', S, 1.800, 'opacity=".6"'); },
    yuge1: function () { return bowl(48, 45, 1.350, 1) + _.l('M37 27q-4-5 0-10t0-9M48 25q-4-5 0-10t0-9M59 27q-4-5 0-10t0-9', RD, 2.400, 'opacity=".75"') + cat('tora', 14, 34, .46, { eye: 'happy' }) + _.paw(25, 47, '#c3ccd9', 1); },
    haru1: function () { return sunny(15, 14, 7) + _.p('M59 62q3-16-1-28h8q-3 13 1 28z', 'var(--c-brown)') + [[48, 27], [61, 16], [75, 25], [54, 37], [70, 38]].map(function (a) { return sakura(a[0], a[1], 1); }).join('') + _.l('M2 62h80', GR, 3) + cat('tora', 25, 45, .6, { eye: 'happy' }) + _.p('M42 52q3-3 5 0-2 3-5 0zM8 34q3-3 5 0-2 3-5 0z', '#ff9fb4'); },
    haru2: function () { return sunny(15, 14, 7) + _.l('M63 60V26M63 42l-11-9M63 37l11-10M63 30l-7-9M63 28l6-8', 'var(--c-brown)', 3.200) + _.p('M4 63v-4q18-7 38-3t38 1v6z', '#fff', 'stroke="' + LN + '" stroke-width="1.600"') + _.l('M49 31l6 2M71 25l6-1M53 19l4 1', LN, 4.600) + _.l('M49 31l6 2M71 25l6-1M53 19l4 1', '#fff', 3.200) + cat('tora', 27, 42, .6, { eye: 'happy', ext: _.p('M-17 13q17 8 34 0l1 7q-18 8-36 0z', RD) + _.p('M8 18l8 1-1 13-8-1z', RD) }); },
    hosi1: function () { return cat('tora', 24, 45, .66, { meow: 1 }) + _.c(40, 27, 2, S) + _.c(44, 21.500, 3, S) + bubble2(63, 19, 33, 33) + cone(63, 20, .9) + _.paw(44, 48, '#c3ccd9', .9); },
    hosi2: function () { return _.p('M10 52h48l6 11H4z', LN, 'stroke="' + S + '" stroke-width="1.500" stroke-linejoin="round"') + _.l('M13 56h44M11 59.500h48', S, 1.600, 'stroke-dasharray="3 3"') + _.el(38, 46, 22, 9.500, '#f9ab48') + _.l('M54 42q9 1 8 9', '#dc7718', 4) + _.l('M36 38l1 5M43 38l1 5M49 40l0 5', '#dc7718', 2) + cat('mikan', 22, 40, .54, { eye: 'close' }) + txt(12, 21, 'z', 9) + txt(20, 13, 'z', 12) + bubble2(61, 16, 38, 27) + cat('mikan', 61, 17, .44) + _.c(74, 34, 2.600, S) + _.c(79, 41, 1.800, S); },
    hosi3: function () { return cat('kinako', 24, 43, .66, { look: 2.200, meow: 1 }) + _.p('M31 55q2.500 4 0 5.500-2.500-1.500 0-5.500z', BL) + cone(65, 29, 1.250) + _.paw(65, 52, '#fffaf1', 1) + _.l('M43 26l6-3M45 35h7M43 17l5-6', '#f5a623', 2.400); },
    teru1: function () { return _.l('M6 7h34', 'var(--c-brown)', 3) + _.l('M22 8v7', S, 1.600) + _.c(22, 22, 8, '#fff', 'stroke="' + S + '" stroke-width="1.500"') + _.p('M22 29q-4 10-12 15 5 2 7-1 2 4 5 1 3 3 5-1 2 3 7 1-8-5-12-15z', '#fff', 'stroke="' + S + '" stroke-width="1.500" stroke-linejoin="round"') + _.l('M17 29.500h10', RD, 2.600) + _.c(19, 21.500, 1.200, S) + _.c(25, 21.500, 1.200, S) + _.l('M19.500 25q2.500 2 5 0', S, 1.300) + cat('tora', 56, 49, .54, { eye: 'happy' }) + _.c(57, 33.500, 1.600, S) + _.c(60, 30.500, 2.200, S) + bubble2(65, 16, 31, 25) + sunny(65, 16, 5); },
    teru2: function () { return _.l('M8 6l-3 8M20 3l-3 7M68 4l-3 8M79 10l-3 8M8 28l-3 8M78 32l-3 8M12 50l-3 8M76 52l-3 8', BL, 2) + open(43, 27, 1.250) + cat('tora', 40, 46, .62, { eye: 'happy' }) + love(63, 45, .9); },
    teru3: function () { return _.l('M8 6l-3 8M20 3l-3 7M32 7l-3 8M8 28l-3 8M44 28l-3 8M6 48l-3 8M52 50l-3 8M46 5l-3 7', BL, 2) + cat('tora', 28, 44, .62, { eye: 'close' }) + drop(12, 40, 1) + drop(45, 47, 1) + _.el(28, 61, 21, 3.500, 'var(--c-blue-bg)', 'stroke="' + BL + '" stroke-width="1.400"') + _.c(48, 34, 1.800, S) + _.c(52, 30, 2.600, S) + bubble2(66, 17, 32, 30) + open(66, 20, .62); },
    yasai1: function () { return spot(20) + mama('tora', 20, 33, .62) + _.paw(37, 44, '#c3ccd9', .9) + plate(47, 47, .42) + veg(47, 42, .78) + cat('tora', 70, 47, .42) + arrow('M40 25h10', 55, 25, 0, OR); },
    yasai2: function () { return spot(62) + mama('tora', 16, 30, .44) + arrow('M27 25h7', 39, 25, 0, OR) + plate(37, 50, .5) + veg(37, 44, .92) + cat('tora', 63, 41, .62, { eye: 'close' }) + drop(78, 34, .9) + drop(49, 33, .8); },
    kan1: function () { return _.r(38, 5, 40, 42, '#8a5a34', 2) + _.r(42, 9, 32, 34, '#bfe3f7', 0) + fuji(58, 43) + _.p('M42 9h11q-1 12-11 15zM74 9H63q1 12 11 15z', 'var(--c-pink-bg)', 'stroke="' + RD + '" stroke-width="1.200" stroke-linejoin="round"') + _.r(35, 46, 46, 4, '#6e4526', 1) + cat('tora', 16, 42, .58, { look: 2 }) + _.l('M31 33l4-2M33 41h3', BL, 2.200); },
    kan2: function () { return _.r(42, 2, 6, 62, 'var(--c-brown)', 0) + cat('mike', 67, 40, .52, { meow: 1, eye: 'happy' }) + note(72, 14) + note(58, 18) + _.l('M37 26q-4 6 0 12M31 23q-6 9 0 18', BL, 2.400) + cat('tora', 16, 44, .58, { eye: 'close' }) + note(22, 14); },
    kan3: function () { return cake(63, 47, 1.150) + cat('tora', 20, 40, .66, { eye: 'happy' }) + _.l('M57 25q-7-5-13 0t-12 1M52 34q-5-4-9 0t-8 1', '#e0688a', 2.400) + _.l('M58 16q-6-4-10 0t-9 1', '#e0688a', 2, 'opacity=".6"'); },
    /* 補充:門後面有人?沒有人?誰都可以? */
    dare1: function () { return _.r(10, 4, 42, 58, '#8a5a34', 2) + _.r(16, 10, 30, 27, '#dfeefa', 2, 'stroke="' + S + '" stroke-width="1.400"') + _.p('M20 37q-1-13 4-16l-1.500-8 7 4.500q1.500-.5 3 0l7-4.500-1.500 8q5 3 4 16z', '#39404f', 'opacity=".72"') + _.c(46, 45, 2.200, '#ffd25a') + _.l('M4 62h54', LN, 2.400) + bubble(68, 20, 26, 25, '?'); },
    dare2: function () { return _.r(4, 5, 76, 55, 'var(--c-yellow-bg)', 4) + _.r(9, 10, 20, 17, 'var(--c-sky-bg)', 1, 'stroke="' + S + '" stroke-width="1.500"') + _.l('M19 10v17M9 18.500h20', S, 1.200) + _.el(48, 53, 21, 5, RD) + _.p('M33 50q-3-17 5-21l-1.500-10 9 5.500q2.500-.8 5 0l9-5.500-1.500 10q8 4 5 21z', 'none', 'stroke="' + S + '" stroke-width="1.700" stroke-dasharray="3.500 3.500" stroke-linejoin="round"'); },
    dare3: function () { return _.r(5, 9, 32, 53, '#8a5a34', 1) + _.r(9, 12, 24, 50, 'var(--card)', 0) + _.p('M4 8h34v13q-4.200 3-8.500 0-4.200 3-8.500 0-4.200 3-8.500 0-4.200 3-8.500 0z', BL) + _.l('M2 62.500h80', LN, 2.400) + cat('tora', 21, 47, .44, { eye: 'happy' }) + cat('mikan', 44, 49, .4) + cat('kuro', 60, 49, .4) + cat('mike', 75, 49, .36) + arrow('M70 26H54', 48, 26, 180, OR); },
    /* 前後一對的詞:想像下雨、等不到公車、歡迎來玩 */
    pair1: function () { return cat('tora', 23, 45, .64, { look: 1.4 }) + _.c(38, 27, 2, S) + _.c(42, 22, 3, S) + bubble2(61, 19, 40, 32) + cloud(61, 13, .8) + rain(61, 23) + shut(58, 50, .8); },
    pair2: function () { return _.l('M4 61h76', LN, 2.400) + _.l('M62 61V24', S, 2.600) + _.c(62, 15, 10.500, BL) + _.r(56, 10, 12, 8, '#fff', 2) + _.l('M57 14.500h10', BL, 1.200) + _.c(59, 19.500, 1.400, '#fff') + _.c(65, 19.500, 1.400, '#fff') + cat('tora', 28, 43, .6, { eye: 'close' }) + drop(47, 29, 1) + _.c(35, 14, 1.900, S) + _.c(42, 14, 1.900, S) + _.c(28, 14, 1.900, S); },
    pair3: function () { return home(17, 60, .95) + _.l('M4 61h76', LN, 2.400) + cat('tora', 50, 42, .6, { eye: 'happy', meow: 1 }) + _.p('M72 24q-9-6-6-11 4-4 6 1 2-5 6-1 3 5-6 11z', RD) + _.l('M31 26l-4-4M33 19l-1-6', '#f5a623', 2.200); },
    /* 第 12 章(N3):好冷、對上了、小偵探 */
    samui: function () { return _.r(3, 5, 78, 55, 'var(--c-blue-bg)', 7) + flake(14, 17, 4) + flake(70, 14, 5) + flake(66, 50, 3.500) + cat('tora', 41, 36, .86, { eye: 'close' }) + _.l('M17 27q-4 3.500 0 7t0 7M65 27q4 3.500 0 7t0 7', BL, 2.400) + drop(42.500, 49, .8); },
    hirameki: function () { return cat('tora', 40, 46, .72, { eye: 'big', ec: '#ffd257' }) + bulb(40, 13, 1) + _.l('M23 8l-6-4M21 17h-7M57 8l6-4M59 17h7', '#f5a623', 2.600); },
    suiri1: function () { return _.g('translate(27 20) scale(.76)', plate(0, 0, 1) + _.p('M-16 0q9-8 18-7 9 1 13 7-4 6-13 7-9 1-18-7l-8 6q2-6 0-12z', 'none', 'stroke="#69738c" stroke-width="2.200" stroke-dasharray="4 3"')) + _.pad(21, 47, .55, S, 70) + _.pad(35, 54, .55, S, 70) + _.pad(76, 27, .5, S, 40) + lens(57, 38, .92); },
    suiri2: function () { return spot(42) + cat('kuro', 42, 37, .92, { look: 2.400 }) + _.g('translate(49 53) rotate(-14)', _.fish(0, 0, .85, OR)) + drop(66, 22, 1.200) + _.l('M12 14l7 5M10 27h8M72 14l-7 5', PIN, 2.400); },
    /* 第 13 章(N3):一開門、偏偏在這時候、想進去和不肯出來、越冷越擠 */
    totan1: function () { return _.r(28, 3, 32, 57, '#8a5a34', 1) + _.r(31, 6, 26, 54, '#c98d4e', 0) + _.r(37, 11, 15, 15, '#dba262', 1) + _.r(37, 34, 15, 19, '#dba262', 1) + _.c(35, 30, 2.200, '#ffd25a') + _.l('M2 61h80', LN, 2.400) + cat('kuro', 69, 46, .52, { look: -2.400 }) + cat('tora', 13, 28, .5) + _.l('M19 42q8-1 14-9', '#c9d0dc', 5) + _.paw(34, 32, '#c3ccd9', .8); },
    totan2: function () { return _.r(26, 3, 34, 57, LN, 1) + _.r(30, 7, 26, 53, 'var(--c-yellow-bg)', 0) + _.p('M56 7L43 2v60l13-2z', '#c98d4e') + _.l('M2 61h80', LN, 2.400) + cat('tora', 13, 36, .5, { meow: 1 }) + cat('kuro', 67, 41, .54, { eye: 'happy' }) + _.l('M51 33H38M49 42H34M51 51H40', S, 2.200) + _.l('M22 16l-3-5M13 13V7', '#f5a623', 2.400); },
    saichuu1: function () { return tub(29, 60, .86) + cat('tora', 27, 27, .54, { look: 2, ext: _.p('M-10-20.500q0-7 4-7.300H7q4 .3 4 7.300-10 3-21 0z', '#fff', 'stroke="#a9bcd6" stroke-width="1.300"') }) + foam(13, 37, 1) + foam(42, 38, .9) + _.r(61, 29, 14, 25, '#39404f', 3) + _.r(63, 33, 10, 16, '#bfe3f7', 1) + _.l('M58 24q-4-5-1-10M66 21q-2-5 1-10M74 22q1-5 5-8', PIN, 2.400); },
    saichuu2: function () { return cat('tora', 36, 24, .68, { eye: 'close' }) + drop(56, 18, 1) + _.r(5, 45, 60, 6, 'var(--c-brown)', 2) + _.l('M11 51v12M59 51v12', S, 3) + _.p('M20 45l4-9h20l3 9z', '#fff', 'stroke="' + S + '" stroke-width="1.300" stroke-linejoin="round"') + _.l('M27 39h12M26 42h11', '#69738c', 1.200) + _.l('M50 44l5-11', '#ffc63a', 3) + bubble2(68, 34, 25, 17) + txt(68, 38, 'ぐう', 10, 'var(--ink)') + _.l('M63 56q3-3 6 0t6 0', PIN, 2.200); },
    youto1: function () { return box(54, 60, 1, 1) + cat('tora', 24, 33, .72, { look: 2.400 }) + _.paw(41, 38, '#c3ccd9', .95) + arrow('M36 12q13-6 20 7', 57, 25, 78, OR); },
    youto2: function () { return box(36, 61, 1.300, 1, cat('tora', 0, -21, .6, { eye: 'close' })) + arrow('M62 41h7', 75, 41, 0, S) + _.l('M62 12l13 13M75 12L62 25', PIN, 3.400); },
    tsure1: function () { return futon(60, 1) + cat('tora', 42, 31, .6, { eye: 'close' }) + momiji(14, 13, 1) + momiji(68, 18, .8) + momiji(26, 24, .6); },
    tsure2: function () { return flake(11, 10, 4) + flake(73, 9, 4) + flake(42, 7, 3) + cat('mike', 14, 31, .5, { eye: 'close' }) + cat('mikan', 70, 31, .5, { eye: 'close' }) + cat('kuro', 33, 29, .52, { eye: 'close' }) + cat('tora', 52, 29, .52, { eye: 'close' }) + futon(60, 1); },
    /* 第 14 章(N3):安靜和很吵、一個箱子兩種看法、圍著誰、透過誰 */
    taishi1: function () { return _.r(4, 6, 76, 54, 'var(--c-blue-bg)', 7) + cat('kuro', 42, 27, .74, { eye: 'close' }) + _.p('M42 46q-9-6-22-3v13q13-3 22 3 9-6 22-3V43q-13-3-22 3z', '#fff', 'stroke="' + S + '" stroke-width="1.500" stroke-linejoin="round"') + _.l('M42 46v13M26 48q6-1 11 1M47 49q5-2 11-1', S, 1.200) + _.paw(23, 53, '#4a4857', .8, 'rgba(255,255,255,.4)') + _.paw(61, 53, '#4a4857', .8, 'rgba(255,255,255,.4)'); },
    taishi2: function () { return _.r(4, 6, 76, 54, 'var(--c-orange-bg)', 7) + cat('mikan', 38, 30, .74, { meow: 1, eye: 'happy' }) + _.r(26, 47, 25, 13, PIN, 2) + _.el(38.500, 47, 12.500, 3.600, '#fff', 'stroke="' + S + '" stroke-width="1.200"') + _.l('M22 35l12 10M55 35L43 45', 'var(--c-brown)', 2.600) + note(66, 14) + note(14, 18) + note(70, 34) + _.l('M59 27l6-3M60 33h6', BL, 2.200); },
    hako1: function () { return box(34, 60, 1.250) + _.g('translate(66 60)', _.p('M-10 0q-4-13 5-20l-3-5h16l-3 5Q14-13 10 0z', '#8b95ad') + _.l('M-5-20h10', S, 2)) + _.l('M56 12l12 12M68 12L56 24', PIN, 3); },
    hako2: function () { return _.p('M10 29L42 5l32 24z', RD) + box(42, 62, 1.420, 1, cat('tora', 0, -17, .5, { eye: 'happy' })) + love(74, 14, .7); },
    isu1: function () { return box(40, 62, 1.100) + sit(40, 26, 1) + _.l('M4 62.500h76', LN, 2.400); },
    chuushin: function () { return _.c(42, 34, 15.500, 'var(--c-yellow-bg)', 'stroke="' + OR + '" stroke-width="2"') + cat('tora', 42, 36, .56, { eye: 'happy' }) + cat('mike', 11, 17, .4, { look: 2 }) + cat('kuro', 73, 17, .4, { look: -2 }) + cat('mikan', 11, 53, .4, { look: 2 }) + cat('kinako', 73, 53, .4, { look: -2 }) + mini(23, 24, 30) + mini(61, 24, 150) + mini(23, 45, -30) + mini(61, 45, 210); },
    tooshi: function () { return _.c(42, 44, 17, 'var(--c-yellow-bg)') + cat('tora', 13, 48, .5) + cat('mike', 42, 44, .56, { eye: 'happy' }) + cat('kuro', 70, 48, .5) + arrow('M15 27Q40-4 64 15', 67, 21, 60, OR); },
    /* 第 15 章(N3):越看越可愛、聚光燈、怕魚的貓、換人、抱枕、不只 */
    bahodo1: function () { return _.r(16, 8, 52, 50, 'var(--card)', 5, 'stroke="' + S + '" stroke-width="1.600"') + cat('kinako', 42, 37, .6) + love(62, 14, .5); },
    bahodo2: function () { return _.r(2, 3, 80, 60, 'var(--c-pink-bg)', 6) + cat('kinako', 40, 41, 1.160, { eye: 'happy' }) + love(11, 14, .7) + love(71, 15, 1) + love(73, 47, .6); },
    koso1: function () { return cat('tora', 21, 38, .6, { eye: 'happy' }) + cat('mike', 63, 38, .6) + _.l('M37 30l6-3M38 38h7', BL, 2.400) + _.l('M4 60h76', LN, 2.400); },
    koso2: function () { return spot(62) + cat('tora', 18, 42, .52) + _.g('rotate(-14 62 40)', cat('mike', 62, 39, .68, { eye: 'happy' })) + arrow('M43 32h-3', 34, 32, 180, OR); },
    kuseni: function () { return cat('kuro', 57, 30, .72, { look: -2.400, meow: 1 }) + _.l('M37 13l-4-6M45 8l-1-6M75 12l4-6', S, 2.400) + drop(76, 30, 1.100) + _.fish(17, 51, 1, OR) + _.l('M2 61h80', LN, 2.400) + _.l('M36 50h-6M37 56h-5', S, 2) + _.paw(48, 53, '#4a4857', .8, 'rgba(255,255,255,.4)') + _.paw(66, 53, '#4a4857', .8, 'rgba(255,255,255,.4)'); },
    kawari1: function () { return cat('tora', 42, 26, .74, { eye: 'happy', ext: _.p('M-11.500-18Q-11-31 0-31T11.500-18z', '#2f9a62') + _.p('M-14.500-17.500Q0-25 14.500-17.500l-.800 3.200Q0-20.500-13.700-14.300z', '#1f6b43') + _.c(0, -31, 1.600, '#1f6b43') }) + _.r(4, 42, 76, 20, '#dba262', 2) + _.r(4, 42, 76, 5, '#b87a3c', 1) + _.r(24, 49, 36, 11, '#fff', 2) + txt(42, 58, '店長', 10, '#1c2447') + _.paw(24, 42, '#c3ccd9', .9) + _.paw(60, 42, '#c3ccd9', .9); },
    kawari2: function () { return cat('tora', 17, 42, .6, { eye: 'happy' }) + cat('mikan', 65, 42, .6, { eye: 'close' }) + _.fish(42, 13, .8, OR) + arrow('M33 23h11', 50, 23, 0, OR) + _.l('M31 45q12 0 24-14', '#c9d0dc', 5.500) + _.paw(57, 27, '#c3ccd9', .9) + arrow('M49 57H39', 33, 57, 180, BL); },
    yori1: function () { return _.el(42, 44, 30, 16, '#ffd9a0', 'stroke="#dcae6a" stroke-width="1.500"') + _.p('M22 34l-1-11 10 6zM62 34l1-11-10 6z', '#ffd9a0', 'stroke="#dcae6a" stroke-width="1.500" stroke-linejoin="round"') + _.l('M30 43q3-2.500 6 0M48 43q3-2.500 6 0', S, 1.700) + txt(42, 20, '?', 20, BL); },
    yori2: function () { return _.r(4, 16, 76, 30, 'var(--c-green-bg)', 7) + _.r(1, 28, 11, 30, GR, 5) + _.r(72, 28, 11, 30, GR, 5) + _.r(8, 44, 68, 14, GR, 4) + _.p('M15 24q11 3 21-1 2 11 0 21-11-2-21 0-2-10 0-20z', '#ffd0dc', 'stroke="#e59ab0" stroke-width="1.300" stroke-linejoin="round"') + _.p('M44 24q11 3 21-1 2 11 0 21-11-2-21 0-2-10 0-20z', '#ffd9a0', 'stroke="#dcae6a" stroke-width="1.300" stroke-linejoin="round"') + _.p('M46 26l-2-8 7 5zM63 25l2-8-7 5z', '#ffd9a0', 'stroke="#dcae6a" stroke-width="1.300" stroke-linejoin="round"') + _.l('M49 33q2-2 4 0M57 33q2-2 4 0M54 37q1 1.500 2 0', '#7a5a2a', 1.400); },
    dake1: function () { return home(16, 60, 1) + _.l('M2 61h80', LN, 2.400) + cat('mike', 52, 42, .72, { eye: 'happy' }) + arrow('M78 20H64', 57, 20, 180, BL); },
    dake2: function () { return home(16, 60, 1) + _.l('M2 61h80', LN, 2.400) + cat('mike', 42, 45, .52, { eye: 'happy' }) + dog(67, 45, .5) + txt(55, 28, '+', 15, OR) + arrow('M76 12H64', 57, 12, 180, BL); },
    /* 第 16 章(N3):沒關、站一路、吃光和吃不完、一條魚、跳進被窩、剛出爐、油漆、滿身 */
    ppa1: function () { return tap(30, 21, 1) + _.l('M47 25V47', '#5aa9ee', 6) + _.p('M22 44h50l-5 16H27z', '#fff', 'stroke="' + S + '" stroke-width="1.600" stroke-linejoin="round"') + _.p('M23 45h48l-1.600 5q-4-3-8 0t-8 0-8 0-8 0-8 0-5 0z', '#5aa9ee') + _.l('M21 46q-4 5-3 13M73 46q4 5 3 13', '#5aa9ee', 3) + _.el(46, 62.500, 34, 2.600, 'var(--c-blue-bg)', 'stroke="' + BL + '" stroke-width="1.200"') + _.l('M58 28l5-3M36 28l-4-2', '#5aa9ee', 2); },
    ppa2: function () { return _.r(3, 4, 78, 56, 'var(--c-sky-bg)', 7) + _.l('M6 11h72', S, 3) + [20, 45, 66].map(function (x) { return _.l('M' + x + ' 12v7', S, 2.200) + _.c(x, 24, 4.500, 'none', 'stroke="' + S + '" stroke-width="2.200"'); }).join('') + _.l('M41 48q9-8 4-20', '#c9d0dc', 6) + _.paw(45, 27, '#c3ccd9', .85) + cat('tora', 31, 41, .66, { eye: 'close' }) + drop(55, 40, 1) + _.l('M62 50q5-3 5-9M69 53q6-5 6-13', S, 1.800, 'opacity=".6"'); },
    kiru1: function () { return cat('tora', 42, 18, .58, { eye: 'happy' }) + plate(42, 48, 1) + _.l('M66 18l4-5M73 25l6-2M18 18l-4-5M11 25l-6-2', '#f5a623', 2.600) + _.l('M31 45l5 5 12-9', GR, 4); },
    kiru2: function () { return cat('tora', 16, 39, .6, { eye: 'close' }) + drop(33, 26, 1) + _.p('M34 52q3-20 12-27 5-11 11-11t11 11q9 7 12 27z', '#fffdf8', 'stroke="' + S + '" stroke-width="1.500" stroke-linejoin="round"') + _.fish(50, 36, .62, OR) + _.fish(65, 30, .62, RD) + _.fish(63, 45, .62, OR) + _.fish(46, 47, .5, RD) + _.p('M33 52h48q-3 10-12 11H45q-9-1-12-11z', BL); },
    kake1: function () { return cat('tora', 42, 17, .56, { eye: 'happy' }) + plate(42, 48, 1) + _.fish(43, 46, 1.750, OR) + sticks(71, 38, 24); },
    kake2: function () { return cat('tora', 42, 17, .56, { meow: 1 }) + plate(42, 48, 1) + _.g('translate(43 46) scale(1.750)', _.clip('M-18-9H0V9H-18z', _.fish(0, 0, 1, OR))) + boneR(43, 46) + sticks(71, 38, 24); },
    kake3: function () { return cat('tora', 42, 17, .56, { eye: 'happy' }) + plate(42, 48, 1) + bones(43, 46) + _.l('M66 17l4-5M18 17l-4-5', '#f5a623', 2.400); },
    komu: function () { return futon(61, 1.050) + _.p('M31 45q11-9 22 0-11 5-22 0z', '#39404f', 'opacity=".55"') + _.g('rotate(38 40 27)', cat('tora', 40, 27, .62, { eye: 'happy' })) + arrow('M9 32Q14 6 32 7', 39, 9, 22, OR) + _.l('M59 34l6-5M62 41h7M22 42l-5-4', S, 2.200); },
    tate1: function () { return _.r(8, 50, 68, 8, '#8b95ad', 3) + bread(26, 40, 1) + bread(57, 40, 1) + _.l('M20 24q-4-4 0-8t0-8M30 24q-4-4 0-8t0-8M52 24q-4-4 0-8t0-8M62 24q-4-4 0-8t0-8', OR, 2.200, 'opacity=".75"'); },
    tate2: function () { return _.r(4, 39, 48, 7, '#4fae63', 2) + _.r(4, 27, 48, 7, '#4fae63', 2) + _.l('M10 27v34M46 27v34', S, 3) + _.p('M14 46v5q0 2 1.500 2t1.500-2v-5zM30 46v8q0 2 1.500 2t1.500-2v-8zM38 34v3q0 2 1.500 2t1.500-2v-3z', '#4fae63') + _.r(16, 8, 26, 17, '#fff', 2, 'stroke="' + PIN + '" stroke-width="2"') + txt(29, 19.500, 'ペンキ', 7.600, PIN) + cat('mame', 68, 40, .5, { look: -2.200 }) + _.l('M2 62h80', LN, 2.400); },
    darake1: function () { return cat('mike', 42, 31, .9, { eye: 'happy' }) + [[27, 27, 4], [55, 41, 5], [38, 13.500, 3.500], [58, 20, 3.200], [30, 42, 3]].map(function (a) { return _.el(a[0], a[1], a[2] * 1.200, a[2], '#8a6238'); }).join('') + mud(12, 59) + mud(28, 62) + mud(56, 62) + mud(72, 58) + _.c(10, 22, 2, '#8a6238') + _.c(74, 34, 2.200, '#8a6238'); },
    darake2: function () { return _.p('M27 10q7 6 14 0l13 7-5 13-6-2v31H25V28l-6 2-5-13z', '#39404f') + [[29, 24, 30], [36, 31, -40], [30, 39, 70], [38, 46, 10], [31, 52, -20], [22, 21, 50], [46, 21, -60], [36, 18, 15]].map(function (a) { return _.g('translate(' + a[0] + ' ' + a[1] + ') rotate(' + a[2] + ')', _.l('M-4 0q4-3 8 0', '#ffe3b0', 1.500)); }).join('') + cat('mofu', 67, 46, .5, { eye: 'happy' }); },
    /* 第 17 章(N3):只剩走路、腿上的貓、沒有鑰匙、許願、照著地圖 */
    shika1: function () { return _.r(2, 3, 80, 45, '#26304f', 6) + moon(16, 16, .75) + _.g('translate(50 0)', _.p('M0 19h32v25H0q-3 0-3-3V22q0-3 3-3z', GR) + _.r(3, 24, 9, 9, '#ffe9a8', 1) + _.r(16, 24, 9, 9, '#ffe9a8', 1) + _.c(1, 38, 2, '#ff6b5e') + _.c(9, 45, 3, '#8b95ad') + _.c(24, 45, 3, '#8b95ad')) + _.l('M44 26h-7M43 33h-9M44 40h-6', '#cfd8ea', 2) + _.r(2, 48, 80, 14, LN, 2) + _.l('M4 51h76', '#ffc63a', 2) + cat('tora', 18, 45, .5, { eye: 'close' }) + drop(33, 32, 1); },
    shika2: function () { return _.r(2, 3, 80, 59, '#26304f', 6) + moon(68, 15, .8) + star(20, 13, 1.700) + star(40, 9, 1.300) + star(50, 20, 1.300) + _.p('M12 62Q34 44 52 40t22-10l4 3q-8 9-20 13T40 62z', '#8b95ad') + _.g('translate(70 33)', _.r(-7, -10, 14, 10, '#ffe9a8', 1) + _.p('M-9-9L0-17l9 8z', PIN)) + cat('tora', 24, 40, .56, { look: 1.600 }) + _.pad(18, 57, .42, '#26304f', 55); },
    wakeniwa: function () { return cat('tora', 42, 19, .66) + drop(62, 14, 1.100) + _.p('M12 62q-4-19 10-21h40q14 2 10 21z', BL) + _.l('M42 47v15', 'rgba(255,255,255,.5)', 1.600) + _.el(45, 46, 21, 9, '#fff3df', 'stroke="#e3c7a4" stroke-width="1.300"') + cat('mofu', 30, 46, .4, { eye: 'close' }) + txt(66, 34, 'z', 10) + txt(73, 27, 'z', 13); },
    youga: function () { return _.r(36, 3, 38, 58, '#8a5a34', 1) + _.r(40, 7, 30, 54, '#c98d4e', 0) + _.c(47, 34, 5, '#ffd25a') + _.c(47, 33, 1.500, '#5a3a1c') + _.p('M46.200 33h1.600l.8 4h-3.200z', '#5a3a1c') + _.l('M2 62h80', LN, 2.400) + cat('tora', 17, 44, .58, { eye: 'close' }) + drop(33, 31, .9) + _.g('translate(18 12)', _.c(-5, 0, 5, 'none', 'stroke="' + S + '" stroke-width="2" stroke-dasharray="3 2.500"') + _.l('M1 0h13M10 0v5M14 0v4', S, 2, 'stroke-dasharray="3 2.500"')); },
    negai: function () { return _.r(2, 3, 80, 59, '#26304f', 6) + star(63, 13, 3.200) + _.l('M59 16L38 27M61 19L46 31M56 13L41 18', '#ffe08a', 1.800) + star(74, 34, 1.600) + star(70, 50, 1.300) + star(12, 12, 1.500) + cat('tora', 28, 45, .62, { eye: 'close' }) + _.paw(22, 60, '#c3ccd9', .8) + _.paw(33, 60, '#c3ccd9', .8) + _.fish(62, 45, .75, OR); },
    toori1: function () { return _.p('M6 14l18-5 18 5 18-5v36l-18 5-18-5-18 5z', '#fff8e4', 'stroke="' + S + '" stroke-width="1.500" stroke-linejoin="round"') + _.l('M24 9v36M42 14v36', S, .9, 'opacity=".5"') + _.l('M12 42q4-12 13-12t11-7 14-4', PIN, 2.600, 'stroke-dasharray="4 4"') + pin(51, 21, .72) + cat('tora', 66, 48, .56, { look: -2 }) + _.paw(54, 50, '#c3ccd9', .8); },
    toori2: function () { return _.r(6, 21, 46, 39, 'var(--c-sky-bg)', 1, 'stroke="' + S + '" stroke-width="1.400"') + _.r(3, 11, 52, 12, '#a34a12', 2) + _.pad(19, 17, .5, '#fff', 0) + txt(37, 20.500, 'CAFE', 9, '#fff') + _.r(11, 28, 21, 18, '#fff', 1, 'stroke="' + S + '" stroke-width="1.200"') + cat('kuro', 21.500, 39, .34, { eye: 'happy' }) + _.r(37, 32, 11, 28, 'var(--c-brown)', 1) + _.l('M2 61h80', LN, 2.400) + cat('tora', 67, 45, .56, { eye: 'happy' }) + _.l('M59 16l5 6 11-12', GR, 4.200); },
    /* 第 18 章(N3):假如貓會說話、說是老虎、居然進浴缸、那個什麼、因為好吃嘛 */
    yume: function () { return cat('tora', 16, 47, .54, { look: 1.600 }) + _.c(29, 31, 2, S) + _.c(33, 26, 3, S) + bubble2(58, 21, 48, 38) + cat('mikan', 46, 26, .42, { meow: 1 }) + txt(67, 24, 'ごはん', 7.500, 'var(--ink)') + _.l('M56 14l4-3M57 32l4 3', OR, 1.800); },
    itte1: function () { return _.p('M42 3l6 6 9-5 2 9 11-1-3 9 10 4-8 7 6 9-11 1 0 10-10-3-5 9-7-7-8 7-4-9-10 3 1-10-11-1 6-9-8-7 10-4-3-9 11 1 2-9 9 5z', 'var(--c-orange-bg)', 'stroke="' + OR + '" stroke-width="1.500" stroke-linejoin="round"') + tiger(42, 33, .86); },
    itte2: function () { return _.r(6, 8, 72, 52, 'var(--card)', 7, 'stroke="' + LN + '" stroke-width="1.500"') + cat('mikan', 42, 40, .7, { meow: 1 }) + txt(64, 25, 'ニャ', 9, 'var(--ink)') + _.l('M58 31l5-3', S, 1.800); },
    nante: function () { return tub(48, 61, .98) + cat('mikan', 46, 27, .54, { eye: 'happy', ext: _.p('M-10-20.500q0-7 4-7.300H7q4 .3 4 7.300-10 3-21 0z', '#fff', 'stroke="#a9bcd6" stroke-width="1.300"') }) + foam(31, 37, .9) + foam(63, 38, .8) + _.l('M69 20q-3-4 0-7t0-7M76 24q-3-4 0-7', S, 1.600, 'opacity=".6"') + cat('tora', 12, 44, .4, { look: 2 }) + txt(13, 24, '!', 18, PIN); },
    kke: function () { return _.r(46, 4, 32, 57, '#dfe5ef', 3, 'stroke="' + S + '" stroke-width="1.500"') + _.l('M46 24h32M51 12v7M51 30v12', S, 2) + _.l('M2 62h80', LN, 2.400) + cat('tora', 22, 45, .64, { look: 2 }) + txt(18, 19, '?', 17, BL) + _.c(29, 17, 1.500, S) + _.c(34, 17, 1.500, S) + _.c(39, 17, 1.500, S); },
    mon: function () { return cat('mikan', 40, 27, .82, { eye: 'happy' }) + _.c(31, 38, 2.600, '#fff3d6', 'stroke="#e3c7a4" stroke-width=".800"') + _.c(49, 37, 2.200, '#fff3d6', 'stroke="#e3c7a4" stroke-width=".800"') + _.c(46, 41, 1.600, '#fff3d6', 'stroke="#e3c7a4" stroke-width=".800"') + cup(18, 58, 1) + cup(34, 60, 1) + cup(50, 60, 1) + cup(66, 58, 1) + _.l('M66 20q4-5 8-1M68 28q5-2 8 1', '#e0688a', 2.200); }
  };
  function drop(x, y, k) { return _.g('translate(' + x + ' ' + y + ') scale(' + k + ')', _.p('M0-6q5.500 7 0 10.500-5.500-3.500 0-10.500z', '#5aa9ee')); }
  function sticks(x, y, a) { return _.g('translate(' + x + ' ' + y + ') rotate(' + a + ')', _.l('M-2.500-15L-1 17M3.500-15L2 17', 'var(--c-brown)', 2.200)); }
  function bowl0(x, y, k) { return _.g('translate(' + x + ' ' + y + ') scale(' + k + ')', _.el(0, 13, 16, 3, LN) + _.p('M-19-4h38q-1 15-12 17H-7Q-18 11-19-4z', RD) + _.el(0, -4, 19, 5.500, '#fff', 'stroke="' + RD + '" stroke-width="1"') + _.el(2, -2.800, 9, 2, '#f3dcae')); }
  function shop(x, y, k) { return _.g('translate(' + x + ' ' + y + ') scale(' + k + ')', _.r(-15, -24, 30, 24, 'var(--c-sky-bg)', 1, 'stroke="' + S + '" stroke-width="1.200"') + _.r(-17, -31, 34, 9, GR, 1.500) + _.r(-9, -31, 5, 9, '#fff', 0) + _.r(1, -31, 5, 9, '#fff', 0) + _.r(11, -31, 5, 9, '#fff', 0) + _.r(-4, -15, 8, 15, '#fff', 0, 'stroke="' + S + '" stroke-width="1"') + _.l('M0-15V0', S, .9)); }
  function glass(x, y, k) { return _.g('translate(' + x + ' ' + y + ') scale(' + k + ')', _.p('M-7-10h14l-2 20H-5z', '#e4f3fd', 'stroke="' + S + '" stroke-width="1.500" stroke-linejoin="round"') + _.p('M-6-4h12l-1.500 13h-9z', '#5aa9ee') + _.l('M-3 0l.500 5', '#fff', 1.500)); }
  function shut(x, y, k) { return _.g('translate(' + x + ' ' + y + ') scale(' + k + ')', _.p('M-4-12h8l-3 23h-2z', BL) + _.l('M0-16v4M0 11v4', S, 1.800) + _.l('M0-16q0-3 3-3t3 3', S, 2)); }
  function open(x, y, k) { return _.g('translate(' + x + ' ' + y + ') scale(' + k + ')', _.l('M0-14V20q0 3-3 3t-3-3', S, 2) + _.p('M-23 0Q-22-16 0-17 22-16 23 0q-4-4-7.700 0-3.700-4-7.700 0-3.800-4-7.600 0-3.800-4-7.600 0-4-4-7.700 0-3.700-4-7.700 0z', RD) + _.l('M0-17q-7 6-7.600 17M0-17q7 6 7.600 17', '#fff', 1, 'opacity=".6"')); }
  function cloud(x, y, k) { return _.g('translate(' + x + ' ' + y + ') scale(' + k + ')', _.p('M-13 7q-6 0-6-5.500T-12-4q1-7 9-7t9 5q1-1 4-1 8 0 8 7t-7 7z', '#8b95ad')); }
  function rain(x, y) { return _.l('M' + (x - 14) + ' ' + y + 'l-2.500 7M' + (x - 5) + ' ' + (y + 1) + 'l-2.500 7M' + (x + 5) + ' ' + y + 'l-2.500 7M' + (x + 14) + ' ' + (y + 1) + 'l-2.500 7', BL, 2); }
  function mud(x, y) { return _.el(x, y, 3.800, 1.800, '#9b7a55') + _.el(x + 5, y, 1.600, 1.300, '#9b7a55'); }
  function stand(x, y, k) { return _.g('translate(' + x + ' ' + y + ') scale(' + k + ')', _.l('M9-11q9 1 8-9', '#9aa3b5', 3.600) + _.el(0, -11, 9.500, 9, '#c9d0dc') + _.l('M-4-6v4M4-6v4', '#c9d0dc', 5) + _.p('M-9 0q0-5 4-5h4v5zM1 0v-5h4q4 0 4 5z', RD) + cat('tora', 0, -26, .54, { eye: 'happy' })); }
  function soup(x, y) { return _.p('M' + (x - 8) + ' ' + y + 'h16q-1 8-5 8h-6q-4 0-5-8z', RD) + _.el(x, y, 8, 2.300, '#c98d4e'); }
  function bubble2(x, y, w, h) { return _.r(x - w / 2, y - h / 2, w, h, 'var(--card)', 11, 'stroke="' + S + '" stroke-width="1.500"'); }
  function moon(x, y, k) { return _.g('translate(' + x + ' ' + y + ') scale(' + k + ')', _.p('M3-9a9.500 9.500 0 1 0 6 13.500A8 8 0 0 1 3-9z', '#ffc63a')); }
  function storm(x, y, k) { return _.g('translate(' + x + ' ' + y + ') scale(' + k + ')', _.l('M3-4q6 4 1 9t-12 0q-6-8 1-15t18 0', BL, 4.600) + _.l('M-3 4q-6-4-1-9', BL, 4.600) + _.l('M12 2q0 10-10 14M-15-4q1-9 9-13', BL, 3)); }
  function plane(x, y, k) { return _.g('translate(' + x + ' ' + y + ') scale(' + k + ')', _.p('M-17-1l-3-9h4l5 6h12L-6-14h4L9-4h6q5 0 5 3t-5 3H8L-2 11h-4L1 2h-14q-3 0-4-3z', '#c9d3e4', 'stroke="' + S + '" stroke-width="1.300" stroke-linejoin="round"')); }
  function mug(x, y) { return _.p('M' + (x - 6) + ' ' + (y - 5) + 'h12v7q0 3-3 3h-6q-3 0-3-3z', GR) + _.l('M' + (x - 2.500) + ' ' + (y - 9) + 'q-2-2.500 0-5M' + (x + 2.500) + ' ' + (y - 9) + 'q-2-2.500 0-5', S, 1.400, 'opacity=".55"'); }
  function cone(x, y, k) { return _.g('translate(' + x + ' ' + y + ') scale(' + k + ')', _.p('M-7 2H7L0 17z', '#dba262') + _.l('M-4 3l5 8M4 3l-5 8', '#b87a3c', 1.100) + _.c(-4.500, -2, 5.500, '#ffb0c3') + _.c(4.500, -2, 5.500, '#fff3d6') + _.c(0, -8, 5.800, '#a8dcc0')); }
  function veg(x, y, k) { return _.g('translate(' + x + ' ' + y + ') scale(' + k + ')', _.l('M-4 1v5', '#8ccf6a', 4.600) + _.c(-8, -2, 4.600, '#3f9b55') + _.c(-1, -3, 4.800, '#3f9b55') + _.c(-4.500, -7, 5, '#4fae63') + _.p('M5-4q6-2 8 1L8 8z', '#f28a2e') + _.l('M10-4l2-5M11.500-3l5-3', '#3f9b55', 2)); }
  function plate(x, y, k) { return _.g('translate(' + x + ' ' + y + ') scale(' + k + ')', _.el(0, 2, 33, 14, LN) + _.el(0, 0, 33, 13.500, '#fff', 'stroke="' + S + '" stroke-width="1.600"') + _.el(0, 0, 24, 8.500, 'none', 'stroke="#c9d3e4" stroke-width="1.500"')); }
  function sit(x, y, k) { return _.g('translate(' + x + ' ' + y + ') scale(' + k + ')', _.l('M16 6q13 3 11-11', '#9aa3b5', 4.500) + _.el(8, 5, 15, 9, '#c9d0dc') + _.l('M12-3l1 6M17-1l1 5', '#69738c', 2.400) + cat('tora', -5, -3, .62)); }
  function desk(y) { return _.r(9, y, 66, 6, 'var(--c-brown)', 2) + _.l('M17 ' + (y + 6) + 'V62M67 ' + (y + 6) + 'V62', S, 3.200) + _.l('M4 62.500h76', LN, 2.400); }
  function home(x, y, k) { return _.g('translate(' + x + ' ' + y + ') scale(' + k + ')', _.r(-14, -22, 28, 22, 'var(--c-yellow-bg)', 1, 'stroke="' + S + '" stroke-width="1.200"') + _.p('M-18-21L0-37l18 16z', RD) + _.r(-4, -12, 8, 12, 'var(--c-brown)', 1) + _.r(6, -17, 5, 5, '#fff', .5, 'stroke="' + S + '" stroke-width=".800"')); }
  function spot(x) { return _.p('M' + (x - 5) + ' 2h10l13 56h-36z', 'var(--c-yellow-bg)') + _.el(x, 58, 18, 4, '#ffd25a', 'opacity=".6"'); }
  function trunk(x, y, k) { return _.g('translate(' + x + ' ' + y + ') scale(' + k + ')', _.l('M-5-10v-4h10v4', S, 2.200) + _.r(-13, -10, 26, 19, BL, 3) + _.l('M-7-10v19M7-10v19', '#fff', 1.400, 'opacity=".6"') + _.c(-8, 10.500, 2, S) + _.c(8, 10.500, 2, S)); }
  function love(x, y, k) { return _.g('translate(' + x + ' ' + y + ') scale(' + k + ')', _.p('M0 8q-11-7-8-13 4-5 8 1 4-6 8-1 3 6-8 13z', PIN)); }
  function win(x) { return _.r(x - 25, 6, 50, 44, '#8a5a34', 2) + _.r(x - 21, 10, 42, 36, '#bfe3f7', 0) + _.p('M' + (x - 21) + ' 46v-8q9-7 19-2 11-6 23 1v9z', '#8ccf8a') + _.c(x + 13, 18, 4, '#ffd25a') + _.r(x - 28, 49, 56, 4, '#6e4526', 1); }
  function fishL(x, y) { return _.g('translate(' + x + ' ' + y + ') scale(-1 1)', _.fish(0, 0, 1, OR)); }
  function mama(w, x, y, k) { return cat(w, x, y, k, { eye: 'happy', ext: _.p('M-13.500-14.500Q0-29 13.500-14.500 0-20-13.500-14.500z', '#e0688a') + _.c(-5, -19, 1.200, '#fff') + _.c(1.500, -21, 1.200, '#fff') + _.c(7, -18.500, 1.200, '#fff') }); }   /* 媽媽:包著三角巾 */
  function lift(y) { return _.r(23, 2, 38, 62, LN, 2) + _.l('M42 2V' + y, S, 1.600) + _.r(26, y, 32, 27, 'var(--card)', 2, 'stroke="' + S + '" stroke-width="2"') + _.l('M20 33h3M61 33h3', S, 2); }
  function cake(x, y, k) { return _.g('translate(' + x + ' ' + y + ') scale(' + k + ')', _.el(0, 9, 17, 3.500, LN) + _.p('M-13-4 6-12q8 0 8 6V8h-27z', '#fff3d6') + _.p('M-13-4 6-12q8 0 8 6v1.500h-27z', '#ff9fb4') + _.r(-13, 1, 27, 2.600, '#ff9fb4') + _.c(5, -14.500, 3.400, PIN) + _.l('M5.500-18q1-3 4-3', GR, 1.500)); }
  function sunny(x, y, q) { for (var i = 0, d = ''; i < 8; i++) { var a = i * Math.PI / 4; d += 'M' + (x + Math.cos(a) * q * 1.450).toFixed(1) + ' ' + (y + Math.sin(a) * q * 1.450).toFixed(1) + 'L' + (x + Math.cos(a) * q * 1.850).toFixed(1) + ' ' + (y + Math.sin(a) * q * 1.850).toFixed(1); } return _.l(d, '#f5a623', 2.200) + _.c(x, y, q, '#ffc63a'); }
  function bowl(x, y, k, cold) { return _.g('translate(' + x + ' ' + y + ') scale(' + k + ')', _.el(0, 13, 16, 3, LN) + _.p('M-19-4h38q-1 15-12 17H-7Q-18 11-19-4z', RD) + _.el(0, -4, 19, 5.500, '#fff3d6') + _.l('M-13-3.500q3-2 6 0t6 0 6 0M-9-6q3-2 6 0t5 0', '#e6a93f', 1.600) + _.c(9, -4.500, 3.200, '#fff') + _.c(9, -4.500, 1.400, '#ff9fb4') + (cold ? '' : _.l('M-5-12q-2.500-2.500 0-5M4-12q-2.500-2.500 0-5', S, 1.500, 'opacity=".55"'))); }
  function tag(x, y, s) { return _.p('M' + (x - 19) + ' ' + y + 'l7-8.500h27q3 0 3 3v11q0 3-3 3h-27z', 'var(--c-yellow-bg)', 'stroke="' + S + '" stroke-width="1.400" stroke-linejoin="round"') + _.c(x - 11.500, y, 1.700, S) + txt(x + 5, y + 4, s, 10.500, 'var(--ink)'); }
  function house(x, y) { return _.p('M' + (x - 11) + ' ' + y + 'v-13l11-9 11 9v13z', 'var(--c-yellow-bg)', 'stroke="' + S + '" stroke-width="1.400" stroke-linejoin="round"') + _.r(x - 3.500, y - 9, 7, 9, 'var(--c-brown)', 1); }
  function camera(x, y, k) { return _.g('translate(' + x + ' ' + y + ') scale(' + k + ')', _.r(-11, -7, 22, 15, '#39404f', 3) + _.r(-6, -10, 9, 5, '#39404f', 1.500) + _.c(0, .5, 5.500, '#dfe5ef') + _.c(0, .5, 3.400, BL) + _.c(7.500, -4, 1.300, PIN)); }
  function fuji(x, y) { return _.p('M' + (x - 14) + ' ' + y + 'l9-20q5-2 10 0l9 20z', BL) + _.p('M' + (x - 7.700) + ' ' + (y - 14) + 'l2.700-6q5-2 10 0l2.700 6-4-2-3.700 3-3.700-3z', '#fff'); }
  function note(x, y) { return _.el(x - 3, y + 6, 3.600, 2.700, BL) + _.l('M' + (x + .3) + ' ' + (y + 6) + 'v-13q1 4 5 5', BL, 2); }
  function rice(x, y) { return _.p('M' + (x - 9) + ' ' + y + 'q9-11 18 0z', '#fffdf8', 'stroke="' + S + '" stroke-width="1"') + _.p('M' + (x - 10) + ' ' + y + 'h20q-1 8-6 9h-8q-5-1-6-9z', BL); }
  function sakura(x, y) { for (var i = 0, s = ''; i < 5; i++) { var a = (i * 72 - 90) * Math.PI / 180; s += _.c((x + Math.cos(a) * 4.500).toFixed(1), (y + Math.sin(a) * 4.500).toFixed(1), 4.200, '#ffb0c3'); } return s + _.c(x, y, 2, '#e0688a'); }
  function flake(x, y, q) { for (var i = 0, d = ''; i < 3; i++) { var a = i * Math.PI / 3 + .3; d += 'M' + (x - Math.cos(a) * q).toFixed(1) + ' ' + (y - Math.sin(a) * q).toFixed(1) + 'L' + (x + Math.cos(a) * q).toFixed(1) + ' ' + (y + Math.sin(a) * q).toFixed(1); } return _.l(d, BL, 1.700); }
  function star(x, y, q) { return _.p('M' + x + ' ' + (y - q * 1.700) + 'q' + (q * .3) + ' ' + (q * 1.400) + ' ' + (q * 1.700) + ' ' + (q * 1.700) + '-' + (q * 1.400) + ' ' + (q * .3) + '-' + (q * 1.700) + ' ' + (q * 1.700) + '-' + (q * .3) + '-' + (q * 1.400) + '-' + (q * 1.700) + '-' + (q * 1.700) + ' ' + (q * 1.400) + '-' + (q * .3) + ' ' + (q * 1.700) + '-' + (q * 1.700) + 'z', '#ffe08a'); }
  function bulb(x, y, k) { return _.g('translate(' + x + ' ' + y + ') scale(' + k + ')', _.p('M-4.500 8q0-3-2.500-5.500A9 9 0 1 1 7 2.500Q4.500 5 4.500 8z', '#ffd84a', 'stroke="' + S + '" stroke-width="1.300" stroke-linejoin="round"') + _.r(-4, 8.500, 8, 4.500, '#9aa3b5', 1.500) + _.l('M-2.500 2l2.500-3 2.500 3', '#c98a00', 1.300)); }
  function lens(x, y, k) { return _.g('translate(' + x + ' ' + y + ') scale(' + k + ')', _.l('M9 9l11 12', 'var(--c-brown)', 5) + _.c(0, 0, 12.500, '#dff0fb', 'stroke="' + S + '" stroke-width="3"') + _.pad(0, 1, .72, '#4a5a80', 40)); }
  function box(x, y, k, o, inside) { return _.g('translate(' + x + ' ' + y + ') scale(' + k + ')', (o ? _.p('M-18-19l-8-5 7-6 9 6zM18-19l8-5-7-6-9 6z', '#c98d4e') + _.p('M-18-20h36v5h-36z', '#8f6233') : '') + (inside || '') + _.p('M-19-' + (inside ? 14 : 19) + 'h38l-2 ' + (inside ? 14 : 19) + 'h-34z', '#dba262') + _.r(-3.500, inside ? -14 : -19, 7, inside ? 5 : 8, '#efc78e', 0) + (o ? '' : _.l('M-19-19h38', '#b87a3c', 1.600))); }
  function tub(x, y, k) { return _.g('translate(' + x + ' ' + y + ') scale(' + k + ')', _.p('M-29-23h58q0 21-10 22h-38q-10-1-10-22z', '#fff', 'stroke="' + S + '" stroke-width="1.600" stroke-linejoin="round"') + _.r(-31, -26, 62, 5, '#dfe9f5', 2.500, 'stroke="' + S + '" stroke-width="1.300"') + _.l('M-17 0v2M17 0v2', S, 3.400)); }
  function foam(x, y, k) { return _.g('translate(' + x + ' ' + y + ') scale(' + k + ')', _.c(-5, 0, 4, '#fff', 'stroke="#a9d3ee" stroke-width="1.200"') + _.c(5, .5, 3.600, '#fff', 'stroke="#a9d3ee" stroke-width="1.200"') + _.c(0, -2.500, 4.800, '#fff', 'stroke="#a9d3ee" stroke-width="1.200"')); }
  function futon(y, k) { return _.g('translate(42 ' + y + ') scale(' + k + ')', _.p('M-38 0q-1-13 3-19 8-5 35-5t35 5q4 6 3 19z', RD) + _.p('M-35.500-18.500q8-5.500 35.500-5.500t35.500 5.500q1.500 3 2 6-10-4.500-37.500-4.500t-37.500 4.500q.5-3 2-6z', '#fff') + _.c(-22, -7, 2.600, '#ffd9cf') + _.c(-6, -8, 2.600, '#ffd9cf') + _.c(10, -7, 2.600, '#ffd9cf') + _.c(25, -7, 2.600, '#ffd9cf')); }
  function momiji(x, y, k) { return _.g('translate(' + x + ' ' + y + ') scale(' + k + ')', _.p('M0-9l2.500 5 5.500-2-1.500 5 4 2.500-5.500 1.500 1 4.500L0 5l-6 2.500 1-4.500-5.500-1.500 4-2.500L-8-6l5.500 2z', '#e2622b') + _.l('M0 3v7', '#a8431a', 1.500)); }
  function dog(x, y, k) { return _.g('translate(' + x + ' ' + y + ') scale(' + k + ')', _.p('M-17-8Q-17-23 0-23T17-8Q19 6 12 12 7 17 0 17T-12 12Q-19 6-17-8z', '#e8c48f') + _.p('M-15-19q-9 0-10 11-1 10 4 13 6-1 7-11 1-8-1-13zM15-19q9 0 10 11 1 10-4 13-6-1-7-11-1-8 1-13z', '#a8713d') + _.el(0, 8, 9.500, 7, '#fff6e4') + _.el(-7, -3, 2.400, 3, '#1c2447') + _.el(7, -3, 2.400, 3, '#1c2447') + _.el(0, 3.500, 3.400, 2.400, '#1c2447') + _.l('M0 6v2.500q-2 2.500-4.500 1M0 8.500q2 2.500 4.500 1', '#1c2447', 1.300) + _.p('M-1.800 11h4q.6 5-2 5t-2-5z', '#f08a8f')); }
  function tiger(x, y, k) { return _.g('translate(' + x + ' ' + y + ') scale(' + k + ')', _.c(-14, -16, 6.500, '#f2992e') + _.c(14, -16, 6.500, '#f2992e') + _.c(-14, -16, 3.200, '#fff3df') + _.c(14, -16, 3.200, '#fff3df') + _.p('M-20-2Q-20-20 0-20T20-2Q21 9 13 14 7 18 0 18T-13 14Q-21 9-20-2z', '#f2992e') + _.p('M-13 8q-1-6 6-6 4 0 7 2 3-2 7-2 7 0 6 6-1 9-13 9T-13 8z', '#fff8ec') + _.l('M0-19v7M-6-18l1.500 6M6-18l-1.500 6M-20-3l7 1M-19.500 4l6-.5M20-3l-7 1M19.500 4l-6-.5M-16-11l5 2.500M16-11l-5 2.500', '#2b1d12', 2.600) + _.l('M-11-6l6 2.500M11-6l-6 2.500', '#2b1d12', 2) + _.c(-7.500, -.8, 2.200, '#2b1d12') + _.c(7.500, -.8, 2.200, '#2b1d12') + _.p('M-3.500 4h7L0 7.800z', '#e0688a') + _.p('M-6 10.500h12q-1 5-6 5t-6-5z', '#a8403c') + _.p('M-5 10.500h2.600l-1.300 3zM5 10.500H2.400l1.300 3z', '#fff')); }
  function tap(x, y, k) { return _.g('translate(' + x + ' ' + y + ') scale(' + k + ')', _.r(-22, -5, 26, 9, '#9aa3b5', 2) + _.p('M2-5h11q9 0 9 9v3H12V6q0-2-2-2H2z', '#b7c0d0') + _.l('M-5-6v-6M-13-13h16', '#9aa3b5', 4) + _.r(-24, -10, 5, 19, '#8b95ad', 1.500)); }
  function cup(x, y, k) { return _.g('translate(' + x + ' ' + y + ') scale(' + k + ')', _.p('M-7-10h14l-2 13H-5z', '#e4f3fd', 'stroke="' + S + '" stroke-width="1.300" stroke-linejoin="round"') + _.p('M-4.700-1h9.400l-.500 3h-8.400z', '#c98d4e')); }
  function bones(x, y) { return _.g('translate(' + x + ' ' + y + ')', _.l('M-18 0h28M-12-5l2 5-2 5M-5-6l2 6-2 6M2-6l2 6-2 6', S, 1.900) + _.p('M-17 0l-10 7.500q3-7.500 0-15z', OR) + _.p('M9-7q9 1 10 7-1 6-10 7-3-7 0-14z', OR) + _.c(14, -1.500, 1.300, '#fff')); }
  function boneR(x, y) { return _.g('translate(' + x + ' ' + y + ')', _.l('M0 0h10M3.500-6l2 6-2 6', S, 1.900) + _.p('M9-7q9 1 10 7-1 6-10 7-3-7 0-14z', OR) + _.c(14, -1.500, 1.300, '#fff') + _.l('M0-7q2 1.800 0 3.500 2 1.800 0 3.500 2 1.800 0 3.500 2 1.800 0 3.500', '#fff', 1.600)); }
  function mini(x, y, a) { return _.g('translate(' + x + ' ' + y + ') rotate(' + a + ')', _.l('M-6 0H0', BL, 2.400) + _.p('M-1.500-3.600L4.500 0-1.500 3.600z', BL)); }
  function near2() { return cat('tora', 24, 45, .5) + cat('mike', 61, 45, .5) + txt(24, 65, '我', 9.5) + txt(61, 65, '你', 9.5); }
  function near(x, y) { return _.c(x, y - 5, 12, 'var(--c-yellow-bg)') + _.fish(x, y - 5, .9, OR) + near2(); }
  function pic(n) { return PIC[n] && _ ? '<span class="gpi">' + _.svg('0 0 84 66', PIC[n](), 'gpv') + '</span>' : ''; }

  if (root.UI) { root.UI.FIG.train = train; root.UI.FIG.four = four; root.UI.FIG.dan = dan; root.UI.FIG.te = te; root.UI.FIG.fork = fork; root.UI.FIG.forms = forms; root.UI.FIG.pic = pics; root.UI.FIG.line = line; root.UI.FIG.sure = sure; root.UI.FIG.cells = cells; }
  root.GRAM = { KEY: KEY, chapters: chapters, pts: pts, find: find, href: href, q: q, qs: qs, need: need, state: state, done: done, next: next, fresh: fresh, today: today, intro: intro, seen: seen, save: save, formula: formula, isJp: isJp, pieces: pieces, LAB: LAB, form: form, train: train, dan: dan, pic: pic, PICS: Object.keys(PIC), more: function (o) { Object.keys(o).forEach(function (k) { if (!PIC[k]) API_P.push(k); PIC[k] = o[k]; }); } };
  var API_P = root.GRAM.PICS;
})(typeof window !== 'undefined' ? window : globalThis);
