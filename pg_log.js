/* pg_log.js — 日文紀錄.html:學習統計、進度備份 · v1(2026-12-24)
   ------------------------------------------------------------------
   統計(資料全部來自 jp_store.js):四格數字 → 最近 14 天每天幾題(直條圖,虛線是每天目標,點一條看那天的細節,也可以「看數字」變成表格)
     → 這 7 天和前 7 天比較 → 各種練習的答對率 → 複習排到哪裡。
   備份:存成檔案 / 分享 / 複製文字;還原:選檔案或貼上,先看內容再決定「合併」或「整個換掉」;清除要按兩次。
   只處理 lang_ 開頭的紀錄(語言學習自己的),不含進入密碼、不含考照的紀錄。最後備份日存 lang_jp_bkup。 */
(function () {
  'use strict';
  var Z = JP.zh, esc = JP.esc, IC = UI.IC, main = document.getElementById('main'), TABLE = false, SEL = -1, IN = null;
  var KN = { w: ['單字', '日文複習.html'], q: ['課程測驗', '日文.html'], n: ['數字聽力', '日文數字.html'], k: ['五十音', '日文假名.html'], s: ['拼音、重音', '日文假名.html#spell'], h: ['講義', '日文講義.html'], t: ['模擬小測', '日文級數.html#test'], g: ['文法', '日文文法.html'], c: ['動詞、形容詞變化', '日文文法.html#conj'], d: ['旅行日記', '日文日記.html'], r: ['角色扮演', '日文角色扮演.html'], v: ['開口說', '日文.html'] };
  function N(v) { return Number(v).toLocaleString('en-US'); }   /* 1,234 */
  function range(from, n) { var L = ST.log(), o = []; for (var i = n - 1; i >= 0; i--) { var d = ST.addDays(from, -i), x = L[d] || {}; o.push({ d: d, q: x.q || 0, ok: x.ok || 0, n: x.n || 0 }); } return o; }
  function sum(a, k) { return a.reduce(function (s, x) { return s + x[k]; }, 0); }
  function pct(a, b) { return b ? Math.round(a / b * 100) : 0; }
  function md(d) { var a = d.split('-'); return +a[1] + '/' + +a[2]; }
  function wk(d) { var a = d.split('-'); return '日一二三四五六'.charAt(new Date(+a[0], a[1] - 1, +a[2]).getDay()); }

  /* ---- 四格數字 ---- */
  function tiles() {
    var L = ST.log(), ds = Object.keys(L), q = 0, ok = 0, S = ST.srs(), ws = Object.keys(S).filter(function (k) { return k.charAt(0) === 'w'; }), st = ST.streak();
    ds.forEach(function (d) { q += L[d].q || 0; ok += L[d].ok || 0; });
    var T = [['連續練習', st.n + ' 天', '一共練了 ' + st.total + ' 天'], ['答過的題目', N(q) + ' 題', '答對 ' + pct(ok, q) + '%'], ['學過的單字', ws.length + ' 個', '熟了 ' + ws.filter(function (k) { return S[k].m; }).length + ' 個'], ['今天', N(ST.day().q) + ' 題', '目標 ' + ST.goal() + ' 題']];
    return '<div class="tiles">' + T.map(function (t) { return '<div class="tile"><span>' + t[0] + '</span><b>' + t[1] + '</b><small>' + t[2] + '</small></div>'; }).join('') + '</div>';
  }

  /* ---- 最近 14 天 ---- */
  function nice(m) { var s = [5, 10, 20, 25, 50, 100, 200, 250, 500, 1000, 2000]; for (var i = 0; i < s.length; i++) if (s[i] * 4 >= m) return s[i]; return Math.ceil(m / 4000) * 1000; }
  function chart() {
    var a = range(ST.today(), 14), g = ST.goal(), mx = Math.max(g, Math.max.apply(null, a.map(function (x) { return x.q; }))), step = nice(mx), top = Math.ceil(mx / step) * step, ticks = '';
    if (top - g < top * 0.08) top += step;   /* 目標線的字要放得下 */
    for (var v = 0; v <= top; v += step) ticks += '<i class="yt" style="bottom:' + v / top * 100 + '%"><span>' + N(v) + '</span></i>';
    var hit = a.filter(function (x) { return x.q >= g; }).length;
    return '<section class="card"><h3>' + IC('chart') + '最近 14 天,每天答了幾題</h3><p class="lead" style="margin-top:0">' + (hit ? '有 ' + hit + ' 天達到目標(' + g + ' 題)。' : '每天目標 ' + g + ' 題,還沒有哪一天達到。') + '點直條看那天的細節。</p>' +
      (TABLE ? table(a) : '<div class="plot" role="group" aria-label="最近 14 天每天的題數,直條圖"><div class="pa">' + ticks + '<i class="goal" style="bottom:' + g / top * 100 + '%"><span>目標 ' + g + '</span></i><div class="cols">' + a.map(function (x, i) {
        return '<button class="col' + (i === SEL ? ' on' : '') + '" type="button" data-i="' + i + '" aria-label="' + md(x.d) + ' ' + x.q + ' 題,答對 ' + x.ok + ' 題"><i style="height:' + x.q / top * 100 + '%"></i></button>'; }).join('') + '</div></div>' +
        '<div class="xa">' + a.map(function (x, i) { return '<span>' + (i === 13 ? '今天' : (13 - i) % 3 === 0 ? md(x.d) : '') + '</span>'; }).join('') + '</div></div><div class="ptip" id="ptip" aria-live="polite">' + tipText(a) + '</div>') +
      '<div class="tb" style="margin:6px 0 0"><button class="btn" type="button" data-a="table" aria-pressed="' + TABLE + '">' + IC(TABLE ? 'chart' : 'table') + '<span>' + (TABLE ? '看圖' : '看數字') + '</span></button></div></section>';
  }
  function tipText(a) {
    var x = a[SEL]; if (!x) return '&nbsp;';
    return '<b>' + N(x.q) + ' 題</b> ' + md(x.d) + '(' + wk(x.d) + ')' + (x.q ? ' · 答對 ' + x.ok + '(' + pct(x.ok, x.q) + '%)' : ' · 休息') + (x.n ? ' · 新單字 ' + x.n : '');
  }
  function table(a) {
    return '<div class="tbl-wrap"><table class="tbl nt"><thead><tr><th>日期</th><th>題數</th><th>答對</th><th>答對率</th><th>新單字</th></tr></thead><tbody>' + a.slice().reverse().map(function (x) { return '<tr><td>' + md(x.d) + '(' + wk(x.d) + ')</td><td>' + x.q + '</td><td>' + x.ok + '</td><td>' + (x.q ? pct(x.ok, x.q) + '%' : '—') + '</td><td>' + x.n + '</td></tr>'; }).join('') + '</tbody></table></div>';
  }

  /* ---- 這 7 天 / 前 7 天 ---- */
  function compare() {
    var a = range(ST.today(), 7), b = range(ST.addDays(ST.today(), -7), 7), days = function (x) { return x.filter(function (y) { return y.q || y.n; }).length; };
    if (!sum(b, 'q')) return '';
    var rows = [['練了幾天', days(a), days(b), ' 天'], ['題數', sum(a, 'q'), sum(b, 'q'), ' 題'], ['答對率', pct(sum(a, 'ok'), sum(a, 'q')), pct(sum(b, 'ok'), sum(b, 'q')), '%'], ['新單字', sum(a, 'n'), sum(b, 'n'), ' 個']];
    return '<section class="card xcard"><div class="xh">' + UI.tag('比較') + '<h3>這 7 天和前 7 天</h3></div><div class="tbl-wrap"><table class="tbl nt"><thead><tr><th></th><th>前 7 天</th><th>這 7 天</th><th>差多少</th></tr></thead><tbody>' + rows.map(function (r) {
      var d = r[1] - r[2]; return '<tr><td>' + r[0] + '</td><td>' + r[2] + r[3] + '</td><td><b>' + r[1] + r[3] + '</b></td><td>' + (d ? '<span class="' + (d > 0 ? 'upx' : 'dnx') + '">' + (d > 0 ? '▲ ' : '▼ ') + Math.abs(d) + '</span>' : '一樣') + '</td></tr>'; }).join('') + '</tbody></table></div></section>';
  }

  /* ---- 各種練習的答對率 ---- */
  function kinds() {
    var L = ST.log(), K = {}; Object.keys(L).forEach(function (d) { var k = L[d].k || {}; Object.keys(k).forEach(function (x) { if (!KN[x]) return; var y = K[x] || (K[x] = [0, 0]); y[0] += k[x][0] || 0; y[1] += k[x][1] || 0; }); });
    var ks = Object.keys(KN).filter(function (k) { return K[k]; }); if (!ks.length) return '';
    var ok = ks.filter(function (k) { return K[k][0] >= 10; }).sort(function (a, b) { return K[a][1] / K[a][0] - K[b][1] / K[b][0]; }), weak = ok.length > 1 && pct(K[ok[0]][1], K[ok[0]][0]) < 90 ? ok[0] : '';
    return '<section class="card"><h3>' + IC('target') + '各種練習的答對率</h3><div class="bars">' + ks.map(function (k) { var p = pct(K[k][1], K[k][0]); return '<div class="br"><span class="bl">' + KN[k][0] + '<small>' + K[k][0] + ' 題</small></span><span class="bt"><i style="width:' + p + '%"></i></span><b>' + p + '%</b></div>'; }).join('') + '</div>' +
      (weak ? '<p class="xnote">最需要加強的是<b>' + KN[weak][0] + '</b>。<a href="' + KN[weak][1] + '">去練一下</a></p>' : ok.length < 2 ? '<p class="xnote">每種練滿 10 題,就會告訴你先加強哪一種。</p>' : '') + '</section>';
  }

  /* ---- 複習排到哪裡 ---- */
  function ladder() {
    var S = ST.srs(), t = ST.today(), n = [0, 0, 0, 0, 0], due = 0, tm = 0, wkk = 0, ks = Object.keys(S); if (!ks.length) return '';
    ks.forEach(function (k) { var x = S[k]; n[x.m ? 4 : Math.min(3, x.b || 0)]++; if (!x.m && x.d) { var d = ST.diff(t, x.d); if (d <= 0) due++; else if (d === 1) tm++; if (d > 0 && d <= 7) wkk++; } });
    var mx = Math.max.apply(null, n), N = ['剛學、剛答錯', '答對 1 次', '答對 2 次', '答對 3 次', '熟了'], G = ['隔 1 天', '隔 3 天', '隔 7 天', '隔 14 天', '不用再考'];
    return '<section class="card"><h3>' + IC('trend') + '複習排到哪裡</h3><p class="lead" style="margin-top:0">今天該複習 ' + due + ' 題,明天 ' + tm + ' 題,7 天內一共 ' + (due + wkk) + ' 題。</p><div class="bars">' + n.map(function (v, i) { return '<div class="br"><span class="bl">' + N[i] + '<small>' + G[i] + '</small></span><span class="bt nb"><i style="width:' + (v ? Math.max(2, v / mx * 100) : 0) + '%"></i></span><b>' + v + '</b></div>'; }).join('') + '</div>' + (due ? '<div class="tb" style="margin-bottom:0"><a class="btn pri" href="日文複習.html">' + IC('refresh') + '<span>去複習 ' + due + ' 題</span></a></div>' : '') + '</section>';
  }

  /* ---- 備份 ---- */
  function text() { return JSON.stringify(ST.backup()); }
  function fname() { return '語言學習備份-' + ST.today() + '.json'; }
  function done(m) { JP.LS.set('lang_jp_bkup', ST.today()); var b = document.getElementById('bkd'); if (b) b.textContent = '上次備份:今天'; JP.toast(m); }
  function mkFile() { return new File([text()], fname(), { type: 'application/json' }); }
  function canShare() { try { return !!(navigator.canShare && navigator.canShare({ files: [mkFile()] })); } catch (e) { return false; } }
  function backup() {
    var l = JP.LS.get('lang_jp_bkup');
    return '<div class="sec">備份、搬到新手機</div><section class="card"><h3>' + IC('save') + '備份</h3><p class="lead" style="margin-top:0">紀錄只存在這支手機的瀏覽器裡。換手機、清除瀏覽資料之前,先備份一份。</p><p class="lead" id="bkd">' + (l ? '上次備份:' + (l === ST.today() ? '今天' : l.replace(/-/g, '.')) : '還沒備份過') + '</p>' +
      '<div class="tb">' + (canShare() ? '<button class="btn pri" type="button" data-a="share">' + IC('phone') + '<span>分享、存到雲端</span></button>' : '') + '<button class="btn' + (canShare() ? '' : ' pri') + '" type="button" data-a="file">' + IC('download') + '<span>存成檔案</span></button><button class="btn" type="button" data-a="copy"><span>複製文字</span></button></div>' +
      '<p class="xnote">備份裡有學習紀錄、單字本,和你在出示卡填的飯店資料。不含進入密碼,也不含考照的紀錄。自己留著就好,不要傳給別人。</p></section>' +
      '<section class="card" id="imp"><h3>' + IC('undo') + '還原</h3><p class="lead" style="margin-top:0">在新手機打開這一頁,選剛才存的檔案,或把複製的文字貼上來。</p><div class="tb"><label class="btn" tabindex="0">' + IC('files') + '<span>選備份檔</span><input id="bkf" type="file" accept=".json,application/json,text/plain" hidden></label><button class="btn" type="button" data-a="paste"><span>貼上文字</span></button></div><div id="impx"></div></section>' +
      '<section class="card"><h3>' + IC('alert') + '清除</h3><p class="lead" style="margin-top:0">把這支手機裡的語言學習紀錄全部刪掉,沒有辦法復原。</p><div class="tb" style="margin-bottom:0"><button class="btn" type="button" data-a="wipe"><span>清除全部紀錄…</span></button></div><div id="wpx"></div></section>';
  }
  /* 還原前先看是什麼內容(只看,不寫入) */
  function peek(t) {
    var o; try { o = JSON.parse(String(t).trim()); } catch (e) { return { ok: false, msg: String(t).trim() ? '讀不懂這個檔案,可能沒有複製完整。' : '還沒有內容。' }; }
    if (!o || o.app !== 'langstudy' || !o.data || typeof o.data !== 'object') return { ok: false, msg: '這不是語言學習的備份檔。' };
    function n(k) { try { return Object.keys(JSON.parse(o.data[k])).length; } catch (e) { return 0; } }
    return { ok: true, at: String(o.at || '').slice(0, 10), days: n('lang_jp_log'), srs: n('lang_jp_srs'), star: n('lang_jp_star') };
  }
  function preview(t) {
    var p = peek(t), el = document.getElementById('impx'); IN = p.ok ? t : null;
    el.innerHTML = !p.ok ? '<p class="xnote" style="color:var(--no);font-weight:700">' + p.msg + '</p>' : '<div class="vask"><b>這份備份是 ' + esc(p.at.replace(/-/g, '.')) + ' 存的</b><p>練習 ' + p.days + ' 天 · 複習中的題目和單字 ' + p.srs + ' 個 · 單字本 ' + p.star + ' 個</p><div class="tb vtb"><button class="btn pri" type="button" data-a="merge"><span>和現在的合併</span></button><button class="btn" type="button" data-a="replace"><span>整個換成備份的…</span></button></div><p class="xnote">建議用「合併」:兩邊的紀錄都留著,同一天、同一題留比較新或比較多的那一份。</p></div>';
    el.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }
  function apply(mode) { var r = ST.restore(IN, mode); if (!r.ok) { JP.toast(r.msg); return; } IN = null; JP.toast('還原好了'); setTimeout(function () { location.reload(); }, 900); }

  function draw() {
    var any = Object.keys(ST.log()).length || Object.keys(ST.srs()).length;
    main.innerHTML = (any ? tiles() + chart() + compare() + kinds() + ladder() : '<section class="card empty"><span class="av">' + UI.FACE('fuku') + '</span><h3>還沒有紀錄</h3><p>練習任何一種,這裡就會開始畫圖。</p><div class="tb"><a class="btn pri" href="日文複習.html">' + IC('play') + '<span>開始今天的練習</span></a></div></section>') + backup();
  }
  main.addEventListener('click', function (ev) {
    var c = ev.target.closest('.col'); if (c) { pickCol(c); return; }
    var b = ev.target.closest('[data-a]'); if (!b) return; var a = b.getAttribute('data-a');
    if (a === 'table') { TABLE = !TABLE; var s = b.closest('.card'), t = document.createElement('div'); t.innerHTML = chart(); s.parentNode.replaceChild(t.firstChild, s); }
    else if (a === 'file') { var u = URL.createObjectURL(mkFile()), l = document.createElement('a'); l.href = u; l.download = fname(); document.body.appendChild(l); l.click(); l.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 4000); done('備份檔存到「下載」了'); }
    else if (a === 'share') { navigator.share({ files: [mkFile()], title: '語言學習備份' }).then(function () { done('備份好了'); }, function (e) { if (e && e.name !== 'AbortError') JP.toast('這支手機不能分享檔案,改用「存成檔案」'); }); }
    else if (a === 'copy') { copy(text()); }
    else if (a === 'paste') { document.getElementById('impx').innerHTML = '<label class="cin"><span>把備份的文字貼在這裡</span><textarea id="bkt" rows="4" autocomplete="off" spellcheck="false"></textarea></label><div class="tb"><button class="btn pri" type="button" data-a="read"><span>看看內容</span></button></div>'; document.getElementById('bkt').focus(); }
    else if (a === 'read') preview(document.getElementById('bkt').value);
    else if (a === 'merge') apply('merge');
    else if (a === 'replace') { if (b.classList.contains('dang')) apply('replace'); else { b.classList.add('dang'); b.querySelector('span').textContent = '確定換掉?現在的紀錄會不見'; } }
    else if (a === 'wipe') document.getElementById('wpx').innerHTML = '<div class="vask"><b>真的要全部清除嗎?</b><p>學習紀錄、錯題本、單字本、印章都會刪掉,沒有辦法復原。想留著的話先備份。</p><div class="tb vtb"><button class="btn" type="button" data-a="nowipe"><span>先不要</span></button><button class="btn dang" type="button" data-a="wipe2"><span>確定清除</span></button></div></div>';
    else if (a === 'nowipe') document.getElementById('wpx').innerHTML = '';
    else if (a === 'wipe2') { ST.wipe(); JP.toast('清除了'); setTimeout(function () { location.reload(); }, 900); }
  });
  function pickCol(c) { SEL = +c.getAttribute('data-i'); UI.all('.col', main).forEach(function (x) { x.classList.toggle('on', x === c); }); document.getElementById('ptip').innerHTML = tipText(range(ST.today(), 14)); }
  main.addEventListener('pointerover', function (ev) { var c = ev.target.closest && ev.target.closest('.col'); if (c && ev.pointerType === 'mouse') pickCol(c); });
  main.addEventListener('focusin', function (ev) { var c = ev.target.closest && ev.target.closest('.col'); if (c) pickCol(c); });
  main.addEventListener('change', function (ev) { if (ev.target.id !== 'bkf' || !ev.target.files[0]) return; var f = ev.target.files[0]; ev.target.value = ''; if (f.size > 4e6) { preview('x'); return; } f.text().then(preview, function () { preview('x'); }); });
  main.addEventListener('keydown', function (ev) { if ((ev.key === 'Enter' || ev.key === ' ') && ev.target.tagName === 'LABEL') { ev.preventDefault(); document.getElementById('bkf').click(); } });
  function copy(t) {
    function old() { var x = document.createElement('textarea'); x.value = t; x.style.cssText = 'position:fixed;left:0;top:0;opacity:0'; document.body.appendChild(x); x.select(); var ok = false; try { ok = document.execCommand('copy'); } catch (e) {} x.remove(); if (ok) done('複製好了,貼到備忘錄或傳給自己'); else JP.toast('這個瀏覽器不能複製,改用「存成檔案」'); }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(function () { done('複製好了,貼到備忘錄或傳給自己'); }, old); else old();
  }
  draw();
})();
