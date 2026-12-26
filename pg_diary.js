/* pg_diary.js — 日文日記.html:小夏的旅行日記(分級閱讀)· v1(2026-12-24)
   ------------------------------------------------------------------
   沒有 ?d → 五篇的清單(由淺到深);?d=代號 → 一篇,分四段:讀 → 單字 → 文法 → 測驗(網址 #段落 記住;文法的代號是 tips)
     讀:整篇念(念到哪一句標到哪一句)、跟讀、遮住中文 / 日文
     測驗:答錯的排進錯題本(代號 d:日記:題目)
   內容在 jp_diary.js。成績存 lang_jp_diary { 代號: { b 最高分, n 考過幾次, l 最後一天 } } */
(function () {
  'use strict';
  var Z = JP.zh, R = JP.rich, H = JP.html, IC = UI.IC, main = document.getElementById('main'), bar = document.getElementById('tabbar'), RUN = null, cur = '';
  var id = new URLSearchParams(location.search).get('d'), D = JPDIARY.filter(function (d) { return d.id === id; })[0];
  function score(d) { return ST.read('lang_jp_diary')[d.id]; }
  function link(d) { return '日文日記.html?d=' + encodeURIComponent(d.id); }
  function halt() { if (RUN) { RUN.stop(); RUN = null; } UI.stop(); JP.closePop(); }

  /* ---- 清單 ---- */
  function list() {
    bar.hidden = true;
    main.innerHTML = '<div class="dls">' + JPDIARY.map(function (d) {
      var s = score(d); return '<a class="dcard" href="' + link(d) + '" style="' + UI.color(d.c) + '"><span class="dph">' + CAR.photo(d.id) + '</span><span class="ltx"><span class="lno">第 ' + d.no + ' 篇 · ' + Z(d.lv) + ' · ' + d.p.length + ' 句</span><span class="lnm">' + Z(d.t) + '</span><span class="lgo">' + Z(d.sum) + '</span><span class="lpr"><span>' + (s ? '讀完了 · 測驗最高 ' + s.b + ' / ' + d.quiz.length : '還沒讀') + '</span></span></span><span class="lgo2">' + IC('chevron') + '</span></a>'; }).join('') + '</div>' +
      '<section class="card">' + UI.tip('ふく先生的技巧:怎麼讀才會進步', '**先聽、再讀、最後才看中文。**①按「遮住中文」和「整篇念」,聽一遍抓得到幾個字。②自己念一遍,不懂的字點一下。③打開中文對答案。一篇重複讀三天,比一天讀三篇有用。') + '</section>';
  }

  /* ---- 一篇 ---- */
  var TABS = [['read', '讀'], ['words', '單字'], ['tips', '文法'], ['quiz', '測驗']];
  function nextBtn(t) { return '<div class="next"><button class="btn pri" type="button" data-go="' + t[0] + '">下一段:' + t[1] + IC('arrow') + '</button></div>'; }
  function paneRead() {
    var out = '', open = false;
    D.p.forEach(function (x, i) {
      if (x[2] || !i) { out += (open ? '</div>' : '') + '<div class="dpa">'; open = true; }
      out += '<div class="dln" data-i="' + i + '"><div><div class="jv">' + H(x[0]) + '</div><div class="zh">' + Z(x[1]) + '</div></div>' + UI.sayBtn(x[0], true) + '</div>';
    });
    main.innerHTML = '<div class="tb"><button class="btn" type="button" data-act="play">' + IC('play') + '<span>整篇念</span></button><button class="btn" type="button" data-act="voice">' + IC('mic') + '<span>跟讀</span></button><button class="btn" type="button" data-act="hz" aria-pressed="false">' + IC('eyeoff') + '<span>遮住中文</span></button><button class="btn" type="button" data-act="hj" aria-pressed="false">' + IC('eyeoff') + '<span>遮住日文</span></button></div>' +
      '<section class="card dia">' + out + '</div></section>' + nextBtn(TABS[1]);
  }
  function paneWords() {
    var W = JP.dict();
    main.innerHTML = '<p class="lead">這篇的新單字,會排進「今天的練習」。</p><div class="tb"><button class="btn" type="button" data-act="playw">' + IC('play') + '<span>全部念一次</span></button><button class="btn" type="button" data-act="voicew">' + IC('mic') + '<span>跟讀</span></button><button class="btn" type="button" data-act="hz" aria-pressed="false">' + IC('eyeoff') + '<span>遮住中文</span></button></div><div class="wlist">' + D.words.map(function (w, i) {
      var t = JP.parse(w.w)[0], e = W[t.k] || {};
      return '<div class="wcard" data-i="' + i + '"><div class="wtop"><div class="wj jv">' + H(w.w) + '</div>' + UI.sayBtn(w.w) + '</div>' + ACC.row(JP.parse(w.w)[0].k) + '<div class="wm zh">' + Z(e.m || '') + '</div><div class="wmeta">' + (e.p ? UI.chip(e.p, true) : '') + (e.lv ? UI.chip('約 ' + e.lv) : '') + '</div><div class="weg"><div style="flex:1;min-width:0"><div class="jv">' + H(w.eg) + '</div><div class="zh">' + Z(w.z) + '</div></div>' + UI.sayBtn(w.eg, true) + '</div></div>'; }).join('') + '</div>' + nextBtn(TABS[2]);
  }
  function paneTips() {
    main.innerHTML = D.tips.map(function (x) {
      return '<section class="card xcard"><div class="xh">' + (x.k ? UI.tag(x.k) : '<span class="chip">技巧</span>') + '<h3>' + R(x.t) + '</h3></div><p style="margin:0 0 6px;font-size:.94rem">' + R(x.b) + '</p>' +
        (x.rows ? '<div class="tbl-wrap"><table class="tbl"><thead><tr>' + x.head.map(function (h) { return '<th>' + R(h) + '</th>'; }).join('') + '</tr></thead><tbody>' + x.rows.map(function (r) { return '<tr>' + r.map(function (c) { return '<td>' + R(c) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div>' : '') +
        (x.eg || []).map(function (e) { return UI.eg(e); }).join('') + (x.ng || []).map(function (e) { return UI.eg(e, true); }).join('') +
        (x.g ? '<div class="jpk plk">完整說明、更多例句 ' + x.g.map(function (g) { return '<a class="jpg" href="' + JP.gramHref(g[0]) + '">' + Z(g[1]) + '</a>'; }).join('') + '</div>' : '') + '</section>'; }).join('') + nextBtn(TABS[3]);
  }
  function paneQuiz() {
    main.innerHTML = '<div id="stepBox" style="margin-top:8px"></div>';
    RUN = QZ.run(document.getElementById('stepBox'), { requeue: true, list: D.quiz.map(function (q) { return BANK.get('d:' + D.id + ':' + q.id); }).filter(Boolean), onEnd: function (r) {
      RUN = null; var S = ST.read('lang_jp_diary'), x = S[D.id] || { b: 0, n: 0 }; x.b = Math.max(x.b, r.score); x.n++; x.l = ST.today(); S[D.id] = x; ST.write('lang_jp_diary', S);
      var nx = JPDIARY[JPDIARY.indexOf(D) + 1];
      main.innerHTML = '<section class="card qres"><div class="big">' + r.score + ' / ' + r.total + '</div><div class="msg">' + (r.score === r.total ? '全懂!這篇可以自己念給別人聽了。' : '看一下解說,再讀一次會更懂。') + '</div>' + (r.wrong.length ? '<p class="muted" style="margin:0;font-size:.86rem">答錯的已經排進錯題本,明天再考。</p>' : '') +
        '<div class="acts">' + (nx ? '<a class="btn pri" href="' + link(nx) + '">' + IC('book') + '<span>讀下一篇:' + Z(nx.t) + '</span></a>' : '<a class="btn pri" href="日文日記.html">' + IC('book') + '<span>回日記清單</span></a>') + '<button class="btn" type="button" data-go="read"><span>再讀一次</span></button><button class="btn" type="button" data-go="quiz"><span>再考一次</span></button></div></section>';
      UI.top(); } });
  }
  var PANE = { read: paneRead, words: paneWords, tips: paneTips, quiz: paneQuiz };
  function show(t, scroll) { halt(); cur = PANE[t] ? t : 'read'; main.className = 'wrap'; paint(cur); try { history.replaceState(null, '', location.search + '#' + cur); } catch (e) {} PANE[cur](); if (scroll) UI.top(); }
  var paint;
  if (!D) { list(); return; }
  document.title = D.t + ' · 旅行日記'; document.body.setAttribute('data-lc', D.c);
  document.getElementById('hTitle').innerHTML = Z(D.t) + ' <span class="h1jp jv">' + H(D.jp, { noTap: true, noRt: true, noRo: true }) + '</span>';
  document.getElementById('hSub').innerHTML = '<span class="chip">第 ' + D.no + ' 篇</span> <span class="chip gray">' + Z(D.lv) + '</span> ' + Z(D.sum);
  UI.up('日文日記.html', '旅行日記'); JP.from = D.id;   /* 點去文法點,那一頁的「返回」會回到這一篇 */
  paint = UI.seg(document.getElementById('tabs'), TABS, 'read', function (v) { show(v, true); });
  main.addEventListener('click', function (ev) {
    var g = ev.target.closest('[data-go]'); if (g && !g.closest('#stepBox')) { show(g.getAttribute('data-go'), true); return; }
    var b = ev.target.closest('[data-act]'); if (!b || b.closest('#stepBox')) return; var a = b.getAttribute('data-act');
    if (a === 'hz' || a === 'hj') UI.mask(b, main);
    else if (a === 'play' || a === 'playw') { if (UI.playing(b)) { UI.stop(); return; } var W = a === 'playw'; UI.play(b, UI.all(W ? '.wcard' : '.dln', main).map(function (el) { var i = +el.getAttribute('data-i'); return { el: el, text: JP.plain(W ? D.words[i].w : D.p[i][0]), pitch: UI.PITCH.natsu, voice: UI.VOICE_OF.natsu }; })); }
    else if (a === 'voice') UI.voice(D.p.map(function (x, i) { return { j: x[0], z: x[1], el: main.querySelector('.dln[data-i="' + i + '"]') }; }));
    else if (a === 'voicew') UI.voice(D.words.map(function (w, i) { return { j: w.w, z: BANK.gloss(JP.parse(w.w)[0].k), el: main.querySelector('.wcard[data-i="' + i + '"]') }; }));
  });
  window.addEventListener('hashchange', function () { var h = location.hash.slice(1); if (h !== cur) show(h); });
  show(location.hash.slice(1));
  UI.keep();
})();
