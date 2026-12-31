/* pg_level.js — 日文級數.html:級數地圖、模擬小測、解題技巧 · v2(2026-12-30)
   ------------------------------------------------------------------
   三個分頁:#map 地圖(這一級學到哪裡、一站一站的路線、三級的比較)/ #test 模擬小測(每一級三回)/ #tips 解題技巧(每種題型一個方法、一題示範)
   N5、N4、N3 用上面的分段切換(記在 lang_jp_lv;網址 ?lv=n4 也可以指定)
   路線和進度在 jp_level.js(LV),題目在 jp_test.js、jp_test_n5.js、jp_test_n4.js、jp_test_n3.js(TEST),「像考試」的作答畫面和成績單在 pg_exam.js(EXAM),「邊做邊看解說」用 jp_quiz.js(QZ)
   過關只看「像考試」:邊做邊看解說可以重聽、看文字,是拿來學的 */
(function () {
  'use strict';
  var Z = JP.zh, R = JP.rich, H = JP.html, IC = UI.IC, NT = { noTap: true, noRo: true };
  var main = document.getElementById('main'), tabs = document.getElementById('tabs'), ebar = document.getElementById('exh');
  var QS = new URLSearchParams(location.search), LVS = LV.all().map(function (b) { return b.lv; }), RUN = null, RES = null, cur = '';
  var lv = String(QS.get('lv') || JP.LS.get('lang_jp_lv') || LV.now().lv).toUpperCase(); if (LVS.indexOf(lv) < 0) lv = LVS[0];
  var TABS = [['map', '地圖'], ['test', '模擬小測'], ['tips', '解題技巧']], paint;
  function btn(a, ic, t, more, cls) { return '<button class="btn' + (cls ? ' ' + cls : '') + '" type="button" data-a="' + a + '"' + (more || '') + '>' + (ic ? IC(ic) : '') + '<span>' + Z(t) + '</span></button>'; }
  function tone(c) { return '--ln:var(--c-' + c + ');--lnb:var(--c-' + c + '-bg);--lnf:var(--c-' + c + '-f)'; }

  function running(on, exam) { main.className = on ? 'wrap running' : 'wrap'; document.body.classList.toggle('exam', !!(on && exam)); tabs.hidden = !!(on && exam); ebar.hidden = !(on && exam); if (!on) ebar.innerHTML = ''; }
  function halt() { if (RUN) { RUN.stop(); RUN = null; } UI.stop(); JP.closePop(); running(false); }
  function show(t, scroll) {
    halt(); RES = null; cur = TABS.some(function (x) { return x[0] === t; }) ? t : 'map'; paint(cur);
    try { history.replaceState(null, '', location.pathname.split('/').pop() + '?lv=' + lv.toLowerCase() + '#' + cur); } catch (e) {}
    if (cur === 'map') paneMap(); else if (cur === 'test') paneTest(); else paneTips();
    if (scroll) UI.top();
  }
  function level() { return '<div class="tb lvt"><div class="segc" id="lvs" role="tablist" aria-label="級數"></div></div>'; }
  function levelOn() { UI.seg(document.getElementById('lvs'), LVS.map(function (x) { return [x, x + ' 線']; }), lv, function (v) { lv = v; JP.LS.set('lang_jp_lv', v); show(cur); }); }

  /* ================= 地圖 ================= */
  function gchip(id) { var p = GRAM.find(id), s = GRAM.state(id); return '<a class="lmg s' + s + '" href="' + GRAM.href(id) + '"><i class="gpw s' + s + '" role="img" aria-label="' + ['還沒看', '看過', '過關'][s] + '"></i><span class="jv">' + H(p.t, NT) + '</span><small>' + Z(p.zh) + '</small></a>'; }
  var GO = { k: '去學五十音', h: '讀這一章', l: '走進去', g: '學下一個文法', t: '去考一回' };
  function station(s, on) {
    var S = ST.srs(), n = [], w = s.w.filter(function (k) { return S['w:' + k]; }).length, g = s.g.filter(function (id) { return GRAM.state(id) === 2; }).length;
    if (s.w.length) n.push('單字 ' + w + ' / ' + s.w.length); if (s.g.length) n.push('文法 ' + g + ' / ' + s.g.length);
    return '<li class="lm s' + s.s + (on ? ' on' : '') + (s.ty === 'l' ? ' tr' : '') + '"' + (s.lc ? ' style="' + UI.color(s.lc) + '"' : '') + ' data-c="' + s.c.split(':').slice(0, 2).join(':') + '"><i class="lmd" aria-hidden="true">' + (on ? CAR.face('kippu') : '') + '</i>' +
      '<details' + (on ? ' open' : '') + '><summary><span class="lmt"><small>' + (on ? '<b class="lmh">下一站</b>' : '') + Z(s.k) + '</small><b>' + Z(s.t) + '</b>' + (n.length ? '<em>' + n.join(' · ') + '</em>' : '') + '</span><span class="lms">' + ['', '走到一半', '過站'][s.s] + '</span></summary>' +
      '<div class="lmx"><p>' + Z(s.d) + '</p>' + (s.g.length ? '<div class="lmgs">' + s.g.map(gchip).join('') + '</div>' : '') + '<div class="tb"><a class="btn pri" href="' + s.href + '">' + Z(s.s === 2 && s.ty !== 't' ? '再去一次' : GO[s.ty]) + IC('arrow') + '</a></div></div></details></li>';
  }
  function days() {
    var l = LV.left(lv), g = ST.goal(), pre = LVS.slice(0, LVS.indexOf(lv)).filter(function (x) { var y = LV.left(x); return y.w + y.g > 0; });   /* 前面還沒走完的線:會先排 */
    if (!l.w && !l.g) return '';
    function d(n) { return n ? '約 ' + n + ' 天' : '學完了'; }
    return '<section class="card xcard"><div class="xh">' + UI.tag('表格') + '<h3>還要多久才走完?</h3></div>' +
      UI.table({ head: ['每天練', '單字(剩 ' + l.w + ')', '文法(剩 ' + l.g + ')'], nw: [0, 1, 2], rows: ST.GOALS.map(function (x) { var y = LV.days(lv, x[0]); return [x[1] + (x[0] === g ? '(現在)' : ''), d(y.w), d(y.g)]; }), hl: [] }) +
      '<p class="xnote">這是估計:每天都有練、新單字和文法都學滿。「今天的練習」就照這張路線圖的順序出新單字' + (pre.length ? ',會先排完 ' + pre.join('、') + ' 線,再排這一條' : '') + '。</p><div class="tb"><a class="btn" href="日文複習.html">' + IC('play') + '<span>今天的練習</span></a></div></section>';
  }
  function cmp() {
    function one(l, c, x) { return '<div class="lvs1" style="' + tone(c) + '"><span class="lvtag">' + l + '</span><div><span class="jv">' + H(x[0]) + '</span><span class="zh">' + Z(x[1]) + '</span></div>' + UI.sayBtn(x[0], true) + '</div>'; }
    return '<section class="card xcard"><div class="xh">' + UI.tag('比較') + '<h3>同一件事,N5、N4、N3 怎麼說</h3></div><ol class="lvs">' + TEST.CMP.map(function (x) { return '<li><h4>' + Z(x.t) + '</h4>' + one('N5', 'green', x.a) + one('N4', 'orange', x.b) + one('N3', 'purple', x.c) + '<p>' + Z(x.d) + '</p></li>'; }).join('') + '</ol></section>';
  }
  function paneMap() {
    var b = LV.book(lv), st = LV.stops(lv), at = st.filter(function (s) { return s.s < 2; })[0], p = LV.pct(lv), past = st.filter(function (s) { return s.s === 2; }).length, nx = LVS[LVS.indexOf(lv) + 1];
    main.innerHTML = level() + '<div style="' + tone(b.c) + '"><section class="card lvc1"><div class="lvh"><span class="lvn">' + lv + '</span><div class="lvp"><b>' + p + '<small>%</small></b><span>走過 ' + past + ' / ' + st.length + ' 站</span></div></div><p class="lead">' + (at ? past ? '下一站:' + Z(at.t) + '。' : '這條線教:' + Z(b.z) + '。' : '這條線全部走完了!') + '</p>' +
      '<div class="bars">' + LV.rows(lv).map(function (r) { var q = r[1] / r[2]; return '<a class="br" href="' + r[4] + '"><span class="bl">' + r[0] + '<small>' + r[1] + ' / ' + r[2] + ' ' + r[3] + '</small></span><span class="bt"><i style="width:' + (r[1] ? Math.max(3, q * 100) : 0) + '%"></i></span><b>' + Math.round(q * 100) + '%</b></a>'; }).join('') + '</div><p class="xnote">上面的 ' + p + '% 是這幾項的平均。單字、講義只算這條線上的。</p></section>' +
      '<h2 class="sec">' + lv + ' 線路線圖<small>點一站,看要學什麼</small></h2><ol class="lmap">' + st.map(function (s) { return station(s, at && s.c === at.c); }).join('') + '</ol>' + (nx ? '<div class="next">' + btn('lv', '', '轉乘 ' + nx + ' 線', ' data-v="' + nx + '"', at ? '' : 'pri') + '</div>' : '') + '</div>' +
      days() + cmp() + '<p class="xnote">日檢(JLPT)沒有公布官方的單字表和文法表。這張地圖照常見的程度排,不是官方範圍。</p>';
    levelOn();
  }

  /* ================= 模擬小測 ================= */
  function ticket(S) {
    var r = TEST.log()[S.id] || {}, st = TEST.state(S.id), sv = EXAM.saved(S.id), n = TEST.items(S).length;
    return '<section class="card tkc" data-set="' + S.id + '"><div class="tkh"><span class="lvn">' + S.lv + '</span><div><h3>第 ' + S.no + ' 回</h3><p>' + n + ' 題 · 約 ' + S.min + ' 分鐘</p></div>' + (st === 2 ? '<span class="tkp">過關</span>' : '') + '</div>' +
      (r.n ? '<p class="tkb">最高 <b>' + r.b + '</b> / ' + r.t + '(' + Math.round(r.b / r.t * 100) + '%)· 考過 ' + r.n + ' 次</p>' : r.p ? '<p class="tkb">練過 ' + r.p + ' 次,還沒「像考試」做過</p>' : '') +
      '<div class="tb">' + btn('exam', 'clock', sv ? '接著做第 ' + (sv.i + 1) + ' 題' : '像考試', ' data-id="' + S.id + '"', 'pri') + btn('study', 'bulb', '邊做邊看解說', ' data-id="' + S.id + '"') + (sv ? '<button class="stq" type="button" data-a="fresh" data-id="' + S.id + '">重新開始</button>' : '') + '</div></section>';
  }
  function paneTest() {
    var b = LV.book(lv), L = TEST.sets(lv), need = TEST.need(28);
    main.innerHTML = level() + '<p class="lead">每一回 28 題:文字・單字、文法、讀、聽都考。用「像考試」答對 ' + need + ' 題(七成)就過關。</p><div style="' + tone(b.c) + '">' + L.map(ticket).join('') + '</div>' +
      UI.extra({ k: '比較', ty: 'table', t: '兩種做法差在哪', head: ['', '像考試', '邊做邊看解說'], rows: [['時間', '有計時', '不計時'], ['答案', '交卷才看得到', '每一題馬上看'], ['聽力', '最多播兩次', '想聽幾次都可以'], ['過關', '七成就過', '不算過關'], ['適合', '學完想測一下', '還在學']], note: '兩種做法答錯的題目都會排進錯題本。「像考試」做到一半離開也沒關係,下次可以接著做。' }) +
      '<section class="card"><h3>' + IC('note') + '這些題目是哪來的?</h3><p class="xnote" style="margin:0">題型參考日檢,題目全部是這個網站自己寫的,不是考古題。分數只告訴你「這裡的內容」學會多少,不是日檢的正式成績。</p></section>';
    levelOn();
  }
  function start(id, mode) {
    var S = TEST.find(id), other = EXAM.saved(); if (!S) return;
    if (mode === 'study') return study(S);
    if (other && other.s !== id) {   /* 別的回做到一半:先問 */
      var O = TEST.find(other.s), c = JP.sheet({ title: O.lv + ' 第 ' + O.no + ' 回還沒做完', html: '<p class="lead">做到第 ' + (other.i + 1) + ' 題。一次只能留一份做到一半的。</p><div class="tb">' + btn('old', 'play', '接著做' + O.lv + ' 第 ' + O.no + ' 回', '', 'pri') + btn('new', '', '不要了,做' + S.lv + ' 第 ' + S.no + ' 回') + '</div>' });
      c.addEventListener('click', function (ev) { var b = ev.target.closest('[data-a]'); if (!b) return; var a = b.getAttribute('data-a'); JP.closeSheet(function () { if (a === 'new') EXAM.drop(); exam(a === 'new' ? S : O); }); });
      return;
    }
    exam(S);
  }
  function exam(S) {
    halt(); running(true, true); main.innerHTML = '<div id="stepBox"></div>';
    RUN = EXAM.open(S, { box: document.getElementById('stepBox'), bar: ebar, onquit: function () { RUN = null; JP.toast('存好了,下次可以接著做', 2000); show('test', true); }, onend: function (S, res, sec) { RUN = null; finish(S, res, { sec: sec }); } });
    UI.top();
  }
  function study(S) {
    var L = TEST.items(S), q;
    halt(); running(true); main.innerHTML = '<div class="steps"><span class="exk">' + S.lv + ' 第 ' + S.no + ' 回 · 邊做邊看解說</span><button class="stq" type="button" data-a="quit">先到這裡</button></div><div id="stepBox"></div>';
    q = QZ.run(document.getElementById('stepBox'), { list: L.map(function (x) { return TEST.q('t:' + x.code); }), onEnd: function (r) { var res = {}, bad = r.wrong.map(function (w) { return w.id; }); L.forEach(function (x) { res[x.id] = { ok: bad.indexOf('t:' + x.code) < 0 }; }); RUN = null; finish(S, res, { study: true }); } });
    RUN = { stop: function () { q.stop(); } }; UI.top();
  }
  function finish(S, res, o) {
    var t = EXAM.tally(S, res); o.was = (TEST.log()[S.id] || {}).b || 0;
    if (o.study) TEST.study(S.id);   /* 作答的時候 QZ 已經記過對錯 */
    else {
      TEST.items(S).forEach(function (x) { var y = res[x.id]; if (y.a == null) return; ST.add('t', y.ok); ST.mark('t:' + x.code, y.ok); });   /* 沒寫的不進錯題本 */
      TEST.save(S.id, { ok: t.ok, t: t.t, sec: t.sec });
    }
    running(false); RES = { S: S, res: res }; main.innerHTML = '<button class="stq exbk" type="button" data-a="quit">‹ 回到每一回</button>' + EXAM.report(S, res, o);
    var f = document.getElementById('exf'), box = main.querySelector('.exrs'), n = Object.keys(res).filter(function (k) { return !res[k].ok; }).length;
    if (f) { box.classList.add('no'); UI.seg(f, [['no', '只看答錯的 ' + n], ['all', '全部']], 'no', function (v) { box.classList.toggle('no', v === 'no'); }); }
    UI.top();
  }

  /* ================= 解題技巧 ================= */
  function demo(k) {
    var x = TEST.item('tip', k), ord = QZ.shuffle(k === 'nara' ? x.q.parts : x.q.o).length, i, a = [];
    for (i = 0; i < ord; i++) a.push(i); a = QZ.shuffle(a);
    return '<div class="tiq card" data-k="' + k + '"><p class="exk">先自己做做看</p><div class="qq">' + Z(TEST.ask(x)) + '</div>' + TEST.stem(x) +
      (k === 'nara' ? '<div class="qpool">' + a.map(function (p) { return '<span class="qchip"><span class="jv">' + H(x.q.parts[p], NT) + '</span></span>'; }).join('') + '</div>' : '<div class="qopts">' + a.map(function (oi) { return '<button class="qopt" type="button" data-oi="' + oi + '"><span class="mk" aria-hidden="true"></span>' + TEST.opt(x, oi) + '</button>'; }).join('') + '</div>') +
      '<div class="tb">' + btn('sol', 'bulb', '看答案和想法') + '</div><div class="tia" hidden></div></div>';
  }
  function solve(box, pick) {
    var x = TEST.item('tip', box.getAttribute('data-k')), w = box.querySelector('.tia'); if (!w.hidden) return;
    UI.all('.qopt', box).forEach(function (b) { b.disabled = true; var oi = +b.getAttribute('data-oi'); if (oi === 0) { b.classList.add('ok'); b.querySelector('.mk').textContent = '✓'; } else if (b === pick) { b.classList.add('no'); b.querySelector('.mk').textContent = '✗'; } });
    box.querySelector('[data-a="sol"]').parentNode.hidden = true; w.hidden = false;
    w.innerHTML = '<p class="exy"><span class="chip">答案</span><span class="jv">' + H(TEST.right(x)) + '</span></p><p class="exx"><b>怎麼想:</b>' + R(x.q.ex) + '</p>' + TEST.detail(x);
  }
  function paneTips(at) {
    main.innerHTML = '<p class="lead">每種題型一個方法、一題示範。先自己做做看,再看是怎麼想的。</p>' + TEST.SEC.map(function (s) {
      return '<h2 class="sec" id="t-' + s[0] + '">' + Z(s[1]) + '</h2>' + Object.keys(TEST.K).filter(function (k) { return TEST.K[k][0] === s[0]; }).map(function (k) {
        var T = TEST.TIPS[k]; return '<details class="tid" data-k="' + k + '"><summary><span>' + Z(TEST.K[k][1]) + '</span>' + (TEST.K[k][3] ? '<small>' + TEST.K[k][3] + ' 起才考</small>' : '') + '</summary><div class="tix"></div></details>'; }).join(''); }).join('') +
      '<h2 class="sec">考試的時候</h2><section class="card">' + UI.tip('きっぷ的三個習慣', '①**不會的先選一個,再往下走。**空著一定沒分。②**讀的時候,先看問題再看文章。**③**聽力播放前,先看完選項。**看過選項,就知道要聽時間、地方,還是東西。選項只有號碼的,就專心聽。', 'kippu') + '</section>' +
      UI.extra({ k: '表格', ty: 'table', t: '正式的日檢考多久', head: ['級數', '文字・語彙', '文法・讀解', '聽解'], nw: [0, 1, 2, 3], rows: [['N5', '20 分', '40 分', '30 分'], ['N4', '25 分', '55 分', '35 分'], ['N3', '30 分', '70 分', '40 分']], note: '2026 年 12 月那一次的時間(日本國際教育支援協會公布)。及格要看總分,每一科也都有最低標準。報名前,請看當年的官方公告。' });
    var d = main.querySelector('.tid' + (at ? '[data-k="' + at + '"]' : '')); if (d) d.open = true;
  }
  function openTip(d) {
    var w = d.querySelector('.tix'), k = d.getAttribute('data-k'), T = TEST.TIPS[k]; if (w.innerHTML) return;
    w.innerHTML = UI.tip('方法', T.p, 'kippu') + '<p class="ting"><span class="egb no">別這樣</span><span>' + R(T.ng) + '</span></p>' + demo(k);
  }

  main.addEventListener('toggle', function (ev) {
    var d = ev.target; if (!d.open) return;
    if (d.classList.contains('tid')) openTip(d); else if (d.classList.contains('exr') && RES) EXAM.fill(RES.S, RES.res, d);
  }, true);
  main.addEventListener('click', function (ev) {
    var o = ev.target.closest('.tiq .qopt'); if (o && !o.disabled) { solve(o.closest('.tiq'), o); return; }
    var b = ev.target.closest('[data-a]'), a, k; if (!b || b.disabled) return; a = b.getAttribute('data-a');
    if (a === 'lv') { lv = b.getAttribute('data-v'); JP.LS.set('lang_jp_lv', lv); show('map', true); }
    else if (a === 'exam' || a === 'study') start(b.getAttribute('data-id'), a);
    else if (a === 'fresh') { EXAM.drop(); start(b.getAttribute('data-id'), 'exam'); }
    else if (a === 'again') start(b.getAttribute('data-id'), b.getAttribute('data-m'));
    else if (a === 'map') show('map', true);
    else if (a === 'quit') show('test', true);
    else if (a === 'sol') solve(b.closest('.tiq'));
    else if (a === 'tips') { k = b.getAttribute('data-k'); show('tips'); var e = document.getElementById('t-' + k); if (e) { var d = e.nextElementSibling; if (d) d.open = true; window.scrollTo(0, e.getBoundingClientRect().top + window.scrollY - 64); } }
  });
  window.addEventListener('hashchange', function () { if (!RUN) show(location.hash.slice(1), true); });
  window.addEventListener('pageshow', function (ev) { if (ev.persisted && !RUN && !RES) show(cur); });
  paint = UI.seg(tabs, TABS, 'map', function (v) { show(v, true); });
  show(location.hash.slice(1));
})();
