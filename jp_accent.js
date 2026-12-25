/* jp_accent.js — 拍與重音:算拍數、畫重音線、一拍一節的車廂、哼出高低 · v1(2026-12-25)
   ------------------------------------------------------------------
   東京口音的重音是「高低」:每一拍不是高就是低。用一個數字表示從第幾拍後面降下來(0 = 不降)。
   型號寫在詞庫(jp_dict.js 的 ac);查不到可靠依據的詞不標。
   ACC.mora('きょう') → ['きょ','う'] 一拍一格(小ゃゅょ和前面算一拍)
   ACC.of(鍵) → [2, 0](第一個是常見的念法)· ACC.type(n, 拍數) → 平板 / 頭高 / 中高 / 尾高 · ACC.about(n, 拍數, 另一種) 白話說明
   ACC.line(假名, n) 高的那幾拍上面畫線,降下來的地方往下折;平板的線多畫一點(後面的助詞也高)
   ACC.tag(鍵) 重音線 + 數字(點數字有說明);沒有資料就是空字串 · ACC.row(鍵) 單字表裡的一行 · ACC.conj(寫法, 讀音, 詞性) 〜ます、〜ました 的重音(照規則)
   ACC.train(假名, { n 重音, pt 後面接的助詞, off [關燈的拍], hl [變掉的拍], from 顏色從第幾個開始, sm 小一點 }) 車廂版。假名後面加 ~ = 把前一拍拉長(おばあ~さん)
   ACC.hum(車廂元素, 按鈕) 一節一節亮,同時哼出高低(網頁自己發聲,沒有聲音檔)· ACC.stop() */
