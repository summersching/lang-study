/* jp_kogifig.js — 講義才有的圖解 · v1(2026-12-27)
   ------------------------------------------------------------------
   登記在 UI.FIG(UI.extra 會用),全部本站自己畫;貓用 cars.js 的臉。
     map   有編號的圖 + 下面的單字格(點單字會念,圖上的號碼會亮):{ ty:'map', p:'room|town|body', pts:[[x, y, 日文, 中文]…] }
     week  七曜(月火水木金土日)· cal 月曆(點一天會念)· day 一天的時間軸 { rows:[{ i 圖, t 時段, j, z }] }
     fam   家人(我家的 / 別人家的)· seas 四季 { rows:[{ p, j, z, w:[日文…] }] } · clock 時鐘 { rows:[[時, 分, 日文, 中文]…] }
   量詞的小圖(cmai、chon…)加進文法區的小圖(GRAM.more),給 cells / pic 用 */
(function (root) {
  'use strict';
  if (!root.JP) return;
  var JP = root.JP, Z = JP.zh, _ = root.CAR ? root.CAR._ : null;
  var S = 'var(--sub)', LN = 'var(--line)', RD = 'var(--c-red)', BL = 'var(--c-blue)', GR = 'var(--c-green)', OR = 'var(--c-orange)', YB = 'var(--c-yellow-bg)', BB = 'var(--c-blue-bg)', GB = 'var(--c-green-bg)', BR = 'var(--c-brown)', CD = 'var(--card)';
  function J(m) { return '<span class="jv">' + JP.html(m, { noRo: true, noTap: true }) + '</span>'; }
  function sayAt(m) { return ' data-say="' + JP.esc(JP.plain(m)) + '"'; }
  function cat(w, x, y, k, o) { return _.face(w, x, y, k, Object.assign({ cheek: 0 }, o || {})); }

  /* ================= 有編號的圖 ================= */
  function tree(x, y, k) { return _.g('translate(' + x + ' ' + y + ') scale(' + k + ')', _.r(-3, -14, 6, 16, '#8a5a3a', 1) + _.c(0, -24, 13, GR) + _.c(-9, -16, 8, GR) + _.c(9, -16, 8, GR)); }
  function shop(x, y, w, h, f, ic) {   /* 平房:屋頂、窗、門;ic 招牌上的字或圖 */
    var s = _.r(x, y, w, h, CD, 2, 'stroke="' + S + '" stroke-width="1.200"') + _.r(x - 3, y - 6, w + 6, 9, f, 2) + _.r(x + 5, y + h - 17, 10, 17, f, 1, 'opacity=".75"') + _.r(x + w - 17, y + h - 16, 12, 10, 'var(--c-sky-bg)', 1, 'stroke="' + S + '" stroke-width=".800"');
    return s + (ic ? _.c(x + w / 2, y - 11, 10, f) + (ic.length > 2 ? ic : _.t(x + w / 2, y - 7, ic, 11, '#fff')) : '');
  }
  var PIX = {
    room: ['0 0 340 204', function () {
      var bk = ''; [[70, 5], [92, 3], [114, 1]].forEach(function (a) { for (var i = 0; i < 5; i++) bk += _.r(228 + i * 7, a[0] + (i % 3) * 2, 5.500, 17 - (i % 3) * 2, _.BOOK[(i + a[1]) % 8], 1); bk += _.r(224, a[0] + 17, 42, 3, '#8a5a34'); });
      return _.r(0, 0, 340, 204, YB, 16) + _.p('M0 152h340v36q0 16-16 16H16q-16 0-16-16z', 'var(--c-brown-bg)') + _.l('M0 152h340', BR, 2, 'opacity=".5"') +
        _.r(20, 24, 70, 60, '#fff', 4, 'stroke="' + S + '" stroke-width="1.200"') + _.r(25, 29, 60, 50, 'var(--sky1)', 2) + _.c(73, 41, 7, 'var(--sunc)') + _.p('M32 62a6 6 0 0 1 6-6 9 9 0 0 1 17-2 7 7 0 0 1 10 8z', '#fff', 'opacity=".9"') + _.l('M55 29v50M25 54h60', '#fff', 3) +
        _.p('M14 20h22q-2 34-16 66h-6zM96 20H74q2 34 16 66h6z', '#f49bb0') + _.r(10, 16, 90, 6, BR, 3) +
        _.c(124, 40, 15, '#fff', 'stroke="' + S + '" stroke-width="2.500"') + _.l('M124 40v-9M124 40l7 4', S, 2) + _.l('M178 0v18', S, 2) + _.p('M158 36q0-20 20-20t20 20z', OR) + _.c(178, 38, 5, '#ffe08a') +
        _.r(220, 58, 50, 94, '#b07a48', 3) + _.r(224, 62, 42, 86, '#8a5a34', 1) + bk +
        _.r(288, 48, 42, 104, '#a9683c', 3) + _.r(294, 56, 30, 38, '#c98d5a', 2) + _.r(294, 100, 30, 44, '#c98d5a', 2) + _.c(296, 104, 3, '#ffd25a') +
        _.r(10, 118, 5, 48, '#8a5a34', 2) + _.r(12, 136, 96, 22, '#fff', 5, 'stroke="' + S + '" stroke-width="1"') + _.r(16, 158, 5, 10, '#8a5a34') + _.r(98, 158, 5, 10, '#8a5a34') + _.r(16, 126, 30, 14, '#fff', 6, 'stroke="' + S + '" stroke-width="1"') + _.p('M40 134q32-10 66 0 4 2 3 8v14q0 4-5 4H40z', '#5a93dc') + cat('tora', 32, 124, .66, { eye: 'close' }) +
        _.r(122, 108, 86, 6, '#a9683c', 2) + _.l('M128 114v46M202 114v46', '#8a5a34', 4) + _.r(136, 100, 22, 8, '#e2483d', 1) + _.r(139, 94, 18, 6, '#2f7fd6', 1) + _.p('M184 108l-3-16h12l-3 16z', '#7cc4e8') + _.l('M187 92V78', GR, 2) + _.c(187, 74, 5, '#ff8fb0') + _.c(181, 79, 4, '#ff8fb0') + _.c(193, 79, 4, '#ff8fb0') + _.c(187, 77, 2.500, '#ffd25a') +
        _.r(148, 134, 32, 5, '#4a7ab8', 2) + _.l('M151 139v26M177 139v26', '#38475f', 3) + _.r(151, 116, 26, 13, '#5a93dc', 3) + _.l('M154 129v6M174 129v6', '#38475f', 3) +
        _.p('M226 164h24l-3 28h-18z', '#8fa0b8') + _.r(223, 160, 30, 5, '#6f7f98', 2) + _.p('M230 160q2-8 9-6 7-3 8 6z', '#fff');
    }],
    town: ['0 0 340 236', function () {
      return _.r(0, 0, 340, 236, GB, 16) + _.r(0, 98, 340, 26, '#aab2c0') + _.r(152, 0, 26, 236, '#aab2c0') + _.l('M4 111h142M184 111h152M165 4v88M165 130v52', '#fff', 2, 'stroke-dasharray="9 8"') +
        _.l('M156 92h18M156 130h18M146 102v18M184 102v18', '#fff', 5, 'stroke-dasharray="4 4" style="stroke-linecap:butt"') +
        _.p('M0 188q60-12 130 0t210-6v26q-90 12-190 2T0 212z', '#7cc4e8') + _.r(146, 180, 38, 36, '#d6a05e', 2) + _.l('M148 182v32M182 182v32', '#8a5a34', 3) +
        /* 車站:月台屋頂 + 電車 */
        _.r(16, 40, 86, 42, CD, 3, 'stroke="' + S + '" stroke-width="1.200"') + _.p('M8 42L59 16l51 26z', RD) + _.c(59, 32, 7, '#fff') + _.l('M59 32v-4M59 32l3 2', S, 1.400) + _.r(24, 58, 58, 24, '#5fae7a', 5) + _.r(29, 63, 12, 9, '#fff', 2) + _.r(45, 63, 12, 9, '#fff', 2) + _.r(61, 63, 12, 9, '#fff', 2) + _.c(36, 84, 3.500, S) + _.c(70, 84, 3.500, S) +
        /* 交番:紅燈 */
        shop(114, 52, 28, 34, '#4a5a78', '') + _.c(128, 42, 4.500, '#f0453c') +
        shop(196, 48, 42, 40, '#c08a10', '¥') + shop(262, 48, 42, 40, '#d8433a', '〒') +
        shop(14, 146, 40, 36, '#3b8fd8', '院') + shop(74, 146, 40, 36, '#3f9a6a', '薬') +
        tree(204, 160, .8) + tree(232, 152, .7) + _.el(222, 172, 18, 6, '#7cc4e8') + _.l('M242 172h16M244 172v7M256 172v7', '#8a5a34', 2.600) +
        shop(282, 146, 44, 36, '#7a5ac8', '本') +
        _.r(182, 88, 4, 14, '#4a5162') + _.r(178, 70, 12, 22, '#4a5162', 3) + _.c(184, 75, 2.800, '#5fd28e') + _.c(184, 81, 2.800, '#ffd25a') + _.c(184, 87, 2.800, '#f0453c');
    }],
    body: ['0 0 320 236', function () {
      var C = root.CAR.CATS.tora;
      return _.r(0, 0, 320, 236, 'var(--c-sky-bg)', 16) + _.el(162, 222, 74, 9, 'rgba(28,36,71,.16)') +
        _.l('M202 184q40 8 46-24t-14-40', C.b, 15) + _.l('M247 150l-13-4M246 164l-13-6', C.d, 4) +
        _.p('M126 104q-18 34-14 74 2 34 50 34t50-34q4-40-14-74z', C.b) + _.el(162, 172, 30, 34, '#eef1f6') + _.l('M118 136l14 3M115 152l14 1M206 136l-14 3M209 152l-14 1', C.d, 5) +
        _.l('M126 122q-22 10-34 2', C.b, 17) + _.l('M198 122q22 10 34 2', C.b, 17) + _.el(91, 122, 10, 8.500, '#eef1f6') + _.el(233, 122, 10, 8.500, '#eef1f6') +
        _.el(138, 212, 19, 10, '#eef1f6') + _.el(186, 212, 19, 10, '#eef1f6') + _.l('M133 210v6M141 210v6M181 210v6M189 210v6', S, 1.400) +
        _.l('M134 103q28 12 56 0', '#e2483d', 6) + _.face('tora', 162, 62, 2.500, { meow: 1, cheek: 0 });
    }]
  };
  function map(x) {
    var P = PIX[x.p]; if (!P || !_) return '';
    var mk = x.pts.map(function (p, i) { return '<g class="kpin" data-n="' + (i + 1) + '" transform="translate(' + p[0] + ' ' + p[1] + ')"><circle r="9.500"/><text y="3.800" font-size="11" text-anchor="middle" font-weight="800">' + (i + 1) + '</text></g>'; }).join('');
    return '<div class="kmap">' + _.svg(P[0], P[1]() + mk, 'kmp') + '<div class="kml">' + x.pts.map(function (p, i) {
      return '<button type="button" class="kmb" data-n="' + (i + 1) + '"' + sayAt(p[2]) + '><i>' + (i + 1) + '</i><span>' + J(p[2]) + '<small>' + Z(p[3]) + '</small></span></button>'; }).join('') + '</div></div>';
  }
  /* 點單字:圖上的號碼亮起來 */
  if (typeof document !== 'undefined' && document.addEventListener) document.addEventListener('click', function (ev) {
    var b = ev.target.closest && ev.target.closest('.kmb,.kpin'); if (!b) return;
    var box = b.closest('.kmap'), n = b.getAttribute('data-n'), btn = box.querySelector('.kmb[data-n="' + n + '"]');
    Array.prototype.forEach.call(box.querySelectorAll('.on'), function (e) { e.classList.remove('on'); });
    btn.classList.add('on'); box.querySelector('.kpin[data-n="' + n + '"]').classList.add('on');
    if (b !== btn) JP.say(btn.getAttribute('data-say'));   /* 點圖上的號碼也會念 */
  });

  /* ================= 七曜 ================= */
  var WK = [
    ['{月曜日|げつようび}', '星期一', '月亮', function () { return _.p('M25 5a15.500 15.500 0 1 0 11 24A13.500 13.500 0 0 1 25 5z', '#f2bd2c'); }],
    ['{火曜日|かようび}', '星期二', '火', function () { return _.p('M21 3q12 10 12 21a12 12 0 0 1-24 0q0-7 6-11 0 5 3 6 4-7 3-16z', '#ef6a3a') + _.p('M21 20q5 5 5 10a5 5 0 0 1-10 0q0-3 2-5 1 2 2 2 1-3 1-7z', '#ffd25a'); }],
    ['{水曜日|すいようび}', '星期三', '水', function () { return _.p('M20 4q13 14 13 22a13 13 0 0 1-26 0Q7 18 20 4z', '#3b9fd8') + _.l('M13 27q1 6 6 7', '#fff', 2.400, 'opacity=".8"'); }],
    ['{木曜日|もくようび}', '星期四', '樹', function () { return _.r(17, 22, 6, 15, '#8a5a3a', 1) + _.c(20, 13, 10, '#4aa564') + _.c(12, 20, 7, '#4aa564') + _.c(28, 20, 7, '#4aa564'); }],
    ['{金曜日|きんようび}', '星期五', '黃金', function () { return _.el(20, 21, 11.500, 15.500, '#e9b21e') + _.el(20, 21, 8.500, 12.500, 'none', 'stroke="#fff3c4" stroke-width="1.600"') + _.l('M15 17h10M15 21h10M15 25h10', '#a87908', 1.700); }],
    ['{土曜日|どようび}', '星期六', '土', function () { return _.p('M3 35q5-15 17-15t17 15z', '#a9713f') + _.l('M20 21v-9', '#4aa564', 2.600) + _.p('M20 13q-9 1-10-7 9-1 10 7zM20 13q9 1 10-7-9-1-10 7z', '#4aa564'); }],
    ['{日曜日|にちようび}', '星期日', '太陽', function () { for (var i = 0, s = ''; i < 8; i++) s += '<path d="M20 2v5" stroke="#f0862a" stroke-width="3" stroke-linecap="round" transform="rotate(' + i * 45 + ' 20 20)"/>'; return s + _.c(20, 20, 9.500, '#f5a02c'); }]
  ];
  function week() {
    return '<div class="kwk">' + WK.map(function (w) { return '<button type="button"' + sayAt(w[0]) + '>' + _.svg('0 0 40 40', w[3](), 'kwi') + J(w[0].replace('{', '{').replace('曜日|', '|').replace('ようび', '')) + '<b>' + Z(w[1]) + '</b><small>' + Z(w[2]) + '</small></button>'; }).join('') + '</div>';
  }

  /* ================= 月曆 ================= */
  var DAY = 'ついたち ふつか みっか よっか いつか むいか なのか ようか ここのか とおか じゅういちにち じゅうににち じゅうさんにち じゅうよっか じゅうごにち じゅうろくにち じゅうしちにち じゅうはちにち じゅうくにち はつか にじゅういちにち にじゅうににち にじゅうさんにち にじゅうよっか にじゅうごにち にじゅうろくにち にじゅうしちにち にじゅうはちにち にじゅうくにち さんじゅうにち さんじゅういちにち'.split(' ');
  function odd(d) { return d <= 10 || d === 14 || d === 20 || d === 24; }
  function cal() {
    for (var d = 1, s = ''; d <= 31; d++) s += '<button type="button" class="' + (odd(d) ? 'od' : '') + '" data-d="' + d + '" data-say="' + DAY[d - 1] + '">' + d + '</button>';
    return '<div class="kcal">' + s + '</div><p class="kcr" aria-live="polite"><b>5</b><span lang="ja">いつか</span></p>';
  }
  if (typeof document !== 'undefined' && document.addEventListener) document.addEventListener('click', function (ev) {
    var b = ev.target.closest && ev.target.closest('.kcal button'); if (!b) return;
    var d = +b.getAttribute('data-d'), box = b.parentNode, r = box.nextElementSibling;
    Array.prototype.forEach.call(box.querySelectorAll('.on'), function (e) { e.classList.remove('on'); }); b.classList.add('on');
    r.innerHTML = '<b>' + d + '</b><span lang="ja">' + DAY[d - 1] + '</span>' + (odd(d) ? '<small>要背</small>' : '<small>數字 + にち</small>');
  });

  /* ================= 一天的時間軸 ================= */
  var SKY = {
    rise: function () { return _.r(0, 0, 44, 44, '#ffd9a8', 10) + _.c(22, 30, 10, '#ff9d4a') + _.r(0, 30, 44, 14, '#8bbf7a', 0) + _.l('M22 12v4M9 18l3 3M35 18l-3 3', '#ff9d4a', 2.500); },
    noon: function () { return _.r(0, 0, 44, 44, '#a6dcf5', 10) + _.c(22, 20, 9, '#ffc63a') + _.l('M22 5v3M22 32v3M7 20h3M34 20h3M11 9l2 2M31 29l2 2M33 9l-2 2M13 29l-2 2', '#ffb01f', 2.400); },
    dusk: function () { return _.r(0, 0, 44, 44, '#f3a184', 10) + _.c(22, 27, 9, '#ff6d45') + _.r(0, 30, 44, 14, '#7a5a8a', 0); },
    night: function () { return _.r(0, 0, 44, 44, '#26306a', 10) + _.p('M26 9a12 12 0 1 0 9 19A10.500 10.500 0 0 1 26 9z', '#ffe08a') + _.c(12, 12, 1.300, '#fff') + _.c(36, 12, 1.300, '#fff') + _.c(10, 32, 1.100, '#fff'); },
    zzz: function () { return _.r(0, 0, 44, 44, '#1a2050', 10) + cat('yume', 20, 28, .74, { eye: 'close' }) + _.t(36, 15, 'z', 11, '#c9c7ff') + _.t(30, 9, 'z', 7, '#c9c7ff'); }
  };
  function day(x) {
    return '<ol class="kday">' + x.rows.map(function (r) { return '<li>' + _.svg('0 0 44 44', SKY[r.i](), 'kdi') + '<div><small>' + Z(r.t) + '</small><div class="gpj"><span class="jv">' + JP.html(r.j, { noRo: true }) + '</span>' + root.UI.sayBtn(r.j, true) + '</div><span class="zh">' + JP.rich(r.z) + '</span></div></li>'; }).join('') + '</ol>';
  }

  /* ================= 家人:上面是說自己家,下面是說別人家 ================= */
  var FAM = [
    [['kinako', '爺爺', '{祖父|そふ}', 'おじいさん'], ['mofu', '奶奶', '{祖母|そぼ}', 'おばあさん']],
    [['tora', '爸爸', '{父|ちち}', 'お{父|とう}さん'], ['mike', '媽媽', '{母|はは}', 'お{母|かあ}さん']],
    [['kuro', '哥哥', '{兄|あに}', 'お{兄|にい}さん'], ['sabi', '姊姊', '{姉|あね}', 'お{姉|ねえ}さん'], ['mikan', '弟弟', '{弟|おとうと}', '{弟|おとうと}さん'], ['ramune', '妹妹', '{妹|いもうと}', '{妹|いもうと}さん']]
  ];
  function fam() {
    return '<div class="kfam"><p class="kfl"><span class="a">說自己家</span><span class="b">說別人家、當面叫</span></p>' + FAM.map(function (row) {
      return '<div class="kfr">' + row.map(function (f) { return '<div class="kfn">' + root.CAR.face(f[0], { cheek: 0 }) + '<small>' + Z(f[1]) + '</small><button type="button" class="a"' + sayAt(f[2]) + '>' + J(f[2]) + '</button><button type="button" class="b"' + sayAt(f[3]) + '>' + J(f[3]) + '</button></div>'; }).join('') + '</div>'; }).join('') + '</div>';
  }

  /* ================= 四季 ================= */
  function petals(x, y, q, f) { for (var i = 0, s = ''; i < 5; i++) { var a = (i * 72 - 90) * Math.PI / 180; s += _.c((x + Math.cos(a) * q).toFixed(1), (y + Math.sin(a) * q).toFixed(1), q * .86, f); } return s + _.c(x, y, q * .4, '#ffe08a'); }
  function maple(x, y, k, f) { return _.g('translate(' + x + ' ' + y + ') scale(' + k + ')', _.p('M0-12l3 6 6-3-2 7 7 1-6 5 1 5-7-2-1 6h-2l-1-6-7 2 1-5-6-5 7-1-2-7 6 3z', f)); }
  var SEA = {
    haru: function () { return _.r(0, 0, 150, 62, '#ffe3ea', 0) + petals(26, 24, 8, '#ff9db8') + petals(62, 40, 6, '#ffb6ca') + petals(98, 20, 7, '#ff9db8') + petals(128, 44, 5, '#ffb6ca') + _.l('M0 10q50 14 76 4t74 2', '#8a5a3a', 3); },
    natsu: function () { return _.r(0, 0, 150, 62, '#26306a', 0) + [[40, 26, '#ffd25a'], [100, 22, '#ff8fb0']].map(function (a) { for (var i = 0, s = ''; i < 12; i++) s += '<path d="M' + a[0] + ' ' + (a[1] - 5) + 'v-13" stroke="' + a[2] + '" stroke-width="2.200" stroke-linecap="round" transform="rotate(' + i * 30 + ' ' + a[0] + ' ' + a[1] + ')"/>'; return s; }).join('') + _.p('M0 62q40-14 75-8t75 0v8z', '#151c46'); },
    aki: function () { return _.r(0, 0, 150, 62, '#fde6c4', 0) + maple(28, 26, 1.150, '#e2562f') + maple(68, 40, .9, '#f0932a') + maple(104, 22, 1, '#d8433a') + maple(132, 44, .8, '#f0932a'); },
    fuyu: function () { return _.r(0, 0, 150, 62, '#cfe6f5', 0) + _.p('M0 62V50q40-12 75-4t75-2v18z', '#fff') + _.c(75, 42, 11, '#fff', 'stroke="#b9cfe0" stroke-width="1"') + _.c(75, 25, 8, '#fff', 'stroke="#b9cfe0" stroke-width="1"') + _.c(72, 24, 1.200, '#1c2447') + _.c(78, 24, 1.200, '#1c2447') + _.p('M75 27l7 1.500-7 1z', '#f0862a') + [[18, 14], [42, 28], [108, 12], [130, 30], [54, 8], [96, 34]].map(function (a) { return _.c(a[0], a[1], 2, '#fff'); }).join(''); }
  };
  function seas(x) {
    return '<div class="ksea">' + x.rows.map(function (r) { return '<div>' + _.svg('0 0 150 62', SEA[r.p](), 'kse') + '<button type="button" class="ksn"' + sayAt(r.j) + '>' + J(r.j) + '<small>' + Z(r.z) + '</small></button><div class="ksw">' + r.w.map(function (w) { return '<span class="jv">' + JP.html(w[0], { noRo: true }) + '</span><small>' + Z(w[1]) + '</small>'; }).join('') + '</div></div>'; }).join('') + '</div>';
  }

  /* ================= 時鐘 ================= */
  function dial(h, m) {
    for (var i = 0, s = ''; i < 12; i++) s += '<path d="M32 6v' + (i % 3 ? 3 : 5) + '" stroke="' + S + '" stroke-width="' + (i % 3 ? 1.200 : 2) + '" transform="rotate(' + i * 30 + ' 32 32)"/>';
    return _.c(32, 32, 28, CD, 'stroke="' + S + '" stroke-width="2.500"') + s + '<path d="M32 33V19" stroke="' + RD + '" stroke-width="4" stroke-linecap="round" transform="rotate(' + (h % 12 * 30 + m / 2) + ' 32 32)"/><path d="M32 34V12" stroke="' + BL + '" stroke-width="2.600" stroke-linecap="round" transform="rotate(' + m * 6 + ' 32 32)"/>' + _.c(32, 32, 2.600, S);
  }
  function clock(x) {
    return '<div class="kclk">' + x.rows.map(function (r) { return '<button type="button"' + sayAt(r[2]) + '>' + _.svg('0 0 64 64', dial(r[0], r[1]), 'kci') + J(r[2]) + '<small>' + Z(r[3]) + '</small></button>'; }).join('') + '</div>';
  }

  /* ================= 量詞的小圖(84×66)================= */
  var CNT = {
    cmai: function () { return _.g('rotate(-8 34 30)', _.r(12, 18, 40, 24, YB, 3, 'stroke="' + S + '" stroke-width="1.600"') + _.l('M20 26h16M20 33h11', S, 2) + _.l('M44 20v20', S, 1.400, 'stroke-dasharray="3 3"')) + _.el(58, 47, 20, 8, CD, 'stroke="' + S + '" stroke-width="1.600"') + _.el(58, 46.500, 12, 4, 'none', 'stroke="' + LN + '" stroke-width="1.600"'); },
    chon: function () { return _.p('M14 24q0-4 3-7V8h8v9q3 3 3 7v32q0 3-3 3h-8q-3 0-3-3z', GR) + _.r(14, 32, 14, 14, '#fff', 0, 'opacity=".85"') + _.r(17, 4, 8, 5, RD, 1) + _.g('rotate(18 46 34)', _.r(42, 12, 8, 38, '#f5b62c', 1) + _.p('M42 50h8l-4 10z', '#f3d9b0') + _.r(42, 8, 8, 5, '#ee8aa0', 1)) + _.p('M56 32q14-20 24 4-12-6-24-4z', BL) + _.l('M68 28l-6 28q-1 5-5 2', S, 2.400); },
    chai: function () { return _.p('M14 24h40v16q0 16-16 16h-8q-16 0-16-16z', '#fff', 'stroke="' + S + '" stroke-width="1.800"') + _.l('M54 29q14-2 12 9t-14 8', S, 3) + _.el(34, 24, 20, 5, '#7a4a2a', 'stroke="' + S + '" stroke-width="1.800"') + _.l('M26 14q4-4 0-9M38 14q4-4 0-9', S, 2); },
    csatsu: function () { return _.p('M42 18Q28 9 8 13v38q20-4 34 5z', '#fff', 'stroke="' + S + '" stroke-width="1.800" stroke-linejoin="round"') + _.p('M42 18q14-9 34-5v38q-20-4-34 5z', '#fff', 'stroke="' + S + '" stroke-width="1.800" stroke-linejoin="round"') + _.l('M15 21q12-1 20 4M15 29q12-1 20 4M15 37q12-1 20 4M69 21q-12-1-20 4M69 29q-12-1-20 4M69 37q-12-1-20 4', S, 1.600); },
    cdai: function () { return _.p('M8 46V34q0-3 4-4l8-2 8-12q2-3 6-3h16q4 0 7 3l9 12 8 2q4 1 4 5v11z', RD) + _.p('M26 28l6-9h9v9zM45 28v-9h7l8 9z', '#dff1fb') + _.c(23, 48, 7.500, S) + _.c(23, 48, 3, '#fff') + _.c(61, 48, 7.500, S) + _.c(61, 48, 3, '#fff'); },
    chiki: function () { return cat('mike', 26, 30, .74) + _.g('translate(60 40) scale(1.150)', _.fish(0, 0, 1, OR)) + _.l('M46 56h28', LN, 2); },
    cnin: function () { return _.c(26, 20, 9, '#f3d1b4') + _.p('M16 18q0-10 10-10t10 10q-5-3-10-3t-10 3z', '#3b2a22') + _.p('M10 58q0-26 16-26t16 26z', BL) + _.c(58, 22, 8, '#f9d6bb') + _.p('M49 26v-6q0-9 9-9t9 9v6q-2-8-9-8t-9 8z', '#5b3a29') + _.p('M44 58q0-24 14-24t14 24z', OR); },
    cko: function () { return _.p('M30 26q-14-8-18 8-2 16 10 22 4 2 8 0 4 2 8 0 12-6 10-22-4-16-18-8z', RD) + _.l('M30 26q0-8 5-12', '#7a5230', 3) + _.p('M34 16q8-8 14 0-8 5-14 0z', GR) + _.p('M56 38q-1-12 10-12t10 12q0 14-10 14T56 38z', '#e9c9a0', 'stroke="' + S + '" stroke-width="1.400"'); },
    ctsu: function () { return _.p('M12 24l16-8 16 8v18l-16 8-16-8z', '#e6b87c', 'stroke="' + S + '" stroke-width="1.600" stroke-linejoin="round"') + _.l('M12 24l16 8 16-8M28 32v18', S, 1.600) + _.c(62, 24, 11, BL) + _.p('M52 56l10-17 10 17z', GR); }
  };
  if (root.GRAM && root.GRAM.more) root.GRAM.more(CNT);

  if (root.UI) { root.UI.FIG.map = map; root.UI.FIG.week = week; root.UI.FIG.cal = cal; root.UI.FIG.day = day; root.UI.FIG.fam = fam; root.UI.FIG.seas = seas; root.UI.FIG.clock = clock; }
  root.KOGIFIG = { TYPES: ['map', 'week', 'cal', 'day', 'fam', 'seas', 'clock'], PIX: Object.keys(PIX), SKY: Object.keys(SKY), SEA: Object.keys(SEA), WEEK: WK.map(function (w) { return w[0]; }), DAY: DAY, FAM: FAM, CNT: Object.keys(CNT) };
})(typeof window !== 'undefined' ? window : globalThis);
