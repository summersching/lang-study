/* pg_exam.js — 模擬小測「像考試」的作答畫面和成績單 · v1(2026-12-28)
   ------------------------------------------------------------------
   和 QZ(jp_quiz.js)不同:交卷前看不到對錯、可以回頭改、有計時、聽力最多播兩次;做到一半離開,下次可以接著做。
   EXAM.open(回, { box 放在哪裡, bar 上面那一條, onquit 離開, onend(回, 每題結果, 花了幾秒) }) 開始;有做到一半的就接著做 → 傳回 { stop }
   EXAM.saved(回) 做到一半的那一份(不寫 = 不管哪一回)· EXAM.drop() 不要了
   EXAM.report(回, 每題結果, { sec 花了幾秒, study 是不是「邊做邊看解說」, was 上次最高 }) 成績單的 HTML(「邊做邊看解說」也用它)
     每題結果 = { 題號: { ok 答對, a 選了第幾個(排句子是順序;沒寫是 null) } }
   做到一半的存 lang_jp_trun { s 回, i 第幾題, a { 題號: 答案 }, o { 題號: 選項的順序 }, l { 題號: 聽力還能播幾次 }, t 已經用了幾秒, d 日期 } */
(function () {
  'use strict';
  var Z = JP.zh, R = JP.rich, H = JP.html, IC = UI.IC, KEY = 'lang_jp_trun', PLAYS = 2, NT = { noTap: true, noRo: true };
  function p2(n) { return (n < 10 ? '0' : '') + n; }
  function mmss(s) { return Math.floor(s / 60) + ':' + p2(s % 60); }
  function saved(id) { var r = ST.read(KEY); return r.s && TEST.find(r.s) && (!id || r.s === id) ? r : null; }
  function drop() { ST.write(KEY, {}); }

  function open(S, o) {
    var L = TEST.items(S), N = L.length, box = o.box, r = saved(S.id), timer = 0, stopped = false;
    if (!r) r = { s: S.id, i: 0, a: {}, o: {}, l: {}, t: 0, d: ST.today() };
    r.a = r.a || {}; r.o = r.o || {}; r.l = r.l || {}; r.t = r.t || 0;
    function save() { ST.write(KEY, r); }
    function cur() { return L[r.i]; }
    function done(x) { var v = r.a[x.id]; return Array.isArray(v) ? v.length === x.q.parts.length : v != null; }
    function count() { return L.filter(done).length; }

    /* ---- 上面那一條:先存著 / 第幾題 / 時間 ---- */
    function clock() {
      var el = o.bar.querySelector('.exc'), left = S.min * 60 - r.t; if (!el) return;
      el.textContent = left >= 0 ? mmss(left) : '超過 ' + mmss(-left); el.classList.toggle('over', left < 0);
    }
    function head() {
      var x = cur(), sec = TEST.SEC.filter(function (s) { return s[0] === x.sec; })[0];
      o.bar.innerHTML = '<button class="stq" type="button" data-x="quit">先存著</button><span class="exn"><b>' + (r.i + 1) + '</b> / ' + N + '<small>' + Z(sec[1]) + '</small></span><span class="exc" role="timer" aria-label="剩下的時間"></span>'; clock();
    }
    function tick() { if (document.hidden) return; r.t++; if (r.t % 5 === 0) save(); clock(); if (r.t === S.min * 60) JP.toast('時間到了。做完再交卷也可以。', 3200); }

    /* ---- 一題 ---- */
    function order(x) { var n = x.k === 'nara' ? x.q.parts.length : x.q.o.length, a = [], i, sh; if (r.o[x.id]) return r.o[x.id]; for (i = 0; i < n; i++) a.push(i); do { sh = QZ.shuffle(a); } while (x.k === 'nara' && sh.join() === a.join()); r.o[x.id] = sh; save(); return sh; }
    function chip(x, pi) { return '<button class="qchip" type="button" data-pi="' + pi + '"><span class="jv">' + H(x.q.parts[pi], NT) + '</span></button>'; }
    function draw(scroll) {
      var x = cur(), ord = order(x), a = r.a[x.id], h, o2 = {}, last = r.i === N - 1;
      UI.stop();
      if (x.sec === 'h') { if (r.l[x.id] == null) r.l[x.id] = PLAYS; o2.left = r.l[x.id]; }
      if (x.k === 'tan') o2.fill = x.p.qs.map(function (q) { var v = r.a[q.id]; return v == null ? '' : q.o[v]; });
      h = '<div class="qbar exb"><i style="width:' + Math.round((r.i + 1) / N * 100) + '%"></i></div><section class="card exq"><p class="exk">' + Z(TEST.K[x.k][1]) + '</p><div class="qq">' + Z(TEST.ask(x)) + '</div>' + TEST.stem(x, o2);
      if (x.k === 'nara') {
        a = Array.isArray(a) ? a : [];
        h += '<div class="qorder"><div class="qslot" id="exslot">' + a.map(function (pi) { return chip(x, pi); }).join('') + '</div><div class="qpool" id="expool">' + ord.filter(function (pi) { return a.indexOf(pi) < 0; }).map(function (pi) { return chip(x, pi); }).join('') + '</div></div>';
      } else {
        h += '<div class="qopts exo" role="radiogroup" aria-label="選項">' + ord.map(function (oi) { var on = a === oi; return '<button class="qopt' + (on ? ' on' : '') + '" type="button" role="radio" aria-checked="' + on + '" data-oi="' + oi + '"><span class="mk" aria-hidden="true"></span>' + TEST.opt(x, oi) + '</button>'; }).join('') + '</div>';
      }
      h += '</section><div class="vnav exv"><button class="btn" type="button" data-x="prev"' + (r.i ? '' : ' disabled') + '>上一題</button><button class="btn" type="button" data-x="all">' + IC('cards') + '<span id="exct"></span></button><button class="btn pri" type="button" data-x="' + (last ? 'all' : 'next') + '">' + (last ? '寫完了' : '下一題') + IC('arrow') + '</button></div>';
      box.innerHTML = h; ct(); head(); if (scroll) UI.top();
    }
    function ct() { var e = document.getElementById('exct'); if (e) e.textContent = '寫了 ' + count() + ' / ' + N; }
    function go(i) { r.i = Math.max(0, Math.min(N - 1, i)); save(); draw(true); }

    /* ---- 題目總覽、交卷 ---- */
    function sheet() {
      var n = count(), h = TEST.SEC.map(function (s) {
        return '<h4 class="exs">' + Z(s[1]) + '</h4><div class="exg">' + L.filter(function (x) { return x.sec === s[0]; }).map(function (x) { return '<button type="button" class="exd' + (done(x) ? ' ok' : '') + (x.n - 1 === r.i ? ' on' : '') + '" data-xi="' + (x.n - 1) + '" aria-label="第 ' + x.n + ' 題' + (done(x) ? ',寫了' : ',還沒寫') + '">' + x.n + '</button>'; }).join('') + '</div>'; }).join('');
      UI.stop();
      var c = JP.sheet({ title: '題目總覽', html: '<p class="lead">' + (n === N ? '全部寫完了。交卷以後就會看到答案和解說。' : '還有 ' + (N - n) + ' 題沒寫(白色的)。點號碼可以回去寫。') + '</p>' + h + '<div class="tb exz"><button class="btn pri" type="button" data-x="hand">' + IC('check') + '<span>' + (n === N ? '交卷' : '不寫了,直接交卷') + '</span></button></div>' });
      c.addEventListener('click', function (ev) {
        var b = ev.target.closest('[data-xi],[data-x]'); if (!b) return;
        if (b.hasAttribute('data-xi')) JP.closeSheet(function () { go(+b.getAttribute('data-xi')); }); else JP.closeSheet(hand);
      });
    }
    function hand() {
      var res = {}; stop();
      L.forEach(function (x) { var a = r.a[x.id], ok = x.k === 'nara' ? Array.isArray(a) && a.join() === x.q.parts.map(function (_, i) { return i; }).join() : a === 0; res[x.id] = { ok: ok, a: done(x) ? a : null }; });
      drop(); o.onend(S, res, r.t);
    }
    function stop() { if (stopped) return; stopped = true; clearInterval(timer); box.removeEventListener('click', click); o.bar.removeEventListener('click', click); TEST.onplay = null; UI.stop(); }

    function click(ev) {
      var b = ev.target.closest('.qopt,.qchip,[data-x]'), x = cur(), v; if (!b || b.disabled) return;
      if (b.classList.contains('qopt')) {
        r.a[x.id] = +b.getAttribute('data-oi'); save();
        UI.all('.qopt', box).forEach(function (q) { var on = q === b; q.classList.toggle('on', on); q.setAttribute('aria-checked', on ? 'true' : 'false'); }); ct(); return;
      }
      if (b.classList.contains('qchip')) {
        var slot = document.getElementById('exslot'), pool = document.getElementById('expool'); (b.parentNode === pool ? slot : pool).appendChild(b);
        r.a[x.id] = UI.all('.qchip', slot).map(function (c) { return +c.getAttribute('data-pi'); }); save(); ct(); return;
      }
      v = b.getAttribute('data-x');
      if (v === 'prev') go(r.i - 1); else if (v === 'next') go(r.i + 1); else if (v === 'all') sheet(); else if (v === 'quit') { save(); stop(); o.onquit(S); }
    }
    TEST.onplay = function (x, left) { r.l[x.id] = left; save(); };
    box.addEventListener('click', click); o.bar.addEventListener('click', click);
    JP.warm(); save(); draw(false); timer = setInterval(tick, 1000);
    return { stop: function () { if (!stopped) save(); stop(); } };
  }

  /* ================= 成績單 ================= */
  function said(x, a) {
    if (a == null) return '<span class="muted">沒有寫</span>';
    if (x.k === 'nara') return '<span class="jv">' + H(x.q.pre + ' ' + a.map(function (i) { return x.q.parts[i]; }).join(' ') + ' ' + x.q.suf, { noRo: true }) + '</span>';
    var o = x.q.o[a]; return '<span class="jv">' + H(typeof o === 'string' ? o : o[0], { noRo: true }) + '</span>';
  }
  function row(x, y) {
    return '<details class="exr ' + (y.ok ? 'ok' : 'no') + '" data-id="' + x.id + '"><summary><i>' + (y.ok ? '✓' : '✗') + '</i><span><small>' + x.n + ' · ' + Z(TEST.K[x.k][1]) + '</small>' + R(TEST.label(x).replace(/^聽力:/, ''), { noTap: true }) + '</span></summary><div class="exw"></div></details>';
  }
  /* 一題的解說:打開的時候才畫(28 題一次畫完會卡)*/
  function fill(S, res, d) {
    var w = d.querySelector('.exw'), x = TEST.item(S.id, d.getAttribute('data-id')), y = res[x.id]; if (w.innerHTML) return;
    /* 題目上面已經寫了、下面又有完整句子的,不再放一次;告示和聽力要重看、重聽 */
    w.innerHTML = (x.sec === 'h' || x.k === 'sagasu' ? '<div class="card exq">' + TEST.stem(x) + '</div>' : '') + (y.ok || !('a' in y) ? '' : '<p class="exy"><span class="chip gray">你的答案</span>' + said(x, y.a) + '</p>') + '<p class="exy"><span class="chip">正確答案</span><span class="jv">' + H(TEST.right(x)) + '</span></p><p class="exx">' + R(x.q.ex) + '</p>' + TEST.detail(x);
  }
  function tally(S, res) {
    var t = { ok: 0, t: 0, sec: {}, all: {} };
    TEST.items(S).forEach(function (x) { t.t++; t.all[x.sec] = (t.all[x.sec] || 0) + 1; if (res[x.id].ok) { t.ok++; t.sec[x.sec] = (t.sec[x.sec] || 0) + 1; } });
    return t;
  }
  function report(S, res, o) {
    var L = TEST.items(S), t = tally(S, res), need = TEST.need(t.t), pass = t.ok >= need, bad = L.filter(function (x) { return !res[x.id].ok; }), g = [], next = TEST.sets(S.lv).filter(function (s) { return s.id !== S.id && TEST.state(s.id) < 2; })[0];
    bad.forEach(function (x) { (x.q.g || []).forEach(function (id) { if (g.indexOf(id) < 0 && GRAM.find(id)) g.push(id); }); });
    var rate = TEST.SEC.map(function (s) { return { k: s[0], n: s[1], ok: t.sec[s[0]] || 0, t: t.all[s[0]] || 0 }; }).filter(function (s) { return s.t; }), weak = rate.slice().sort(function (a, b) { return a.ok / a.t - b.ok / b.t; })[0];
    var line = o.study ? (bad.length ? '答錯的 ' + bad.length + ' 題排進錯題本了。隔幾天用「像考試」再做一次,看看記住多少。' : '全部答對!可以用「像考試」正式過關了。') :
      (pass ? '七成以上就算過關,你答對 ' + Math.round(t.ok / t.t * 100) + '%。' : '再對 ' + (need - t.ok) + ' 題就過關(七成)。') + (o.was ? (t.ok > o.was ? '比之前最高多 ' + (t.ok - o.was) + ' 題!' : t.ok < o.was ? '之前最高 ' + o.was + ' 題。' : '和之前最高一樣。') : '');
    var h = '<section class="card qres exp"><p class="exk">' + S.lv + ' 第 ' + S.no + ' 回</p><div class="big">' + t.ok + ' / ' + t.t + '</div><div class="msg">' + (o.study ? '做完了!' : pass ? '過關!剪票,上車。' : t.ok >= t.t * .6 ? '還差一點' : t.ok >= t.t * .4 ? '再練一下就會過' : '先回地圖學幾站,再來考') + '</div>' +
      (pass && !o.study && window.ART ? '<div class="stamp-box">' + ART.stamp('過關', JP.today()).replace('class="stamp"', 'class="stamp new"') + '</div>' : '') +
      '<p class="muted exl">' + line + (o.sec != null ? '<br>花了 ' + mmss(o.sec) + '(建議 ' + S.min + ' 分鐘)' : '') + '</p>' +
      '<div class="acts"><button class="btn" type="button" data-a="again" data-id="' + S.id + '" data-m="' + (o.study ? 'study' : 'exam') + '">' + IC('refresh') + '<span>再做一次</span></button>' + (next ? '<button class="btn" type="button" data-a="exam" data-id="' + next.id + '">' + IC('play') + '<span>做第 ' + next.no + ' 回</span></button>' : '') + '<button class="btn pri" type="button" data-a="map"><span>看地圖</span>' + IC('arrow') + '</button></div></section>';
    h += '<section class="card"><h3>' + IC('target') + '哪一部分最弱?</h3><div class="bars exbars">' + rate.map(function (s) { var p = Math.round(s.ok / s.t * 100); return '<div class="br"><span class="bl">' + Z(s.n) + '<small>' + s.ok + ' / ' + s.t + '</small></span><span class="bt"><i style="width:' + p + '%"></i></span><b>' + p + '%</b></div>'; }).join('') + '</div>' +
      (bad.length ? '<p class="xnote">' + (weak.ok < weak.t ? '先加強<b>「' + Z(weak.n) + '」</b>。' : '') + '<button class="exlk" type="button" data-a="tips" data-k="' + weak.k + '">看這一部分的解題技巧</button></p>' : '<p class="xnote">每一部分都全對!</p>') + '</section>';
    if (g.length) h += '<section class="card"><h3>' + IC('book') + '答錯的題目用到這些文法</h3><div class="gsee exgs">' + g.map(function (id) { var p = GRAM.find(id); return '<a href="' + GRAM.href(id) + '"><span class="jv">' + H(p.t, NT) + '</span><small>' + Z(p.zh) + '</small></a>'; }).join('') + '</div></section>';
    h += '<h2 class="sec">每一題的解說<small>點開看你的答案、正解和中文</small></h2>' + (bad.length && bad.length < L.length ? '<div class="tb"><div class="segc" id="exf" role="tablist" aria-label="看哪些題目"></div></div>' : '') + '<div class="exrs">' + L.map(function (x) { return row(x, res[x.id]); }).join('') + '</div>';
    return h;
  }

  window.EXAM = { open: open, saved: saved, drop: drop, report: report, fill: fill, tally: tally, mmss: mmss };
})();
