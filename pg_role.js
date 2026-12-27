/* pg_role.js — 日文角色扮演.html · v2(2026-12-25)
   ------------------------------------------------------------------
   劇本在 jp_lessons.js 各課的 role(網址 ?id=課程代號,省略就是第一個有劇本的課);上面的分段按鈕換地方,配色和場景跟著換(CAR.visit)。
   對方是誰、長相、聲音、技巧、單據都寫在劇本裡(who face tip win slip yen),這裡不寫死任何一家店。
   每次隨機一組任務(便當要不要熱、車票要幾張、怎麼付錢…)和隨機的問法、金額:
     對方說話(預設只給聽,可以按「看日文」「看中文」)→ 選一句回答,或按「用說的」直接說出口 → 對方回應、解說
     選到「意思對但和任務不合」的:照你說的發生,結果頁會看到下場;選到不該說的話:對方聽不懂,再選一次
     「聽不懂」會幫你說 もう一度言ってもらえますか,對方再慢慢說一次
   最後是收據(或車票)樣子的結果,和整段對話(可以連續播放、跟讀)。
   「用說的」用瀏覽器的語音辨識(jp_voice.js 的 VOICE.hear),第一次會先說明並請使用者同意。
   紀錄:ST.add('r', 第一次就說對);lang_jp_role { 課程: { n 次數, b 最高完成幾項, t 共幾項 } };lang_jp_roleshow 1=一開始就顯示對方的日文 */
