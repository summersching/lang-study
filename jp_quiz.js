/* jp_quiz.js — 測驗畫面(課程測驗、今天的練習、錯題本、數字聽力、日記共用)· v1(2026-12-23)
   ------------------------------------------------------------------
   QZ.run(放在哪裡, { list 題目陣列, requeue 答錯的最後再考一次, norec 不記錄, onEnd(結果) })
     結果 = { score 答對, total 題數, wrong 答錯的題目 }(再考的那次不算分)
   題目欄位:q 題目(中文混〔日文〕)、show 放大顯示的日文、ty listen 聽音 / order 排序 / 省略=選擇、say 要念的、sayAfter 作答後念、
            o 選項、oz 選項中文、zh 選項是中文、html 選項是圖(HTML)、pic 題目的圖(HTML)、big 選項放大兩欄、sort 選項照數字大小排、a 正解、noRt 不顯示讀音、parts 排序的詞、ex 解說、after 解說後面的圖解(HTML)
   作答時自動記錄:今天的題數、錯題本的複習排程(jp_store.js) */
(function () {
  'use strict';
  var esc = JP.esc, H = JP.html, R = JP.rich, Z = JP.zh;
  function IC(n) { return window.ICONS ? ICONS.svg(n) : ''; }
  function FACE(w) { return window.ART ? ART.face(w) : ''; }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  /* 選項順序:一般打散;數字題(sort)照大小排 */
  function order(q) { var a = q.o.map(function (_, i) { return i; }); return q.sort ? a.sort(function (x, y) { return parseInt(q.o[x], 10) - parseInt(q.o[y], 10); }) : shuffle(a); }
  function all(s, r) { return Array.prototype.slice.call(r.querySelectorAll(s)); }
  var FUKU_OK = ['〔すごい !〕好厲害!', '喵~完全正確!', '招財貓幫你招來好運!', '這題難不倒你!'];
  var FUKU_NG = ['〔ドンマイ !〕錯一次就記住了。', '差一點點!看一下解說喵。', '沒關係,再來一次就會了!'];

  function run(box, o) {
    var S = { list: o.list.slice(), i: 0, n: 0, score: 0, total: o.list.length, wrong: [], combo: 0, timer: 0 };
    function cur() { return S.list[S.i]; }
    function show() {
      var q = cur(), n = S.list.length, noRt = !!(q.noRt || q.ty === 'listen'), h;
      h = '<div class="qhead"><div class="qbar"><i style="width:' + Math.round(S.i / n * 100) + '%"></i></div><span class="qnum">' + (S.i + 1) + ' / ' + n + '</span></div>' +
        '<section class="card">' + (q.again ? '<div class="qagain">' + IC('refresh') + '剛才答錯的,再試一次</div>' : '') + '<div class="qq">' + R(q.q, { noRt: noRt, noTap: true }) + '</div>';
      if (q.show) h += '<div class="qshow jv">' + H(q.show, { noTap: true, noRt: noRt, noRo: noRt }) + '</div>';
      if (q.pic) h += '<div class="qpic">' + q.pic + '</div>';
      if (q.ty === 'listen') h += '<div class="qlisten"><button class="btn pri" type="button" data-act="qsay">' + IC('speaker') + '<span>播放</span></button><button class="btn" type="button" data-act="qslow"><span>慢一點</span></button></div>';
      if (q.ty === 'order') {
        var ord = q.parts.map(function (_, i) { return i; }), sh;
        do { sh = shuffle(ord); } while (q.parts.length > 1 && sh.join() === ord.join());
        h += '<div class="qorder"><div class="qslot" id="qslot"></div><div class="qpool" id="qpool">' +
          sh.map(function (pi) { return '<button class="qchip" type="button" data-pi="' + pi + '"><span class="jv">' + H(q.parts[pi], { noTap: true, noRo: true }) + '</span></button>'; }).join('') +
          '</div><div class="tb"><button class="btn pri" type="button" data-act="qcheck" disabled>確定</button><button class="btn" type="button" data-act="qreset">重排</button></div></div>';
      } else {
        h += '<div class="qopts' + (q.big ? ' grid' : '') + '">' + order(q).map(function (oi) {
          var label = q.html ? q.o[oi] : q.zh ? '<span>' + Z(q.o[oi]) + '</span>' : '<span class="jv">' + H(q.o[oi], { noTap: true, noRt: noRt, noRo: true }) + '</span>';
          return '<button class="qopt" type="button" data-oi="' + oi + '"><span class="mk" aria-hidden="true"></span>' + label + (q.oz ? '<span class="oz">' + Z(q.oz[oi]) + '</span>' : '') + '</button>';
        }).join('') + '</div>';
      }
      box.innerHTML = h + '<div id="qfb" aria-live="polite"></div></section>';
      clearTimeout(S.timer);
      if (q.ty === 'listen') S.timer = setTimeout(function () { JP.say(q.say); }, 350);
    }
    function done(ok, extra) {
      var q = cur(), lines = ok ? FUKU_OK : FUKU_NG, line = lines[Math.floor(Math.random() * lines.length)];
      if (!o.norec && window.ST) { ST.add(q.kind || 'q', ok); if (q.id) ST.mark(q.id, ok); }
      if (ok) { S.combo++; if (!q.again) S.score++; }
      else {
        S.combo = 0;
        if (!q.again) S.wrong.push(q);
        if (o.requeue && !q.again) {
          var r = {}; for (var k in q) r[k] = q[k];
          r.again = 1; S.list.push(r);
        }
      }
      if (S.combo >= 3 && S.combo % 3 === 0) line = '連續答對 ' + S.combo + ' 題,好厲害!';
      var last = S.i + 1 >= S.list.length;
      box.querySelector('#qfb').innerHTML = '<div class="qfb ' + (ok ? 'ok' : 'no') + '"><span class="tav av">' + FACE('fuku') + '</span><div style="flex:1;min-width:0">' +
        '<div class="qr">' + (ok ? '答對了!' : '答錯了') + ' <span class="muted" style="font-weight:600;font-size:.84rem">' + R(line) + '</span></div>' +
        (extra || '') + '<p>' + R(q.ex || '') + '</p>' + (q.after || '') +
        '<div class="tb" style="margin-bottom:0"><button class="btn pri" type="button" data-act="qnext">' + (last ? '看結果' : '下一題') + IC('arrow') + '</button></div></div></div>';
      if (q.sayAfter) JP.say(q.sayAfter);
      var fb = box.querySelector('#qfb');
      if (fb.getBoundingClientRect().bottom > window.innerHeight) fb.scrollIntoView({ block: 'end', behavior: 'smooth' });
    }
    function choose(b) {
      var q = cur(), oi = +b.getAttribute('data-oi');
      clearTimeout(S.timer);
      all('.qopt', box).forEach(function (x) {
        x.disabled = true;
        var i = +x.getAttribute('data-oi');
        if (i === q.a) { x.classList.add('ok'); x.querySelector('.mk').textContent = '✓'; }
        else if (x === b) { x.classList.add('no'); x.querySelector('.mk').textContent = '✗'; }
      });
      done(oi === q.a);
    }
    box.onclick = function (ev) {
      var t = ev.target; if (!t || !t.closest) return;
      var b = t.closest('.qopt'); if (b) { if (!b.disabled) choose(b); return; }
      b = t.closest('.qchip');
      if (b) {
        if (b.disabled) return;
        var slot = box.querySelector('#qslot'), pool = box.querySelector('#qpool');
        if (b.parentNode === pool) slot.appendChild(b); else pool.appendChild(b);
        box.querySelector('[data-act="qcheck"]').disabled = pool.children.length > 0;
        return;
      }
      b = t.closest('[data-act]'); if (!b || b.disabled) return;
      var act = b.getAttribute('data-act'), q = cur();
      if (act === 'qsay') { clearTimeout(S.timer); JP.say(q.say); }
      else if (act === 'qslow') { clearTimeout(S.timer); JP.say(q.say, { rate: 0.6 }); }
      else if (act === 'qreset') { var pl = box.querySelector('#qpool'); all('.qchip', box.querySelector('#qslot')).forEach(function (c) { pl.appendChild(c); }); box.querySelector('[data-act="qcheck"]').disabled = true; }
      else if (act === 'qcheck') {
        var got = all('.qchip', box.querySelector('#qslot')).map(function (c) { return +c.getAttribute('data-pi'); });
        var ok = got.join() === q.parts.map(function (_, i) { return i; }).join();
        box.querySelector('#qslot').classList.add(ok ? 'ok' : 'no');
        all('.qchip', box).forEach(function (c) { c.disabled = true; });
        b.disabled = true; box.querySelector('[data-act="qreset"]').disabled = true;
        done(ok, ok ? '' : '<p style="margin:4px 0 0">正確順序:<span class="jv">' + H(q.parts.join(' ')) + '</span></p>');
      } else if (act === 'qnext') {
        S.i++; clearTimeout(S.timer);
        if (S.i >= S.list.length) { box.onclick = null; JP.stop(); o.onEnd({ score: S.score, total: S.total, wrong: S.wrong }); }
        else show();
        if (box.getBoundingClientRect().top < 0) box.scrollIntoView({ block: 'start' });
      }
    };
    JP.warm();
    show();
    return { stop: function () { clearTimeout(S.timer); box.onclick = null; } };
  }
  window.QZ = { run: run, shuffle: shuffle, IC: IC, FACE: FACE, esc: esc };
})();
