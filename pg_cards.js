/* pg_cards.js — 日文出示卡.html:大字日文直接給對方看 · v1(2026-12-24)
   ------------------------------------------------------------------
   分類(頁首下方的分段按鈕)→ 點一張 → 整個畫面變成白底大字(不標讀音,給日本人看的),字的大小自動放到最大。
     轉給對方看:文字倒過來,手機平放在櫃台上,對面的人剛好看得到(下面的按鈕不轉)
     念出來:用手機的日文語音念;畫面打開時不會自動變暗(瀏覽器支援的話)
   有些卡片要先選(幾位、什麼不見了、對什麼過敏)、填地名、或填飯店名稱和地址。
   卡片內容在 jp_cards.js。自己填的東西存在 lang_jp_cards { stay:{n,a}, place:{卡片:文字}, pick:{卡片:第幾個}, multi:{卡片:[第幾個]} },只在手機裡,不上傳。 */
(function () {
  'use strict';
  var Z = JP.zh, R = JP.rich, H = JP.html, esc = JP.esc, IC = UI.IC, main = document.getElementById('main'), C = null, LOCK = null;
  var S = ST.read('lang_jp_cards'); ['stay', 'place', 'pick', 'multi'].forEach(function (k) { if (!S[k] || typeof S[k] !== 'object') S[k] = {}; });
  var BIG = { noTap: true, noRt: true, noRo: true };
  function save() { ST.write('lang_jp_cards', S); }
  function find(id) { return C.list.filter(function (x) { return x.id === id; })[0]; }
  function pickOf(x) { var i = +S.pick[x.id] || 0; return x.pick[i] ? i : 0; }
  function multiOf(x) { return (Array.isArray(S.multi[x.id]) ? S.multi[x.id] : []).filter(function (i) { return x.multi[i]; }); }
  function placeOf(x) { return String(S.place[x.id] || '').slice(0, 60).trim(); }

  function put(s, v) { return s.split('@').join(v); }
  /* 把 @ 換成選的東西 → { z 中文, m 標記(自己打的字不當標記,另外處理), user 自己打的字 } */
  function fill(x) {
    if (x.pick) { var p = x.pick[pickOf(x)]; return { z: put(x.z, p[0]), m: put(x.j, p[1]) }; }
    if (x.multi) { var l = multiOf(x).map(function (i) { return x.multi[i]; }); return { z: put(x.z, l.length ? l.map(function (o) { return o[0]; }).join('、') : '…'), m: put(x.j, l.length ? l.map(function (o) { return o[1]; }).join(' 、 ') : '〜') }; }
    if (x.slot === 'place') return { z: put(x.z, placeOf(x) || '…'), m: x.j, user: placeOf(x) || '〜' };
    return { z: x.z, m: x.j };
  }
  function jhtml(f, o) { return f.user == null ? H(f.m, o) : f.m.split('@').map(function (s) { return s.trim() ? H(s, o) : ''; }).join('<b class="cxu">' + esc(f.user) + '</b>'); }
  /* 大字:一句一行,不標讀音 */
  function big(f) { return f.user != null ? '<div>' + jhtml(f, BIG) + '</div>' : f.m.replace(/([。!?]) +(?=\S)/g, '$1\n').split('\n').map(function (s) { return '<div>' + H(s, BIG) + '</div>'; }).join(''); }
  function speak(f) { return f.user == null ? JP.plain(f.m) : f.m.split('@').map(function (s) { return JP.plain(s); }).join(f.user === '〜' ? '' : f.user); }

  /* ---- 卡片清單 ---- */
  function one(x) {
    var f = fill(x), more = '';
    if (x.pick) more = '<div class="segc cseg" role="group" aria-label="選一個">' + x.pick.map(function (p, i) { return '<button class="' + (i === pickOf(x) ? 'on' : '') + '" type="button" data-p="' + i + '" aria-pressed="' + (i === pickOf(x)) + '">' + Z(p[0]) + '</button>'; }).join('') + '</div>';
    if (x.multi) more = '<div class="tb" style="margin:8px 0 0"><button class="btn" type="button" data-a="multi">' + IC('check') + '<span>' + (multiOf(x).length ? '改選(已選 ' + multiOf(x).length + ' 種)' : (x.mb ? Z(x.mb) : '選過敏的食物')) + '</span></button></div>';
    if (x.slot === 'place') more = '<label class="cin"><span>地名(打漢字最好,例:浅草、東京駅)</span><input type="text" maxlength="60" autocomplete="off" value="' + esc(placeOf(x)) + '" placeholder="要去的地方"></label>';
    if (x.slot === 'stay') more = '<div class="cst">' + (S.stay.n || S.stay.a ? '<b>' + esc(S.stay.n || '') + '</b><span>' + esc(S.stay.a || '') + '</span>' : '<span>還沒填飯店名稱和地址</span>') + '<button class="stq" type="button" data-a="stay">' + (S.stay.n || S.stay.a ? '修改' : '填寫') + '</button></div>';
    return '<section class="card ccard" data-id="' + x.id + '"><div class="ctop"><button class="cgo" type="button" data-a="show"><span class="cz">' + Z(f.z) + '</span><span class="cj jv">' + jhtml(f, { noTap: true }) + '</span></button><button class="say sm" type="button" data-a="say" aria-label="念出來">' + IC('speaker') + '</button></div>' +
      more + (x.n ? '<p class="cnt">' + R(x.n) + '</p>' : '') + '</section>';
  }
  function sos() {
    return '<section class="card"><h3>' + IC('phone') + '緊急電話</h3>' + JPSOS.map(function (s) { return '<a class="ctel" href="tel:' + s.tel.replace(/-/g, '') + '"><b>' + s.tel + '</b><span>' + Z(s.t) + '<small>' + Z(s.d) + '</small></span></a>'; }).join('') +
      '<p class="xnote">點號碼會打開手機的撥號畫面,按下通話才會撥出去。</p><p class="xnote">護照遺失、需要台灣政府協助:看<a href="https://www.roc-taiwan.org/jp/" target="_blank" rel="noopener">台北駐日經濟文化代表處官網</a>(電話以官網為準)。</p></section>';
  }
  function pane() {
    main.innerHTML = '<p class="lead">點一張變成大字。先說' + R('〔すみません 。〕') + '再給對方看。</p>' + (C.n ? '<p class="cwn">' + R(C.n) + '</p>' : '') + (C.k === 'sos' ? sos() : '') + C.list.map(one).join('');
  }
  function redraw(x) { var el = main.querySelector('.ccard[data-id="' + x.id + '"]'), t = document.createElement('div'); t.innerHTML = one(x); el.parentNode.replaceChild(t.firstChild, el); }

  /* ---- 大字畫面 ---- */
  function fit(box, tx) {   /* 從大到小試,放得下就停 */
    for (var s = 96; s > 12; s -= 2) { tx.style.fontSize = s + 'px'; if (tx.scrollHeight <= box.clientHeight && tx.scrollWidth <= box.clientWidth) break; }
  }
  function show(x) {
    var f = fill(x), stay = x.slot === 'stay' && (S.stay.n || S.stay.a), flip = false;
    var el = JP.sheet({ title: f.z, cls: 'big', onclose: function () { UI.stop(); window.removeEventListener('resize', re); wake(false); }, html:
      '<div class="cbig"><div class="cbt" lang="ja">' + big(f) + (stay ? '<div class="cbs"><b>' + esc(S.stay.n || '') + '</b><span>' + esc(S.stay.a || '') + '</span></div>' : '') + '</div></div>' +
      '<div class="tb cbb"><button class="btn" type="button" data-b="flip" aria-pressed="false">' + IC('flip') + '<span>轉給對方看</span></button><button class="btn pri" type="button" data-b="say">' + IC('speaker') + '<span>念出來</span></button></div>' });
    var box = el.querySelector('.cbig'), tx = el.querySelector('.cbt');
    function re() { fit(box, tx); }
    re(); window.addEventListener('resize', re); wake(true); JP.warm();
    el.onclick = function (ev) {
      var b = ev.target.closest('[data-b]'); if (!b) return;
      if (b.getAttribute('data-b') === 'say') JP.say(speak(f)); else { flip = !flip; box.classList.toggle('flip', flip); b.classList.toggle('on', flip); b.setAttribute('aria-pressed', flip); b.querySelector('span').textContent = flip ? '轉回來' : '轉給對方看'; }
    };
  }
  function wake(on) {
    try {
      if (on && navigator.wakeLock) navigator.wakeLock.request('screen').then(function (l) { if (document.querySelector('.shw.big')) LOCK = l; else l.release(); }, function () {});
      else if (LOCK) { LOCK.release(); LOCK = null; }
    } catch (e) {}
  }

  /* ---- 複選:過敏的食物、症狀 ---- */
  function choose(x) {
    var on = multiOf(x);
    var el = JP.sheet({ title: x.mt || '選過敏的食物(可以選很多個)', html: '<p class="cwn">' + R(x.warn) + '</p><div class="cpk m">' + x.multi.map(function (o, i) { return '<button class="cop' + (on.indexOf(i) >= 0 ? ' on' : '') + '" type="button" data-m="' + i + '" aria-pressed="' + (on.indexOf(i) >= 0) + '">' + Z(o[0]) + '</button>'; }).join('') + '</div>' +
      '<p class="xnote">' + (x.mn ? R(x.mn) : '前 9 個是日本規定包裝食品一定要標示的,後面 20 個是建議標示的。餐廳的菜單不一定會標。') + '</p><div class="tb cbb"><button class="btn" type="button" data-m="clear"><span>全部取消</span></button><button class="btn pri" type="button" data-m="ok"' + (on.length ? '' : ' disabled') + '>' + IC('phone') + '<span>' + (x.mk || '給店員看') + '</span></button></div>' });
    el.onclick = function (ev) {
      var b = ev.target.closest('[data-m]'); if (!b || b.disabled) return; var v = b.getAttribute('data-m');
      if (v === 'ok') { redraw(x); show(x); return; }
      if (v === 'clear') on = []; else { var i = +v, k = on.indexOf(i); if (k >= 0) on.splice(k, 1); else on.push(i); on.sort(function (a, c) { return a - c; }); }
      S.multi[x.id] = on.slice(); save(); redraw(x);
      UI.all('.cop', el).forEach(function (c) { var o = on.indexOf(+c.getAttribute('data-m')) >= 0; c.classList.toggle('on', o); c.setAttribute('aria-pressed', o); }); el.querySelector('[data-m="ok"]').disabled = !on.length;
    };
  }

  /* ---- 飯店名稱和地址 ---- */
  function stay(x) {
    var el = JP.sheet({ title: '飯店名稱和地址', html: '<label class="cin"><span>飯店名稱(照訂房確認信上的日文貼上來最準)</span><input id="stn" type="text" maxlength="80" autocomplete="off" value="' + esc(S.stay.n || '') + '"></label><label class="cin"><span>地址</span><textarea id="sta" rows="3" maxlength="200" autocomplete="off">' + esc(S.stay.a || '') + '</textarea></label>' +
      '<p class="xnote">只存在這支手機,不會上傳。回國後可以清掉。</p><div class="tb cbb"><button class="btn" type="button" data-s="clear"><span>清掉</span></button><button class="btn pri" type="button" data-s="ok">' + IC('check') + '<span>存起來</span></button></div>' });
    el.onclick = function (ev) {
      var b = ev.target.closest('[data-s]'); if (!b) return; var clr = b.getAttribute('data-s') === 'clear';
      S.stay = clr ? {} : { n: el.querySelector('#stn').value.trim().slice(0, 80), a: el.querySelector('#sta').value.trim().slice(0, 200) }; save(); redraw(x); JP.closeSheet(); JP.toast(clr ? '清掉了' : '存好了,點卡片就能給司機看');
    };
  }

  main.addEventListener('click', function (ev) {
    var card = ev.target.closest('.ccard'); if (!card) return; var x = find(card.getAttribute('data-id')), p = ev.target.closest('[data-p]');
    if (p) { S.pick[x.id] = +p.getAttribute('data-p'); save(); redraw(x); return; }
    var b = ev.target.closest('[data-a]'); if (!b) return; var a = b.getAttribute('data-a');
    if (a === 'say') JP.say(speak(fill(x)));
    else if (a === 'multi') choose(x); else if (a === 'stay') stay(x);
    else if (a === 'show') {
      if (x.multi && !multiOf(x).length) choose(x);
      else if (x.slot === 'place' && !placeOf(x)) { card.querySelector('input').focus(); JP.toast('先打上要去的地方'); }
      else show(x);
    }
  });
  main.addEventListener('input', function (ev) {
    var card = ev.target.closest('.ccard'); if (!card || ev.target.tagName !== 'INPUT') return; var x = find(card.getAttribute('data-id'));
    S.place[x.id] = ev.target.value; save(); var f = fill(x); card.querySelector('.cz').innerHTML = Z(f.z); card.querySelector('.cj').innerHTML = jhtml(f, { noTap: true });
  });
  function go(k, scroll) {
    C = JPCARDS.filter(function (c) { return c.k === k; })[0] || JPCARDS[0]; document.body.setAttribute('data-lc', C.c); paint(C.k);
    try { history.replaceState(null, '', '#' + C.k); } catch (e) {} UI.stop(); JP.closePop(); pane(); if (scroll) UI.top();
  }
  var paint = UI.seg(document.getElementById('tabs'), JPCARDS.map(function (c) { return [c.k, c.t]; }), JPCARDS[0].k, function (v) { go(v, true); });
  window.addEventListener('hashchange', function () { var h = location.hash.slice(1); if (!C || h !== C.k) go(h); });
  go(location.hash.slice(1));
})();