(function () {
  'use strict';
  var Z = JP.zh, H = JP.html, esc = JP.esc, IC = UI.IC, FACE = UI.FACE, main = document.getElementById('main');
  var LS = (typeof JPLESSONS !== 'undefined' ? JPLESSONS : []).filter(function (l) { return l.role; });
  var id = new URLSearchParams(location.search).get('id'), L, P, W, CLERK;   /* 這一課、劇本、對方的代號(clerk 店員、eki 站務員…)、對方的聲音 */
  var SHOW = JP.LS.get('lang_jp_roleshow') === '1', G = null, EAR = null;
  var ME = { pitch: UI.PITCH.natsu, voice: UI.VOICE_OF.natsu };
  function use(l) { L = l; P = L.role; W = P.face || 'clerk'; CLERK = { pitch: UI.PITCH[W], voice: UI.VOICE_OF[W] }; }
  use(LS.filter(function (l) { return l.id === id; })[0] || LS[0]);
  if (new URLSearchParams(location.search).get('from')) UI.up('日文課.html?id=' + encodeURIComponent(L.id) + '#dlg', '第 ' + L.no + ' 課');   /* 從課程的「換你上場」來的:回那一課 */
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function halt() { if (EAR) { EAR.abort(); EAR = null; } UI.stop(); }

  /* ---- 出任務 ---- */
  function deal() {
    G = { i: -1, log: [], right: 0, price: 0, steps: P.steps.map(function (s) {
      if (s.kind === 'yen') { var y = P.yen, v = (y[0] + Math.floor(Math.random() * (y[1] - y[0] + 1))) * 10; return { s: s, v: v }; }
      var ask = pick(s.ask); return { s: s, ask: ask, ans: ask.ans || s.ans, goal: pick(s.goals) };
    }) };
  }
  function start() {
    halt(); deal(); var r = ST.read('lang_jp_role')[L.id];
    main.innerHTML = (LS.length > 1 ? '<div class="srow rpk"><span class="lb">去哪裡</span><div class="segc" id="rs" role="tablist" aria-label="去哪裡"></div></div>' : '') +
      '<section class="card rst0"><div class="rwho"><span class="av">' + FACE(W) + '</span><div><h3>' + Z(P.t) + '</h3><p>' + Z(P.intro) + '</p></div></div>' +
      '<div class="rmis"><div class="rmt">' + IC('clipboard') + '這次的任務</div><ul>' + G.steps.map(function (x) { return '<li>' + Z(x.goal ? x.goal.t : '聽懂總共多少錢') + '</li>'; }).join('') + '</ul></div>' +
      '<div class="srow"><span class="lb">' + Z(P.who) + '的話</span><div class="segc" id="sw" role="tablist" aria-label="' + Z(P.who) + '的話怎麼顯示"></div></div>' +
      '<div class="tb"><button class="btn pri" type="button" data-a="begin">' + IC('play') + '<span>開始</span></button><button class="btn" type="button" data-a="deal">' + IC('refresh') + '<span>換一組任務</span></button></div>' +
      (r ? '<p class="muted" style="margin:6px 0 0;font-size:.82rem">玩過 ' + r.n + ' 次 · 最好的一次:' + r.b + ' / ' + r.t + ' 項第一次就說對</p>' : '') + '</section>' +
      '<section class="card">' + UI.tip('ふく先生的技巧', P.tip) + '</section>';
    UI.seg(document.getElementById('sw'), [['0', '只聽聲音'], ['1', '顯示日文']], SHOW ? '1' : '0', function (v) { SHOW = v === '1'; JP.LS.set('lang_jp_roleshow', v); });
    var rs = document.getElementById('rs');
    if (rs) UI.seg(rs, LS.map(function (l) { return [l.id, l.role.name]; }), L.id, function (v) { use(LS.filter(function (l) { return l.id === v; })[0]); history.replaceState(null, '', '?id=' + encodeURIComponent(v)); CAR.visit(L, 'dining', 'green'); start(); });
  }

  /* ---- 一步 ---- */
  function yenM(v) { return '{' + NUM.comma(v) + '円|' + NUM.int(v) + 'えん}=円'; }
  function line(x) { return x.s.kind === 'yen' ? { j: x.s.say[0] + ' ' + yenM(x.v) + ' ' + x.s.say[1], z: x.s.z.replace('@', NUM.comma(x.v)) } : x.ask; }
  function clerk(j, rate, then) { JP.say(JP.plain(j), { pitch: CLERK.pitch, voice: CLERK.voice, rate: rate, onend: then }); }
  function me(j, then) { JP.say(JP.plain(j), { pitch: ME.pitch, voice: ME.voice, onend: then }); }
  function next() {
    halt(); G.i++;
    if (G.i >= G.steps.length) { end(); return; }
    var x = G.steps[G.i], s = x.s, q = line(x);
    x.first = true; x.opened = SHOW;
    if (s.kind === 'yen') x.opts = NUM.mix([x.v].concat(NUM.T.yen.near(x.v)).slice(0, 4)).map(function (v) { return { yen: v, ok: v === x.v }; });
    else {
      var good = x.ans.filter(function (a) { return a.g === x.goal.g; }), bad = x.ans.filter(function (a) { return a.g !== x.goal.g; });
      x.good = pick(good); x.also = good.filter(function (a) { return a !== x.good; });
      x.opts = NUM.mix([x.good].concat(NUM.mix(bad).slice(0, 3)));
    }
    main.innerHTML = '<div class="steps"><ol class="rdots" aria-label="第 ' + (G.i + 1) + ' 步,共 ' + G.steps.length + ' 步">' + G.steps.map(function (y, i) { return '<li' + (i === G.i ? ' class="on"' : i < G.i ? ' class="ok"' : '') + '>' + Z(y.s.k) + '</li>'; }).join('') + '</ol><button class="stq" type="button" data-a="quit">先到這裡</button></div>' +
      '<section class="card rcard"><div class="rtask">' + UI.chip('任務') + '<b>' + Z(x.goal ? x.goal.t : s.q) + '</b></div>' +
      '<div class="dl"><span class="av">' + FACE(W) + '</span><div class="dbub"><div class="dname">' + Z(P.who) + '</div><div id="rl"></div></div></div>' +
      '<div class="tb rctl"><button class="btn" type="button" data-a="again">' + IC('speaker') + '<span>再聽</span></button><button class="btn" type="button" data-a="slow"><span>慢一點</span></button><button class="btn" type="button" data-a="seej"><span>看日文</span></button><button class="btn" type="button" data-a="huh"><span>聽不懂</span></button></div>' +
      '<div id="rme"></div><div class="rask"><p class="lead">' + (s.kind === 'yen' ? '聽到的是哪一個?' : '你要怎麼回答?') + '</p><div class="qopts' + (s.kind === 'yen' ? ' grid' : '') + '" id="ropts">' + x.opts.map(function (a, i) {
        return '<button class="qopt" type="button" data-o="' + i + '"><span class="mk" aria-hidden="true"></span>' + (s.kind === 'yen' ? '<span>' + NUM.comma(a.yen) + '円</span>' : '<span class="jv">' + H(a.j, { noTap: true }) + '</span>') + '</button>'; }).join('') + '</div>' +
      (s.kind !== 'yen' && VOICE.canHear() ? '<div class="tb rmic"><button class="btn" type="button" data-a="mic">' + IC('mic') + '<span>用說的回答</span></button><span class="rhear" aria-live="polite"></span></div><div id="rcons"></div>' : '') + '</div>' +
      '<div id="rfb" aria-live="polite"></div></section>';
    paintLine(); UI.top(); UI.step(main.querySelector('.steps ol')); JP.warm(); clerk(q.j);
  }
  function paintLine() {
    var x = G.steps[G.i], q = line(x), el = document.getElementById('rl'), b = main.querySelector('[data-a="seej"]');
    el.innerHTML = x.opened ? '<div class="jv">' + H(q.j) + '</div>' + (x.zh ? '<div class="zh">' + Z(q.z) + '</div>' : '') : '<div class="rwav" aria-label="只聽聲音"><i></i><i></i><i></i><i></i><i></i></div>';
    if (b) { b.disabled = x.opened && x.zh; b.innerHTML = '<span>' + (x.opened ? '看中文' : '看日文') + '</span>'; }
  }
  /* 「聽不懂」:幫你說出請對方再說一次,對方慢慢重複 */
  function huh() {
    var x = G.steps[G.i], j = 'もう{一度|いちど} {言|い}って=言う もらえます=もらえる か 。';
    halt();
    document.getElementById('rme').innerHTML = bubble(j, '可以再說一次嗎?');
    me(j, function () { clerk(line(x).j, 0.65); }); x.opened = true; paintLine();
  }
  function bubble(j, z) { return '<div class="dl me"><span class="av">' + FACE('natsu') + '</span><div class="dbub"><div class="dname">你</div><div class="jv">' + H(j) + '</div><div class="zh">' + Z(z) + '</div></div></div>'; }

  function choose(i, spoken) {
    halt();
    var x = G.steps[G.i], a = x.opts[i], b = main.querySelector('[data-o="' + i + '"]'), s = x.s, first = x.first;
    x.first = false;
    if (s.kind === 'yen') {
      mark(b, a.ok); if (!a.ok) mark(main.querySelector('[data-o="' + x.opts.findIndex(function (o) { return o.ok; }) + '"]'), true);
      x.opened = x.zh = true; lock(); paintLine(); ST.add('r', a.ok); if (a.ok) G.right++; x.ok = a.ok;
      G.log.push({ w: W, j: line(x).j, z: line(x).z });
      var ps = NUM.T.yen.parts(x.v);
      fb(a.ok, a.ok ? '聽對了!' : '是 ' + NUM.comma(x.v) + ' 日圓', '念法:', NUM.partsHtml(ps)); return;
    }
    if (a.x) {   /* 不該說的話:對方歪頭,再選一次 */
      mark(b, false); b.disabled = true;
      if (first) ST.add('r', false);
      document.getElementById('rfb').innerHTML = '<div class="qfb no"><span class="tav av">' + FACE(W) + '</span><div style="flex:1;min-width:0"><div class="qr">' + Z(P.who) + '歪著頭…</div><p>你說的是「' + Z(a.z) + '」' + JP.rich(a.x) + '</p><p><b>再選一次。</b></p></div></div>';
      seeFb(); me(a.j); return;
    }
    var ok = a.g === x.goal.g; x.ok = ok; x.did = a.g; x.said = a; x.opened = x.zh = true;
    if (first) ST.add('r', ok); if (ok && first) G.right++;
    mark(b, ok); if (!ok) mark(main.querySelector('[data-o="' + x.opts.indexOf(x.good) + '"]'), true); lock(); paintLine();
    var re = s.ok || P.ok;   /* 這一步有自己的回應(例如「十四番線です」)就用,而且寫進對話 */
    G.log.push({ w: W, j: line(x).j, z: line(x).z }, { w: 'natsu', j: a.j, z: a.z }); if (s.ok) G.log.push({ w: W, j: re[0], z: re[1] });
    var also = x.also.filter(function (o) { return o !== a; });
    fb(ok, ok ? (first ? '任務完成!' : '這次說對了!') : P.who + '聽懂了,可是不是你要的',
      (ok ? '' : '你說的是「' + a.z + '」,' + (s.miss[a.g] || '') + '要說「' + x.goal.t + '」,選打勾的那句。') + (ok ? '你說:' + a.z : '') + (a.n ? '(' + a.n + ')' : ''),
      (s.ok ? '<div class="ralso"><span class="chip gray">' + Z(P.who) + '</span><span class="jv">' + H(re[0]) + '</span>' + UI.sayBtn(re[0], true, ' data-pitch="' + CLERK.pitch + '" data-voice="' + CLERK.voice + '"') + '<span class="zh">' + Z(re[1]) + '</span></div>' : '') + (also.length && ok ? '<div class="ralso"><span class="chip gray">也可以說</span>' + also.map(function (o) { return '<span class="jv">' + H(o.j) + '</span>' + UI.sayBtn(o.j, true) + '<span class="zh">' + Z(o.z + (o.n ? '(' + o.n + ')' : '')) + '</span>'; }).join('') + '</div>' : ''));
    me(a.j, function () { setTimeout(function () { if (G && G.steps[G.i] === x) clerk(re[0]); }, 250); });
  }
  function mark(b, ok) { if (!b) return; b.classList.add(ok ? 'ok' : 'no'); b.querySelector('.mk').textContent = ok ? '✓' : '✗'; }
  function lock() { UI.all('.qopt', main).forEach(function (b) { b.disabled = true; }); var m = main.querySelector('.rmic'); if (m) m.hidden = true; var c = document.getElementById('rcons'); if (c) c.innerHTML = ''; }
  function fb(ok, t, d, more) {
    var last = G.i >= G.steps.length - 1;
    document.getElementById('rfb').innerHTML = '<div class="qfb ' + (ok ? 'ok' : 'no') + '"><span class="tav av">' + FACE('fuku') + '</span><div style="flex:1;min-width:0"><div class="qr">' + Z(t) + '</div>' + (d ? '<p>' + Z(d) + '</p>' : '') + (more || '') +
      '<div class="tb" style="margin-bottom:0"><button class="btn pri" type="button" data-a="next">' + (last ? '看結果' : '下一句') + IC('arrow') + '</button></div></div></div>';
    seeFb();
  }
  function seeFb() { var f = document.getElementById('rfb'); if (f.getBoundingClientRect().bottom > window.innerHeight) f.scrollIntoView({ block: 'end', behavior: 'smooth' }); }

  /* ---- 用說的 ---- */
  function mic() {
    var b = main.querySelector('[data-a="mic"]'), out = main.querySelector('.rhear');
    if (EAR) { EAR.stop(); return; }
    if (!VOICE.agreed()) {
      document.getElementById('rcons').innerHTML = '<div class="vask"><b>第一次用,先說明一下</b><p>' + VOICE.CONSENT + '</p><div class="tb vtb"><button class="btn pri" type="button" data-a="agree">知道了,開始說</button><button class="btn" type="button" data-a="noasr">不要,用選的</button></div></div>';
      return;
    }
    halt(); out.className = 'rhear'; out.textContent = '請說…'; b.classList.add('on'); b.innerHTML = IC('stop') + '<span>說完了</span>';
    var x = G.steps[G.i];
    EAR = VOICE.hear({
      onlive: function (t) { out.innerHTML = '聽到:<span lang="ja">' + esc(t) + '</span>'; }, onwait: function () { out.textContent = '辨識中…'; },
      onend: function (alts, msg) {
        EAR = null; if (!G || G.steps[G.i] !== x || !b.isConnected) return;
        b.classList.remove('on'); b.innerHTML = IC('mic') + '<span>用說的回答</span>';
        if (!alts.length) { out.className = 'rhear err'; out.textContent = msg; return; }
        /* 和每個選項(也包括同樣意思的說法)比對,最像的當作你的回答 */
        var top = null; x.opts.forEach(function (o, i) { if (main.querySelector('[data-o="' + i + '"]').disabled) return; [o].concat(o === x.good ? x.also : []).forEach(function (m) { var r = VOICE.score(m.j, alts); if (!top || r.pct > top.pct) top = { pct: r.pct, i: i, m: m }; }); });
        if (!top || top.pct < 60) { out.className = 'rhear err'; out.innerHTML = '聽到「<span lang="ja">' + esc(alts[0]) + '</span>」,和選項都不太像。再說一次,或直接點選。'; return; }
        out.textContent = ''; if (top.m !== x.opts[top.i]) { x.opts[top.i] = x.good = top.m; x.also = x.also.filter(function (o) { return o !== top.m; }); main.querySelector('[data-o="' + top.i + '"] .jv').innerHTML = H(top.m.j, { noTap: true }); }
        choose(top.i, true);
      }
    });
  }

  /* ---- 結果:收據 ---- */
  function end() {
    var n = G.steps.length, R = ST.read('lang_jp_role'), r = R[L.id] || { n: 0, b: 0 }, all = G.right === n;
    r.n++; r.b = Math.max(r.b, G.right); r.t = n; R[L.id] = r; ST.write('lang_jp_role', R);
    G.log.unshift({ w: W, j: P.open.j, z: P.open.z }); G.log.push({ w: W, j: P.bye.j, z: P.bye.z });
    var price = G.steps.filter(function (x) { return x.v; })[0];
    main.innerHTML = '<section class="card rres"><div class="receipt"><div class="rch jv">' + H(P.slip, { noTap: true, noRo: true }) + '</div><div class="rcd">' + JP.today() + '</div><ul>' + G.steps.filter(function (x) { return !x.v; }).map(function (x) {
        var ok = x.ok; return '<li class="' + (ok ? 'ok' : 'no') + '"><span>' + Z(x.s.got[x.did]) + '</span><b>' + (ok ? '✓' : '✗') + '</b>' + (ok ? '' : '<small>' + Z('想要「' + x.goal.t + '」。' + (x.s.miss[x.did] || '')) + '</small>') + '</li>'; }).join('') + '</ul>' +
        (price ? '<div class="rsum"><span><span lang="ja">合計</span>' + (price.ok ? '' : '(聽錯了)') + '</span><b>¥' + NUM.comma(price.v) + '</b></div>' : '') + '<div class="rby" lang="ja">' + JP.esc(P.thx || 'ありがとうございました') + '</div></div>' +
      '<div class="qres" style="padding:12px 0 0"><div class="rlab">第一次就說對</div><div class="big">' + G.right + ' / ' + n + '</div><div class="msg">' + (all ? '任務全部完成!' + P.win : G.right >= n - 2 ? '很棒!再一次就全對了。' : '沒關係,多玩幾次就會自然說出口。') + '</div>' +
      '<div class="acts"><button class="btn pri" type="button" data-a="deal">' + IC('refresh') + '<span>再玩一次(換任務)</span></button><a class="btn" href="日文課.html?id=' + encodeURIComponent(L.id) + '#pats">' + IC('book') + '<span>複習第 ' + L.no + ' 課</span></a></div></div></section>' +
      '<div class="sec">剛才的對話</div><div class="tb"><button class="btn" type="button" data-a="play">' + IC('play') + '<span>整段再聽一次</span></button><button class="btn" type="button" data-a="voice">' + IC('mic') + '<span>跟讀</span></button><button class="btn" type="button" data-act="hz" data-a="mask" aria-pressed="false">' + IC('eyeoff') + '<span>遮住中文</span></button></div>' +
      '<div class="dlg">' + G.log.map(function (d, i) { var c = d.w !== 'natsu'; return '<div class="dl' + (c ? '' : ' me') + '" data-i="' + i + '"><span class="av">' + FACE(d.w) + '</span><div class="dbub"><div class="dname">' + (c ? Z(P.who) : '你') + '</div><div class="jv">' + H(d.j) + '</div><div class="zh">' + Z(d.z) + '</div></div>' + UI.sayBtn(d.j, true, ' data-pitch="' + UI.PITCH[d.w] + '" data-voice="' + UI.VOICE_OF[d.w] + '"') + '</div>'; }).join('') + '</div>';
    UI.top(); clerk(P.bye.j);
  }

  main.addEventListener('click', function (ev) {
    var o = ev.target.closest('[data-o]'); if (o) { if (!o.disabled) choose(+o.getAttribute('data-o')); return; }
    var b = ev.target.closest('[data-a]'); if (!b || b.disabled) return;
    var a = b.getAttribute('data-a'), x = G && G.steps[G.i];
    if (a === 'deal') { start(); UI.top(); }
    else if (a === 'begin') { JP.warm(); next(); }
    else if (a === 'next') next();
    else if (a === 'quit') { start(); UI.top(); }
    else if (a === 'again') { halt(); clerk(line(x).j); }
    else if (a === 'slow') { halt(); clerk(line(x).j, 0.65); }
    else if (a === 'seej') { if (x.opened) x.zh = true; x.opened = true; paintLine(); }
    else if (a === 'huh') huh();
    else if (a === 'mic') mic();
    else if (a === 'agree') { VOICE.agree(); document.getElementById('rcons').innerHTML = ''; mic(); }
    else if (a === 'noasr') document.getElementById('rcons').innerHTML = '';
    else if (a === 'mask') UI.mask(b, main);
    else if (a === 'play') { if (UI.playing(b)) { UI.stop(); return; } UI.play(b, UI.all('.dl', main).map(function (el) { var d = G.log[+el.getAttribute('data-i')]; return { el: el, text: JP.plain(d.j), pitch: UI.PITCH[d.w], voice: UI.VOICE_OF[d.w] }; })); }
    else if (a === 'voice') UI.voice(UI.all('.dl.me', main).map(function (el) { var d = G.log[+el.getAttribute('data-i')]; return { j: d.j, z: d.z, el: el }; }));
  });
  document.addEventListener('visibilitychange', function () { if (document.hidden) halt(); });
  start();
})();
