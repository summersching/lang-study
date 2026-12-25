/* cars.js — 小夏號:整列火車的插圖(全部本站自己畫的 SVG,不用別人的圖,也不是任何一台真的火車)· v3(2026-12-25)
   ------------------------------------------------------------------
   每一頁是一節不一樣的車廂。淺色模式是白天(傍晚 4~7 點打開是夕陽、清晨 5~7 點是朝霞),深色模式是晚上(窗戶會亮、天空有星星)。
   CAR.out(名稱)      車廂外觀(首頁:點哪一節就進哪一頁)
   CAR.train(完成比例)  今天的練習:車頭 + 十節車廂,練越多接越長
   CAR.view()         首頁最上面的風景
   CAR.scene(名稱)    每一頁頁首的車廂內裝
   車廂:loco 車頭 · cargo 貨車 · meter 計器車 · dining 食堂車 · books 圖書車 · sleeper 寢台車 · poster 海報車 · luggage 行李車 · deck 展望車 · depot 車庫
   顏色:會跟著白天晚上變的用 CSS 變數(--sky1 --sky2 --sea --h1 --h2 --h3 --win …,寫在 rail.css);車身的顏色固定 */
(function (root) {
  'use strict';
  var K = '#1c2447', W = 'var(--wk)';   /* 線條:深藍黑;車輪、底盤、連結器:晚上會亮一點 */
  var SK = { natsu: '#f9d6bb', haru: '#f3d1b4', clerk: '#f6d5bc' };
  function r(x, y, w, h, f, rx, more) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '"' + (rx ? ' rx="' + rx + '"' : '') + ' fill="' + f + '"' + (more ? ' ' + more : '') + '/>'; }
  function c(x, y, q, f, more) { return '<circle cx="' + x + '" cy="' + y + '" r="' + q + '" fill="' + f + '"' + (more ? ' ' + more : '') + '/>'; }
  function p(d, f, more) { return '<path d="' + d + '" fill="' + (f || 'none') + '"' + (more ? ' ' + more : '') + '/>'; }
  function l(d, s, w, more) { return '<path d="' + d + '" fill="none" stroke="' + s + '" stroke-width="' + (w || 2) + '" stroke-linecap="round" stroke-linejoin="round"' + (more ? ' ' + more : '') + '/>'; }
  function t(x, y, s, size, f, more) { return '<text x="' + x + '" y="' + y + '" font-size="' + size + '" fill="' + f + '" text-anchor="middle" font-weight="800" lang="ja"' + (more ? ' ' + more : '') + '>' + s + '</text>'; }
  function wheel(x, y, q) { return '<g class="whl" style="transform-origin:' + x + 'px ' + y + 'px">' + c(x, y, q, W) + c(x, y, q * .62, 'var(--wh)') + l('M' + (x - q * .6) + ' ' + y + 'h' + q * 1.2 + 'M' + x + ' ' + (y - q * .6) + 'v' + q * 1.2, W, 1.1) + c(x, y, q * .22, W) + '</g>'; }
  function under(a) { return l('M-2 88h14M158 88h14', W, 4) + r(13, 84, 144, 6, W, 3) + (a || [34, 56, 114, 136]).map(function (x) { return wheel(x, 95.5, 8); }).join(''); }
  /* 窗裡的人(很小,只畫頭) */
  function head(w, x, y, k) {
    var s = '<g transform="translate(' + x + ' ' + y + ') scale(' + (k || 1) + ')">';
    if (w === 'natsu') s += p('M-7.6 6V-1a7.6 7.6 0 0 1 15.2 0v7z', '#5b3a29') + c(0, .6, 5.7, SK.natsu) + p('M-6-.6C-5.6-4.6-3-6.8 0-6.8S5.6-4.6 6-.6C3.4-1 1.4-2 .4-3.8-.8-1.8-3-.8-6-.6z', '#5b3a29') + c(-2, 1.4, .85, K) + c(2, 1.4, .85, K) + l('M-1.3 3.6q1.3 1.2 2.6 0', '#a5523a', .9) + c(5.6, -4.6, 2.1, '#ffc220') + c(5.6, -4.6, .9, '#8a5a1c');
    else if (w === 'haru') s += c(0, .6, 5.8, SK.haru) + p('M-6.6.4C-7.4-5-4.4-8.4 0-8.4S7.4-5 6.6.4C5.6-1.8 4-3 2.2-3.2L1-4.8 0-3.1C-2.6-3-5-1.8-6.6.4z', '#22252a') + c(-2.2, 1.4, 2, 'none', 'stroke="#22252a" stroke-width=".8"') + c(2.2, 1.4, 2, 'none', 'stroke="#22252a" stroke-width=".8"') + c(-2.2, 1.5, .7, K) + c(2.2, 1.5, .7, K) + l('M-1.2 4.4q1.4.8 2.8-.4', '#8a4b36', .9);
    else if (w === 'clerk') s += c(0, 1, 5.7, SK.clerk) + p('M-6-2.4C-5.4-6.4-3.2-8.4 0-8.4s5.4 2 6 6z', '#2f7d4f') + r(-7, -2.8, 14, 1.8, '#245f3c', .9) + l('M-3 1.6q1-1 2 0M1 1.6q1-1 2 0', K, .9) + l('M-1.6 4q1.6 1.4 3.2 0', '#a5523a', .9);
    else if (w === 'fuku') s += p('M-7.4-2.4-6.6-9-1.8-5.4zM7.4-2.4 6.6-9 1.8-5.4z', '#fff') + p('M-6-3.8-5.6-7.2-3.2-5.4zM6-3.8 5.6-7.2 3.2-5.4z', '#f6a5b5') + '<ellipse cx="0" cy="1" rx="8" ry="6.8" fill="#fff"/>' + l('M-4.2 1q1.2-1.4 2.4 0M1.8 1q1.2-1.4 2.4 0', K, 1) + c(0, 2.6, .8, '#e57373') + l('M-1.4 4q.7.7 1.4 0 .7.7 1.4 0', K, .7) + l('M-5.4 6.6q5.4 2.2 10.8 0', '#d64541', 1.8) + c(0, 7.9, 1.4, '#ffc220');
    return s + '</g>';
  }
  function sun(x, y, q) { for (var i = 0, s = ''; i < 12; i++) s += '<ellipse cx="' + x + '" cy="' + (y - q * .72) + '" rx="' + q * .2 + '" ry="' + q * .36 + '" fill="#ffc220" transform="rotate(' + i * 30 + ' ' + x + ' ' + y + ')"/>'; return s + c(x, y, q * .5, '#8a4f1c') + c(x, y, q * .32, '#a9652a'); }
  function block(x, y, s, f, q) { q = q || 25; return r(x, y, q, q, f, q * .18) + r(x + 2, y + 2, q - 4, q * .16, '#fff', q * .08, 'opacity=".34"') + t(x + q / 2, y + q * .76, s, q * .62, f === '#f0a912' ? '#1c2447' : '#fff'); }
  function svg(vb, s, cls) { return '<svg class="' + cls + '" viewBox="' + vb + '" aria-hidden="true" focusable="false">' + s + '</svg>'; }

  /* ---------- 外觀 170×106(軌道面在 y=104)---------- */
  var BOOK = ['#e2483d', '#f2b41f', '#2f7fd6', '#fff3da', '#8a4fd0', '#f07f22', '#1f9e8f', '#e0558f'];
  var OUT = {
    cargo: function () {
      for (var x = 33, rib = ''; x < 150; x += 21) rib += l('M' + x + ' 65v18', '#d08c06', 3.4);
      return block(19, 31, 'あ', '#e2483d') + block(46, 31, 'い', '#2f7fd6') + block(73, 31, 'う', '#2a9558') + block(100, 31, 'え', '#dd640f') + block(127, 31, 'お', '#8a4fd0') +
        block(33, 5, 'き', '#e0558f') + block(59, 5, 'ゃ', '#1f8fa8') + '<g transform="rotate(9 113 18)">' + block(101, 5, 'ん', '#f0a912') + '</g>' +
        p('M7 55h156l-5 31H12z', '#f6b820') + rib + r(5, 53, 160, 7, '#ffd766', 3.5) + under();
    },
    meter: function () {
      for (var i = 0, tk = ''; i < 12; i++) tk += '<path d="M85 36.5v3.4" stroke="' + K + '" stroke-width="' + (i % 3 ? 1.1 : 2) + '" transform="rotate(' + i * 30 + ' 85 55)"/>';
      return r(29, 7, 34, 12, W, 6) + c(37, 13, 3.4, '#ff5b4d') + c(46, 13, 3.4, '#ffc63a') + c(55, 13, 3.4, '#49d183') + r(16, 18, 138, 9, '#ffb877', 4.5) +
        r(8, 25, 154, 61, '#ee7a1c', 11) + r(8, 74, 154, 5, '#ffd9b5') +
        r(17, 36, 42, 19, K, 4) + t(38, 50.5, '¥850', 13, '#ffcf5c') + c(23, 64, 3, '#ffd9b5') + c(33, 64, 3, '#ffd9b5') + c(43, 64, 3, '#fff') + c(53, 64, 3, '#ffd9b5') +
        c(85, 55, 23, '#fff') + c(85, 55, 23, 'none', 'stroke="' + K + '" stroke-width="3"') + tk + l('M85 55V43M85 55l9 5', K, 3) + c(85, 55, 2.6, '#e2483d') +
        p('M113 64a19 19 0 0 1 38 0z', '#fff') + p('M113 64a19 19 0 0 1 38 0', 'none', 'stroke="' + K + '" stroke-width="2.6"') + p('M139 48a19 19 0 0 1 11 13l-6 1a12 12 0 0 0-8-9z', '#ff8a6b') + l('M132 63l-7-11', '#e2483d', 2.4) + c(132, 63, 2.8, K) + under();
    },
    dining: function () {
      function win(x, in_) { return p('M' + x + ' 65V46a13 13 0 0 1 26 0v19z', 'var(--win)') + in_ + p('M' + x + ' 65V46a13 13 0 0 1 26 0v19z', 'none', 'stroke="#ffeccb" stroke-width="3"'); }
      return '<g class="puf">' + c(124, 7, 4, '#fff', 'opacity=".9"') + c(131, 3, 3, '#fff', 'opacity=".7"') + '</g>' + r(116, 9, 11, 12, '#8d2335', 2) + r(114, 8, 15, 4, '#6d1828', 2) +
        p('M11 28c0-8 6-12 14-12h120c8 0 14 4 14 12z', '#ffe2b4') + r(8, 26, 154, 60, '#cb3148', 7) + r(8, 72, 154, 4, '#ffc95e') +
        win(18, head('clerk', 31, 53, 1.15) + p('M20 65q11-7 22 0z', '#2f7d4f')) + win(53, head('natsu', 66, 53, 1.15) + p('M56 65q10-7 20 0z', '#ffb400')) +
        win(88, p('M95 65v-9h11v5a4 4 0 0 1-4 4z', '#fff') + l('M106 57.5q4.5 0 3.6 3-1 2.4-4 2', '#fff', 1.8) + l('M98 53q-1.5-2 0-4M102.5 53q-1.5-2 0-4', '#fff', 1.4)) +
        r(125, 38, 24, 46, '#a11f36', 4) + c(137, 51, 7, 'var(--win)') + c(137, 51, 7, 'none', 'stroke="#ffeccb" stroke-width="2.4"') + c(144, 66, 1.7, '#ffc95e') + under();
    },
    books: function () {
      for (var i = 0, x = 20, s = ''; x < 146; i++) { var w = [7, 9, 6, 8][i % 4], h = [27, 23, 29, 25, 21][i % 5]; s += '<g' + (i === 9 ? ' transform="rotate(10 ' + x + ' 74)"' : '') + '>' + r(x, 74 - h, w, h, BOOK[i % 8], 1) + r(x + 1.4, 74 - h + 4, w - 2.8, 2, '#fff', 0, 'opacity=".55"') + '</g>'; x += w + (i === 9 ? 7 : 1); }
      return p('M6 31C34 12 66 14 85 25 104 14 136 12 164 31v6C136 20 106 21 85 32 64 21 34 20 6 37z', '#fffaf0') + l('M20 26C42 16 64 18 80 26M150 26C128 16 106 18 90 26', '#d8cdb6', 1.3) + l('M85 25v8', '#c8bb9e', 1.6) +
        p('M8 36C36 21 66 22 85 32c19-10 49-11 77 4v44a6 6 0 0 1-6 6H14a6 6 0 0 1-6-6z', '#238251') + r(16, 41, 134, 35, 'var(--win)', 4) + s + r(16, 41, 134, 35, 'none', 4, 'stroke="#d5efdc" stroke-width="2.6"') + r(16, 73, 134, 3.4, '#d5efdc', 1.5) + under();
    },
    sleeper: function () {
      return t(120, 15, 'z', 11, 'var(--zz)') + t(130, 9, 'z', 8, 'var(--zz)') +
        p('M8 34a16 16 0 0 1 16-16h122a16 16 0 0 1 16 16v46a6 6 0 0 1-6 6H14a6 6 0 0 1-6-6z', '#423fae') + p('M8 34a16 16 0 0 1 16-16h122a16 16 0 0 1 16 16v2H8z', '#6a67db') +
        [[24, 80], [112, 42], [120, 78], [154, 46], [14, 46]].map(function (a) { return p('M' + a[0] + ' ' + (a[1] - 2.6) + 'l.8 1.8 1.8.8-1.8.8-.8 1.8-.8-1.8-1.8-.8 1.8-.8z', '#ffd766'); }).join('') +
        r(20, 41, 84, 36, 'var(--winz)', 13) +
        r(26, 60, 24, 11, '#fff', 5.5) + head('fuku', 44, 61, 1.2) + p('M54 77V69q0-9 9-9h22q17 0 18 7-2 10-11 10z', '#ff7fae') + l('M63 65h28M61 70h34', '#ffb3cf', 1.8) + r(20, 41, 84, 36, 'none', 13, 'stroke="#c9c7ff" stroke-width="2.8"') +
        c(134, 55, 13.5, 'var(--winz)') + p('M137 46.500a9 9 0 1 0 6 12.5 7 7 0 1 1-6-12.500z', '#ffe08a') + c(134, 55, 13.5, 'none', 'stroke="#c9c7ff" stroke-width="2.8"') + under();
    },
    poster: function () {
      function lamp(x) { return l('M' + x + ' 24V12q0-5 6-5', '#8f2456', 2.6) + p('M' + (x + 4) + ' 3h10l3 8H' + (x + 1) + 'z', '#ffd766'); }
      return lamp(28) + lamp(72) + lamp(116) + r(8, 32, 154, 54, '#e04c8b', 8) + r(17, 22, 136, 52, '#8f2456', 5) + r(20, 25, 130, 46, '#fff', 3) +
        t(69, 56, 'これ、', 22, K) + t(115, 45, 'くだ', 14, '#e04c8b') + t(115, 62, 'さい!', 14, '#e04c8b') + l('M30 66h28', '#e04c8b', 2.6) + under();
    },
    luggage: function () {
      function bag(x, y, w, h, f, d) { return l('M' + (x + w * .33) + ' ' + y + 'v-3.500h' + w * .34 + 'v3.5', d, 2) + r(x, y, w, h, f, 3.5) + r(x + w * .18, y, 2.6, h, d) + r(x + w * .72, y, 2.6, h, d); }
      return l('M22 20h42M28 20v-6M58 20v-6', '#6f3d18', 2.6) + p('M24 14q19-9 38 0z', '#1f9e8f') + l('M43 9.500v5', '#fff', 1.4) + r(11, 19, 148, 9, '#7d451c', 4.5) + r(8, 26, 154, 60, '#c07436', 6) +
        r(49, 34, 76, 50, '#4e2a10', 3) + bag(54, 58, 28, 26, '#e2483d', '#9c2820') + bag(85, 50, 18, 34, '#2f7fd6', '#1c4f8d') + bag(105, 64, 17, 20, '#f6b820', '#b37d06') + bag(57, 43, 21, 12, '#fff3da', '#b99a62') +
        '<g transform="rotate(-10 96 66)">' + l('M92 53l2 5', '#fff', 1.4) + p('M87 58h14v13a2 2 0 0 1-2 2H89a2 2 0 0 1-2-2z', '#fff') + t(94, 69, '語', 9, '#e2483d') + '</g>' +
        r(127, 34, 30, 50, '#a45f28', 3) + l('M127 34l30 50M157 34l-30 50', '#c07436', 2.4) + r(127, 34, 30, 50, 'none', 3, 'stroke="#7d451c" stroke-width="2"') +
        r(17, 38, 24, 20, 'var(--win)', 4) + r(17, 38, 24, 20, 'none', 4, 'stroke="#ffe2bd" stroke-width="2.4"') + l('M17 66h24M17 73h24', '#ffe2bd', 2) + under();
    },
    deck: function () {
      return p('M24 42c0-18 12-28 30-28h36c18 0 30 10 30 28z', 'var(--win)') + p('M24 42c0-18 12-28 30-28h36c18 0 30 10 30 28z', 'none', 'stroke="#2487c7" stroke-width="3"') + l('M56 15v26M88 15v26', '#2487c7', 2.4) + head('natsu', 72, 35, 1.05) +
        p('M8 46a7 7 0 0 1 7-7h112a7 7 0 0 1 7 7v40H14a6 6 0 0 1-6-6z', '#eaf4fb') + r(8, 62, 126, 11, '#2f9ad8') + r(17, 46, 22, 12, 'var(--win)', 5) + r(45, 46, 22, 12, 'var(--win)', 5) + r(73, 46, 22, 12, 'var(--win)', 5) + [17, 45, 73].map(function (x) { return r(x, 46, 22, 12, 'none', 5, 'stroke="#2487c7" stroke-width="2"'); }).join('') +
        r(104, 46, 21, 40, '#2487c7', 3) + r(108, 50, 13, 13, 'var(--win)', 2.5) +
        r(134, 80, 26, 6, '#2487c7') + head('haru', 146, 53, 1.05) + p('M138 80V68q0-7 8-7t8 7v12z', '#2f5fa8') + l('M151 55h6', K, 3.4) + l('M134 66h28M139 66v16M147.5 66v16M156 66v16M162 66v18', '#1b6da3', 2.2) +
        l('M-2 88h14', W, 4) + r(13, 84, 148, 6, W, 3) + [34, 56, 114, 136].map(function (x) { return wheel(x, 95.5, 8); }).join('');
    }
  };
  /* 車頭(往左開):自己設計的小蒸汽車頭,車頭標誌是小夏的向日葵 */
  function loco() {
    return '<g class="smk">' + c(53, 13, 7, 'var(--smk)') + c(66, 7, 5, 'var(--smk)') + c(77, 9, 3.4, 'var(--smk)') + '</g>' +
      p('M46 42l-3-17h18l-3 17z', W) + r(40, 21, 24, 6, '#ffc63a', 3) + p('M74 42v-5a8 8 0 0 1 16 0v5z', '#ffc63a') +
      r(24, 40, 90, 34, '#2058b8', 15) + r(24, 52, 90, 6, '#ffc63a') + r(66, 40, 4, 34, '#173f86') + r(92, 40, 4, 34, '#173f86') +
      r(108, 24, 50, 62, '#2058b8', 5) + r(102, 15, 62, 10, '#ffc63a', 5) + r(117, 33, 32, 24, 'var(--win)', 4) + head('natsu', 133, 47, 1.35) + r(117, 33, 32, 24, 'none', 4, 'stroke="#ffe9b0" stroke-width="2.6"') + r(108, 66, 50, 5, '#ffc63a') +
      r(18, 72, 142, 13, '#173f86', 4) + p('M20 82 6 101h26z', '#ffc63a') + l('M15 95l9-10M23 99l3-14', '#c48a0c', 1.8) +
      sun(27, 57, 17) + l('M158 88h14', W, 4) + wheel(48, 93, 10.5) + wheel(75, 93, 10.5) + wheel(102, 93, 10.5) + l('M48 95h54', '#ffe9b0', 3) + wheel(138, 95.5, 8);
  }
  /* 今天的練習:車頭後面接十節小車廂,做完一成接一節(顏色照各車廂) */
  var LIV = ['#f6b820', '#ee7a1c', '#cb3148', '#238251', '#423fae', '#e04c8b', '#c07436', '#2f9ad8', '#8a4fd0', '#1f8fa8'];
  function mini(x, f, on, i) {
    var a = 'transform="translate(' + x + ' 0)"';
    if (!on) return '<g ' + a + '><rect x="2" y="20" width="23" height="18" rx="4" fill="none" stroke="var(--rail2)" stroke-width="1.5" stroke-dasharray="3.2 2.8"/></g>';
    return '<g ' + a + '><g class="mc" style="animation-delay:' + i * .05 + 's">' + r(2, 20, 23, 18, f, 4) + r(2, 32, 23, 2.4, '#fff', 0, 'opacity=".5"') + r(5.5, 24, 6.5, 6, 'var(--win)', 1.8) + r(15, 24, 6.5, 6, 'var(--win)', 1.8) + l('M24.5 38h3.5', W, 2) + c(8, 40.5, 3.2, W) + c(19, 40.5, 3.2, W) + '</g></g>';
  }
  function train(rate) {
    var n = Math.max(0, Math.min(10, Math.floor(rate * 10 + 1e-6))), s = '';
    for (var i = 0; i < 10; i++) s += mini(74 + i * 27.4, LIV[i], i < n, i);
    return svg('0 0 350 47', l('M0 45h350', 'var(--rail)', 2) + '<g transform="translate(0 -1) scale(.435)">' + loco() + '</g>' + s, 'ctrain');
  }

  /* ---------- 窗外的風景(三層,速度不同;火車往左開,風景往右跑)---------- */
  function tree(x, y, k, f) { return '<g transform="translate(' + x + ' ' + y + ') scale(' + (k || 1) + ')">' + r(-1.4, -6, 2.8, 8, '#7a5230') + c(0, -11, 7, f || 'var(--h3)') + c(-4.5, -7, 4.6, f || 'var(--h3)') + c(4.5, -7, 4.6, f || 'var(--h3)') + '</g>'; }
  function house(x, y, k, f) { return '<g transform="translate(' + x + ' ' + y + ') scale(' + (k || 1) + ')">' + r(-9, -10, 18, 11, 'var(--hs)') + p('M-12-9.5 0-18 12-9.500z', f || '#d9533f') + r(-5.5, -6.5, 4.5, 4.5, 'var(--hw)') + r(2, -6.5, 4.5, 7.5, '#8a5a3a') + '</g>'; }
  function two(s) { return '<g transform="translate(-390 0)">' + s + '</g>' + s; }
  function land(hz) {   /* hz:地平線的高度 */
    var far = p('M0 ' + hz + 'v-10q28-24 58-10t52-4q34-24 70-6t62 4q38-18 74-4t74 20v' + 10 + 'z', 'var(--h1)');
    var sea = r(-390, hz, 780, 60, 'var(--sea)');
    var mid = l('M24 ' + (hz + 7) + 'h26M120 ' + (hz + 11) + 'h34M236 ' + (hz + 6) + 'h20M300 ' + (hz + 12) + 'h30', 'var(--sea2)', 1.8) + p('M168 ' + (hz + 4) + 'l9 0-2.5 4h-9zM172 ' + (hz + 3) + 'v-11l7 10z', '#fff') +
      p('M0 ' + (hz + 26) + 'q46-22 92-12t74 10q48-16 96-8t64 6q36-10 64 4v44H0z', 'var(--h2)') + house(64, hz + 18, .9) + house(88, hz + 19, .75, '#e0a02c') + tree(112, hz + 23, .8) + tree(230, hz + 20, .95) + tree(248, hz + 21, .7) + house(284, hz + 20, .85, '#4a78c8') + tree(334, hz + 24, .85);
    var near = p('M0 ' + (hz + 42) + 'q24-12 52-5t56 1q30-11 62-2t60 0q34-10 66 0t94 6v30H0z', 'var(--h3)') + [58, 188, 318].map(function (x) { return l('M' + x + ' ' + (hz + 44) + 'v-46M' + (x - 9) + ' ' + (hz + 4) + 'h18', 'var(--pole)', 2.4); }).join('') + l('M-72 ' + (hz + 4) + 'q65 10 130 0t130 0 130 0 72 5', 'var(--pole)', .8);
    return r(0, -20, 390, 240, 'url(#skG)') + c(306, hz - 34, 11, 'var(--sunc)') + '<g class="stars">' + [[22, 8], [64, 20], [118, 6], [160, 24], [206, 10], [248, 18], [352, 8], [372, 26], [90, 32], [186, 38]].map(function (a) { return c(a[0], a[1], .9, '#fff'); }).join('') + '</g>' +
      '<g class="mv m1">' + two(far) + '</g>' + sea + '<g class="mv m2">' + two(mid) + '</g><g class="mv m3">' + two(near) + '</g>';
  }
  var SKY = '<linearGradient id="skG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--sky1)"/><stop offset=".62" style="stop-color:var(--sky2)"/></linearGradient>';
  function glass(shapes, hz, frame, w) { return '<defs>' + SKY + '<clipPath id="wnC">' + shapes.map(function (d) { return '<path d="' + d + '"/>'; }).join('') + '</clipPath></defs><g clip-path="url(#wnC)">' + land(hz) + '</g>' + shapes.map(function (d) { return p(d, 'none', 'stroke="' + frame + '" stroke-width="' + (w || 4) + '"'); }).join(''); }
  function box(x, y, w, h, q) { return 'M' + (x + q) + ' ' + y + 'h' + (w - 2 * q) + 'a' + q + ' ' + q + ' 0 0 1 ' + q + ' ' + q + 'v' + (h - 2 * q) + 'a' + q + ' ' + q + ' 0 0 1-' + q + ' ' + q + 'H' + (x + q) + 'a' + q + ' ' + q + ' 0 0 1-' + q + '-' + q + 'V' + (y + q) + 'a' + q + ' ' + q + ' 0 0 1 ' + q + '-' + q + 'z'; }
  function arch(x, y, w, h) { var q = w / 2; return 'M' + x + ' ' + (y + h) + 'V' + (y + q) + 'a' + q + ' ' + q + ' 0 0 1 ' + w + ' 0v' + (h - q) + 'z'; }
  function plant(x, y) { return p('M' + (x - 6) + ' ' + (y - 9) + 'h12l-2 9h-8z', '#fff') + l('M' + x + ' ' + (y - 9) + 'q-1-9-7-12M' + x + ' ' + (y - 9) + 'q0-10 1-15M' + x + ' ' + (y - 9) + 'q1-8 7-11', '#2f9e5b', 2.6); }

  /* ---------- 內裝 390×108:每一頁頁首。牆面的顏色由 rail.css 的 --wall 決定 ---------- */
  var IN = {
    cargo: function () {   /* 五十音:貨車,拉門打開,假名積木堆得滿滿的 */
      for (var x = 8, rib = ''; x < 390; x += 16) if (x < 92 || x > 300) rib += l('M' + x + ' 0v100', 'var(--wall2)', 3);
      return rib + glass([box(98, 4, 196, 92, 5)], 46, '#fff3cf', 5) + r(-10, 0, 410, 5, 'var(--wall2)') + r(-10, 98, 410, 12, 'var(--floor)') +
        block(10, 72, 'さ', '#e2483d', 27) + block(38, 72, 'し', '#2f7fd6', 27) + block(66, 72, 'す', '#2a9558', 27) + block(22, 44, 'せ', '#8a4fd0', 27) + '<g transform="rotate(-8 63 58)">' + block(51, 43, 'そ', '#dd640f', 27) + '</g>' +
        block(300, 72, 'た', '#e0558f', 27) + block(328, 72, 'ち', '#1f8fa8', 27) + block(356, 72, 'つ', '#e2483d', 27) + block(342, 44, 'っ', '#2f7fd6', 27) +
        '<g class="swg" style="transform-origin:196px 0px">' + l('M196 0v34', K, 2) + l('M196 34q7 0 7 6t-7 6-6-4', K, 3) + block(183, 47, 'ん', '#f0a912', 26) + '</g>' + '<g transform="translate(262 77)">' + head('fuku', 0, 0, 2) + p('M-13 21q0-14 13-14t13 14z', '#fff') + '</g>';
    },
    dining: function () {   /* 角色扮演:食堂車 */
      function cur(x) { return p('M' + x + ' 12q4 34-3 62h13q9-30 7-62z', '#fff0d2') + l('M' + (x + 6) + ' 12q3 34-2 62', '#f3cf94', 1.6); }
      return r(-10, 0, 410, 6, 'var(--wall2)') + glass([arch(24, 14, 78, 62), arch(122, 14, 78, 62), arch(220, 14, 78, 62)], 46, '#ffeccb', 5) + r(-10, 82, 410, 30, 'var(--floor)') + r(-10, 82, 410, 3, '#ffc95e') +
        l('M112 8v14M210 8v14', '#ffc95e', 2.4) + p('M102 30q0-9 10-9t10 9zM200 30q0-9 10-9t10 9z', '#ffc95e') + p('M104 31h16l12 26H92zM202 31h16l12 26h-40z', '#ffe9a8', 'class="glow"') +
        head('natsu', 62, 60, 2.5) + p('M40 96q0-19 22-19t22 19z', '#ffb400') + p('M88 86h108l8 24H80z', '#fff') + p('M88 86h108l2 6H86z', '#e9e4f3') +
        p('M112 72h22v8a7 7 0 0 1-7 7h-8a7 7 0 0 1-7-7z', '#fff', 'stroke="#d9d3ea" stroke-width="1"') + l('M134 75q7 0 6 5t-7 4', '#d9d3ea', 2) + r(112, 72, 22, 3, '#8a4f2a', 1) + '<g class="puf">' + l('M119 68q-3-4 0-7M127 68q-3-4 0-7', '#fff', 2) + '</g>' +
        p('M156 87l3-13h18l3 13z', '#ffd766') + p('M158.5 76h19l-.6-3h-17.800z', '#8a4f1c') + c(168, 71, 2.6, '#e2483d') +
        head('clerk', 330, 40, 2.7) + p('M306 108V80q0-18 24-18t24 18v28z', '#2f7d4f') + p('M320 64h20v44h-20z', '#fff') + p('M330 66l-6-3v7zM330 66l6-3v7z', '#e2483d') + l('M352 84l14-8', '#f6d5bc', 6) + r(352, 70, 32, 4, '#c9d2e4', 2) + p('M360 70a8 8 0 0 1 16 0z', '#fff') + c(368, 61, 1.8, '#c9d2e4');
    },
    sleeper: function () {   /* 旅行日記:寢台車,車窗外永遠是晚上 */
      return '<g class="nite">' + glass([box(92, 8, 178, 66, 22)], 44, '#c9c7ff', 5) + '</g>' + p('M86 0h22q10 44-10 82H84z', '#ff8fb8') + p('M276 0h-22q-10 44 10 82h14z', '#ff8fb8') + l('M95 0q8 42-5 80M267 0q-8 42 5 80', '#e2608f', 1.8) + r(80, 0, 202, 5, '#ffd766', 2.5) +
        r(-10, 98, 410, 12, 'var(--floor)') + r(0, 84, 116, 16, '#2c2a86', 3) + p('M0 88V70q0-7 7-7h96q12 0 12 13v12z', '#fff') + r(6, 54, 42, 18, '#ffe9f1', 8) + head('fuku', 35, 58, 2.2) + p('M46 88V72q0-11 12-11h45q13 0 13 13v14z', '#5b58d6') + l('M58 69h42M54 78h56', '#8f8cf0', 2.4) + t(62, 38, 'z', 15, '#fff', 'class="zz"') + t(74, 25, 'z', 11, '#fff', 'class="zz z2"') +
        r(288, 74, 102, 6, '#8a5a3a', 2) + l('M298 80v20M380 80v20', '#8a5a3a', 5) + p('M306 74l22-6 22 6-22 1.500z', '#fff') + p('M306 72q11-8 22-3 11-5 22 3v2q-11-6-22-1-11-5-22 1z', '#fffaf0', 'stroke="#d8cdb6" stroke-width=".8"') + l('M328 69v5', '#c8bb9e', 1.4) + l('M342 71l12-16', '#ffc63a', 3) + l('M342 71l2-3', K, 3) +
        l('M374 74V46q0-7-7-7', '#ffc63a', 2.6) + p('M354 47q2-13 14-11l-3 13z', '#ffc63a') + p('M355 48l10 2-8 24h-38z', '#fff2b8', 'opacity=".5" class="glow"');
    },
    meter: function () {   /* 數字聽力:計器車的駕駛座,鐵軌往眼前跑 */
      var V = 'style="transform-origin:195px 41px;animation-delay:', sl = ''; for (var i = 0; i < 7; i++) sl += '<g class="slp" ' + V + (-i * .4) + 's">' + p('M96 112h198l6 9H90z', '#7a5230') + '</g>';
      var d = box(26, 6, 338, 66, 16), tk = ''; for (i = 0; i < 12; i++) tk += '<path d="M195 60.500v' + (i % 3 ? 3 : 4.5) + '" stroke="' + K + '" stroke-width="' + (i % 3 ? 1.2 : 2.2) + '" transform="rotate(' + i * 30 + ' 195 82)"/>';
      return '<defs>' + SKY + '<clipPath id="wnC"><path d="' + d + '"/></clipPath></defs><g clip-path="url(#wnC)">' + r(0, 0, 390, 90, 'url(#skG)') + c(300, 20, 9, 'var(--sunc)') + cloud(60, 26, .7, 'cl1') +
        p('M0 42V30q40-18 84-4t70 6 60-2 70-8 106 12v8z', 'var(--h1)') + r(0, 41, 390, 50, 'var(--h2)') + p('M0 41h120q-30 12-120 26z', 'var(--sea)') + tree(280, 50, .8) + tree(330, 60, 1.2) + house(250, 47, .7) + tree(92, 62, 1) + p('M193 41h4l110 90H83z', '#b9a98c') + sl + l('M194 41 108 130M196 41 282 130', '#5c6485', 3) + '</g>' + p(d, 'none', 'stroke="#ffe0c2" stroke-width="5"') + l('M140 70l34-38', K, 2.4) + l('M250 70l34-38', K, 2.4) +
        p('M0 76q195-26 390 0v40H0z', 'var(--floor)') + r(34, 78, 84, 24, K, 6) + t(76, 95.5, '¥1,280', 16, '#ffcf5c') + [130, 142, 154].map(function (x, i) { return c(x, 90, 4, ['#ff5b4d', '#ffc63a', '#49d183'][i]); }).join('') +
        c(195, 82, 24, '#fff') + c(195, 82, 24, 'none', 'stroke="' + K + '" stroke-width="3.5"') + tk + l('M195 82V69M195 82l10 6', K, 3) + c(195, 82, 2.8, '#e2483d') +
        p('M236 100a22 22 0 0 1 44 0z', '#fff') + p('M266.5 81.500a22 22 0 0 1 13 14.500l-7 1.500a15 15 0 0 0-9-10z', '#ff8a6b') + p('M236 100a22 22 0 0 1 44 0', 'none', 'stroke="' + K + '" stroke-width="3"') + '<g class="ndl" style="transform-origin:258px 100px">' + l('M258 100l-8-14', '#e2483d', 2.6) + '</g>' + c(258, 100, 3, K) +
        r(298, 92, 26, 7, K, 3.5) + l('M311 92V76', '#c9d2e4', 4) + c(311, 74, 6, '#e2483d') + r(332, 92, 26, 7, K, 3.5) + l('M345 92l8-14', '#c9d2e4', 4) + c(354, 76, 6, '#ffc63a');
    },
    books: function () {   /* 漢字小卡:圖書車 */
      function row(x, y, n, o) { for (var i = 0, s = ''; i < n; i++) { var w = [9, 12, 8, 11, 10][(i + o) % 5], h = [30, 26, 33, 28, 24, 31][(i + o) % 6]; s += r(x, y - h, w, h, BOOK[(i * 3 + o) % 8], 1.5) + r(x + 2, y - h + 5, w - 4, 2.4, '#fff', 0, 'opacity=".55"'); x += w + 1; } return s; }
      return r(0, 0, 116, 100, 'var(--wall2)') + r(274, 0, 116, 100, 'var(--wall2)') + row(4, 44, 10, 0) + row(4, 92, 10, 3) + row(280, 44, 10, 5) + row(280, 92, 10, 1) + [44, 92].map(function (y) { return r(-6, y, 122, 5, '#d9b98a') + r(274, y, 122, 5, '#d9b98a'); }).join('') +
        glass([arch(134, 8, 122, 76)], 48, '#d5efdc', 5) + l('M195 8v76M134 58h122', '#d5efdc', 2.4) + r(-10, 97, 410, 14, 'var(--floor)') + r(124, 84, 142, 6, '#d9b98a', 3) + r(140, 76, 34, 8, '#e2483d', 2) + r(144, 69, 28, 7, '#2f7fd6', 2) + r(142, 62, 30, 7, '#ffd766', 2) + head('fuku', 222, 66, 1.9) + p('M209 84q0-12 13-12t13 12z', '#fff') +
        l('M286 100 312 2M306 100 332 2', '#f1d9ae', 4) + l('M289 88h20M294 70h20M299 52h20M304 34h20M308 17h20', '#f1d9ae', 3);
    },
    poster: function () {   /* 出示卡:海報車,車廂廣告是大字日文 */
      function ad(x, a, b, f, i) { return '<g class="swg" style="transform-origin:' + (x + 34) + 'px 0px;animation-delay:' + (-i * .7) + 's">' + l('M' + (x + 12) + ' 2v8M' + (x + 56) + ' 2v8', '#fff', 1.6) + r(x, 9, 68, 46, '#fff', 3) + r(x, 9, 68, 8, f, 3) + r(x, 13, 68, 4, f) + t(x + 34, b ? 33 : 41, a, b ? 13 : 16, K) + (b ? t(x + 34, 48, b, 13, f) : '') + '</g>'; }
      function strap(x, i) { return '<g class="swg" style="transform-origin:' + x + 'px 0px;animation-delay:' + (-i * .5) + 's">' + l('M' + x + ' 2v34', '#ffd3e4', 4) + c(x, 45, 9, 'none', 'stroke="#fff" stroke-width="4"') + '</g>'; }
      return glass([box(14, 26, 108, 58, 10), box(141, 26, 108, 58, 10), box(268, 26, 108, 58, 10)], 56, '#ffd3e4', 4) + r(-10, 0, 410, 5, '#ffd3e4') + ad(34, 'すみ', 'ません', '#e04c8b', 0) + ad(161, 'これを', 'ください', '#2f7fd6', 1) + ad(288, 'いくら', 'ですか', '#c95f0b', 2) + strap(131, 1) + strap(258, 2) + strap(4, 3) + strap(386, 0) +
        r(-10, 92, 410, 20, 'var(--floor)') + p('M-4 96V90q0-6 8-6h382q8 0 8 6v6z', '#8f2456');
    },
    luggage: function () {   /* 錯題本、單字本:行李車 */
      function bag(x, y, w, h, f, d, tg) { return l('M' + (x + w * .36) + ' ' + y + 'v-5h' + w * .28 + 'v5', d, 3) + r(x, y, w, h, f, 5) + r(x + w * .16, y, 4, h, d) + r(x + w * .84 - 4, y, 4, h, d) + (tg ? '<g transform="rotate(-8 ' + (x + w / 2) + ' ' + (y + h / 2) + ')">' + r(x + w / 2 - 10, y + h / 2 - 9, 20, 18, '#fff', 3) + t(x + w / 2, y + h / 2 + 5.5, tg, 14, f === '#fff3da' ? '#a34c08' : f) + '</g>' : ''); }
      return glass([box(148, 10, 94, 50, 12)], 38, '#ffe2bd', 5) + r(-6, 42, 132, 6, 'var(--wall2)') + r(264, 42, 132, 6, 'var(--wall2)') + l('M20 48v8M106 48v8M284 48v8M370 48v8', 'var(--wall2)', 4) +
        bag(12, 14, 44, 28, '#2f7fd6', '#1c4f8d') + bag(62, 20, 34, 22, '#f6b820', '#b37d06') + p('M100 42q0-14 13-14t13 14z', '#fff3da') + r(97, 39, 32, 3.5, '#e2c793', 1.7) + bag(276, 12, 36, 30, '#2a9558', '#175c35') + bag(318, 18, 52, 24, '#e04c8b', '#96285a') +
        r(-10, 98, 410, 12, 'var(--floor)') + bag(16, 60, 50, 39, '#e2483d', '#9c2820', '語') + bag(74, 68, 38, 31, '#fff3da', '#c9a76a', '字') + bag(286, 58, 42, 41, '#8a4fd0', '#5a2f8f', '錯') + bag(336, 66, 40, 33, '#1f8fa8', '#12596a', '?') +
        head('natsu', 196, 70, 2.3) + p('M176 100q0-16 20-16t20 16z', '#ffb400') + l('M180 98l-14-6', '#f9d6bb', 6) + bag(128, 78, 36, 21, '#ee7a1c', '#a34c08');
    },
    deck: function () {   /* 學習紀錄:展望車,回頭看走過的鐵軌 */
      var d = 'M12 86V40Q12 6 60 6h270q48 0 48 34v46z', sl = ''; for (var i = 0; i < 7; i++) sl += '<g class="slp rev" style="transform-origin:195px 47px;animation-delay:' + (-i * .5) + 's">' + p('M140 90h110l4 6H136z', '#7a5230') + '</g>';
      return '<defs>' + SKY + '<clipPath id="wnC"><path d="' + d + '"/></clipPath></defs><g clip-path="url(#wnC)">' + r(0, 0, 390, 100, 'url(#skG)') + c(296, 24, 10, 'var(--sunc)') + cloud(70, 34, .8, 'cl1') + cloud(236, 26, .6, 'cl2') + '<g class="stars">' + [[40, 26], [120, 14], [210, 18], [340, 32]].map(function (a) { return c(a[0], a[1], 1, '#fff'); }).join('') + '</g>' + p('M0 48V34q40-20 86-4t84 2 66-4 74-6 80 14v12z', 'var(--h1)') + r(0, 47, 390, 50, 'var(--sea)') + l('M40 56h40M300 58h44M330 68h30M20 70h30', 'var(--sea2)', 2) + p('M194 47h2l90 50H104z', 'var(--h2)') + p('M194 47h2l64 48H130z', '#b9a98c') + sl + l('M194.5 47 146 96M195.5 47 244 96', '#5c6485', 2.6) + house(228, 60, .5) + tree(168, 62, .5) + tree(256, 72, .9) + tree(128, 74, .9) + '</g>' +
        l('M102 7v80M288 7v80M12 44h90M288 44h90', '#e3f3fc', 4) + p(d, 'none', 'stroke="#e3f3fc" stroke-width="6"') + r(-10, 86, 410, 26, 'var(--floor)') + r(-10, 84, 410, 5, '#e3f3fc') +
        head('haru', 62, 62, 2.3) + p('M40 90q0-14 22-14t22 14z', '#2f5fa8') + l('M80 66h12', K, 7) + l('M64 82l14-12', '#f3d1b4', 6) + head('natsu', 326, 62, 2.3) + p('M304 90q0-14 22-14t22 14z', '#ffb400');
    },
    depot: function () {   /* 出處與授權:車庫,把零件一個一個攤開來看 */
      function gear(x, y, q, f) { for (var i = 0, s = ''; i < 8; i++) s += '<rect x="' + (x - q * .17) + '" y="' + (y - q * 1.24) + '" width="' + q * .34 + '" height="' + q * .4 + '" rx="1" fill="' + f + '" transform="rotate(' + i * 45 + ' ' + x + ' ' + y + ')"/>'; return '<g class="whl" style="transform-origin:' + x + 'px ' + y + 'px">' + s + c(x, y, q, f) + c(x, y, q * .42, 'var(--wall)') + '</g>'; }
      return glass([box(16, 8, 92, 44, 6), box(282, 8, 92, 44, 6)], 34, '#dfe5f1', 4) + p('M118 100V44q0-34 77-34t77 34v56z', 'var(--wall2)') + p('M118 100V44q0-34 77-34t77 34v56', 'none', 'stroke="#dfe5f1" stroke-width="4"') + '<g transform="translate(122 2) scale(.9)">' + loco() + '</g>' + r(-10, 98, 410, 12, 'var(--floor)') +
        gear(44, 76, 15, '#ffc63a') + gear(73, 88, 9, '#ff8a6b') + r(292, 74, 60, 25, '#e2483d', 4) + l('M310 74v-7h24v7', '#9c2820', 4) + r(292, 82, 60, 4, '#9c2820') + l('M362 98l12-30', '#c9d2e4', 5) + p('M368 66l4-9 5 2-2 5 4 1.5 2-5 4 2-4 9z', '#c9d2e4');
    },
    /* 課程的地方(下車):第 1 課 超商 */
    konbini: function () {
      return '<defs>' + SKY + '</defs>' + r(0, -20, 390, 140, 'url(#skG)') + '<g class="stars">' + [[20, 14], [44, 34], [350, 12], [372, 40], [330, 28]].map(function (a) { return c(a[0], a[1], 1.1, '#fff'); }).join('') + '</g>' + c(352, 24, 11, 'var(--sunc)') + cloud(18, 24, .7, 'cl1') + p('M0 74q40-26 90-14t100-6 100 2 100 8v30H0z', 'var(--h1)') + p('M0 84q60-14 130-8t140-4 120 8v24H0z', 'var(--h2)') +
        r(74, 20, 232, 76, '#fffaf0', 4) + r(68, 16, 244, 21, '#ffc63a', 4) + r(68, 31, 244, 4, '#ee7a1c') + sun(92, 26, 11) + t(196, 31, 'コンビニ', 15, K, 'letter-spacing="3"') + r(82, 42, 214, 54, 'var(--shop)', 2) +
        [90, 136].map(function (x, k) { return r(x, 52, 40, 3, '#d9b98a') + r(x, 68, 40, 3, '#d9b98a') + r(x, 84, 40, 3, '#d9b98a') + [0, 1, 2, 3, 4].map(function (i) { return r(x + 1 + i * 8, 45, 6, 7, BOOK[(i + k) % 8], 1) + r(x + 1 + i * 8, 60, 6, 8, BOOK[(i + 3 + k) % 8], 1) + r(x + 1 + i * 8, 76, 6, 8, BOOK[(i + 5 + k) % 8], 1); }).join(''); }).join('') +
        r(236, 72, 58, 24, '#2f7d4f', 2) + r(234, 69, 62, 4, '#d9b98a', 2) + head('clerk', 266, 55, 1.7) + p('M252 70q0-9 14-9t14 9z', '#2f7d4f') + r(184, 42, 48, 54, 'none', 0, 'stroke="#8d97b8" stroke-width="2.4"') + l('M208 42v54M203 66v10M213 66v10', '#8d97b8', 2.4) + r(82, 42, 214, 54, 'none', 2, 'stroke="#8d97b8" stroke-width="2.4"') +
        r(-10, 94, 410, 20, 'var(--road)') + r(28, 44, 34, 52, '#2f7fd6', 4) + r(32, 49, 26, 22, 'var(--shop)', 2) + [35, 42, 49].map(function (x, i) { return r(x, 53, 5, 8, BOOK[i], 1.5) + r(x, 63, 5, 6, BOOK[i + 4], 1.5); }).join('') + r(36, 82, 18, 8, K, 2) + l('M12 96V34q0-8 8-8', 'var(--pole)', 3) + p('M16 23h14l3 6H13z', '#ffd766') + p('M14 30h20l8 64H4z', '#ffe9a8', 'class="beam lamp"') +
        head('natsu', 332, 66, 1.9) + p('M317 98V88q0-10 15-10t15 10v10z', '#ffb400') + head('haru', 366, 64, 1.9) + p('M351 98V86q0-10 15-10t15 10v12z', '#2f5fa8');
    }
  };
  /* 今天的練習:車頭拉著今天接好的車廂,在海邊跑 */
  function run(rate) {
    var n = Math.max(0, Math.min(10, Math.floor(rate * 10 + 1e-6))), s = ''; for (var i = 0; i < 10; i++) s += '<g transform="translate(' + (88 + i * 29.6) + ' 53) scale(1.08)">' + mini(0, LIV[i], i < n, i) + '</g>';
    return svg('0 0 390 108', '<defs>' + SKY + '</defs>' + land(44) + r(-10, 98, 410, 14, 'var(--floor)') + l('M-10 98.500h410', 'var(--rail)', 2.5) + '<g class="jog"><g transform="translate(8 48) scale(.48)">' + loco() + '</g>' + s + '</g>', 'cscene s-loco');
  }
  /* 入口頁:月台。小夏號停在 1 號月台等人上車 */
  function station() {
    var tie = ''; for (var i = 0; i < 20; i++) tie += r(i * 21 - 6, 189, 11, 5, 'var(--tie)', 1);
    return svg('0 -46 390 256', '<defs>' + SKY + '</defs>' + r(0, -46, 390, 256, 'url(#skG)') + '<g class="stars">' + [[24, -8], [80, 62], [150, 4], [220, 46], [262, -20], [320, 84], [366, 8], [190, 70], [40, 78]].map(function (a, i) { return c(a[0], a[1], i % 2 ? 1 : 1.5, '#fff'); }).join('') + '</g>' + c(330, 44, 27, 'var(--halo)') + c(330, 44, 18, 'var(--sunc)') + cloud(196, 28, .9, 'cl1') + cloud(236, 84, .6, 'cl2') + cloud(20, 74, .5, 'cl2') +
      p('M0 160V126q40-26 84-8t70-10 90 4 74-8 72 16v40z', 'var(--h1)') + p('M0 170v-22q60-20 120-6t110-4 160 8v24z', 'var(--h2)') + tree(22, 156, 1) + house(60, 152, 1) + tree(94, 152, .8) + house(352, 152, 1, '#4a78c8') + tree(322, 154, .9) +
      r(0, 166, 390, 44, 'var(--floor)') + tie + l('M0 190h390', 'var(--rail)', 3) + '<g class="arrive"><g transform="translate(6 86)">' + loco() + '</g><g transform="translate(176 86)">' + OUT.cargo() + '</g><g transform="translate(346 86)">' + OUT.dining() + '</g></g>' + r(0, 200, 390, 10, 'var(--plat)') + r(0, 198, 390, 3, '#ffd766'), 'cview cstn');
  }

  /* ---------- 首頁的風景 390×232:海邊的高架橋,小夏號正在過橋 ---------- */
  function cloud(x, y, k, cls) { return '<g class="' + (cls || '') + '"><g transform="translate(' + x + ' ' + y + ') scale(' + k + ')">' + p('M0 0a9 9 0 0 1 9-9 13 13 0 0 1 25-3 10 10 0 0 1 15 12z', 'var(--cloud)') + '</g></g>'; }
  function view() {
    var ar = 'M-4 196h398v44H-4z'; for (var i = -1; i < 8; i++) ar += 'M' + (i * 56 + 6) + ' 240v-24a22 22 0 0 1 44 0v24z';
    var s = '<defs>' + SKY + '</defs>' + r(0, 0, 390, 232, 'url(#skG)') + '<g class="stars">' + [[18, 60], [44, 30], [150, 18], [186, 60], [214, 26], [262, 14], [286, 66], [352, 20], [376, 84], [120, 78], [236, 88], [80, 100]].map(function (a, i) { return c(a[0], a[1], i % 3 ? 1 : 1.5, '#fff'); }).join('') + '</g>' +
      c(334, 84, 27, 'var(--halo)') + c(334, 84, 18, 'var(--sunc)') + cloud(214, 62, .9, 'cl1') + cloud(266, 112, .62, 'cl2') + cloud(20, 122, .55, 'cl2') +
      p('M0 156V128q34-26 66-8 26-20 58-4 40-30 84-2 34-16 62 2 44-22 74 2 26-10 46 6v32z', 'var(--h1)') + r(0, 152, 390, 84, 'var(--sea)') + l('M60 206h30M206 214h34M300 222h30M150 163h30M206 170h40M262 160h22M120 178h28M286 178h36M214 184h20', 'var(--sea2)', 2) +
      p('M214 160h20l-4 7h-14zM222 158v-18l12 16zM219 158v-12l-7 11z', '#fff') + l('M221 160v-20', '#fff', 1.4) +
      p('M286 176q14-20 40-18 30-6 64 10v44H270q6-26 16-36z', 'var(--h2)') + p('M330 160l3-32h10l3 32z', '#fff') + p('M331.6 146h12.800l.8 8h-14.400zM332.7 134h10.600l.5 5h-11.600z', '#e2483d') + r(332, 121, 12, 8, 'var(--hw)', 1) + p('M330 122l8-7 8 7z', '#e2483d') + p('M332 124l-60-14v26z', '#ffe9a8', 'class="beam"') + tree(366, 172, .9) + tree(300, 178, .8) +
      p('M0 212V150q34-16 70 0t62 30v32z', 'var(--h2)') + house(28, 158, 1) + house(54, 160, .85, '#e0a02c') + house(82, 170, .8, '#4a78c8') + tree(104, 176, .85) + tree(10, 156, .8) + tree(118, 184, .6) +
      p(ar, 'var(--brg)', 'fill-rule="evenodd"') + r(-4, 193, 398, 6, 'var(--brg2)') + l('M0 193h390', 'var(--rail)', 1.6) +
      '<g class="arrive"><g transform="translate(20 159.7) scale(.32)">' + loco() + '</g>' + [0, 1, 2, 3, 4, 5, 6, 7].map(function (i) { return '<g transform="translate(' + (74 + i * 29.5) + ' 145.8) scale(1.08)">' + mini(0, LIV[i], true, i) + '</g>'; }).join('') + '</g>' +
      p('M0 232v-8q20-10 44 0 20-8 40 2t44 0q18-6 34 6zM250 232q16-12 40-6t50-2q26-8 50 0v8z', 'var(--h3)');
    return svg('0 0 390 232', s, 'cview');
  }
  function scene(n) { return svg('0 0 390 108', IN[n](), 'cscene s-' + n); }

  /* ---------- 日記裡貼的小照片 84×84(代號 = jp_diary.js 的 id)---------- */
  function pud(x, y, k) { return '<g transform="translate(' + x + ' ' + y + ') scale(' + (k || 1) + ')">' + '<ellipse cx="0" cy="1" rx="13" ry="2.4" fill="rgba(60,40,20,.22)"/>' + p('M-11 0-8-14H8l3 14q-11 3-22 0z', '#ffd766') + p('M-8.6-11-8-14q8-2.5 16 0l.6 3q-3 2.5-5 .3-3 2.8-6 0-3 2.5-6.2-.3z', '#8a4f1c') + c(0, -16.5, 2.3, '#e2483d') + '</g>'; }
  var PHOTO = {
    d1: function () { return r(0, 0, 84, 84, '#ffe9d2') + r(0, 58, 84, 26, '#e7b88a') + pud(24, 46, .95) + pud(60, 46, .95) + pud(16, 74, 1.05) + pud(42, 72, 1.15) + pud(68, 74, 1.05) + t(42, 20, '×5', 15, '#c02c43'); },
    d2: function () { return r(0, 0, 84, 84, '#cfe8f6') + p('M0 84V70q42-10 84 0v14z', '#9cc3a2') + r(12, 24, 4, 60, '#c02c43') + r(68, 24, 4, 60, '#c02c43') + p('M4 18q38 7 76 0v7H4z', '#c02c43') + r(10, 32, 64, 4, '#c02c43') + '<g transform="rotate(-7 42 58)">' + r(29, 40, 26, 38, '#fffdf6', 1.5, 'stroke="#d8cdb6" stroke-width="1"') + t(42, 60, '凶', 17, K) + l('M34 66h16M34 71h16', '#c8bb9e', 1.6) + '</g>'; },
    d3: function () { for (var i = 0, s = ''; i < 13; i++) s += l('M' + (6 + i * 6.6) + ' ' + (6 + (i * 29) % 60) + 'l-2.5 8', '#fff', 1.6, 'opacity=".75"'); return r(0, 0, 84, 84, '#8fa9d0') + s + '<ellipse cx="42" cy="76" rx="30" ry="4" fill="#6f8ab4"/>' + l('M42 30v40q0 5-5 5t-5-4', '#7a5230', 3) + p('M12 44Q16 16 42 16t30 28q-5-5-10 0-5-5-10 0-5-5-10 0-5-5-10 0-5-5-10 0-5-5-10 0z', '#e2483d') + p('M32 44q0-20 10-28 10 8 10 28-5-5-10 0-5-5-10 0z', '#ff8a7a') + l('M42 12v5', '#7a5230', 3); },
    d4: function () { return r(0, 0, 84, 84, '#24305f') + c(66, 16, 7, '#ffe9a8') + [[12, 12], [28, 20], [48, 9], [76, 34]].map(function (a) { return c(a[0], a[1], 1.1, '#fff'); }).join('') + p('M0 84V52q42-14 84 0v32z', '#7fd0dc') + p('M0 60q8-12 18-6 4-8 14-4l2 8q-16 10-34 6zM84 60q-8-12-18-6-4-8-14-4l-2 8q16 10 34 6z', '#6b7590') + head('fuku', 42, 58, 1.9) + r(33, 38, 18, 5, '#fff', 2) + p('M18 74q24-7 48 0', 'none', 'stroke="#fff" stroke-width="2" opacity=".8"') + '<g class="puf">' + l('M20 40q-5-5 0-10t0-10M64 42q-5-5 0-10t0-8', '#fff', 2.4, 'opacity=".8"') + '</g>'; },
    d5: function () { return r(0, 0, 84, 84, '#e8edf6') + '<clipPath id="ph5"><rect x="19" y="10" width="46" height="62" rx="21"/></clipPath><g clip-path="url(#ph5)">' + r(19, 10, 46, 62, '#ffb48a') + r(19, 10, 46, 24, '#f58f8a') + c(48, 40, 9, '#ffe08a') + p('M10 58q10-9 20-3 8-8 18-1 9-5 20 3v20H10z', '#fff') + p('M19 72 56 50l9 3-30 20z', '#8d9ab8') + '</g>' + r(19, 10, 46, 62, 'none', 21, 'stroke="#b9c4da" stroke-width="5"'); }
  };
  function photo(id) { return PHOTO[id] ? svg('0 0 84 84', PHOTO[id](), 'cph') : ''; }

  /* ---------- 每一頁頁首:<div class="scene" id="scene"></div> 後面呼叫 CAR.mount() ----------
     依 <body data-car="…"> 畫內裝,並把手機最上面狀態列的顏色換成這節車廂的牆面色 */
  var NAME = { loco: ['1', '車頭'], cargo: ['2', '貨車'], meter: ['3', '計器車'], dining: ['4', '食堂車'], books: ['5', '圖書車'], sleeper: ['6', '寢台車'], poster: ['7', '海報車'], luggage: ['8', '行李車'], deck: ['9', '展望車'], depot: ['', '車庫'] };
  function label(n) { var a = NAME[n]; return a ? (a[0] ? a[0] + ' 號車 · ' : '') + a[1] : ''; }
  function bar() {
    var w = getComputedStyle(document.body).getPropertyValue('--wall').trim(); if (!w) return;
    var m = document.querySelectorAll('meta[name="theme-color"]'); for (var i = 0; i < m.length; i++) { m[i].removeAttribute('media'); m[i].setAttribute('content', w); }
  }
  function tod(h) { return h >= 16 && h < 19 ? 'dusk' : h >= 5 && h < 7 ? 'dawn' : ''; }
  function mount(html) {
    var h = tod(new Date().getHours()); if (h) document.documentElement.setAttribute('data-tod', h); else document.documentElement.removeAttribute('data-tod');
    var b = document.body, n = b.getAttribute('data-car'), el = document.getElementById('scene'), no = document.getElementById('carno');
    if (el) el.innerHTML = html || (IN[n] ? scene(n) : '');
    if (no) no.textContent = label(n);
    bar();
  }

  /* 同一頁換到另一節車廂(日文複習.html:今天 = 車頭,錯題本、單字本 = 行李車) */
  function swap(n, lc, html) { document.body.setAttribute('data-car', n); document.body.setAttribute('data-lc', lc); mount(html); }

  root.CAR = { view: view, station: station, scene: scene, run: run, photo: photo, mount: mount, swap: swap, bar: bar, label: label, has: function (n) { return !!IN[n]; }, out: function (n) { return svg('0 0 170 106', (n === 'loco' ? loco() : OUT[n]()), 'cout'); }, train: train, head: head, LIV: LIV, _: { r: r, c: c, p: p, l: l, t: t, svg: svg, sun: sun, block: block, wheel: wheel, loco: loco, K: K, BOOK: BOOK } };
})(typeof window !== 'undefined' ? window : globalThis);
