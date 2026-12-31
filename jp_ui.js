/* jp_ui.js — 日文各頁共用的畫面元件 · v1(2026-12-24,從 jp_lesson.js 抽出來)
   ------------------------------------------------------------------
   UI.IC(圖示) · UI.FACE(角色頭像) · UI.chip(字, 灰色) · UI.sayBtn(標記, 小, 屬性) 喇叭
   UI.eg([例句, 中譯]) 例 · UI.eg([反例, 原因], true) 反例 · UI.tip(標題, 內文, 誰) 技巧框(預設 ふく先生)
   UI.extra(x) 圖解 / 表格 / 比較(格式見 jp_lessons.js 的 extras) · UI.tag(圖解|表格|比較)
   UI.seg(元素, [[值, 文字]], 目前的值, 換了之後) 分段按鈕(.segc),回傳可以改選取狀態的函式
   UI.play(按鈕, [{ el, text, pitch, voice, lang }]) 連續播放,念到哪一句就標出來 · UI.stop() 停止 · UI.playing(按鈕)
   UI.top() 換段落後回到內容開頭 · UI.step(步驟列) 目前這一步捲進畫面
   UI.mask(按鈕, 區塊) 遮住中文(data-act=hz)/ 遮住日文(hj)
   UI.voice([{ j, z, cue, alt, el }], 模式) 打開開口練習(jp_voice.js),從畫面上看得到的那一句開始
   UI.color(名稱) 這個區塊的主題色(放在 style 裡)
   頁面切走(按上一頁、切到別的 App)會自動停止播放。 */
