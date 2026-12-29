/* pg_review.js — 日文複習.html:今天的練習 / 錯題本 / 單字本 · v1(2026-12-24)
   ------------------------------------------------------------------
   今天的練習一輪 = 到期的複習 → 新單字(先看卡片、再考)→ 一個文法(先看說明、再考)→ 數字聽力 → 今日一句。題數依每天的目標(5 / 15 / 30 分鐘)。
   今天該做的都做完後,可以「再練一輪」(拿還沒到期的來練)或「再學幾個新單字」。
   錯題本:答錯過、還沒連續答對四次的題目;單字本:在點讀小卡按「加入單字本」的詞。
   排程、紀錄在 jp_store.js(ST),題目由 jp_bank.js(BANK)做,作答畫面是 jp_quiz.js(QZ)。網址 #today / #wrong / #words */
(function () {
  'use strict';
  var Z = JP.zh, H = JP.html, R = JP.rich, IC = UI.IC;
  var main = document.getElementById('main'), tabs = document.getElementById('tabs'), cur = '', RUN = null;
  /* 每天的份量:[一輪最多複習幾題, 新單字幾個, 數字聽力幾題, 文法幾個] */
  function cap() { return ST.PLAN[ST.goal()] || ST.PLAN[20]; }
  function alive(id) { return !!BANK.info(id); }
  function counts() { return { wrong: ST.wrong().filter(alive).length, words: ST.stars().filter(function (k) { return JP.dict()[k]; }).length }; }

  /* ---- 分段 ---- */
  function drawTabs() {
    var c = counts();
    UI.seg(tabs, [['today', '今天'], ['wrong', '錯題本' + (c.wrong ? ' ' + c.wrong : '')], ['words', '單字本' + (c.words ? ' ' + c.words : '')]], cur, function (v) { show(v, true); });
  }
  function show(t, scroll) {
    if (['today', 'wrong', 'words'].indexOf(t) < 0) t = 'today';
    if (RUN) { RUN.stop(); RUN = null; }
    UI.stop(); JP.closePop(); cur = t; drawTabs();
    try { history.replaceState(null, '', '#' + t); } catch (e) {}
    main.className = 'wrap'; car();
    if (t === 'today') paneToday(); else if (t === 'wrong') paneWrong(); else paneWords();
    if (scroll) UI.top();
  }

  /* ================= 今天 ================= */
  function plan(more) {
    var c = cap(), due = ST.due().filter(alive), d = ST.day(), left = Math.max(0, c[1] - (d.n || 0));
    var p = { due: due.slice(0, c[0]), rest: Math.max(0, due.length - c[0]), fresh: BANK.fresh(more === 'new' ? 5 : more ? 0 : left), gram: more ? [] : GRAM.fresh(Math.max(0, c[3] - GRAM.today())), num: more === 'new' ? 0 : c[2], early: [] };
    if (more === 'again' && p.due.length < 8) {   /* 還沒到期的先拿來練(答對不會提早跳級) */
      var S = ST.srs();
      p.early = BANK.shuffle(Object.keys(S).filter(function (id) { return p.due.indexOf(id) < 0 && alive(id); })).sort(function (a, b) { return (S[a].m ? 1 : 0) - (S[b].m ? 1 : 0); }).slice(0, 10 - p.due.length);
    }
    p.none = !p.due.length && !p.fresh.length && !p.early.length && !p.gram.length;
    return p;
  }
  /* 頁首:今天 = 車頭拉著今天上車的貓;錯題本、單字本 = 紙箱車 */
  function car() {
    var h = document.querySelector('header h1'), t = cur === 'today';
    h.innerHTML = t ? '今天的練習 <span class="h1jp" lang="ja">きょうの れんしゅう</span>' : '錯題・單字本 <span class="h1jp" lang="ja">ノート</span>';
    h.nextElementSibling.textContent = t ? '複習到期的、學新單字和一個文法、練數字聽力;答錯的會自動排進錯題本。' : '答錯的題目、想記的單字,都收在箱子裡。';
    if (t) CAR.swap('loco', 'red', CAR.run(ST.day().q / ST.goal())); else CAR.swap('luggage', 'brown');
  }
  function li(ic, t, d, off) { return '<li' + (off ? ' class="off"' : '') + '><span class="pi">' + IC(ic) + '</span><div><b>' + t + '</b><span>' + d + '</span></div></li>'; }
  function names(ws) { return '<span lang="ja">' + ws.map(function (w) { return JP.esc(JP.base(w.k)); }).join('、') + '</span>'; }
  function paneToday() {
    var d = ST.day(), s = ST.streak(), p = plan(), first = !s.total && !Object.keys(ST.srs()).length, did = p.none;
    var head = s.n > 1 ? '連續 ' + s.n + ' 天' : s.n === 1 ? (s.today ? '今天開始了!' : '昨天有練,今天接著來') : first ? '第一天,慢慢來' : '歡迎回來';
    var sub = d.q >= ST.goal() ? '今天達標了,好厲害!' : s.n > 1 && !s.today ? '今天還沒練。漏一天沒關係,連續兩天沒練才會重算。' : first ? '先學幾個單字、考考看,明天會自動幫你安排複習。' : '還差 ' + (ST.goal() - d.q) + ' 題就達標。';
    var list = '<ul class="plan">' +
      (p.due.length ? li('refresh', '複習到期的 ' + p.due.length + ' 題', p.rest ? '還有 ' + p.rest + ' 題留到下一輪' : '以前學過、答錯過的,今天該再考一次') : first ? '' : li('check', '到期的複習都做完了', '下一批明天以後再出現', 1)) +
      (p.fresh.length ? li('cards', '新單字 ' + p.fresh.length + ' 個', names(p.fresh)) : li('check', BANK.fresh(1).length ? '今天的新單字學完了' : '目前的單字都學過了', BANK.fresh(1).length ? '明天再學新的,比較記得住' : '之後加新的課,會有新單字', 1)) +
      (p.gram.length ? li('book', '文法 ' + p.gram.length + ' 個', p.gram.map(function (g) { return H(g.t, { noTap: true, noRo: true }) + ' ' + Z(g.zh); }).join('、')) : GRAM.next() ? li('check', '今天的文法學完了', '明天接著學下一個', 1) : '') +
      li('num', '數字聽力 ' + p.num + ' 題', '價錢、時間、日期,聽了選答案') + li('mic', '今日一句', '聽一次、跟著念一次') + '</ul>';
    main.innerHTML = '<section class="card pday"><div class="pdh">' + head + '</div><div class="pds">' + sub + '</div>' +
      '<div class="pdq"><b>' + d.q + '</b><span>/ ' + ST.goal() + ' 題,' + (Math.floor(d.q / ST.goal() * 10 + 1e-6) > 0 ? Math.min(10, Math.floor(d.q / ST.goal() * 10 + 1e-6)) + ' 隻貓上車了' : '貓都在等你') + '</span></div>' +
      '<div class="pdg"><span class="lb">每天</span><div class="segc" id="goal" role="tablist" aria-label="每天練多久"></div></div></section>' +
      (did ? '<section class="card pdone"><span class="av">' + UI.FACE('fuku') + '</span><div><h3>今天該做的都做完了!</h3><p>想多練一點也可以,答對不會打亂複習的時間。</p><div class="tb"><button class="btn pri" type="button" data-a="again">' + IC('refresh') + '<span>再練一輪</span></button>' +
        (BANK.fresh(1).length ? '<button class="btn" type="button" data-a="new">' + IC('cards') + '<span>再學 5 個新單字</span></button>' : '') + (KOGI.next() ? '<a class="btn" href="' + KOGI.href(KOGI.next().id) + '">' + IC('book') + '<span>讀講義第 ' + KOGI.next().no + ' 章</span></a>' : '') + '</div></div></section>'
        : '<section class="card"><h3>' + IC('target') + '這一輪練什麼</h3>' + list + '<div class="tb"><button class="btn pri" type="button" data-a="go">' + IC('play') + '<span>' + (d.q ? '繼續練習' : '開始練習') + '</span></button></div></section>') +
      '<section class="card howuse"><h3>' + IC('bulb') + '怎麼幫你記住</h3><ul><li>答對的題目,下次隔更久才出現:1 天 → 3 天 → 7 天 → 14 天</li><li>答錯就回到「明天再考」,同一輪最後還會再問一次</li><li>連續答對四次就算「熟了」,不再出現</li></ul></section>';
    UI.seg(document.getElementById('goal'), ST.GOALS.map(function (g) { return [g[0], g[1]]; }), ST.goal(), function (v) { ST.setGoal(+v); car(); paneToday(); });
  }

  /* ---- 一輪練習:照步驟往下 ---- */
  function round(p) {
    var steps = [], tot = { ok: 0, n: 0, wrong: 0, fresh: 0, t0: Date.now(), was: ST.day().q >= ST.goal() }, at = -1, stopped = false;
    if (p.due.length || p.early.length) steps.push(['複習', function (box) { quiz(box, BANK.shuffle(p.due).concat(p.early).map(function (id) { return BANK.get(id); }).filter(Boolean)); }]);
    if (p.fresh.length) { steps.push(['新單字', learn]); steps.push(['考考看', function (box) { quiz(box, BANK.shuffle(p.fresh).map(function (w) { return BANK.get('w:' + w.k, 'j2z'); }).concat(BANK.shuffle(p.fresh).map(function (w) { return BANK.get('w:' + w.k, 'listen'); }))); }]); }
    p.gram.forEach(function (g) { steps.push(['文法', function (box) { gram(box, g); }]); });
    if (p.num) steps.push(['數字聽力', function (box) { quiz(box, NUM.list('mix', BANK.numLevel(), p.num)); }]);
    if (BANK.daily()) steps.push(['今日一句', daily]);
    main.className = 'wrap running';
    function next() {
      if (stopped) return;
      at++; RUN = R0;
      if (at >= steps.length) { RUN = null; result(tot, steps); return; }
      main.innerHTML = '<div class="steps"><ol>' + steps.map(function (s, i) { return '<li' + (i === at ? ' class="on" aria-current="step"' : i < at ? ' class="ok"' : '') + '>' + s[0] + '</li>'; }).join('') + '</ol><button class="stq" type="button" data-a="quit">先到這裡</button></div><div id="stepBox"></div>';
      UI.top(); UI.step(main.querySelector('.steps ol')); steps[at][1](document.getElementById('stepBox'));
    }
    var QR = null, R0 = { stop: function () { stopped = true; if (QR) QR.stop(); JP.stop(); }, quit: function () { R0.stop(); RUN = null; result(tot, steps.slice(0, at)); } };
    function quiz(box, list) {
      if (!list.length) { next(); return; }
      QR = QZ.run(box, { list: list, requeue: true, onEnd: function (r) { QR = null; tot.ok += r.score; tot.n += r.total; tot.wrong += r.wrong.length; next(); } });
    }
    function learn(box) {
      var i = 0, ws = p.fresh;
      function draw(say) {
        var w = ws[i], e = JP.dict()[w.k];
        box.innerHTML = '<div class="qhead"><div class="qbar"><i style="width:' + Math.round((i + 1) / ws.length * 100) + '%"></i></div><span class="qnum">' + (i + 1) + ' / ' + ws.length + '</span></div>' +
          '<section class="card nw"><div class="nwj jv">' + H(w.m) + '</div>' + ACC.row(w.k) + '<div class="nwm">' + Z(e.m || '') + '</div><div class="wmeta">' + (e.p ? UI.chip(e.p, true) : '') + (e.lv ? UI.chip('約 ' + e.lv) : '') + '</div>' +
          (w.eg ? '<div class="nwe">' + UI.eg([w.eg, w.z]) + '</div>' : '') + (e.n ? '<p class="nwn">' + R(e.n) + '</p>' : '') +
          '<div class="tb nwb"><button class="btn" type="button" data-w="say">' + IC('speaker') + '<span>再聽一次</span></button></div></section>' +
          '<div class="vnav"><button class="btn" type="button" data-w="prev"' + (i ? '' : ' disabled') + '>上一個</button><button class="btn pri" type="button" data-w="next">' + (i < ws.length - 1 ? '記住了,下一個' : '考考看') + IC('arrow') + '</button></div>';
        if (say) JP.say(e.sy || JP.base(w.k));
      }
      box.onclick = function (ev) {
        var b = ev.target.closest('[data-w]'); if (!b || b.disabled) return;
        var v = b.getAttribute('data-w');
        if (v === 'say') { var e = JP.dict()[ws[i].k]; JP.say(e.sy || JP.base(ws[i].k)); return; }
        if (v === 'prev') { i--; draw(true); return; }
        if (i < ws.length - 1) { i++; draw(true); return; }
        box.onclick = null; ws.forEach(function (w) { ST.learn('w:' + w.k); }); ST.addNew(ws.length); tot.fresh = ws.length; next();
      };
      draw(true);
    }
    /* 文法:先看一句話、公式、第一張圖、例句,再考這個文法點的題目;考過就算分(和文法頁同一份進度) */
    function gram(box, g) {
      GRAM.seen(g.id);
      box.innerHTML = '<h2 class="gdh2"><span class="jv">' + H(g.t, { noRo: true }) + '</span> <small>' + Z(g.zh) + '</small></h2>' + GRAM.intro(g) + (g.x[0] ? UI.extra(g.x[0]) : '') +
        '<section class="card geg">' + g.eg.map(function (e) { return UI.eg(e); }).join('') + g.ng.slice(0, 1).map(function (e) { return UI.eg(e, true); }).join('') + UI.tip('ふく先生的技巧', g.tip) + '<a class="gmo" href="' + GRAM.href(g.id) + '">完整說明、生活情境' + IC('chevron') + '</a></section>' +
        '<div class="next"><button class="btn pri" type="button" data-w="gq">考考看' + IC('arrow') + '</button></div>';
      box.onclick = function (ev) {
        if (!ev.target.closest('[data-w="gq"]')) return; box.onclick = null; UI.stop(); JP.closePop(); UI.top();
        QR = QZ.run(box, { list: GRAM.qs(g), requeue: true, onEnd: function (r) { QR = null; GRAM.save(g.id, r.score, r.total); (tot.gram = tot.gram || []).push([g, r.score >= GRAM.need(r.total)]); tot.ok += r.score; tot.n += r.total; tot.wrong += r.wrong.length; next(); } });
      };
    }
    function daily(box) {
      var t = BANK.daily();
      box.innerHTML = '<section class="card today"><h3>' + IC('sparkle') + '今日一句</h3><div class="trow"><div class="tj jv">' + H(t.j) + '</div>' + UI.sayBtn(t.j) + '</div><div class="zh">' + Z(t.z) + '</div>' +
        '<div class="tb"><button class="btn" type="button" data-w="voice">' + IC('mic') + '<span>跟讀</span></button></div></section><div class="next"><button class="btn pri" type="button" data-w="end">完成' + IC('arrow') + '</button></div>';
      box.onclick = function (ev) { var b = ev.target.closest('[data-w]'); if (!b) return; if (b.getAttribute('data-w') === 'voice') UI.voice([{ j: t.j, z: t.z }]); else { box.onclick = null; next(); } };
      JP.say(JP.plain(t.j));
    }
    RUN = R0; JP.warm(); next();
  }
  function result(t, steps) {
    var d = ST.day(), g = ST.goal(), hit = d.q >= g, s = ST.streak();
    main.className = 'wrap'; drawTabs();
    if (!t.n && !t.fresh) { show('today', true); return; }
    main.innerHTML = '<section class="card qres"><div class="qrf"><span class="av">' + UI.FACE('fuku') + '</span></div>' +
      '<div class="msg" style="font-size:1.15rem">' + (hit ? '今天達標了!' : '這一輪完成!') + '</div>' +
      '<div class="rst"><div><b>' + t.ok + ' / ' + t.n + '</b><span>答對</span></div>' + (t.fresh ? '<div><b>' + t.fresh + '</b><span>新單字</span></div>' : '') + '<div><b>' + s.n + ' 天</b><span>連續練習</span></div></div>' +
      (hit && !t.was && window.ART ? '<div class="stamp-box">' + ART.stamp('達標', JP.today()).replace('class="stamp"', 'class="stamp new"') + '</div>' : '') +
      '<p class="muted" style="margin:4px 0 0;font-size:.88rem">' + (hit ? '' : '今天做了 ' + d.q + ' 題,再 ' + (g - d.q) + ' 題就達標。') + (t.gram || []).map(function (x) { return '文法「' + Z(JP.plain(x[0].t)) + '」' + (x[1] ? '過關!' : '還沒過關,明天再來。'); }).join('') + (t.wrong ? '答錯的 ' + t.wrong + ' 題排進錯題本,明天再考你一次。' : '全部答對!') + '</p>' +
      '<div class="acts"><button class="btn' + (hit ? '' : ' pri') + '" type="button" data-a="home">' + (hit ? '看今天的進度' : '繼續') + '</button><a class="btn' + (hit ? ' pri' : '') + '" href="日文.html">回日文首頁</a></div></section>';
    UI.top();
  }

  /* ================= 錯題本 ================= */
  var WF = 'all';
  function paneWrong() {
    var ids = ST.wrong().filter(alive), S = ST.srs(), kinds = [];
    ids.forEach(function (id) { var k = id.charAt(0); if (kinds.indexOf(k) < 0) kinds.push(k); });
    if (WF !== 'all' && kinds.indexOf(WF) < 0) WF = 'all';
    var list = ids.filter(function (id) { return WF === 'all' || id.charAt(0) === WF; });
    if (!ids.length) {
      main.innerHTML = '<section class="card empty"><span class="av">' + UI.FACE('fuku') + '</span><h3>錯題本是空的</h3><p>測驗、模擬小測、文法、數字聽力、日記的題目答錯時,會自動排進來,隔 1、3、7、14 天再考你。</p><div class="tb"><a class="btn pri" href="日文課.html?id=konbini#quiz">' + IC('clipboard') + '<span>去做一課的測驗</span></a></div></section>';
      return;
    }
    main.innerHTML = '<p class="lead">答錯的題目自動排進來,隔 1、3、7、14 天再考;連續答對四次就畢業。點題目可以看答案。</p>' +
      '<div class="tb"><button class="btn pri" type="button" data-a="wgo">' + IC('play') + '<span>練這 ' + Math.min(20, list.length) + ' 題</span></button>' +
      (kinds.length > 1 ? '<div class="segc" id="wf" role="tablist" aria-label="種類"></div>' : '') + '</div>' +
      '<div class="wrl">' + list.map(function (id) {
        var x = BANK.info(id), y = S[id];
        return '<div class="wri" data-id="' + JP.esc(id) + '"><button class="wrh" type="button" data-a="open" aria-expanded="false"><span class="wrk">' + UI.chip(x.k, true) + '<span>' + Z('錯 ' + y.w + ' 次 · ' + ST.when(y.d)) + '</span></span><span class="wrq">' + R(x.t, { noTap: true }) + '</span></button><div class="wrb" hidden></div></div>';
      }).join('') + '</div>';
    if (kinds.length > 1) UI.seg(document.getElementById('wf'), [['all', '全部']].concat(['q', 'h', 't', 'w', 'g', 'c', 'n', 'd', 'k', 's'].filter(function (k) { return kinds.indexOf(k) >= 0; }).map(function (k) { return [k, BANK.KIND[k]]; })), WF, function (v) { WF = v; paneWrong(); });
  }
  function answer(id) {
    var q = BANK.get(id, 'j2z'), a;
    if (q.ans) a = '<span class="jv">' + H(q.ans) + '</span>' + UI.sayBtn(q.ans, true);   /* 模擬小測:選項是畫好的 HTML,答案另外給 */
    else if (q.ty === 'order') a = '<span class="jv">' + H(q.parts.join(' ')) + '</span>' + UI.sayBtn(q.parts.join(' '), true);
    else if (q.zh) a = '<b>' + Z(q.o[q.a]) + '</b>';
    else a = '<span class="jv">' + H(q.o[q.a]) + '</span>' + UI.sayBtn(q.o[q.a], true);
    return '<div class="wra"><span class="chip">答案</span>' + a + '</div>' + (q.ty === 'listen' ? '<div class="wra"><span class="chip gray">題目念的是</span><span lang="ja">' + JP.esc(q.say) + '</span><button class="say sm" type="button" data-say="' + JP.esc(q.say) + '" aria-label="念這句">' + IC('speaker') + '</button></div>' : '') +
      '<p>' + R(q.ex || '') + '</p>' + (q.after || '') + '<div class="tb"><button class="btn" type="button" data-a="drop">' + IC('check') + '<span>我會了,移除</span></button></div>';
  }

  /* ================= 單字本 ================= */
  function paneWords() {
    var ks = ST.stars().filter(function (k) { return JP.dict()[k]; }), S = ST.srs();
    if (!ks.length) {
      main.innerHTML = '<section class="card empty"><span class="av">' + UI.FACE('natsu') + '</span><h3>單字本還沒有字</h3><p>在任何地方點日文字,小卡上按「' + IC('star') + '加入單字本」,就會收在這裡,也會排進每天的複習。</p><div class="tb"><a class="btn pri" href="日文課.html?id=konbini#words">' + IC('cards') + '<span>去看第 1 課的單字</span></a></div></section>';
      return;
    }
    main.innerHTML = '<p class="lead">在小卡上加星號的字都在這裡,會自動排進每天的複習。</p>' +
      '<div class="tb"><button class="btn pri" type="button" data-a="sgo">' + IC('play') + '<span>考考看</span></button><button class="btn" type="button" data-a="splay">' + IC('play') + '<span>全部念一次</span></button><button class="btn" type="button" data-a="svoice">' + IC('mic') + '<span>跟讀</span></button><button class="btn" type="button" data-act="hz" data-a="mask" aria-pressed="false">' + IC('eyeoff') + '<span>遮住中文</span></button></div>' +
      '<div class="wlist">' + ks.map(function (k) {
        var e = JP.dict()[k], w = BANK.word(k), x = S['w:' + k];
        return '<div class="wcard" data-k="' + JP.esc(k) + '"><div class="wtop"><div class="wj jv">' + H(w ? w.m : JP.mk(k)) + '</div><button class="say" type="button" data-say="' + JP.esc(e.sy || JP.base(k)) + '" aria-label="念這個字">' + IC('speaker') + '</button><button class="say stx on" type="button" data-a="unstar" aria-label="從單字本移除">' + IC('star') + '</button></div>' +
          ACC.row(k) + '<div class="wm zh">' + Z(e.m || '') + '</div><div class="wmeta">' + (e.p ? UI.chip(e.p, true) : '') + (e.lv ? UI.chip('約 ' + e.lv) : '') + (x ? UI.chip(x.m ? '熟了' : '複習:' + ST.when(x.d), true) : '') + '</div>' +
          (w && w.eg ? '<div class="weg"><div style="flex:1;min-width:0"><div class="jv">' + H(w.eg) + '</div><div class="zh">' + Z(w.z) + '</div></div>' + UI.sayBtn(w.eg, true) + '</div>' : '') + '</div>';
      }).join('') + '</div>';
  }
  function runList(list, back) {
    main.className = 'wrap running';
    main.innerHTML = '<div class="steps"><span></span><button class="stq" type="button" data-a="quit">先到這裡</button></div><div id="stepBox"></div>';
    var q = QZ.run(document.getElementById('stepBox'), { list: list, requeue: true, onEnd: function (r) { RUN = null; result({ ok: r.score, n: r.total, wrong: r.wrong.length, fresh: 0, was: true }); } });
    RUN = { stop: function () { q.stop(); JP.stop(); }, quit: function () { q.stop(); JP.stop(); RUN = null; show(back, true); } };
    UI.top();
  }

  main.addEventListener('click', function (ev) {
    var b = ev.target.closest('[data-a]'); if (!b || b.disabled) return;
    var a = b.getAttribute('data-a'), row;
    if (a === 'go') round(plan());
    else if (a === 'again' || a === 'new') round(plan(a));
    else if (a === 'quit') { if (RUN) RUN.quit(); }
    else if (a === 'home') show('today', true);
    else if (a === 'wgo') runList(BANK.shuffle(ST.wrong().filter(alive).filter(function (id) { return WF === 'all' || id.charAt(0) === WF; }).slice(0, 20)).map(function (id) { return BANK.get(id); }), 'wrong');
    else if (a === 'open') { row = b.parentNode; var box = row.querySelector('.wrb'), open = box.hidden; if (open && !box.innerHTML) box.innerHTML = answer(row.getAttribute('data-id')); box.hidden = !open; b.setAttribute('aria-expanded', open ? 'true' : 'false'); }
    else if (a === 'drop') { row = b.closest('.wri'); ST.drop(row.getAttribute('data-id')); JP.toast('從錯題本移除了', 1600); drawTabs(); if (row.parentNode.children.length > 1) row.parentNode.removeChild(row); else paneWrong(); }
    else if (a === 'sgo') runList(BANK.shuffle(ST.stars().filter(function (k) { return JP.dict()[k]; })).slice(0, 20).map(function (k) { return BANK.get('w:' + k); }), 'words');
    else if (a === 'splay') { if (UI.playing(b)) { UI.stop(); return; } UI.play(b, UI.all('.wcard', main).map(function (c) { var k = c.getAttribute('data-k'), e = JP.dict()[k]; return { el: c, text: e.sy || JP.base(k) }; })); }
    else if (a === 'svoice') UI.voice(UI.all('.wcard', main).map(function (c) { var k = c.getAttribute('data-k'); return { j: BANK.word(k) ? BANK.word(k).m : JP.mk(k), z: BANK.gloss(k), el: c }; }));
    else if (a === 'mask') UI.mask(b, main);
    else if (a === 'unstar') { var c = b.closest('.wcard'), k = c.getAttribute('data-k'); ST.star(k, false); JP.toast('從單字本移除了', 1600); drawTabs(); if (c.parentNode.children.length > 1) c.parentNode.removeChild(c); else paneWords(); }
  });
  /* 在小卡上加 / 取消星號,單字本的數字跟著變 */
  document.addEventListener('jpstar', function () { if (!RUN) { drawTabs(); if (cur === 'words') paneWords(); } });
  window.addEventListener('hashchange', function () { show(location.hash.slice(1)); });
  show(location.hash.slice(1));
})();
