/* pg_kogi.js — 日文講義.html:日文講義 · v1(2026-12-27)
   ------------------------------------------------------------------
   沒有參數 → 目錄:一本一個分頁(N5、N4、N3,有內容的才出現)+「情境課」(四課各一張整理)。網址 #n5 / #n4 / #n3 / #lesson
   ?c=章代號 → 一章,整頁往下讀:學完會什麼 → 開場對話 → 講解(一節一節)→ 單字 → 開口說 → 短文 → 重點 → 自我檢測 → 章末測驗
     上面的分段是「跳到哪一段」。兩種讀法(記在 lang_jp_kmode):完整閱讀 / 快速複習(只留重點、口訣、公式、表格、反例、單字、測驗)
     「聽這一章」把日文一句一句念完(可以連中文一起念);「列印」會印成紙本
   ?l=課程代號 → 那一課的「一頁整理」(句型、文法、對方會問什麼、單字),直接用 jp_lessons.js 的內容排出來
   內容 jp_kogi_n5.js、jp_kogi_n4.js、jp_kogi_n3.js· 題目、進度 jp_kogi.js · 講義才有的圖 jp_kogifig.js · 文法的說明取自 jp_grammar.js */
(function () {
  'use strict';
  var Z = JP.zh, R = JP.rich, H = JP.html, IC = UI.IC, main = document.getElementById('main'), tabs = document.getElementById('tabs'), bar = document.getElementById('tabbar');
  var LESSONS = typeof JPLESSONS !== 'undefined' ? JPLESSONS : [], QS = new URLSearchParams(location.search), C = KOGI.find(QS.get('c')), L = LESSONS.filter(function (l) { return l.id === QS.get('l'); })[0];
  var RUN = null, cur = '', paint, J, MODE = JP.LS.get('lang_jp_kmode') === 'q' ? 'q' : 'f', ZHV = false, SAY = ['還沒讀', '讀過了', '過關了'];
  function $(id) { return document.getElementById(id); }
  function halt() { if (RUN) { RUN.stop(); RUN = null; } UI.stop(); JP.closePop(); }
  function jt(t) { return '<span class="jv">' + H(t, { noTap: true, noRo: true }) + '</span>'; }
  function paw(s) { return '<i class="gpw s' + s + '" role="img" aria-label="' + SAY[s] + '"></i>'; }
  function lv(p) { return UI.chip(p.lv === '入門' ? '入門' : '約 ' + p.lv, true); }
  function btn(a, ic, t, more, cls) { return '<button class="btn' + (cls ? ' ' + cls : '') + '" type="button" data-act="' + a + '"' + (more || '') + '>' + IC(ic) + '<span>' + Z(t) + '</span></button>'; }
  function each(s) { return String(s || '').trim().split(/\s+/); }
  function key(m) { return JP.parse(m)[0].k; }

  /* ================= 目錄 ================= */
  var TABS = KOGI.BOOKS.filter(function (b) { return KOGI.chs(b.lv).length; }).map(function (b) { return [b.lv.toLowerCase(), b.lv]; });
  if (LESSONS.length) TABS.push(['lesson', '情境課']);
  function cnt(c) { var v = (c.voc || []).reduce(function (n, x) { return n + each(x.w).length; }, 0), g = c.sec.reduce(function (n, s) { return n + s.b.filter(function (b) { return b[0] === 'g'; }).length; }, 0); return ['<span class="nb">單字 ' + v + '</span>', g ? '<span class="nb">文法 ' + g + '</span>' : '', '<span class="nb">約 ' + c.tm + ' 分鐘</span>'].filter(Boolean).join(' · '); }
  function paneBook(b) {
    var list = KOGI.chs(b.lv), d = KOGI.done(b.lv), at = KOGI.next(), nx = at && at.lv === b.lv ? at : list.filter(function (c) { return KOGI.state(c.id) < 2; })[0];
    main.innerHTML = '<section class="card gnx kbk"><div class="gnp"><b>' + d.n + '</b><span>/ ' + d.t + ' 章過關</span></div><div class="qbar"><i style="width:' + Math.max(4, Math.round(d.n / d.t * 100)) + '%"></i></div>' +
      (nx ? '<a class="gnb" href="' + KOGI.href(nx.id) + '" style="' + UI.color(nx.c) + '"><span class="gnt"><small>' + (d.s ? '接著讀' : '從這裡開始') + ' · 第 ' + nx.no + ' 章</small><b>' + Z(nx.t) + '</b><span>' + Z(nx.d) + '</span></span><span class="lgo2">' + IC('chevron') + '</span></a>' : '<p class="muted" style="margin:10px 0 0">這一本全部過關了!想複習,打開任何一章按「快速複習」。</p>') + '</section>' +
      '<h2 class="sec">' + Z(b.t) + '<small>' + Z(b.z) + '</small></h2><ol class="kls">' + list.map(function (c) {
        return '<li><a class="kch" href="' + KOGI.href(c.id) + '" style="' + UI.color(c.c) + '"><span class="kno">' + c.no + '</span><span class="ktx"><small>' + jt(c.jp) + '</small><b>' + Z(c.t) + '</b><span>' + Z(c.d) + '</span><em>' + cnt(c) + '</em></span>' + paw(KOGI.state(c.id)) + '</a></li>'; }).join('') + '</ol>' +
      '<section class="card">' + UI.tip('めがね的讀法', '**一天半章就好。**①先聽「開場對話」,聽不懂沒關係。②一節一節讀,例句都點喇叭跟著念。③隔天按「快速複習」,五分鐘看完重點和表格。④做章末測驗,答錯的會自己進錯題本。', 'megane') + '</section>' +
      '<p class="xnote">日檢(JLPT)沒有公布官方的單字表和文法表。這裡照常見的程度排,不是官方範圍。</p>';
  }
  function paneLesson() {
    main.innerHTML = '<p class="lead">每一課的重點排成一頁:要背的句子、文法、對方會問什麼、單字。出門前看一次。</p><ol class="kls">' + LESSONS.map(function (l) {
      return '<li><a class="kch" href="日文講義.html?l=' + encodeURIComponent(l.id) + '" style="' + UI.color(l.c) + '"><span class="kno">' + l.no + '</span><span class="ktx"><small>' + jt(l.jp) + '</small><b>' + Z(l.t) + '</b><span>' + Z(l.goal) + '</span></span><span class="lgo2">' + IC('chevron') + '</span></a></li>'; }).join('') + '</ol>';
  }
  function show(t, scroll) {
    halt(); cur = TABS.some(function (x) { return x[0] === t; }) ? t : TABS[0][0]; paint(cur);
    try { history.replaceState(null, '', location.pathname.split('/').pop() + '#' + cur); } catch (e) {}
    if (cur === 'lesson') paneLesson(); else paneBook(KOGI.BOOKS.filter(function (b) { return b.lv.toLowerCase() === cur; })[0]);
    if (scroll) UI.top();
  }

  /* ================= 一章:各種區塊 ================= */
  var WHO = (window.ART && ART.who) || {};
  function ln(j, z, o) { o = o || {}; return ' data-ln="' + JP.esc(JP.plain(j)) + '" data-lz="' + JP.esc(String(z || '').replace(/\*\*|[〔〕]/g, '').replace(/\{([^|}]+)\|[^}]+\}/g, '$1')) + '"' + (o.w ? ' data-w="' + o.w + '"' : ''); }
  function eg(e) { return UI.eg(e).replace('class="egline"', 'class="egline"' + ln(e[0], e[1])); }
  function dlg(O) {
    return O.l.map(function (d) {
      var w = WHO[d[0]] || { n: d[0] };
      return '<div class="dl' + (d[0] === 'natsu' ? ' me' : '') + '"' + ln(d[1], d[2], { w: d[0] }) + '><span class="av">' + UI.FACE(d[0]) + '</span><div class="dbub"><div class="dname">' + Z(w.n) + '</div><div class="jv">' + H(d[1]) + '</div><div class="zh">' + Z(d[2]) + '</div></div>' + UI.sayBtn(d[1], true, ' data-pitch="' + (UI.PITCH[d[0]] || 1) + '" data-voice="' + (UI.VOICE_OF[d[0]] || 0) + '"') + '</div>';
    }).join('');
  }
  /* 文法卡:說明、公式、例句都從文法區拿,只放精華;要細看就點過去 */
  function gram(b) {
    var p = GRAM.find(b[1]);
    return '<section class="card kgr" style="' + UI.color(p.ch.c) + '" data-g="' + p.id + '"><div class="kgt"><h3>' + jt(p.t) + ' <small>' + Z(p.zh) + '</small></h3><span class="kgs">' + UI.chip('文法') + lv(p) + '</span></div><p class="g1">' + R(p.one) + '</p>' +
      '<div class="pform"><div class="pfl">公式</div>' + p.f.map(GRAM.formula).join('') + '</div>' + KOGI.gramEg(b).map(eg).join('') +
      '<a class="gmo" href="' + GRAM.href(p.id) + '">完整說明、情境、考考看' + IC('chevron') + '</a></section>';
  }
  function one(b) {
    var k = b[0];
    if (k === 'p') return '<p class="kp">' + R(b[1]) + '</p>';
    if (k === 'g') return gram(b);
    if (k === 'gx') return UI.extra(GRAM.find(b[1]).x[b[2] || 0]);
    if (k === 'x') return UI.extra(b[1]);
    if (k === 'mn') return '<section class="card kmn"><i>' + IC('bulb') + '口訣</i><b>' + JP.rich(b[1], { nb: 12 }) + '</b><p>' + R(b[2]) + '</p></section>';
    if (k === 'link') return '<a class="gmo" href="' + b[1] + '">' + Z(b[2]) + IC('chevron') + '</a>';
    return '';
  }
  /* 例句、反例、技巧:連在一起的放同一張卡 */
  function blocks(list) {
    var out = '', box = [];
    function flush() { if (box.length) out += '<section class="card geg">' + box.join('') + '</section>'; box = []; }
    list.forEach(function (b) {
      if (b[0] === 'eg') { b[1].forEach(function (e) { box.push(eg(e)); }); return; }
      if (b[0] === 'ng') { b[1].forEach(function (e) { box.push(UI.eg(e, true)); }); return; }
      if (b[0] === 'tip') { box.push(UI.tip(b[1], b[2])); (b[3] || []).forEach(function (e) { box.push(eg(e)); }); flush(); return; }
      flush(); out += one(b);
    });
    flush(); return out;
  }
  /* 單字的一格:意思寫完整(括號裡的「什麼時候用」很重要);太長的詞自己佔一整列 */
  function wli(m, k) { return '<li' + (JP.plain(m).length > 8 ? ' class="w2"' : '') + ln(m, BANK.gloss(k)) + '><span class="jv">' + H(m) + '</span><span class="zh">' + JP.rich(JPDICT[k].m, { noTap: true, noRt: true }) + '</span></li>'; }
  function vocab(v) {
    return '<section class="card kvc"><div class="kvh"><h3><span>' + Z(v.t) + '</span></h3>' + btn('pv', 'play', '念') + '</div><ul class="kvl">' + each(v.w).map(function (m) {
      var k = key(m); return wli(m, k); }).join('') + '</ul>' + (v.eg || []).map(eg).join('') + (v.n ? '<p class="xnote">' + R(v.n) + '</p>' : '') + '</section>';
  }
  function use(u, i) {
    return '<section class="card ucard"><div class="us">' + UI.chip('情境 ' + (i + 1)) + ' ' + R(u.s) + '</div>' + (u.h ? '<div class="uh">提示:' + Z(u.h) + '</div>' : '') + '<div class="tb">' + btn('reveal', 'check', '說好了,看答案') + '</div>' +
      '<div class="ua" hidden><div class="eg-row"><div class="jv">' + H(u.a) + '</div>' + UI.sayBtn(u.a) + '</div><div class="zh">' + Z(u.z) + '</div>' + (u.alt || []).map(function (a) { return '<div class="alt"><span class="muted">也可以說:</span><span class="jv">' + H(a[0]) + '</span> <span class="zh">' + Z(a[1]) + '</span></div>'; }).join('') + '</div></section>';
  }
  function read(r) {
    var s = '';
    r.p.forEach(function (x, i) { s += (x[2] || !i ? (i ? '</div>' : '') + '<div class="dpa">' : '') + '<div class="dln"' + ln(x[0], x[1], { w: 'natsu' }) + '><div><div class="jv">' + H(x[0]) + '</div><div class="zh">' + Z(x[1]) + '</div></div>' + UI.sayBtn(x[0], true) + '</div>'; });
    return (r.i ? '<p class="kp">' + R(r.i) + '</p>' : '') + '<section class="card dia">' + (r.t ? '<h3 class="krt">' + jt(r.t) + '</h3>' : '') + s + '</div></section>' +
      '<section class="card kqa"><h3>' + IC('search') + '讀懂了嗎?先回答再點開</h3>' + r.q.map(function (q, i) { return qa((i + 1) + '. ' + R('〔' + q[0] + '〕'), '<div class="eg-row"><div class="jv">' + H(q[1]) + '</div>' + UI.sayBtn(q[1], true) + '</div><p>' + R(q[2]) + '</p>'); }).join('') + '</section>';
  }
  function qa(q, a) { return '<details class="kq"><summary><span>' + q + '</span></summary><div class="kqd">' + a + '</div></details>'; }
  function qStart() {
    var n = C.quiz.length, x = ST.read(KOGI.KEY)[C.id];
    return '<section class="card qres gqs"><div class="msg">' + n + ' 題,答對 ' + KOGI.need(n) + ' 題就過關</div>' + (x && x.n ? '<p class="muted" style="margin:0;font-size:.86rem">上次最高 ' + x.b + ' / ' + x.t + '</p>' : '') + '<div class="acts">' + btn('go', 'play', '開始測驗', '', 'pri') + '</div></section>';
  }
  function sec(id, t, small) { return '<h2 class="sec" id="s-' + id + '">' + Z(t) + (small ? '<small>' + Z(small) + '</small>' : '') + '</h2>'; }
  function keys() { return sec('key', '這一章的重點') + '<section class="card kkey"><ol>' + C.key.map(function (k) { return '<li>' + R(k) + '</li>'; }).join('') + '</ol></section>'; }
  function self() { return '<h2 class="sec">自我檢測<small>先說出來,再點開對答案</small></h2><section class="card kqa">' + C.self.map(function (s) { return qa(R(s[0]), '<p>' + R(s[1]) + '</p>'); }).join('') + '</section>'; }
  function voc() { return sec('voc', '單字', '點字看意思,也能加入單字本') + '<div class="tb">' + btn('vq', 'target', '考這一章的單字') + '</div>' + C.voc.map(vocab).join(''); }
  function test() { return '<h2 class="sec" id="s-quiz">章末測驗</h2><div id="stepBox">' + qStart() + '</div>'; }

  /* 完整閱讀 */
  function full() {
    return sec('say', '開場對話', C.open.s) + '<div class="dlg">' + dlg(C.open) + '</div>' + (C.open.f ? '<section class="card">' + UI.tip('ふく先生', C.open.f) + '</section>' : '') +
      '<div id="s-body"></div>' + C.sec.map(function (s, i) { return '<h2 class="sec ksc"><b>' + (i + 1) + '</b><span>' + Z(s.h) + '</span></h2>' + blocks(s.b); }).join('') +
      voc() + sec('use', '開口說', '先自己說,再看答案') + C.use.map(use).join('') + (C.read ? sec('read', '短文', '先讀日文,再看中文') + read(C.read) : '') + keys() + self() + test();
  }
  /* 快速複習:重點 → 口訣 → 公式 → 表格、比較 → 反例 → 單字 → 自我檢測 → 測驗 */
  function quick() {
    var mn = [], gs = [], fig = [], ng = [];
    C.sec.forEach(function (s) { s.b.forEach(function (b) {
      if (b[0] === 'mn') mn.push(one(b));
      if (b[0] === 'g') { var p = GRAM.find(b[1]); gs.push(p); p.ng.forEach(function (e) { ng.push(e); }); }
      if (b[0] === 'ng') b[1].forEach(function (e) { ng.push(e); });
      var x = b[0] === 'x' ? b[1] : b[0] === 'gx' ? GRAM.find(b[1]).x[b[2] || 0] : null; if (x && x.k !== '圖解') fig.push(UI.extra(x));
    }); });
    return keys() + mn.join('') +
      (gs.length ? '<h2 class="sec">公式<small>這一章的文法</small></h2><section class="card kfs">' + gs.map(function (p) { return '<div class="kf1"><a href="' + GRAM.href(p.id) + '">' + jt(p.t) + '<small>' + Z(p.zh) + '</small>' + IC('chevron') + '</a><div class="pform">' + p.f.map(GRAM.formula).join('') + '</div></div>'; }).join('') + '</section>' : '') +
      (fig.length ? '<h2 class="sec">表格、比較</h2>' + fig.join('') : '') + (ng.length ? '<h2 class="sec">別說錯</h2><section class="card geg">' + ng.map(function (e) { return UI.eg(e, true); }).join('') + '</section>' : '') + voc() + self() + test();
  }
  var FULL = [['say', '開場'], ['body', '講解'], ['voc', '單字'], ['use', '開口說'], ['read', '短文'], ['key', '重點'], ['quiz', '測驗']], QUICK = [['key', '重點'], ['voc', '單字'], ['quiz', '測驗']];
  function SEC() { return MODE === 'q' ? QUICK : FULL.filter(function (s) { return s[0] !== 'read' || C.read; }); }

  function chapter() {
    var all = KOGI.chs(), i = all.indexOf(C), pv = all[i - 1], nx = all[i + 1];
    document.title = C.t + ' · 日文講義'; document.body.setAttribute('data-lc', C.c); JP.from = C.id;
    $('hTitle').innerHTML = Z(C.t) + ' <span class="h1jp jv">' + H(C.jp, { noTap: true, noRt: true, noRo: true }) + '</span>';
    $('hSub').innerHTML = '<span class="chip">第 ' + C.no + ' 章</span> <span class="chip gray">約 ' + C.lv + '</span> ' + Z(C.d);
    UI.up('日文講義.html#' + C.lv.toLowerCase(), '講義目錄');
    main.innerHTML = '<section class="card kgo"><h3>' + IC('target') + '學完這一章,你會</h3><ul>' + C.goal.map(function (g) { return '<li>' + R(g) + '</li>'; }).join('') + '</ul></section>' +
      '<div class="kbar"><div class="segc" id="kmode" role="tablist" aria-label="讀法"></div></div>' +
      '<div class="tb ktb">' + btn('listen', 'play', '聽這一章') + btn('zhv', 'check', '連中文一起念', ' aria-pressed="false"') + btn('hz', 'eyeoff', '遮住中文', ' aria-pressed="false"') + btn('print', 'clipboard', '列印') + '</div><div id="kbody"></div>' +
      '<nav class="gnav" aria-label="前後章">' + (pv ? '<a href="' + KOGI.href(pv.id) + '"><small>上一章</small><span class="np">' + Z(pv.t) + '</span></a>' : '<span></span>') + (nx ? '<a class="nx" href="' + KOGI.href(nx.id) + '"><small>下一章</small><span class="np">' + Z(nx.t) + '</span></a>' : '') + '</nav>';
    UI.seg($('kmode'), [['f', '完整閱讀'], ['q', '快速複習']], MODE, function (v) { halt(); MODE = v; JP.LS.set('lang_jp_kmode', v); body(); });
    J = UI.jumper(tabs, bar, SEC); body(); KOGI.seen(C.id);
    if (location.hash) setTimeout(J.byHash, 60);
  }
  function body() { $('kbody').innerHTML = MODE === 'q' ? quick() : full(); J.draw(); }
  /* 聽:從畫面上看得到的那一句開始念 */
  function lines(box) {
    var top = Math.max(0, bar.getBoundingClientRect().bottom), a = UI.all('[data-ln]', box).filter(function (e) { return e.offsetParent; }), at = 0;
    if (box === $('kbody')) for (var i = 0; i < a.length; i++) if (a[i].getBoundingClientRect().top >= top) { at = i; break; }
    var out = []; a.slice(at).forEach(function (e) {
      var w = e.getAttribute('data-w'); out.push({ el: e, text: e.getAttribute('data-ln'), pitch: UI.PITCH[w], voice: UI.VOICE_OF[w] });
      if (ZHV && e.getAttribute('data-lz')) out.push({ el: e, text: e.getAttribute('data-lz'), lang: 'zh-TW' });
    });
    return out;
  }
  function chQuiz() {
    halt(); var box = $('stepBox');
    RUN = QZ.run(box, { list: KOGI.qs(C), requeue: true, onEnd: function (r) {
      RUN = null; var ok = r.score >= KOGI.need(r.total), was = KOGI.state(C.id) === 2; KOGI.save(C.id, r.score, r.total); var all = KOGI.chs(), nx = all[all.indexOf(C) + 1];
      box.innerHTML = '<section class="card qres"><div class="big">' + r.score + ' / ' + r.total + '</div><div class="msg">' + (ok ? (was ? '一樣厲害!' : '這一章過關!') : '差一點點。按「快速複習」看一次重點,再來考。') + '</div>' + (ok && window.ART ? '<div class="stamp-box">' + ART.stamp('花丸', JP.today(), '第' + C.no + '章').replace('class="stamp"', 'class="stamp new"') + '</div>' : '') +
        (r.wrong.length ? '<p class="muted" style="margin:0;font-size:.86rem">答錯的已經排進錯題本,明天再考。</p>' : '') + '<div class="acts">' + (ok && nx ? '<a class="btn pri" href="' + KOGI.href(nx.id) + '"><span>下一章:' + Z(nx.t) + '</span>' + IC('arrow') + '</a>' : '') + btn('go', 'refresh', '再考一次', '', ok ? '' : 'pri') + '</div></section>';
    } });
    J.jump('quiz', true);
  }
  function wordQuiz() {
    var ks = [], got = {}; C.voc.forEach(function (v) { each(v.w).forEach(function (m) { var k = key(m); if (!got[k]) { got[k] = 1; ks.push(k); } }); });
    var list = BANK.shuffle(ks).map(function (k) { return BANK.get('w:' + k); }).filter(Boolean).slice(0, 10);
    halt(); var s = JP.sheet({ title: '考這一章的單字', cls: 'ksh', html: '<div id="wqBox"></div>', onclose: function () { if (RUN) { RUN.stop(); RUN = null; } UI.stop(); } });
    RUN = QZ.run(s.querySelector('#wqBox'), { list: list, requeue: true, onEnd: function (r) { RUN = null; s.querySelector('#wqBox').innerHTML = '<div class="qres"><div class="big">' + r.score + ' / ' + r.total + '</div><div class="msg">' + (r.score === r.total ? '單字全記住了!' : '答錯的已經排進錯題本。') + '</div></div>'; } });
  }

  /* ================= 情境課的一頁整理 ================= */
  function pt(t, zh, e) { return '<p class="kpt"><b class="jv" lang="ja">' + (/\{/.test(t) ? H(t, { noTap: true, noRo: true }) : Z(t)) + '</b> ' + Z(zh) + '</p>' + eg(e); }
  function sheetPage() {
    document.title = L.t + ' 一頁整理 · 日文講義'; document.body.setAttribute('data-lc', L.c); JP.from = L.id;
    $('hTitle').innerHTML = Z(L.t) + ' 一頁整理'; $('hSub').innerHTML = '<span class="chip">第 ' + L.no + ' 課</span> <span class="chip gray">' + Z(L.lv) + '</span> ' + Z(L.goal);
    UI.up('日文講義.html#lesson', '講義目錄'); bar.hidden = true;
    /* 對方會問什麼:角色扮演每一步的第一種問法,配上對的回答(最多三個) */
    var asks = ((L.role || {}).steps || []).filter(function (s) { return s.ask; }).map(function (s) { var q = s.ask[0], got = {}; return { k: s.k, c: q.j, cz: q.z, a: (q.ans || s.ans).filter(function (a) { if (!a.g || got[a.g]) return false; got[a.g] = 1; return true; }).slice(0, 3) }; });
    main.innerHTML = '<div class="tb ktb">' + btn('listen', 'play', '全部念一次') + btn('zhv', 'check', '連中文一起念', ' aria-pressed="false"') + btn('hz', 'eyeoff', '遮住中文', ' aria-pressed="false"') + btn('print', 'clipboard', '列印') + '</div><div id="kbody">' +
      '<h2 class="sec">先背這幾句</h2><section class="card geg">' + L.use.map(function (u) { return eg([u.a, u.z]); }).join('') + '</section>' +
      (asks.length ? '<h2 class="sec">對方會問什麼<small>聽得懂,就不慌</small></h2><section class="card kask">' + asks.map(function (s) { return '<div class="ka1"' + ln(s.c, s.cz) + '><div class="eg-row"><b>' + Z(s.k) + '</b><div class="jv">' + H(s.c) + '</div>' + UI.sayBtn(s.c, true) + '</div><div class="zh">' + Z(s.cz) + '</div>' + s.a.map(function (a) { return '<div class="ka2"><span class="jv">' + H(a.j) + '</span><span class="zh">' + Z(a.z) + '</span></div>'; }).join('') + '</div>'; }).join('') + '</section>' : '') +
      '<h2 class="sec">句型</h2><section class="card geg">' + L.pats.map(function (p) { return pt(p.t, p.zh, p.eg[0]); }).join('') + '</section>' +
      (L.gram ? '<h2 class="sec">文法</h2><section class="card geg">' + L.gram.pts.map(function (p) { return pt(p.t, p.zh, p.eg[0]); }).join('') + '</section>' : '') +
      '<h2 class="sec">單字</h2><section class="card kvc"><ul class="kvl">' + L.words.map(function (w) { return wli(w.w, key(w.w)); }).join('') + '</ul></section></div>' +
      '<div class="tb"><a class="btn pri" href="日文課.html?id=' + encodeURIComponent(L.id) + '">' + IC('book') + '<span>打開這一課</span></a>' + (L.role ? '<a class="btn" href="日文角色扮演.html?id=' + encodeURIComponent(L.id) + '">' + IC('bubble') + '<span>角色扮演</span></a>' : '') + '</div>';
  }

  /* ================= 按鈕 ================= */
  main.addEventListener('click', function (ev) {
    var b = ev.target.closest('[data-act]'); if (!b || b.disabled) return; var a = b.getAttribute('data-act');
    if (b.closest('.qhead,.qopts,.qorder,.qlisten,.qfb')) return;   /* 作答畫面自己處理 */
    if (a === 'go') chQuiz();
    else if (a === 'vq') wordQuiz();
    else if (a === 'hz') UI.mask(b, $('kbody'));
    else if (a === 'print') { halt(); window.print(); }
    else if (a === 'zhv') { ZHV = !ZHV; b.classList.toggle('on', ZHV); b.setAttribute('aria-pressed', ZHV ? 'true' : 'false'); UI.stop(); }
    else if (a === 'listen') { if (UI.playing(b)) { UI.stop(); return; } UI.play(b, lines($('kbody'))); }
    else if (a === 'pv') { if (UI.playing(b)) { UI.stop(); return; } UI.play(b, lines(b.closest('.kvc'))); }
    else if (a === 'reveal') { var ua = b.closest('.ucard').querySelector('.ua'); ua.hidden = !ua.hidden; b.querySelector('span').textContent = ua.hidden ? '說好了,看答案' : '收起來'; }
  });
  if (C) chapter();
  else if (L) sheetPage();
  else { paint = UI.seg(tabs, TABS, '', function (v) { show(v, true); }); show(location.hash.slice(1) || (KOGI.next() || { lv: '' }).lv.toLowerCase()); window.addEventListener('hashchange', function () { var h = location.hash.slice(1); if (h !== cur) show(h); }); }
  UI.keep();
})();