(function () {
  'use strict';
  var esc = JP.esc, H = JP.html, R = JP.rich, Z = JP.zh;   /* Z:中文字串(裡面的假名用日文字型);esc 只用在屬性值 */
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function IC(n) { return window.ICONS ? ICONS.svg(n) : ''; }
  function FACE(w) { return window.ART ? ART.face(w) : ''; }
  var PITCH = { clerk: 1.12, natsu: 1.25, haru: 0.9, eki: 0.96, ann: 1.04, iza: 0.86, furo: 1.16, kan: 1.02, mise: 1.18, omawari: 0.92, unten: 0.84, yaku: 1.08, uke: 1.14, ban: 0.94, jouren: 0.78, chikin: 1.1, okami: 1.02, itamae: 0.82, oya: 0.8, panya: 1.16, imo: 1.35 }, VOICE_OF = { clerk: 1, natsu: 0, haru: 1, eki: 1, ann: 0, iza: 1, furo: 1, kan: 0, mise: 1, omawari: 1, unten: 0, yaku: 1, uke: 0, ban: 0, jouren: 1, chikin: 1, okami: 0, itamae: 1, oya: 1, panya: 0, imo: 0 };

  /* ---- 小零件 ---- */
  function chip(t, gray) { return '<span class="chip' + (gray ? ' gray' : '') + '">' + Z(t) + '</span>'; }
  function sayBtn(m, sm, extra) {
    return '<button class="say' + (sm ? ' sm' : '') + '" type="button" data-say="' + esc(JP.plain(m)) + '"' + (extra || '') + ' aria-label="念這句">' + IC('speaker') + '</button>';
  }
  function egLine(e, ng) {
    if (ng) return '<div class="egline ng"><div class="eg-row"><span class="egb no">反例</span><div class="jv">' + H(e[0], { noRo: true }) + '</div></div><div class="ngx">' + R(e[1]) + '</div></div>';
    return '<div class="egline"><div class="eg-row"><span class="egb">例</span><div class="jv">' + H(e[0]) + '</div>' + sayBtn(e[0], true) + '</div><div class="zh">' + Z(e[1]) + '</div></div>';
  }
  function tipBox(title, text, who) { return '<div class="tipbox"><span class="tav">' + FACE(who || 'fuku') + '</span><div><div class="tt">' + Z(title) + '</div><p>' + R(text) + '</p></div></div>'; }
  function color(c) { return '--lc:var(--c-' + c + ');--lcb:var(--c-' + c + '-bg);--lcf:var(--c-' + c + '-f)'; }

  /* ---- 圖解 / 表格 / 比較 ---- */
  var TAG = { '圖解': ['diag', 'flow'], '表格': ['table', 'table'], '比較': ['cmp', 'compare'] };
  function tagHtml(k) { var m = TAG[k] || TAG['圖解']; return '<span class="tag ' + m[0] + '">' + IC(m[1]) + Z(k) + '</span>'; }
  function flowHtml(x) {
    return '<ol class="flow">' + x.steps.map(function (s) {
      return '<li><div class="fq"><div class="fqb"><div class="fwho">' + Z(x.who || '對方') + '</div><div class="jv">' + H(s.c) + '</div><div class="zh">' + Z(s.cz) + '</div></div>' + sayBtn(s.c, true, ' data-pitch="' + PITCH.clerk + '"') + '</div>' +
        '<div class="fa">' + (s.a || []).map(function (a) {
          if (!a.j) return '<span class="fan no-l">' + Z(a.z || '') + '</span>';
          return '<span class="fan">' + (a.l ? '<span class="fl">' + Z(a.l) + '</span>' : '') + (a.z ? '<span class="muted" style="font-size:.8rem">' + Z(a.z) + '</span>' : '') +
            '<span class="jv">' + H(a.j) + '</span>' + sayBtn(a.j, true) + '</span>';
        }).join('') + '</div></li>';
    }).join('') + '</ol>';
  }
  function tableHtml(x) {
    var jc = x.jc || [], kc = x.kc || [], hl = {};
    (x.hl || []).forEach(function (p) { hl[p[0] + ',' + p[1]] = 1; });
    var head = '<tr>' + x.head.map(function (h) { return '<th>' + Z(h) + '</th>'; }).join('') + (x.say != null ? '<th><span class="sr">念</span></th>' : '') + '</tr>';
    var rows = x.rows.map(function (r, ri) {
      return '<tr>' + r.map(function (c, ci) {
        var cls = [], attr = '', inner;
        if (hl[ri + ',' + ci]) cls.push('hl');
        if (x.nw && x.nw.indexOf(ci) >= 0) cls.push('nw');   /* nw:這一欄不換行 */
        if (jc.indexOf(ci) >= 0) inner = '<span class="jv">' + H(c, { noRo: true }) + '</span>';
        else if (kc.indexOf(ci) >= 0) { cls.push('k'); attr = ' data-say="' + esc(c) + '" lang="ja"'; inner = Z(c); }
        else if (/^〔[^〕]*〕$/.test(c)) inner = '<span class="jv">' + H(c.slice(1, -1).replace(/\s*。\s*$/, ''), { noRo: true }) + '</span>';   /* 整格都是日文:不用再加「」 */
        else if (/^〔[^〕]*〕[^〔(、,。 +]/.test(c) && c.indexOf('〔', 1) < 0) { var k = c.indexOf('〕');   /* 日文 + 中文翻譯:中文放下一行 */
          inner = '<span class="jv">' + H(c.slice(1, k).replace(/\s*。\s*$/, ''), { noRo: true }) + '</span><span class="tz">' + R(c.slice(k + 1)) + '</span>'; }
        else { if (/^[\d,]+$/.test(c)) cls.push('num'); inner = R(c, { nb: x.head.length > 3 ? 4 : x.head.length > 2 ? 5 : 8 }); }
        return '<td' + (cls.length ? ' class="' + cls.join(' ') + '"' : '') + attr + '>' + inner + '</td>';
      }).join('') + (x.say != null ? '<td><button class="say sm" type="button" data-say="' + esc(r[x.say]) + '" aria-label="念">' + IC('speaker') + '</button></td>' : '') + '</tr>';
    }).join('');
    return '<div class="tbl-wrap"><table class="tbl"><thead>' + head + '</thead><tbody>' + rows + '</tbody></table></div>' +
      (kc.length ? '<p class="xnote" style="margin-top:4px">點假名就會念。</p>' : '');
  }
  function ladderHtml(x) {
    var n = x.rows.length;
    return '<ol class="ladder">' + x.rows.map(function (r, i) {
      var bars = ''; for (var k = 0; k < n; k++) bars += '<i' + (k > i ? ' class="off"' : '') + '></i>';
      return '<li><div class="lj"><span class="jv">' + H(r[0]) + '</span>' + sayBtn(r[0], true) + '</div><div class="ld">' + Z(r[1]) + '</div>' +
        '<div class="lvl" role="img" aria-label="程度 ' + (i + 1) + ' / ' + n + '">' + bars + '</div></li>';
    }).join('') + '</ol><div class="ladder-ax"><span>色條越多 = ' + Z(x.ax || '程度越高') + '</span></div>';
  }
  function vsHtml(x) {
    return '<div class="vs">' + x.items.map(function (it) {
      return '<div class="vi ' + (it.ok ? 'ok' : 'no') + '"><div class="vm">' + Z(it.m || (it.ok ? '✓ 這樣說' : '✗ 意思不一樣')) + '</div>' +
        '<div class="eg-row" style="display:flex;gap:8px;align-items:flex-start"><span class="jv" style="flex:1;min-width:0">' + H(it.j) + '</span>' + sayBtn(it.j, true) + '</div>' +
        '<div class="zh">' + Z(it.z) + '</div><div class="vd">' + Z(it.d) + '</div></div>';
    }).join('') + '</div>';
  }
  /* 路線圖:一站一站往下走(看板上的字、中文、可以說的話) */
  function routeHtml(x) {
    return '<ol class="rte">' + x.stops.map(function (s, i) {
      return '<li><i class="rtn">' + (i + 1) + '</i><div class="rtb"><div class="rth"><span class="rts jv">' + H(s.s, { noRo: true }) + '</span><b>' + Z(s.z) + '</b></div><p>' + Z(s.d) + '</p>' +
        (s.j ? '<div class="rtj"><span class="jv">' + H(s.j) + '</span>' + sayBtn(s.j, true) + '</div><span class="zh">' + Z(s.jz) + '</span>' : '') + '</div></li>';
    }).join('') + '</ol>';
  }
  /* 停車站:一列是一種車,貓頭是有停的站;站名直寫,像車站裡的路線圖 */
  function stopsHtml(x) {
    function me(i) { return i === x.me ? ' class="me"' : ''; }
    return '<div class="tbl-wrap"><table class="tbl stp"><thead><tr><th><span class="sr">車種</span></th>' + x.names.map(function (n, i) { return '<th' + me(i) + '><span class="stn"><b lang="ja">' + Z(n[0]) + '</b><small>' + Z(n[1]) + '</small></span></th>'; }).join('') + '</tr></thead><tbody>' +
      x.rows.map(function (r) { return '<tr><th scope="row"><span class="jv">' + H(r.n, { noRo: true }) + '</span><small>' + Z(r.z) + '</small></th>' + r.on.map(function (o, i) { return '<td' + me(i) + '><i class="' + (o ? 'on' : 'off') + '" role="img" aria-label="' + (o ? '有停' : '不停') + '"></i></td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div>';
  }
  /* 牆上的木牌菜單:一塊木牌一道菜,點菜名、點價格都會念;c = 飲料(牌子換一種木頭)*/
  function fudaHtml(x) {
    return '<div class="fda" role="list">' + x.rows.map(function (r) { return '<div class="fd' + (r.c ? ' dr' : '') + '" role="listitem"><span class="jv">' + H(r.j) + '</span><small>' + Z(r.z) + '</small><b class="jv">' + H(r.p, { noRo: true }) + '</b></div>'; }).join('') + '</div>';
  }
  /* 樓層剖面(飯店課):像從側面切開的大樓,整層都能點來聽 */
  function floorsHtml(x) {
    return '<div class="flr"><div class="flt" aria-hidden="true"></div>' + x.rows.map(function (r) {
      return '<button type="button" class="fll' + (/地下/.test(r.f) ? ' ug' : '') + '" data-say="' + esc(JP.plain(r.f) + '、' + JP.plain(r.j)) + '"><b class="jv">' + JP.html(r.f, { noRo: true, noTap: true }) + '</b><span class="fli">' + IC(r.i) + '</span><span class="flw"><span class="jv">' + JP.html(r.j, { noRo: true, noTap: true }) + '</span><small>' + Z(r.z) + '</small></span></button>';
    }).join('') + '</div>';
  }
  var FIG = { route: routeHtml, stops: stopsHtml, fuda: fudaHtml, floors: floorsHtml };   /* 其他種類的圖解由各頁登記:UI.FIG.種類 = 函式(x) → HTML(文法區在 jp_gram.js)*/
  function extraHtml(x) {
    var body = x.ty === 'flow' ? flowHtml(x) : x.ty === 'table' ? tableHtml(x) : x.ty === 'ladder' ? ladderHtml(x) : x.ty === 'vs' ? vsHtml(x) : FIG[x.ty] ? FIG[x.ty](x) : '';
    return '<section class="card xcard"><div class="xh">' + tagHtml(x.k) + '<h3>' + Z(x.t) + '</h3></div>' + body + (x.note ? '<p class="xnote">' + R(x.note) + '</p>' : '') + '</section>';
  }

  /* ---- 連續播放(全部念一次、對話連續播放、日記整篇念) ---- */
  var PLAY = null;
  function setPlayBtn(btn, on) {
    if (!btn) return;
    if (!btn.getAttribute('data-lbl')) btn.setAttribute('data-lbl', btn.querySelector('span').textContent);
    btn.innerHTML = IC(on ? 'stop' : 'play') + '<span>' + (on ? '停止' : btn.getAttribute('data-lbl')) + '</span>';
    btn.classList.toggle('on', on);
  }
  function unmark() { $$('.playing').forEach(function (x) { x.classList.remove('playing'); }); }
  function stopPlay() {
    if (PLAY) { PLAY.stop = true; clearTimeout(PLAY.t); setPlayBtn(PLAY.btn, false); PLAY = null; }
    unmark(); JP.stop();
  }
  function barBottom() { var bar = document.querySelector('body>.bar'); return bar ? Math.max(0, bar.getBoundingClientRect().bottom) : 0; }
  function inView(el) {
    var r = el.getBoundingClientRect(), top = barBottom();
    if (r.top < top + 4 || r.bottom > window.innerHeight - 8) el.scrollIntoView({ block: 'center', behavior: 'smooth' });
  }
  function playSeq(btn, items) {
    stopPlay();
    if (!items.length) return;
    var st = PLAY = { stop: false, btn: btn, t: 0 }, i = 0;
    setPlayBtn(btn, true);
    function step() {
      if (st.stop) return;
      unmark();
      if (i >= items.length) { setPlayBtn(btn, false); PLAY = null; return; }
      var it = items[i++], moved = false;
      it.el.classList.add('playing'); inView(it.el);
      function next() { if (moved || st.stop) return; moved = true; clearTimeout(st.t); st.t = setTimeout(step, 450); }
      var ok = JP.say(it.text, { pitch: it.pitch, voice: it.voice, lang: it.lang, rate: it.rate, onend: next });
      /* 保險:有些手機不會通知「念完了」,就依句子長度估計時間再往下 */
      st.t = setTimeout(next, ok ? Math.max(1800, it.text.length * 300 / (it.rate || JP.rate())) + 1200 : 700);
    }
    step();
  }
  document.addEventListener('visibilitychange', function () { if (document.hidden) stopPlay(); });
  window.addEventListener('pagehide', stopPlay);
  /* 連續播放中點了某個字或喇叭:先停掉連續播放,不然馬上被下一句打斷(遮住日文時點一下是偷看,不停) */
  document.addEventListener('click', function (ev) {
    var t = ev.target; if (!PLAY || !t || !t.closest) return;
    var hidj = t.closest('.hj .jv');
    if (!(hidj && !hidj.classList.contains('peek')) && !t.closest('.hz .zh') && t.closest('.jw,[data-say]')) stopPlay();
  }, true);

  /* ---- 分段按鈕 ---- */
  function seg(el, items, cur, onpick) {
    el.innerHTML = items.map(function (t) { return '<button type="button" role="tab" data-seg="' + esc(t[0]) + '">' + Z(t[1]) + '</button>'; }).join('');
    function paint(v) {
      $$('[data-seg]', el).forEach(function (b) {
        var on = b.getAttribute('data-seg') === String(v);
        b.classList.toggle('on', on); b.setAttribute('aria-selected', on ? 'true' : 'false');
        if (on && el.scrollWidth > el.clientWidth) el.scrollLeft = b.offsetLeft - (el.clientWidth - b.offsetWidth) / 2;
      });
    }
    el.onclick = function (ev) { var b = ev.target.closest('[data-seg]'); if (!b) return; var v = b.getAttribute('data-seg'); paint(v); onpick(v); };
    paint(cur);
    return paint;
  }

  /* ---- 換段落、換題目:已經往下捲過的話,回到內容的開頭(上方的分段列是黏住的,不能拿它的位置來算) ---- */
  function toTop() {
    var m = document.getElementById('main'), bar = document.querySelector('body>.bar'); if (!m) return;
    var y = m.getBoundingClientRect().top + window.scrollY - (bar ? bar.offsetHeight : 0);
    if (window.scrollY > y) window.scrollTo(0, y);
  }

  /* ---- 長頁面的分頁列(講義、文法點共用):按了捲到那一段,段落的 id 是「s-代號」;自己往下捲時,亮的那一格跟著換。
          自動捲動的時候先不換(頁面很長,會一路亮過去),停下來或手指碰到畫面才恢復。secs() 傳回 [[代號, 名稱]…] ---- */
  function jumper(tabs, bar, secs) {
    var cur = '', paint, hold = false, ht = 0, tick = 0;
    function sec(v) { return document.getElementById('s-' + v); }
    function free() { hold = false; }
    function wait(ms) { hold = true; clearTimeout(ht); ht = setTimeout(free, ms); }
    function jump(v, smooth) {
      var first = v === secs()[0][0], y = (first ? document.getElementById('main') : sec(v)).getBoundingClientRect().top + window.scrollY - bar.offsetHeight - (first ? 0 : 6);
      cur = v; paint(v); wait(smooth ? 600 : 250);
      window.scrollTo({ top: Math.max(0, first && window.scrollY < y ? window.scrollY : y), behavior: smooth ? 'smooth' : 'auto' });
    }
    function spy() {
      var b = bar.getBoundingClientRect().bottom + 40, S = secs(), v = S[0][0];
      S.forEach(function (s) { var e = sec(s[0]); if (e && e.getBoundingClientRect().top <= b) v = s[0]; });
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) v = S[S.length - 1][0];   /* 已經到底:最後一段 */
      if (v !== cur) { cur = v; paint(v); }
    }
    function byHash() { var h = location.hash.slice(1); if (secs().some(function (s) { return s[0] === h; })) jump(h); }
    window.addEventListener('scroll', function () { if (hold) return wait(200); if (!tick) tick = requestAnimationFrame(function () { tick = 0; if (!hold) spy(); }); }, { passive: true });
    ['touchstart', 'wheel'].forEach(function (n) { window.addEventListener(n, free, { passive: true }); });
    window.addEventListener('hashchange', byHash);
    return { jump: jump, byHash: byHash, draw: function () { cur = secs()[0][0]; paint = seg(tabs, secs(), cur, function (v) { jump(v, true); }); } };
  }

  /* 步驟列:把目前這一步捲進畫面 */
  function centerStep(ol) {
    var on = ol && ol.querySelector('.on'); if (!on || ol.scrollWidth <= ol.clientWidth) return;
    ol.scrollLeft = on.offsetLeft - ol.offsetLeft - (ol.clientWidth - on.offsetWidth) / 2;
  }

  /* ---- 遮住中文 / 日文 ---- */
  function mask(a, pane) {
    var act = a.getAttribute('data-act'), on = pane.classList.toggle(act);
    a.classList.toggle('on', on); a.setAttribute('aria-pressed', on ? 'true' : 'false');
    $$(act === 'hz' ? '.zh.peek' : '.jv.peek', pane).forEach(function (x) { x.classList.remove('peek'); });
  }

  /* ---- 開口練習 ---- */
  function voice(items, mode) {
    stopPlay();
    if (!window.VOICE) return;
    var top = barBottom(), at = 0;
    for (var i = 0; i < items.length; i++) if (items[i].el) {
      var r = items[i].el.getBoundingClientRect();
      if (r.top + r.height / 2 > top) { at = r.top < window.innerHeight ? i : 0; break; }
    }
    VOICE.open(items, at, mode);
  }

  /* ---- 點去文法點、角色扮演,再按返回:回到剛才捲到的地方 ---- 課程頁、日記頁畫完之後呼叫一次;只記這個分頁、只用一次 */
  function keep() {
    function here() { return location.pathname + location.search + location.hash; }
    var K = 'lang_back';
    try { var s = JSON.parse(sessionStorage.getItem(K) || 'null'); sessionStorage.removeItem(K); if (s && s.u === here() && s.y > 0) window.scrollTo(0, s.y); } catch (e) {}
    document.addEventListener('click', function (ev) { var a = ev.target.closest && ev.target.closest('a[href]'); if (a && !a.closest('header,#tabbar,.upn')) try { sessionStorage.setItem(K, JSON.stringify({ u: here(), y: Math.round(window.scrollY) })); } catch (e) {} });
  }

  /* ---- 上一層換成別的地方(文法點 → 文法表,或從哪一課來就回哪一課)---- 頁首、分頁列的「‹」、最下面三個地方一起換 */
  function up(href, name) {
    var h = document.querySelector('.hubl'), b = document.querySelector('.bar .bk'), n = document.querySelector('.upn'), u = n && n.querySelector('.u1');
    if (h) { h.href = href; h.innerHTML = JP.zh(name); }
    if (b) { b.href = href; b.setAttribute('aria-label', '回' + name); }
    if (u) { var a = document.createElement('a'); a.className = 'u1'; a.href = href; a.innerHTML = JP.zh(name); u.className = ''; n.insertBefore(a, u); }
  }

  window.UI = { jumper: jumper, up: up, keep: keep, IC: IC, FACE: FACE, PITCH: PITCH, VOICE_OF: VOICE_OF, chip: chip, sayBtn: sayBtn, eg: egLine, tip: tipBox, tag: tagHtml, extra: extraHtml, FIG: FIG, table: tableHtml, color: color,
    play: playSeq, stop: stopPlay, playing: function (b) { return !!PLAY && (!b || PLAY.btn === b); }, seg: seg, top: toTop, step: centerStep, mask: mask, voice: voice, all: $$ };
})();