(function (root) {
  'use strict';
  var SMALL = 'ゃゅょぁぃぅぇぉゎャュョァィゥェォヮ', COL = ['blue', 'orange', 'red', 'green', 'purple', 'pink', 'brown', 'sky'];
  function mora(s) { var o = []; String(s).replace(/[\s・~]/g, '').split('').forEach(function (c) { if (SMALL.indexOf(c) >= 0 && o.length) o[o.length - 1] += c; else o.push(c); }); return o; }
  function read(k) { var e = root.JP.dict()[k] || {}; return e.r || root.JP.base(k); }
  function of(k) { var e = root.JP.dict()[k] || {}; return e.ac == null ? [] : [].concat(e.ac); }
  function type(n, len) { return n === 0 ? '平板' : n === 1 ? '頭高' : n === len ? '尾高' : '中高'; }
  function high(n, i) { return i === 0 ? n === 1 : n === 0 || i < n; }   /* 第 i+1 拍是不是高的 */
  function about(n, len, alt) {
    var t = len === 1 ? (n ? '這個字高,後面接的助詞變低' : '這個字低,後面接的助詞變高') : n === 0 ? '第 1 拍低,後面都高,接助詞也不降' : n === 1 ? '第 1 拍高,第 2 拍開始都低' :
      n === len ? '第 2 拍起都高,後面接的助詞才降下來' : n === 2 ? '只有第 2 拍高,之後都低' : '第 2 到第 ' + n + ' 拍高,之後都低';
    return '重音 ' + n + '(' + type(n, len) + '型):' + t + '。' + (alt != null ? '也有人念 ' + alt + '。' : '');
  }
  function line(kana, n) {
    return '<span class="acw' + (n === 0 ? ' f' : '') + '" lang="ja">' + mora(kana).map(function (m, i) { return '<i class="' + (high(n, i) ? 'h' : 'l') + (n === i + 1 ? ' d' : '') + '">' + m + '</i>'; }).join('') + '</span>';
  }
  function num(kana, a) { var len = mora(kana).length; return '<button class="acn" type="button" data-acc="' + a.join(',') + '/' + len + '" aria-label="重音 ' + a[0] + ',點了看說明">' + a[0] + '</button>'; }
  function tag(k) { var a = of(k), r = read(k); return a.length ? line(r, a[0]) + num(r, a) : ''; }
  function row(k) { var t = tag(k); return t ? '<div class="wac">' + t + '</div>' : ''; }   /* 單字表用:沒有資料就不佔位置 */
  /* 〜ます 的重音永遠在「ま」;〜ました 也是 */
  function conj(s, r, p) { if (!/動詞|慣用/.test(p || '')) return null; var len = mora(r).length; return /ます$/.test(r) ? len - 1 : /ました$/.test(r) ? len - 2 : null; }

  /* ---- 車廂:一拍一節,寬度都一樣 ---- */
  function cars(s) {
    var o = []; String(s).replace(/\s/g, '').split('').forEach(function (c) {
      if (c === '~') { if (o.length) o[o.length - 1].long = true; return; }
      if (SMALL.indexOf(c) >= 0 && o.length) { o[o.length - 1].t += c; return; }
      o.push({ t: c, long: c === 'ー', stop: c === 'っ' || c === 'ッ' });
    });
    return o;
  }
  function train(s, o) {
    o = o || {}; var ms = cars(s), acc = o.n != null, ci = (o.from || 0) - 1, len = ms.length, last = 'blue';
    if (o.pt) ms.push({ t: o.pt, pt: true });
    return '<div class="trn' + (acc ? ' ac' : '') + (o.sm ? ' sm' : '') + '" role="img" aria-label="' + ms.map(function (m) { return m.t; }).join('・') + ',' + len + ' 拍' + (acc ? ',重音 ' + o.n : '') + '">' + ms.map(function (m, i) {
      var h = acc && high(o.n, i), nx = ms[i + 1], cls = 'mo' + (h ? ' h' : '') + (m.stop ? ' stop' : '') + (m.long ? ' long' : '') + (nx && nx.long ? ' tol' : '') + (m.pt ? ' pt' : '') + ((o.off || []).indexOf(i) >= 0 ? ' off' : '') + ((o.hl || []).indexOf(i) >= 0 ? ' chg' : '') + (m.t.length > 1 ? ' two' : '');
      if (!m.long && !m.stop) { ci++; last = acc ? (h ? 'orange' : 'blue') : COL[ci % COL.length]; } else if (acc) last = h ? 'orange' : 'blue';
      return '<span class="' + cls + '" style="--k:var(--c-' + last + '-f)"><b lang="ja">' + m.t + '</b><i></i></span>';
    }).join('') + '</div>';
  }

  /* ---- 哼:一個振盪器從頭唱到尾,小っ停一拍,拉長的不斷氣 ---- */
  var AC = null, RUN = null;
  function stop() {
    if (!RUN) return; var r = RUN; RUN = null;
    r.tm.forEach(clearTimeout); r.bs.forEach(function (b) { b.classList.remove('now'); }); if (r.btn) { r.btn.classList.remove('on'); r.btn.setAttribute('aria-pressed', 'false'); }
    try { r.g.gain.cancelScheduledValues(0); r.g.gain.value = 0; r.osc.stop(); } catch (e) {}
  }
  function hum(el, btn) {
    var same = RUN && RUN.btn === btn; stop(); if (!el || same) return;
    var bs = [].slice.call(el.querySelectorAll('.mo')), acc = el.classList.contains('ac'), d = acc ? 0.3 : 0.38, r = RUN = { bs: bs, tm: [], btn: btn };
    try {
      AC = AC || new (root.AudioContext || root.webkitAudioContext)(); if (AC.state !== 'running' && AC.resume) AC.resume();
      var t0 = AC.currentTime + 0.08, o = r.osc = AC.createOscillator(), g = r.g = AC.createGain(); o.type = 'triangle'; g.gain.setValueAtTime(0, t0 - 0.05);
      bs.forEach(function (b, i) {
        var t = t0 + i * d, f = !acc ? 392 : b.classList.contains('h') ? 440 : 330, nx = bs[i + 1], join = b.classList.contains('long'); if (b.classList.contains('stop')) return;
        o.frequency.setValueAtTime(f, t); if (!join) { g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(b.classList.contains('off') ? 0.05 : 0.3, t + 0.02); }
        if (!nx || !nx.classList.contains('long')) { g.gain.setValueAtTime(b.classList.contains('off') ? 0.05 : 0.3, t + d - 0.07); g.gain.linearRampToValueAtTime(0, t + d - 0.03); }
      });
      o.connect(g); g.connect(AC.destination); o.start(t0); o.stop(t0 + bs.length * d + 0.1);
    } catch (e) {}
    if (btn) { btn.classList.add('on'); btn.setAttribute('aria-pressed', 'true'); }
    bs.forEach(function (b, i) { r.tm.push(setTimeout(function () { bs.forEach(function (x) { x.classList.toggle('now', x === b); }); }, 80 + i * d * 1000)); });
    r.tm.push(setTimeout(stop, 120 + bs.length * d * 1000));
  }

  if (root.document && root.document.addEventListener) {
    /* 點數字:用白話說明(用捕捉階段,單字小卡裡面也收得到) */
    var shown = false;
    root.document.addEventListener('click', function (ev) {
      var b = ev.target && ev.target.closest && ev.target.closest('.acn');
      if (!b || !b.hasAttribute('data-acc')) { if (shown) { shown = false; b = root.document.getElementById('toast'); if (b) b.classList.remove('on'); } return; }   /* 點別的地方,說明就收起來 */
      ev.preventDefault(); ev.stopPropagation();
      var x = b.getAttribute('data-acc').split('/'), a = x[0].split(',').map(Number); root.JP.toast(about(a[0], +x[1], a[1]), 5200); shown = true;
    }, true);
    root.document.addEventListener('visibilitychange', function () { if (root.document.hidden) stop(); });
  }
  root.ACC = { mora: mora, of: of, read: read, type: type, high: high, about: about, line: line, num: num, tag: tag, row: row, conj: conj, cars: cars, train: train, hum: hum, stop: stop };
})(typeof window !== 'undefined' ? window : globalThis);
