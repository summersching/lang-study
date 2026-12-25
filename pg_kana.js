/* pg_kana.js — 日文假名.html:五十音 · v2(2026-12-25 加「拼音」「連音」「重音」三段,畫面在 pg_sound.js)
   ------------------------------------------------------------------
   五十音表:點一格就念,並打開小卡(筆順動畫、字源、發音技巧、例詞、長得像的字);每一行可以整行念。下面有濁音、拗音、「差一拍」的比較。
   手寫:照著描 / 自己寫。一筆一筆判斷(起點、方向、形狀、筆順),錯了會說原因;寫完會看是不是寫成長得像的字。
   形近字:筆畫畫出來,差在哪裡用顏色標出來;可以只考形近字。
   測驗:聽音選字 / 看字選讀音,一次 10 題,答錯的進錯題本。
   筆畫、判斷、出題都在 jp_kana.js(KANA)。手寫只在手機裡算,不上傳、不存圖。
   紀錄:lang_jp_kana { 假名: { t 描完幾次, w 自己寫對幾次, l 最後一天 }, 'quiz:h'/'quiz:k': { b 最高分, n 次數 } };lang_jp_kset 平假名 h / 片假名 k;ST.add('k', 對不對) */
(function () {
  'use strict';
  var Z = JP.zh, R = JP.rich, H = JP.html, esc = JP.esc, IC = UI.IC, main = document.getElementById('main');
  var SET = JP.LS.get('lang_jp_kset') === 'k' ? 'k' : 'h', TABS = [['table', '五十音表'], ['spell', '拼音'], ['link', '連音'], ['accent', '重音'], ['write', '手寫'], ['like', '形近字'], ['quiz', '測驗']], cur = '', RUN = null, B = null;
  var MODE = 'trace', ROW = 0, CH = 'あ', QT = 'listen', ROWB = null;
  function conv(c) { return SET === 'k' ? KANA.toK(c) : c; }
  function rows() { return KANA.ROWS.map(function (r) { return r.split('').map(function (c) { return c === ' ' ? '' : conv(c); }); }); }
  function log(c) { return ST.read('lang_jp_kana')[c] || { t: 0, w: 0 }; }
  function halt() { SNDP.halt(); if (RUN) { RUN.stop(); RUN = null; } if (B) { B.stop(); B = null; } UI.stop(); JP.closePop(); }
  function say(c, o) { JP.say(KANA.say(c), o); }
  function setSeg(fn) { return function (v) { SET = v; JP.LS.set('lang_jp_kset', v); CH = v === 'k' ? KANA.toK(CH) : KANA.toH(CH); fn(); }; }
  var SETS = [['h', '平假名'], ['k', '片假名']];

  /* ---- 用筆畫畫字 ---- */
  function paths(S, cls) { return S.map(function (s) { return '<path class="' + cls + '" d="' + KANA.d(s) + '"/>'; }).join(''); }
  function gridLines() { return '<path class="kgl" d="M50 3V97M3 50H97"/>'; }
  /* 起點的圓點(第幾筆)和方向箭頭 */
  function dot(s, n, cls) { var p = s.p[0]; return '<circle class="kdot ' + (cls || '') + '" cx="' + p[0] + '" cy="' + p[1] + '" r="4.6"/><text class="kdn" x="' + p[0] + '" y="' + (p[1] + 2.5) + '">' + n + '</text>'; }
  function arrow(P, at, cls) {   /* 沿著線走 at 單位的地方放一個小三角形 */
    var i = 1, a = 0, q; while (i < P.length - 1 && a < at) { a += KANA.len([P[i - 1], P[i]]); i++; }
    q = P[Math.max(0, i - 4)]; var e = P[i], g = Math.atan2(e[1] - q[1], e[0] - q[0]) * 180 / Math.PI;
    return '<path class="karr ' + (cls || '') + '" d="M4.6 0L-3 3.6L-3 -3.6Z" transform="translate(' + e[0].toFixed(1) + ' ' + e[1].toFixed(1) + ') rotate(' + g.toFixed(0) + ')' + (cls === 'mk' ? ' scale(2.3)' : '') + '"/>';
  }
  function still(c, marks, ar) {   /* 靜止的字;marks 標出不一樣的地方 */
    var S = KANA.st(c), m = (marks || []).map(function (x) { var k = Array.isArray(x) ? x : [x, 0], P = KANA.poly(S[k[0]]); return '<path class="kmk" d="' + KANA.d(S[k[0]], k[1]) + '"/>' + (ar ? arrow(P, KANA.len(P), 'mk') : ''); }).join('');
    return '<svg class="kg" viewBox="0 0 100 100" role="img" aria-label="' + c + '">' + paths(S, 'kst') + m + '</svg>';
  }
  /* 筆順動畫:一筆一筆畫出來(放進 el,畫完呼叫 end) */
  function animate(el, c, end) {
    var S = KANA.st(c), at = 0.15, html = '';
    S.forEach(function (s, i) {
      var L = KANA.len(KANA.poly(s)), t = Math.max(0.3, L / 110);
      html += '<path class="kan" d="' + KANA.d(s) + '" style="stroke-dasharray:' + (L + 2).toFixed(0) + ';--l:' + (L + 2).toFixed(0) + ';animation-duration:' + t.toFixed(2) + 's;animation-delay:' + at.toFixed(2) + 's"/>' +
        '<g class="kann" style="animation-delay:' + at.toFixed(2) + 's">' + dot(s, i + 1) + '</g>';
      at += t + 0.28;
    });
    el.innerHTML = '<svg class="kg" viewBox="0 0 100 100" role="img" aria-label="' + c + ' 的筆順">' + gridLines() + '<g class="kgh">' + paths(S, 'kst') + '</g>' + html + '</svg>';
    clearTimeout(el._t); if (end) el._t = setTimeout(end, at * 1000 + 150);
  }

  /* ---- 五十音表 ---- */
  function cellOf(c) { return c ? '<button class="kcell' + (log(c).w ? ' ok' : '') + '" type="button" data-c="' + c + '"><b lang="ja">' + c + '</b><span>' + KANA.ro(c) + '</span></button>' : '<span></span>'; }
  function rowOf(r, at) { return '<button class="say sm" type="button" data-row="' + at + '" aria-label="念這一行">' + IC('speaker') + '</button>' + r.map(cellOf).join(''); }
  function paneTable() {
    halt();
    var R0 = rows(), done = R0.reduce(function (n, r) { return n + r.filter(function (c) { return c && log(c).w; }).length; }, 0);
    main.innerHTML = '<div class="tb"><div class="segc" id="ks" role="tablist" aria-label="平假名或片假名"></div></div><p class="lead">點一格:念給你聽,還有筆順、例詞。' + (done ? '<span class="kok">✓</span> 是自己寫對過的(' + done + ' / 46)。' : '') + '</p>' +
      '<section class="card"><h3>清音</h3><div class="kgrid">' + R0.map(function (r, i) { return rowOf(r, 'r' + i); }).join('') + '</div></section>' +
      '<section class="card"><h3>濁音、半濁音</h3><p class="lead" style="margin-top:0">' + Z('加兩點:喉嚨先震動,か ka → が ga。加圈:只有は行,は ha → ぱ pa。') + '</p><div class="kgrid">' + KANA.DAK.map(function (r, i) { return rowOf(r.split('').map(conv), 'd' + i); }).join('') + '</div></section>' +
      '<section class="card"><h3>拗音</h3><p class="lead" style="margin-top:0">後面的ゃゅょ寫小一點,兩個字合起來只念<b>一拍</b>。</p><div class="kgrid y">' + KANA.YOON.map(function (r, i) { return '<button class="say sm" type="button" data-row="y' + i + '" aria-label="念這一行">' + IC('speaker') + '</button>' + r.map(function (c) { var k = conv(c); return '<button class="kcell" type="button" data-y="' + k + '"><b lang="ja">' + k + '</b><span>' + JP.romaji(c) + '</span></button>'; }).join(''); }).join('') + '</div></section>' +
      '<section class="card">' + UI.tip('ふく先生的技巧:接下來學怎麼連著念', '單獨一個字會念了,接著看「拼音」:一個假名一拍、小っ停一拍、ー拉長。再來是「連音」和「重音」。') + '<div class="tb" style="margin-bottom:0"><button class="btn pri" type="button" data-a="spell"><span>去學拼音</span>' + IC('arrow') + '</button></div></section>';
    UI.seg(document.getElementById('ks'), SETS, SET, setSeg(paneTable));
  }
  function playRow(b) {
    if (UI.playing() && ROWB === b) { UI.stop(); return; }
    ROWB = b; var els = [], n = b.nextElementSibling; while (n && !n.hasAttribute('data-row')) { if (n.classList.contains('kcell')) els.push(n); n = n.nextElementSibling; }
    /* 行首的喇叭只有圖示,沒有文字,所以不交給 UI.play 換按鈕文字 */
    UI.play(null, els.map(function (el) { return { el: el, text: KANA.say(el.getAttribute('data-c') || el.getAttribute('data-y')) }; }));
  }
  /* 小卡 */
  function open(c) {
    var b = KANA.base(c), from = KANA.FROM[b.b], w = KANA.word(c), ph = KANA.PHRASE[c], like = KANA.likeOf(b.b), note = KANA.NOTE[c] || (c === KANA.toK(c) && !/[ハヘヲ]/.test(c) ? KANA.NOTE[KANA.toH(c)] : ''), o = KANA.OLD[from], L = order(c), at = L.indexOf(c);
    var el = JP.sheet({ title: (KANA.isK(c) ? '片假名' : '平假名') + ' ' + c, onclose: function () { UI.stop(); }, html:
      '<div class="kd"><button class="kdl" type="button" data-kd="anim" aria-label="再看一次筆順"></button><div class="kdr"><div class="kro">' + KANA.ro(c) + '</div><div class="kdm">' + KANA.st(c).length + ' 筆 · ' + (KANA.isK(c) ? '平假名 ' : '片假名 ') + '<b lang="ja">' + (KANA.isK(c) ? KANA.toH(c) : KANA.toK(c)) + '</b></div>' +
      (from ? '<div class="kdm">字源:<b class="kfr">' + from + '</b>' + (o && o !== from ? '(' + o + ')' : '') + (b.m ? ' + ' + (b.m === 'd' ? '兩點' : '圈') : '') + '</div>' : '') +
      '<div class="tb"><button class="btn" type="button" data-kd="say">' + IC('speaker') + '<span>念</span></button><button class="btn" type="button" data-kd="anim">' + IC('refresh') + '<span>筆順</span></button></div></div></div>' +
      (note ? UI.tip('發音技巧', note) : '') +
      (w || ph ? '<div class="kdw"><span class="chip gray">例</span><span class="jv">' + H(w ? JP.mk(w) : ph[0]) + '</span>' + UI.sayBtn(w ? JP.mk(w) : ph[0], true) + '<span class="zh">' + Z(w ? BANK.gloss(w) : ph[1]) + '</span></div>' : c === 'ヲ' ? '<p class="xnote">平常幾乎看不到這個字,認得就好。</p>' : '') +
      (like.length ? '<div class="kdw"><span class="chip gray">長得像</span>' + like.map(function (x) { return '<button class="kmini" type="button" data-kd="go" data-c="' + x + '" lang="ja">' + x + '</button>'; }).join('') + '<button class="stq" type="button" data-kd="like">怎麼分?</button></div>' : '') +
      '<div class="vnav"><button class="btn" type="button" data-kd="go" data-c="' + L[(at + L.length - 1) % L.length] + '">← ' + L[(at + L.length - 1) % L.length] + '</button><button class="btn pri" type="button" data-kd="write">' + IC('pen') + '<span>練習寫</span></button><button class="btn" type="button" data-kd="go" data-c="' + L[(at + 1) % L.length] + '">' + L[(at + 1) % L.length] + ' →</button></div>' });
    var box = el.querySelector('.kdl'); animate(box, c); say(c);
    el.onclick = function (ev) {
      var k = ev.target.closest('[data-kd]'); if (!k) return; var a = k.getAttribute('data-kd');
      if (a === 'say') say(c); else if (a === 'anim') animate(box, c);
      else if (a === 'go') open(k.getAttribute('data-c'));
      else if (a === 'write') JP.closeSheet(function () { pickCh(c); show('write', true); });
      else if (a === 'like') JP.closeSheet(function () { show('like', true); var g = main.querySelector('[data-like*="' + b.b + '"]'); if (g) g.scrollIntoView({ block: 'center' }); });
    };
  }
  function order(c) { var l = [], k = KANA.isK(c); KANA.ROWS.concat(KANA.DAK).forEach(function (r) { r.replace(/ /g, '').split('').forEach(function (x) { l.push(k ? KANA.toK(x) : x); }); }); return l; }
  function pickCh(c) { SET = KANA.isK(c) ? 'k' : 'h'; JP.LS.set('lang_jp_kset', SET); CH = c; }

  /* ---- 手寫 ---- */
  var GROUP = KANA.ROWS.slice(0, 7).concat(['や ゆ よ', 'らりるれろ', 'わをん']).concat(KANA.DAK), GN = ['あ', 'か', 'さ', 'た', 'な', 'は', 'ま', 'や', 'ら', 'わ', 'が', 'ざ', 'だ', 'ば', 'ぱ'];
  function groupOf(c) { var h = KANA.toH(c); for (var i = 0; i < GROUP.length; i++) if (GROUP[i].indexOf(h) >= 0) return i; return 0; }
  function paneWrite() {
    halt(); ROW = groupOf(CH);
    main.innerHTML = '<div class="tb kwt"><div class="segc" id="ks" role="tablist" aria-label="平假名或片假名"></div><div class="segc" id="km" role="tablist" aria-label="怎麼練"></div></div>' +
      '<div class="segc krow" id="kr" role="tablist" aria-label="哪一行"></div><div class="kstrip" id="kst"></div>' +
      '<section class="card kwr"><div class="kwh" id="kwh"></div><div class="kbx" id="kbx"></div><div class="kms" id="kms" aria-live="polite"></div>' +
      '<div class="tb kwb"><button class="btn" type="button" data-a="say">' + IC('speaker') + '<span>念</span></button><button class="btn" type="button" data-a="anim">' + IC('play') + '<span>筆順</span></button><button class="btn" type="button" data-a="redo">' + IC('undo') + '<span>重寫</span></button><button class="btn" type="button" data-a="nextc"><span>下一個</span>' + IC('arrow') + '</button></div></section>' +
      '<section class="card">' + UI.tip('ふく先生的技巧:寫假名的順序', '和中文一樣,**從上到下、從左到右**。先「照著描」記住筆順,再換「自己寫」,不看範本寫得出來才算會。') +
      '<div class="xh" style="margin:12px 0 4px">' + UI.tag('比較') + '<b>印刷的字和手寫的字不一樣</b></div><div class="kpr">' + ['き', 'さ', 'り'].map(function (c) { return '<div><b lang="ja">' + c + '</b><span class="vsx">→</span>' + still(c) + '</div>'; }).join('') + '</div><p class="xnote">左邊是印刷的字,有些字型會把筆畫連在一起;右邊是手寫,<b>要分開寫</b>。</p></section>';
    UI.seg(document.getElementById('ks'), SETS, SET, setSeg(paneWrite));
    UI.seg(document.getElementById('km'), [['trace', '照著描'], ['free', '自己寫']], MODE, function (v) { MODE = v; paneWrite(); });
    UI.seg(document.getElementById('kr'), GN.map(function (g, i) { return [i, conv(g) + '行']; }), ROW, function (v) { CH = conv(GROUP[+v].charAt(0)); paneWrite(); });
    strip(); newBoard();
  }
  function strip() {
    document.getElementById('kst').innerHTML = GROUP[ROW].replace(/ /g, '').split('').map(function (x) { var c = conv(x), l = log(c), on = c === CH; return '<button class="kmini' + (on ? ' on' : '') + '" type="button" data-w="' + c + '"' + (on ? ' aria-current="true"' : '') + '>' + (MODE === 'free' ? '<span>' + KANA.ro(c) + '</span>' : '<span lang="ja">' + c + '</span>') + (l.w ? '<i>✓</i>' : '') + '</button>'; }).join('');
  }
  function msg(h, cls) { var m = document.getElementById('kms'); if (m) { m.className = 'kms' + (cls ? ' ' + cls : ''); m.innerHTML = h; } }
  function head() {
    var c = CH, l = log(c);
    document.getElementById('kwh').innerHTML = (MODE === 'free' ? '寫出 <b>' + KANA.ro(c) + '</b> 的' + (KANA.isK(c) ? '片假名' : '平假名') : '<b lang="ja">' + c + '</b> ' + KANA.ro(c)) + '<span>' + (l.w ? '寫對過 ' + l.w + ' 次' : l.t ? '描過 ' + l.t + ' 次' : '還沒寫過') + '</span>';
  }
  function newBoard() {
    if (B) B.stop();
    var c = CH, free = MODE === 'free', n = KANA.st(c).length; head();
    msg(free ? '不看範本,自己寫寫看(共 ' + n + ' 筆)。' : '從 <i class="kd1">1</i> 開始,照著箭頭的方向描。');
    B = board(document.getElementById('kbx'), c, free, {
      bad: function (j, i, miss) { msg(why(j, c, i, free) + (free && miss >= 2 ? ' 看一下提示。' : ''), 'no'); },
      good: function (i) { msg(i < n ? '第 ' + i + ' 筆對了,換第 ' + (i + 1) + ' 筆。' : '', 'ok'); },
      done: function (r) { finish(c, free, r); }
    });
  }
  function place(p) { var x = p[0] < 38 ? '左' : p[0] > 62 ? '右' : '', y = p[1] < 38 ? '上' : p[1] > 62 ? '下' : ''; return x && y ? x + y : x ? x + '邊' : y ? y + '面' : '中間'; }
  function why(j, c, i, free) {
    var s = KANA.st(c)[i], a = place(s.p[0]), b = place(s.p[s.p.length - 1]);
    return j.why === 'short' ? '太短了,按住拉一筆再放開。' : j.why === 'order' ? '筆順不對:這是第 ' + (j.k + 1) + ' 筆,先寫第 ' + (i + 1) + ' 筆。' :
      j.why === 'dir' ? '方向反了' + (a !== b ? ':從' + a + '往' + b + '寫。' : ',倒過來寫一次。') : j.why === 'start' ? (free ? '第 ' + (i + 1) + ' 筆從' + a + '開始。' : '起點不對,從 <i class="kd1">' + (i + 1) + '</i> 開始。') : '形狀差一點,再寫一次。';
  }
  function finish(c, free, r) {
    var K = ST.read('lang_jp_kana'), x = K[c] || { t: 0, w: 0 }, like = free ? r.like : '', ok = !like && r.miss <= 1;
    if (!free) x.t++; else if (ok) x.w++;
    x.l = ST.today(); K[c] = x; ST.write('lang_jp_kana', K); ST.add('k', free ? ok : true);
    say(c); strip(); head();
    var tip = like ? KANA.LIKE[KANA.isK(c) ? 'k' : 'h'].filter(function (l) { return l.c.indexOf(c) >= 0 && l.c.indexOf(like) >= 0; })[0] : null;
    msg(like ? '這樣比較像「<b lang="ja">' + like + '</b>」。' + (tip ? R(tip.t) : '') : !free ? '描完了!再描一次,或換「自己寫」試試看。' : r.miss === 0 && !r.hint ? '全對!<b lang="ja">' + c + '</b> 會寫了。' : ok ? '寫出來了!再一次就更熟。' : '寫完了,錯了 ' + r.miss + ' 次。再寫一次看看。', like || (free && !ok) ? 'no' : 'ok');
  }
  /* 寫字的方格:回傳 { stop, anim, reset } */
  function board(el, c, free, cb) {
    var S = KANA.st(c), at = 0, miss = 0, row = 0, hint = 0, pts = null, all = [], over = false, tm = 0;
    el.innerHTML = '<svg class="kb" viewBox="0 0 100 100" role="img" aria-label="寫字的方格"><rect class="kbg" x="0" y="0" width="100" height="100"/>' + gridLines() + '<g class="kgh"></g><g class="kin"></g><g class="khi"></g><path class="klv"/></svg><div class="kav" hidden></div>';
    var svg = el.querySelector('svg'), gh = svg.querySelector('.kgh'), ink = svg.querySelector('.kin'), hi = svg.querySelector('.khi'), lv = svg.querySelector('.klv'), av = el.querySelector('.kav');
    function guide(force) {
      gh.innerHTML = free && !over ? '' : paths(S, 'kst');
      var s = S[at]; if (over || !s || (free && !force)) { hi.innerHTML = ''; return; }
      var P = KANA.poly(s), L = KANA.len(P); hi.innerHTML = '<path class="kcu" d="' + KANA.d(s) + '"/>' + arrow(P, L > 40 ? 24 : L * 0.72) + dot(s, at + 1);
    }
    function xy(ev) { var r = svg.getBoundingClientRect(); return [(ev.clientX - r.left) / r.width * 100, (ev.clientY - r.top) / r.height * 100]; }
    function line(P) { return 'M' + P.map(function (p) { return p[0].toFixed(1) + ' ' + p[1].toFixed(1); }).join('L'); }
    svg.addEventListener('pointerdown', function (ev) {
      if (over || !ev.isPrimary || (ev.pointerType === 'mouse' && ev.button)) return; ev.preventDefault(); closeAnim();
      try { svg.setPointerCapture(ev.pointerId); } catch (e) {} clearTimeout(tm); lv.setAttribute('class', 'klv'); pts = [xy(ev)]; lv.setAttribute('d', line(pts.concat(pts)));
    });
    svg.addEventListener('pointermove', function (ev) {
      if (!pts || !ev.isPrimary) return; var l = ev.getCoalescedEvents ? ev.getCoalescedEvents() : []; (l.length ? l : [ev]).forEach(function (e) { pts.push(xy(e)); }); lv.setAttribute('d', line(pts));
    });
    function up(ev) {
      if (!pts || !ev.isPrimary) return; var u = pts; pts = null; if (ev.type === 'pointercancel') { lv.setAttribute('d', ''); return; }
      var j = KANA.judge(c, at, u, free);
      if (!j.ok) {
        miss++; row++; lv.setAttribute('class', 'klv no'); tm = setTimeout(function () { lv.setAttribute('d', ''); }, 420);
        cb.bad(j, at, row); if (free && row >= 2) { hint++; guide(true); } return;
      }
      lv.setAttribute('d', ''); row = 0; all.push(u);
      ink.insertAdjacentHTML('beforeend', '<path class="kik" d="' + (free ? line(u) : KANA.d(S[at])) + '"/>');
      at++; if (at >= S.length) { over = true; guide(); svg.classList.add('done'); cb.done({ miss: miss, hint: hint, like: (function () { var w = KANA.which(c, all); return w === c ? '' : w; })() }); } else { guide(); cb.good(at); }
    }
    svg.addEventListener('pointerup', up); svg.addEventListener('pointercancel', up);
    function closeAnim() { clearTimeout(av._t); av.hidden = true; av.innerHTML = ''; }
    guide();
    return { stop: function () { clearTimeout(tm); closeAnim(); pts = null; }, anim: function () { av.hidden = false; animate(av, c, function () { closeAnim(); }); } };
  }

  /* ---- 形近字 ---- */
  function paneLike() {
    halt(); var X = KANA.LIKE.x;
    main.innerHTML = '<div class="tb"><div class="segc" id="ks" role="tablist" aria-label="平假名或片假名"></div><button class="btn" type="button" data-a="qlike">' + IC('target') + '<span>考考我</span></button></div><p class="lead">不一樣的地方用顏色標出來了。點字會念。</p>' +
      KANA.LIKE[SET].map(function (l) {
        return '<section class="card klk" data-like="' + l.c.join('') + '"><div class="klg">' + l.c.map(function (c, i) { return '<button class="klb" type="button" data-c="' + c + '">' + still(c, l.m[i], l.ar) + '<span>' + KANA.ro(c) + '</span></button>'; }).join('') + '</div><p>' + R(l.t) + '</p>' +
          '<div class="tipbox" style="margin-top:8px"><span class="tav">' + UI.FACE('fuku') + '</span><div><div class="tt">記法</div><p>' + R(l.h) + '</p></div></div>' + (l.eg ? UI.eg(l.eg) : '') + '</section>'; }).join('') +
      (SET === 'k' ? '<section class="card xcard"><div class="xh">' + UI.tag('比較') + '<h3>' + Z(X.t) + '</h3></div><div class="tbl-wrap"><table class="tbl kx"><thead><tr><th>片假名</th>' + 'カロニハタエト'.split('').map(function (c) { return '<td lang="ja">' + c + '</td>'; }).join('') + '</tr></thead><tbody><tr><th>漢字</th>' + '力口二八夕工卜'.split('').map(function (c) { return '<td>' + c + '</td>'; }).join('') + '</tr></tbody></table></div><p class="xnote">' + R(X.b) + '</p>' + UI.eg(X.eg) + '<p class="xnote">' + R(X.egn) + '</p></section>' : '');
    UI.seg(document.getElementById('ks'), SETS, SET, setSeg(paneLike));
  }

  /* ---- 測驗 ---- */
  function paneQuiz() {
    halt(); var b = ST.read('lang_jp_kana')['quiz:' + SET];
    main.innerHTML = '<section class="card"><div class="srow"><span class="lb">字</span><div class="segc" id="ks" role="tablist" aria-label="平假名或片假名"></div></div><div class="srow"><span class="lb">題型</span><div class="segc" id="kq" role="tablist" aria-label="題型"></div></div>' +
      '<div class="nds"><span class="pi">' + IC(QT === 'read' ? 'kana' : 'speaker') + '</span><div><b>' + (QT === 'listen' ? '聽聲音,選出是哪個字' : QT === 'read' ? '看字,選出怎麼念' : '聽音和看字混著考') + '</b><span>' + (b ? '最高 ' + b.b + ' / 10 · 考過 ' + b.n + ' 次' : '還沒考過') + '</span></div></div>' +
      '<div class="tb"><button class="btn pri" type="button" data-a="go">' + IC('play') + '<span>開始 10 題</span></button><button class="btn" type="button" data-a="qlike"><span>只考長得像的</span></button></div></section>' +
      '<section class="card"><h3>' + IC('note') + '拼音、連音、重音也有題目</h3><p class="lead" style="margin-top:0">數拍子、聽長短、連起來怎麼念、看數字選圖。</p><div class="tb" style="margin-bottom:0">' + [['spell', '考拼音'], ['link', '考連音'], ['accent', '考重音']].map(function (x) { return '<button class="btn" type="button" data-a="qs" data-q="' + x[0] + '"><span>' + x[1] + '</span></button>'; }).join('') + '</div></section>' +
      '<section class="card">' + UI.tip('ふく先生的技巧:一行一行來', '一天記一到兩行就好。先在「五十音表」按行首的喇叭聽一遍,「手寫」描一遍,最後來這裡考。答錯的會進錯題本,1、3、7、14 天後再考你。') + '</section>';
    UI.seg(document.getElementById('ks'), SETS, SET, setSeg(paneQuiz));
    UI.seg(document.getElementById('kq'), [['listen', '聽音選字'], ['read', '看字選讀音'], ['both', '混合']], QT, function (v) { QT = v; paneQuiz(); });
  }
  function startQuiz(like) {
    halt(); if (cur !== 'quiz') { cur = 'quiz'; paint('quiz'); hash('quiz'); }
    var pool = KANA.all(SET === 'k'), l = [];
    if (like) { KANA.LIKE[SET].forEach(function (x) { l = l.concat(x.c); }); pool = l.filter(function (c, i) { return l.indexOf(c) === i; }); }
    var list = KANA.mix(pool.filter(function (c) { return !/[をヲ]/.test(c); })).slice(0, 10).map(function (c, i) { return KANA.q('k:' + c + (QT === 'read' || (QT === 'both' && i % 2) ? ':r' : '')); });
    main.innerHTML = '<div class="steps"><ol><li class="on">' + (SET === 'k' ? '片假名' : '平假名') + ' · ' + (like ? '長得像的' : { listen: '聽音選字', read: '看字選讀音', both: '混合' }[QT]) + '</li></ol><button class="stq" type="button" data-a="quit">先到這裡</button></div><div id="stepBox"></div>';
    RUN = QZ.run(document.getElementById('stepBox'), { list: list, requeue: true, onEnd: function (r) { endQuiz(r, like); } }); UI.top();
  }
  function endQuiz(r, like) {
    RUN = null; var K = ST.read('lang_jp_kana'), x = K['quiz:' + SET] || { b: 0, n: 0 }, s = r.score, t = r.total;
    if (!like) { x.b = Math.max(x.b, s); x.n++; K['quiz:' + SET] = x; ST.write('lang_jp_kana', K); }
    main.innerHTML = '<section class="card qres"><div class="big">' + s + ' / ' + t + '</div><div class="msg">' + (s === t ? '全對!菜單上的假名都看得懂了。' : s >= t - 2 ? '很棒,只差一點點!' : s >= t / 2 ? '不錯!把答錯的看一下再考一次。' : '先回五十音表聽一遍,一次記一行就好。') + '</div><div class="acts"><button class="btn pri" type="button" data-a="' + (like ? 'qlike' : 'go') + '">' + IC('refresh') + '<span>再 10 題</span></button><button class="btn" type="button" data-a="quit"><span>換題型</span></button></div></section>' +
      (r.wrong.length ? '<section class="card"><h3>' + IC('wrong') + '答錯的 ' + r.wrong.length + ' 個</h3><p class="lead" style="margin-top:0">點一下看筆順和例詞;已經排進錯題本。</p><div class="kgrid n">' + r.wrong.map(function (q) { return cellOf(q.id.split(':')[1]); }).join('') + '</div></section>' : '');
    UI.top();
  }

  /* ---- 切換 ---- */
  function hash(t) { try { history.replaceState(null, '', '#' + t); } catch (e) {} }
  function paneSound(t) { return function () { halt(); SNDP.show(t); }; }
  var PANE = { table: paneTable, spell: paneSound('spell'), link: paneSound('link'), accent: paneSound('accent'), write: paneWrite, like: paneLike, quiz: paneQuiz };
  function show(t, scroll) { cur = PANE[t] ? t : 'table'; paint(cur); hash(cur); PANE[cur](); if (cur === 'write') fitBoard(); else if (scroll) UI.top(); }
  /* 手寫:小一點的手機,頁首先捲上去,方格和按鈕才會完整在畫面裡(寫的時候不用捲) */
  function fitBoard() {
    var bar = document.getElementById('tabbar'), y = main.getBoundingClientRect().top + window.scrollY - bar.offsetHeight, k = document.querySelector('.kwb');
    if (k.getBoundingClientRect().bottom + window.scrollY > window.innerHeight) window.scrollTo(0, y); else UI.top();
  }
  var paint = UI.seg(document.getElementById('tabs'), TABS, 'table', function (v) { show(v, true); });
  main.addEventListener('click', function (ev) {
    if (SNDP.has(cur) && SNDP.click(ev)) return;
    var t = ev.target, b = t.closest('[data-row]'); if (b) { playRow(b); return; }
    b = t.closest('.klb'); if (b) { UI.stop(); say(b.getAttribute('data-c')); return; }
    b = t.closest('[data-c]'); if (b) { UI.stop(); open(b.getAttribute('data-c')); return; }
    b = t.closest('[data-y]'); if (b) { UI.stop(); JP.say(b.getAttribute('data-y')); return; }
    b = t.closest('[data-w]'); if (b) { CH = b.getAttribute('data-w'); strip(); newBoard(); if (MODE === 'trace') say(CH); return; }
    b = t.closest('[data-a]'); if (!b) return; var a = b.getAttribute('data-a');
    if (a === 'spell') show('spell', true); else if (a === 'go') startQuiz(); else if (a === 'qs') { cur = b.getAttribute('data-q'); paint(cur); hash(cur); halt(); SNDP.quiz(cur); } else if (a === 'qlike') startQuiz(true); else if (a === 'quit') { paneQuiz(); UI.top(); }
    else if (a === 'say') say(CH); else if (a === 'redo') newBoard(); else if (a === 'anim') B.anim();
    else if (a === 'nextc') { var l = GROUP.join('').replace(/ /g, '').split(''), i = l.indexOf(KANA.toH(CH)); CH = conv(l[(i + 1) % l.length]); if (groupOf(CH) !== ROW) paneWrite(); else { strip(); newBoard(); } say(CH); }
  });
  document.addEventListener('visibilitychange', function () { if (document.hidden) JP.stop(); });
  window.addEventListener('hashchange', function () { var h = location.hash.slice(1); if (h !== cur) show(h); });
  show(location.hash.slice(1));
})();
