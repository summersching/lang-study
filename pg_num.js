/* pg_num.js — 日文數字.html:數字聽力 · v1(2026-12-24)
   ------------------------------------------------------------------
   練習:種類(價錢 / 時間 / 日期 / 數量 / 混合)× 難度(入門 / 普通 / 挑戰),一次 10 題,答錯的最後再考一次,也會進錯題本。
   念法表:每一格都能點來聽;★ 是變音或特別的念法。下面是容易聽錯的一對(比較)。
   念法、出題、技巧都在 jp_num.js(NUM)。成績存 lang_jp_num { '種類:級': { b 最高分, n 次數 } };記住上次選的種類和難度(lang_jp_numsel)。 */
(function () {
  'use strict';
  var Z = JP.zh, IC = UI.IC, main = document.getElementById('main'), RUN = null, cur = '';
  var KS = [['yen', '價錢'], ['time', '時間'], ['date', '日期'], ['cnt', '數量'], ['mix', '混合']], LV = ['入門', '普通', '挑戰'], ICON = { yen: 'bag', time: 'clock', date: 'calendar', cnt: 'num', mix: 'refresh' };
  var sel = (JP.LS.get('lang_jp_numsel') || '').split(':'), K = KS.some(function (k) { return k[0] === sel[0]; }) ? sel[0] : 'yen', L = /^[123]$/.test(sel[1]) ? +sel[1] : 1, TK = 'yen', C = 'tsu';
  function best(k, l) { return ST.read('lang_jp_num')[k + ':' + l]; }
  function halt() { if (RUN) { RUN.stop(); RUN = null; } UI.stop(); JP.closePop(); }

  /* ---- 練習 ---- */
  function desc() { return K === 'mix' ? ['每種各出幾題:百元、整點、1〜10 日、〜つ', '每種各出幾題:千元、每 5 分鐘、幾月幾日、〜個', '每種各出幾題:上萬、24 小時制、星期、〜本'][L - 1] : NUM.T[K].lv[L - 1]; }
  function panePlay() {
    halt();
    var b = best(K, L), tip = NUM.TIP[K];
    main.innerHTML = '<section class="card"><div class="srow"><span class="lb">種類</span><div class="segc" id="nk" role="tablist" aria-label="種類"></div></div><div class="srow"><span class="lb">難度</span><div class="segc" id="nl" role="tablist" aria-label="難度"></div></div>' +
      '<div class="nds"><span class="pi">' + IC(ICON[K]) + '</span><div><b>' + Z(desc()) + '</b><span>' + (b ? '最高 ' + b.b + ' / 10 · 練過 ' + b.n + ' 次' : '還沒練過') + '</span></div></div>' +
      '<div class="tb"><button class="btn pri" type="button" data-a="go">' + IC('play') + '<span>開始 10 題</span></button></div></section>' +
      (tip ? '<section class="card">' + UI.tip('ふく先生的技巧:' + tip.t, tip.b) + tip.eg.map(function (e) { return UI.eg(e); }).join('') + tip.ng.map(function (e) { return UI.eg(e, true); }).join('') + '</section>'
        : '<section class="card">' + UI.tip('ふく先生的技巧:先聽最後一個音', '最後是**えん**就是價錢、**じ**或**ふん**是時間、**にち**或**か**是日期、**つ**或**ほん**是數量。先知道是哪一種,再想數字。') + '</section>');
    UI.seg(document.getElementById('nk'), KS, K, function (v) { K = v; keep(); panePlay(); });
    UI.seg(document.getElementById('nl'), LV.map(function (t, i) { return [i + 1, t]; }), L, function (v) { L = +v; keep(); panePlay(); });
  }
  function keep() { JP.LS.set('lang_jp_numsel', K + ':' + L); }
  function start() {
    halt();
    main.innerHTML = '<div class="steps"><ol><li class="on">' + KS.filter(function (k) { return k[0] === K; })[0][1] + ' · ' + LV[L - 1] + '</li></ol><button class="stq" type="button" data-a="quit">先到這裡</button></div><div id="stepBox"></div>';
    RUN = QZ.run(document.getElementById('stepBox'), { list: NUM.list(K, L, 10), requeue: true, onEnd: end });
    UI.top();
  }
  function end(r) {
    RUN = null;
    var N = ST.read('lang_jp_num'), x = N[K + ':' + L] || { b: 0, n: 0 }, up = r.score > x.b && x.n > 0;
    x.b = Math.max(x.b, r.score); x.n++; N[K + ':' + L] = x; ST.write('lang_jp_num', N);
    var s = r.score, msg = s === 10 ? '全對!店員說再快都不怕。' : s >= 8 ? '很棒!' + (L < 3 ? '可以挑戰「' + LV[L] + '」了。' : '最難的也難不倒你。') : s >= 5 ? '不錯!看一下 ★ 變音的地方,再來一次。' : '先看念法表,把 ★ 的念法聽熟,再回來練。';
    main.innerHTML = '<section class="card qres"><div class="big">' + s + ' / 10</div><div class="msg">' + msg + '</div>' + (up ? '<p class="muted" style="margin:0;font-size:.86rem">破自己的紀錄了!</p>' : '') +
      '<div class="acts"><button class="btn pri" type="button" data-a="go">' + IC('refresh') + '<span>再 10 題</span></button>' + (s >= 8 && L < 3 ? '<button class="btn" type="button" data-a="up">' + IC('arrow') + '<span>換「' + LV[L] + '」</span></button>' : '<button class="btn" type="button" data-a="table">' + IC('table') + '<span>看念法表</span></button>') + '<button class="btn" type="button" data-a="back"><span>換種類</span></button></div></section>' +
      (r.wrong.length ? '<section class="card"><h3>' + IC('wrong') + '答錯的 ' + r.wrong.length + ' 題</h3><p class="lead" style="margin-top:0">點一下再聽;已經排進錯題本,明天再考。</p>' + r.wrong.map(function (q) {
        return '<div class="nwr"><div class="nwt"><b>' + Z(q.o[q.a]) + '</b><button class="say sm" type="button" data-say="' + JP.esc(q.say) + '" aria-label="再聽一次">' + IC('speaker') + '</button></div>' + q.after + '</div>'; }).join('') + '</section>' : '');
    UI.top();
  }

  /* ---- 念法表 ---- */
  function cell(top, kana, irr, say, alt) {   /* 長的念法在「じゅう」後面換行(にじゅう / ろくにち),不要只剩一個字掉到下一行 */
    var k = kana.length > 7 ? kana.replace(/じゅう(?=.{2})/, 'じゅう<wbr>') : kana;
    return '<button class="ncell' + (irr ? ' irr' : '') + '" type="button" data-say="' + JP.esc(say || kana) + '"><b>' + Z(top) + (irr ? '<i>★</i>' : '') + '</b><span lang="ja">' + k + '</span>' + (alt ? '<small lang="ja">/' + alt + '</small>' : '') + '</button>';
  }
  function grid(t, cells, cls) { return '<section class="card"><h3>' + Z(t) + '</h3><div class="ngrid' + (cls ? ' ' + cls : '') + '">' + cells.join('') + '</div></section>'; }
  function range(a, b, f) { var r = []; for (var i = a; i <= b; i++) r.push(f(i)); return r; }
  function yen(m, irr) { return function (i) { var n = i * m; return cell(NUM.comma(n), NUM.int(n), irr.indexOf(i) >= 0, NUM.int(n)); }; }
  var TABLES = {
    yen: function () {
      return grid('1〜10', range(1, 10, function (i) { return cell(String(i), NUM.int(i), 0, NUM.int(i), { 4: 'し', 7: 'しち', 9: 'く' }[i]); }), 'five') +
        grid('幾十', range(1, 9, yen(10, []))) + grid('幾百', range(1, 9, yen(100, [3, 6, 8]))) + grid('幾千', range(1, 9, yen(1000, [3, 8]))) +
        grid('萬', [1, 2, 3, 5, 10, 100].map(function (i) { return cell(NUM.comma(i * 10000), i === 100 ? 'ひゃくまん' : NUM.int(i * 10000), 0); }));
    },
    time: function () {
      return grid('幾點', range(1, 12, function (i) { return cell(i + ' 點', NUM.HOUR[i], [4, 7, 9].indexOf(i) >= 0, i + '時'); }), 'three') +
        grid('幾分', range(1, 10, function (i) { return cell(i + ' 分', NUM.minute(i), [1, 3, 4, 6, 8, 10].indexOf(i) >= 0); }).concat([15, 20, 30, 40, 45, 50].map(function (i) { return cell(i + ' 分', NUM.minute(i), i % 10 === 0); })), 'three') +
        '<p class="xnote" style="margin:0 4px 8px">★ 是念「ぷん」的。30 分平常說「半」(はん):9 點半是くじはん。10 分也有人念じっぷん。</p>';
    },
    date: function () {
      return grid('幾日(幾號)', range(1, 31, function (i) { return cell(i + ' 日', NUM.DAY[i], NUM.SP.indexOf(i) >= 0); }), 'three') +
        grid('幾月', range(1, 12, function (i) { return cell(i + ' 月', NUM.MON[i], [4, 7, 9].indexOf(i) >= 0, i + '月'); }), 'three') +
        grid('星期', NUM.WK.map(function (w, i) { return cell('星期' + (i ? '一二三四五六'.charAt(i - 1) : '日'), NUM.WKR[i], 0, w + '曜日'); }), 'three') +
        '<p class="xnote" style="margin:0 4px 8px">日文的星期用「日月火水木金土」七個字,後面加曜日(ようび)。一到五是月火水木金。</p>';
    },
    cnt: function () {
      var x = NUM.CNT[C];
      return '<div class="srow"><span class="lb">量詞</span><div class="segc" id="nc" role="tablist" aria-label="量詞"></div></div>' +
        grid('〜' + x.u + ':' + x.t, x.k.map(function (r, i) { return cell(C === 'tsu' && i === 9 ? '10' : (i + 1) + ' ' + x.u, r, x.irr.indexOf(i + 1) >= 0, r, x.alt && x.alt[i + 1]); }), 'three');
    }
  };
  function paneTable() {
    halt();
    main.innerHTML = '<div class="tb"><div class="segc" id="tk" role="tablist" aria-label="種類"></div></div><p class="lead">點一格就會念。<b class="star">★</b> 是變音或特別的念法。</p><div id="tb"></div>' +
      '<section class="card xcard"><div class="xh">' + UI.tag('比較') + '<h3>容易聽錯的一對</h3></div><div class="pairs">' + NUM.CMP[TK].map(function (p) {
        return '<div class="pr"><div class="prs"><button class="ncell" type="button" data-say="' + p[0] + '"><b>' + Z(p[1]) + '</b><span lang="ja">' + p[0] + '</span></button><span class="vsx">↔</span><button class="ncell" type="button" data-say="' + p[2] + '"><b>' + Z(p[3]) + '</b><span lang="ja">' + p[2] + '</span></button></div><p>' + Z(p[4]) + '</p></div>'; }).join('') + '</div></section>';
    UI.seg(document.getElementById('tk'), KS.slice(0, 4), TK, function (v) { TK = v; paneTable(); });
    document.getElementById('tb').innerHTML = TABLES[TK]();
    var nc = document.getElementById('nc');
    if (nc) UI.seg(nc, Object.keys(NUM.CNT).map(function (k) { return [k, '〜' + NUM.CNT[k].u]; }), C, function (v) { C = v; paneTable(); });
  }

  function show(t, scroll) { cur = t === 'table' ? 'table' : 'play'; paint(cur); try { history.replaceState(null, '', '#' + cur); } catch (e) {} if (cur === 'play') panePlay(); else paneTable(); if (scroll) UI.top(); }
  var paint = UI.seg(document.getElementById('tabs'), [['play', '練習'], ['table', '念法表']], 'play', function (v) { show(v, true); });
  main.addEventListener('click', function (ev) {
    var b = ev.target.closest('[data-a]'); if (!b) return; var a = b.getAttribute('data-a');
    if (a === 'go') start(); else if (a === 'up') { L = Math.min(3, L + 1); keep(); start(); } else if (a === 'quit' || a === 'back') { panePlay(); UI.top(); } else if (a === 'table') { TK = K === 'mix' ? 'yen' : K; show('table', true); }
  });
  window.addEventListener('hashchange', function () { show(location.hash.slice(1)); });
  show(location.hash.slice(1));
})();
