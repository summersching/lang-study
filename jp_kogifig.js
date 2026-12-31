/* jp_kogifig.js — 講義和情境課的圖解 · v4(2026-12-30)
   ------------------------------------------------------------------
   登記在 UI.FIG(UI.extra 會用),全部本站自己畫;貓用 cars.js 的臉。
     map   有編號的圖 + 下面的單字格(點單字會念,圖上的號碼會亮):{ ty:'map', p:'room|town|body|yuya', pts:[[x, y, 日文, 中文]…] }
     week  七曜(月火水木金土日)· cal 月曆(點一天會念)· day 一天的時間軸 { rows:[{ i 圖, t 時段, j, z }] }
     fam   家人(我家的 / 別人家的)· seas 四季 { rows:[{ p, j, z, w:[日文…] }] } · clock 時鐘 { rows:[[時, 分, 日文, 中文]…] }
     情境課(每一列都能點來聽):
     michi    走路的地圖 { rows:[{ x 第幾個地點 0〜4, j, z }] },點一句,貓就走到那裡 · karada 哪裡痛 { rows:[{ x 0 頭 1 眼 2 牙 3 喉嚨 4 肚子 5 腰 6 腳, j, z }] }
     kusuriji 吃藥的時間 { rows:[[日文, 中文, 說明] ×4:飯前、飯後、兩餐之間、睡前] }
     nefuda   標價牌 { rows:[{ n 品名, ic uwagi|mafura|kutsu, was 原價, off 折扣, now 未稅, tax 含稅, z }] } · fukuro 藥袋 { name, kind, kz 中文, rows:[[日文, 中文]…], when:[[日文, 1=圈起來]…], meal:[…] }
     kokuchi  告示牌 { rows:[{ ok 1 要做 0 不可以, p arau|kami|cam|taoru|oyogu|hashiru|kutsu|hi|denwa|esa|narabu, j, z }] } · ondo 水溫 { rows:[{ t 溫度, n 0〜100, j, z, e 貓的表情 wow|open|close|half }] }
     tojoken  登機證 { name, no, from:[日,中], to:[日,中], rows:[[日文, 中文, 值, 1=重要]…] } · board 出發看板 { rows:[[時間, 日文, 中文, 登機門, 狀態, 中文, go|ok|late|chg|no]…] }
     madori   房間的格局 { rows:[{ p 1K|1LDK|2LDK, j, z }] } · graph 折線圖 { rows:[{ p up|down|flat|zig, t, j, z }] } · sashisu 調味料罐 { rows:[{ w 一個假名, j, t, z, c sato|shio|shoyu|miso|空 }] }
     poster   海報 { head:[日,中], sub:[日,中], rows:[[標籤, 日文, 中文]…] }
     kaban    行李分三堆 { rows:[{ to te 隨身|azu 託運|dame 不能帶, p 小圖, j, z }] }
   量詞的小圖(cmai、chon…)加進文法區的小圖(GRAM.more),給 cells / pic 用;樣式都在 gram.css */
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
    }],
    /* ---- 情境課的圖 ---- */
    michi: ['0 0 340 250', function () {   /* 從交番走到車站:直走 → 第一個紅綠燈直走 → 第二個右轉 → 過橋 → 左邊 */
      function sig(x, y) { return _.r(x - 1.500, y + 8, 3, 12, '#4a5162') + _.r(x - 6, y - 12, 12, 22, '#4a5162', 3.500) + _.c(x, y - 7, 2.700, '#5fd28e') + _.c(x, y - 1, 2.700, '#ffd25a') + _.c(x, y + 5, 2.700, '#f0453c'); }
      return _.r(0, 0, 340, 250, GB, 16) +
        /* 路 */
        _.r(52, 0, 40, 250, '#aab2c0') + _.r(0, 54, 340, 40, '#aab2c0') + _.r(0, 144, 186, 26, '#bfc6d2') + _.r(216, 144, 124, 26, '#bfc6d2') +
        _.l('M72 4v42M72 102v36M72 178v70M4 74h42M100 74h70M228 74h110', '#fff', 2, 'stroke-dasharray="8 8"') +
        _.l('M56 98h32M56 50h32M96 58v32M48 58v32M56 140h32M56 174h32', '#fff', 5, 'stroke-dasharray="4 4" style="stroke-linecap:butt"') +
        /* 河和橋 */
        _.p('M184 0q12 40 2 84t2 88 -2 78h30q-8-46 0-82t-2-88 0-80z', '#7cc4e8') + _.l('M196 20q4 8 1 16M202 118q-4 10 0 20M197 196q5 9 2 20', '#fff', 2, 'opacity=".7"') +
        _.r(176, 51, 48, 46, '#d6a05e', 3) + _.l('M178 53h44M178 95h44', '#8a5a34', 3.500) + _.l('M186 56v36M196 56v36M206 56v36M215 56v36', '#b98245', 1.400) +
        /* 交番、自動販賣機、房子、公園 */
        shop(9, 200, 34, 36, '#4a5a78', '') + _.c(26, 188, 5, '#f0453c') + _.t(26, 246, '交番', 9.500, 'var(--ink)') +
        _.r(104, 196, 17, 30, '#e2483d', 2.500) + _.r(107, 199, 11, 11, '#dff1fb', 1) + _.r(107, 213, 11, 3, '#fff', 1) + _.r(108.500, 219, 8, 3.500, '#7a1f18', 1) +
        shop(108, 108, 30, 28, '#c08a10', '') + shop(148, 108, 28, 28, '#7a5ac8', '') + shop(134, 194, 38, 34, '#3f9a6a', '') + shop(9, 106, 32, 28, '#c2577f', '') + shop(8, 18, 34, 28, '#5a8a3c', '') + shop(106, 16, 36, 28, '#b5653a', '') +
        tree(236, 206, .85) + tree(264, 222, .95) + tree(318, 212, .8) + _.el(291, 226, 17, 6.500, '#7cc4e8') + tree(240, 128, .6) + shop(262, 110, 30, 26, '#4a7ab8', '') + shop(306, 110, 28, 26, '#c08a10', '') +
        /* 車站、隔壁的魚店 */
        _.r(234, 20, 60, 28, CD, 2, 'stroke="' + S + '" stroke-width="1.200"') + _.p('M227 22L264 3l37 19z', RD) + _.r(248, 26, 32, 15, '#0f5c6e', 2.500) + _.t(264, 37.500, '駅', 11.500, '#fff') + shop(307, 22, 28, 26, '#2f6fb0', _.fish(321, 11, .620, '#fff')) +
        sig(100, 116) + sig(100, 26) +
        /* 走的路線 */
        _.l('M66 214V84Q66 74 76 74H262', RD, 5, 'stroke-dasharray=".01 10"') + _.l('M259 68l7 6-7 6', RD, 4);
    }],
    karada: ['0 0 320 244', function () {   /* 不舒服的貓(藥局的ミント),身體的部位拉線到旁邊的號碼 */
      var C = root.CAR.CATS.mint, O = C.ol;
      function ld(a, b, x, y) { return _.l('M' + a + ' ' + b + 'L' + x + ' ' + y, S, 1.600, 'stroke-dasharray="1 4"') + _.c(x, y, 3, RD, 'stroke="#fff" stroke-width="1"'); }
      var T = [[204, 206, 9], [217, 208, 11], [231, 202, 13], [241, 190, 13], [244, 176, 11]];
      return _.r(0, 0, 320, 244, 'var(--c-sky-bg)', 16) + _.el(160, 233, 68, 8, 'rgba(28,36,71,.16)') +
        T.map(function (q) { return _.c(q[0], q[1], q[2] + 1.400, O); }).join('') + T.map(function (q) { return _.c(q[0], q[1], q[2], C.b); }).join('') + _.l('M214 208q10 0 16-7M240 194q3-6 2-12', C.d, 2) +
        _.p('M130 108q-22 34-22 68 0 52 52 52t52-52q0-34-22-68z', C.b, 'stroke="' + O + '" stroke-width="1.600"') + _.el(160, 178, 31, 38, '#fff') +
        _.l('M127 128q-14 20 8 36', O, 19) + _.l('M127 128q-14 20 8 36', C.b, 16) + _.l('M193 128q14 20-8 36', O, 19) + _.l('M193 128q14 20-8 36', C.b, 16) + _.el(139, 166, 10, 7.500, '#fff', 'stroke="' + O + '" stroke-width="1.200"') + _.el(181, 166, 10, 7.500, '#fff', 'stroke="' + O + '" stroke-width="1.200"') +
        _.el(138, 226, 20, 9.500, '#fff', 'stroke="' + O + '" stroke-width="1.400"') + _.el(182, 226, 20, 9.500, '#fff', 'stroke="' + O + '" stroke-width="1.400"') + _.l('M133 224v6M141 224v6M179 224v6M187 224v6', O, 1.400) +
        _.face('mint', 160, 66, 2.250, { meow: 1 }) + _.p('M140 24q-3-11 8-13h24q11 2 8 13-20 7-40 0z', '#7cc4e8') + _.l('M146 17q5-2 10-2', '#fff', 2.400, 'opacity=".8"') + _.r(155, 5, 10, 7, '#e2483d', 2) +
        ld(48, 26, 142, 34) + ld(272, 58, 186, 65) + ld(48, 92, 152, 89) + ld(272, 110, 170, 110) + ld(48, 162, 156, 182) + ld(272, 146, 208, 166) + ld(48, 224, 126, 226);
    }],
    yuya: ['0 0 340 214', function () {   /* 溫泉的剖面圖:門口 → 櫃台 → 布簾 → 更衣處 → 沖洗區 → 大浴池 → 露天浴池 */
      function nr(x, f, s) { return _.r(x, 12, 36, 62, '#3a2a1e', 2) + _.p('M' + x + ' 12h36v34q-6 3-12 0-6 3-12 0-6 3-12 0z', f) + _.l('M' + (x + 12) + ' 30v15M' + (x + 24) + ' 30v15', 'rgba(255,255,255,.45)', 1.200) + _.t(x + 18, 34, s, 17, '#fff'); }
      function yg(x, y, o) { return _.l('M' + x + ' ' + y + 'q-4-4.500 0-9t0-9', '#fff', 3, 'opacity="' + (o || .75) + '"'); }
      function shw(y) { return _.l('M212 ' + (y + 16) + 'v-13q0-5 6-5h5', '#7d8aa0', 2.200) + _.p('M219 ' + (y - 5) + 'l9 3-3.500 6-7-3z', '#7d8aa0') + _.l('M226 ' + (y + 4) + 'l3 6M222.500 ' + (y + 4) + 'l1.500 6', '#5aa9dc', 1.500) + _.r(238, y + 11, 15, 5, '#efcd96', 1.500) + _.l('M240.500 ' + (y + 16) + 'v7M250.500 ' + (y + 16) + 'v7', '#b98350', 2.200) + _.p('M257 ' + (y + 13) + 'h12l-2 10h-8z', '#f7c91e'); }
      function yz(x, y, q) { return _.c(x, y, q, '#f7c91e') + _.l('M' + x + ' ' + (y - q + .5) + 'v-1.500', '#6b4a2a', 1.100) + _.p('M' + x + ' ' + (y - q - .5) + 'q3-3 5-.5-2.500 2-5 .5z', '#3f8f4d'); }
      return _.r(0, 0, 340, 214, YB, 16) +
        /* 休息室:榻榻米、飲料機、睡著的貓 */
        _.r(8, 8, 96, 66, '#d5e2b4', 7) + _.l('M56 9v64M9 41h47', '#a9bd80', 1.200) + _.r(14, 14, 20, 34, '#e2483d', 2.500) + _.r(17, 18, 14, 12, '#dff1fb', 1) + _.r(17, 33, 14, 3, '#fff', 1) + _.r(19, 40, 10, 4, '#7a1f18', 1) + _.el(82, 60, 19, 7, '#5a93dc') + cat('yuzu', 82, 50, .720, { eye: 'close' }) + _.t(97, 26, 'z', 9, 'var(--ink)') +
        /* 玄關、櫃台 */
        _.r(8, 82, 96, 124, CD, 7, 'stroke="' + S + '" stroke-width="1"') + _.r(8, 180, 96, 26, '#b98350', 7) + _.r(8, 180, 96, 8, '#d9a86a') + _.r(15, 112, 32, 68, '#6b4a2e', 2) + _.p('M13 110h36v24q-6 3-12 0-6 3-12 0-6 3-12 0z', '#2b4a9b') + _.t(31, 128, 'ゆ', 16, '#fff') + _.p('M17 191h9q3 0 3 4H17zM32 191h9q3 0 3 4H32z', '#5b3a29') +
        root.CAR.head('ban', 79, 146, 1.300) + _.p('M65 170v-5q0-8 14-8t14 8v5z', '#2b4a9b') + _.r(56, 167, 46, 5, '#efcd96', 1) + _.r(59, 171, 40, 20, '#c98d5a', 1) +
        /* 男湯、女湯的布簾,下面是更衣處 */
        _.r(112, 8, 92, 70, 'var(--c-brown-bg)', 7) + nr(118, '#2b4a9b', '男') + nr(162, '#c23b53', '女') + _.r(112, 86, 92, 120, CD, 7, 'stroke="' + S + '" stroke-width="1"') + _.r(112, 190, 92, 16, '#d9a86a', 7) +
        [0, 1].map(function (j) { return [0, 1, 2].map(function (i) { var x = 118 + i * 27, y = 112 + j * 38; return _.r(x, y, 25, 34, '#c98d5a', 2) + _.r(x + 2, y + 2, 21, 30, '#8a5a34', 1) + ((i + j) % 2 ? _.p('M' + (x + 5) + ' ' + (y + 18) + 'q2-7 8-5 5-2 7 5z', j ? '#7cc4e8' : '#f49bb0') : '') + _.p('M' + (x + 4) + ' ' + (y + 17) + 'h17l-2 12h-13z', '#efcd96'); }).join(''); }).join('') +
        /* 浴場:上面是沖洗區,下面是大浴池 */
        _.r(212, 8, 70, 198, 'var(--c-sky-bg)', 7) + _.l('M213 40h68M213 72h68M236 9v62M260 9v62', '#fff', 1, 'opacity=".7"') + shw(20) + shw(54) +
        _.r(214, 134, 66, 70, '#efcd96', 5) + _.r(219, 139, 56, 60, '#5ab4e0', 3) + _.l('M225 156q5-3 10 0t10 0 10 0 10 0M225 186q5-3 10 0t10 0 10 0 10 0', '#fff', 1.700, 'opacity=".75"') + yg(228, 148) + yg(266, 148) +
        /* 露天浴池:雪、山、石頭圍起來的池子、柚子 */
        _.r(290, 8, 42, 198, '#8fc6ea', 7) + _.p('M290 78l12-20 8 10 12-18 10 17v31h-42z', '#fff') + [[297, 20], [309, 32], [321, 16], [326, 40], [302, 46], [315, 50]].map(function (a) { return _.c(a[0], a[1], 1.700, '#fff'); }).join('') + _.r(290, 98, 42, 108, '#dfe9ef', 7) + _.r(290, 98, 42, 12, '#d7b06a') + _.l('M296 98v12M303 98v12M310 98v12M317 98v12M324 98v12', '#a87d38', 1.300) +
        _.el(311, 172, 19, 30, '#8b94a5') + _.el(311, 172, 14, 25, '#5ab4e0') + _.c(296, 150, 4.500, '#a5adbb') + _.c(326, 152, 4, '#a5adbb') + _.c(294, 190, 5, '#a5adbb') + _.c(328, 188, 4.500, '#a5adbb') + yz(306, 184, 4) + yz(317, 178, 3.500) + yg(304, 164) + yg(318, 166) +
        /* 走的路 */
        _.l('M104 196h8M204 150h8M282 160h8', RD, 4, 'stroke-dasharray=".01 7"');
    }],
    kusuriji: ['0 0 340 112', function () {   /* 一天:兩餐和睡覺;藥要在哪一段吃 */
      function bowl(x) { return _.p('M' + (x - 13) + ' 58q2-11 13-11t13 11z', '#fff') + _.p('M' + (x - 17) + ' 57h34q-1 15-11 17h-12q-10-2-11-17z', '#e2705a') + _.l('M' + (x - 14) + ' 62h28', '#fff', 1.600) + _.l('M' + (x - 5) + ' 43q-3-4 0-8M' + (x + 5) + ' 43q-3-4 0-8', S, 1.800); }
      return _.r(0, 0, 340, 112, YB, 16) + _.p('M262 0h62q16 0 16 16v80q0 16-16 16h-62z', '#26306a') + _.p('M322 12a9 9 0 1 0 7 15 8 8 0 0 1-7-15z', '#ffe08a') + _.c(276, 16, 1.200, '#fff') + _.c(296, 28, 1.200, '#fff') + _.c(272, 40, 1, '#fff') +
        bowl(86) + bowl(216) + _.t(86, 24, 'ごはん', 10, 'var(--ink)') + _.t(216, 24, 'ごはん', 10, 'var(--ink)') + cat('mint', 304, 58, .660, { eye: 'close' }) + _.t(326, 46, 'z', 10, '#c9c7ff') +
        _.l('M12 92h316', '#8d97b8', 3) + _.l('M66 92h40M196 92h40', '#e2705a', 9);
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
    var k = box.querySelector('.kwalk'), w = k && k.getAttribute('data-w').split(',')[n]; if (w) k.style.transform = 'translate(' + w.replace(' ', 'px,') + 'px)';   /* 走路的圖:貓走到這一句 */
    if (b !== btn) JP.say(btn.getAttribute('data-say'));   /* 點圖上的號碼也會念 */
  });

  /* ================= 情境課:有編號的圖 + 一句一句(點了會念;走路的圖,貓會跟著走)================= */
  var PIN = {
    michi: { p: [[43, 181], [36, 120], [124, 60], [200, 112], [264, 58]], w: [[78, 224], [78, 184], [78, 118], [104, 80], [240, 82], [282, 74]], c: 'nabi' },
    karada: { p: [[36, 26], [284, 58], [36, 92], [284, 110], [36, 162], [284, 146], [36, 224]] },
    kusuriji: { p: [[46, 92], [120, 92], [152, 92], [278, 92]] }
  };
  function steps(name) {
    return function (x) {
      var P = PIX[name], q = PIN[name]; if (!_) return '';
      var R = x.rows.map(function (r, i) { return Array.isArray(r) ? { x: i, j: r[0], z: r[1], d: r[2] } : r; });
      var mk = R.map(function (r, i) { var a = q.p[r.x]; return '<g class="kpin" data-n="' + (i + 1) + '" transform="translate(' + a[0] + ' ' + a[1] + ')"><circle r="11.500"/><text y="4.400" font-size="13" text-anchor="middle" font-weight="800">' + (i + 1) + '</text></g>'; }).join('');
      if (q.w) mk = '<g class="kwalk" data-w="' + q.w.map(function (a) { return a.join(' '); }).join(',') + '" style="transform:translate(' + q.w[0][0] + 'px,' + q.w[0][1] + 'px)">' + cat(q.c, 0, 0, .720) + '</g>' + mk;
      return '<div class="kmap">' + _.svg(P[0], P[1]() + mk, 'kmp') + '<div class="kml one">' + R.map(function (r, i) {
        return '<button type="button" class="kmb" data-n="' + (i + 1) + '"' + sayAt(r.j) + '><i>' + (i + 1) + '</i><span>' + J(r.j) + '<b>' + Z(r.z) + '</b>' + (r.d ? '<small>' + JP.rich(r.d) + '</small>' : '') + '</span></button>'; }).join('') + '</div></div>';
    };
  }

  /* ================= 標價牌 ================= */
  var ITEM = {
    uwagi: function () { return _.p('M22 12q10 6 20 0l12 7 6 26-9 3-4-14v20H17V34l-4 14-9-3 6-26z', '#4a8fd0') + _.l('M32 16v38', '#2c5f96', 1.800) + _.c(37, 27, 1.800, '#fff') + _.c(37, 37, 1.800, '#fff') + _.c(37, 47, 1.800, '#fff') + _.r(20, 41, 8, 2.600, '#2c5f96', 1) + _.p('M22 12q10 6 20 0l3 6q-13 8-26 0z', '#cfe3f5'); },
    mafura: function () { return _.p('M12 14q20-9 40 0l2 12q-22 9-44 0z', '#a5633f') + _.p('M36 24l14-2 4 32H40z', '#87553a') + _.l('M41 54v5M45.500 54v5M50 54v5M54 53.500v5', '#a5633f', 2) + _.l('M18 13l2 14M28 11l1 17M38 11v17M39 34l12-1M40 43l12-1', '#f3dcb8', 2.600); },
    kutsu: function () { return _.p('M8 20q8 4 14 0l6 10q8 6 24 8 6 2 6 10H8z', '#e2705a') + _.r(7, 47, 52, 6, '#fff6e4', 3, 'stroke="#c9a98a" stroke-width="1"') + _.l('M25 29l7-3M29 33l7-3M34 36l6-3', '#fff', 2.200) + _.p('M8 20q8 4 14 0l2 4q-8 5-16 1z', '#b9503c'); }
  };
  function yen(n, key) { var v = +String(n).replace(/,/g, ''); return '{' + n + '円|' + root.NUM.int(v) + 'えん}=円'; }
  function T(m) { return '<span class="jv">' + JP.html(m, { noRo: true }) + '</span>'; }
  function nefuda(x) {
    return '<div class="nfd">' + x.rows.map(function (r) {
      return '<div class="nf"><div class="nfi">' + _.svg('0 0 64 64', ITEM[r.ic](), 'nfs') + '</div><div class="nfb"><p class="nfn">' + T(r.n) + '<em class="' + (r.was ? '' : 'nw') + '">' + T(r.off) + '</em></p>' +
        '<p class="nfp">' + (r.was ? '<s>' + Z(r.was) + '円</s><i aria-hidden="true">→</i>' : '') + '<b>' + Z(r.now) + '<small>円</small></b>' + T('{税抜|ぜいぬ}き=税抜') + '</p><p class="nft">' + T('{税込|ぜいこ}み=税込') + '<b>' + Z(r.tax) + '<small>円</small></b>' + root.UI.sayBtn('{税込|ぜいこ}み=税込 で=で:狀態 ' + yen(r.tax) + ' です 。', true) + '</p></div><p class="nfz">' + Z(r.z) + '</p></div>';
    }).join('') + '</div>';
  }

  /* ================= 藥袋 ================= */
  function fukuro(x) {
    function pick(a, c) { return '<p class="ykc ' + c + '">' + a.map(function (q) { return '<span class="' + (q[1] ? 'on' : '') + '">' + T(q[0]) + (q[1] ? '<i class="sr">(圈起來)</i>' : '') + '</span>'; }).join('') + '</p>'; }
    return '<div class="ykb"><div class="ykh">' + T(x.kind) + '<small>' + Z(x.kz || '吃的藥') + '</small></div><p class="ykn">' + T(x.name) + '</p><ul>' + x.rows.map(function (r) { return '<li>' + T(r[0]) + '<small>' + Z(r[1]) + '</small></li>'; }).join('') + '</ul>' + pick(x.when, 'a') + pick(x.meal, 'b') + '</div>';
  }

  /* ================= 告示牌:○ 要做、✕ 不可以 ================= */
  function hito(x, y, k, f) { return _.g('translate(' + x + ' ' + y + ') scale(' + k + ')', _.c(0, 0, 6, f) + _.p('M-9 20q0-12 9-12t9 12z', f)); }
  var KOKU = {
    arau: function () { return cat('yuzu', 24, 29, .800, { eye: 'happy' }) + _.l('M8 6h9q4 0 4 4', '#6f7f98', 2.600) + _.p('M16 9h10l2 4H14z', '#6f7f98') + _.l('M17 15l-1 3M21 15v3M25 15l1 3', '#4fa3d8', 1.700) + _.c(12, 36, 4, '#fff', 'stroke="#a9c6dc" stroke-width="1"') + _.c(36, 37, 5, '#fff', 'stroke="#a9c6dc" stroke-width="1"') + _.c(31, 42, 3.200, '#fff', 'stroke="#a9c6dc" stroke-width="1"') + _.c(38, 26, 2.400, '#fff', 'stroke="#a9c6dc" stroke-width="1"'); },
    kami: function () { return _.c(24, 10, 6, '#5b3a29') + _.p('M12 29q-2-16 12-16t12 16z', '#5b3a29') + _.el(24, 28, 9.500, 10, '#f9d6bb') + _.p('M14.500 26q2-9 9.500-10 7.500 1 9.500 10-6-1-9.500-5-3.500 4-9.500 5z', '#5b3a29') + _.l('M19.500 14.500q4.500 2.500 9 0', '#ffc220', 2.600) + _.c(20.500, 29.500, 1.300, '#2b2a27') + _.c(27.500, 29.500, 1.300, '#2b2a27') + _.l('M21.500 33.500q2.500 2 5 0', '#a5523a', 1.500) + _.p('M10 47q1-9 14-9t14 9z', '#5a93dc'); },
    cam: function () { return _.r(7, 15, 34, 24, '#4a5162', 4) + _.p('M17 15l3-5h8l3 5z', '#4a5162') + _.c(24, 27, 8.500, '#dff1fb') + _.c(24, 27, 5, '#2b3a55') + _.c(22, 25, 1.600, '#fff') + _.c(36, 20, 1.700, '#ffd25a'); },
    taoru: function () { return _.p('M4 30q5-4 10 0t10 0 10 0 10 0v14H4z', '#7cc4e8') + _.p('M15 8h18v27q-4.500 3-9 0t-9 0z', '#fff', 'stroke="#9fb3cc" stroke-width="1.400"') + _.l('M15 14h18', '#e2705a', 2.200) + _.l('M4 37q5-4 10 0t10 0 10 0 10 0', '#fff', 1.800, 'opacity=".8"'); },
    oyogu: function () { return _.p('M4 30q5-4 10 0t10 0 10 0 10 0v14H4z', '#7cc4e8') + _.c(31, 20, 5.500, '#4a5162') + _.l('M6 29q9-9 18-4l5 3M24 25l-7-10 9-4', '#4a5162', 5) + _.l('M4 37q5-4 10 0t10 0 10 0 10 0', '#fff', 1.800, 'opacity=".8"'); },
    hashiru: function () { return _.c(30, 9, 5.500, '#4a5162') + _.l('M27 17l-7 11 8 5-3 10M20 28l-10 3M27 18l8 6 5-4M26 17l-9 1-4 6', '#4a5162', 4.600) + _.l('M4 14h7M3 21h5', '#9aa4b8', 2.200) + _.el(33, 44, 10, 2.600, '#7cc4e8'); },
    /* 講義 N3:牆上的規定 */
    kutsu: function () { return _.p('M6 15q7 4 13 0l5 9q6 6 18 7 5 2 5 9H6z', '#e2705a') + _.r(5, 38, 41, 5, '#fff6e4', 2.500, 'stroke="#c9a98a" stroke-width="1"') + _.l('M21 23l6-3M25 27l6-3M29 30l5-3', '#fff', 2) + _.p('M6 15q7 4 13 0l2 4q-7 4-15 1z', '#b9503c'); },
    hi: function () { return _.p('M25 3q14 12 14 25a15 15 0 0 1-30 0q0-9 8-14 0 7 4 8 5-9 4-19z', '#ef6a3a') + _.p('M25 22q6 6 6 12a7 7 0 0 1-14 0q0-4 3-7 1 3 3 3 1-4 2-8z', '#ffd25a'); },
    denwa: function () { return _.r(8, 5, 20, 38, '#3b4560', 4) + _.r(10.500, 9, 15, 28, '#a9d4f0', 1.500) + _.c(18, 40, 1.500, '#cfd6e2') + _.l('M33 17q4 7 0 14M38.500 12.500q7 11.500 0 23', '#4a5162', 3) + _.p('M13 16h10v7h-5l-3 3v-3h-2z', '#fff'); },
    esa: function () { return cat('neji', 24, 19, .660, { eye: 'big' }) + _.p('M7 32h34l-4 12H11z', '#3b8fd8') + _.el(24, 32, 17, 3.600, '#8a5a34') + _.c(17, 31.500, 2.200, '#c98a45') + _.c(24, 30.500, 2.400, '#c98a45') + _.c(31, 31.500, 2.200, '#c98a45'); },
    narabu: function () { return hito(14, 7, .700, '#3b8fd8') + hito(34, 7, .700, '#e2705a') + hito(14, 27, .800, '#2f6fb0') + hito(34, 27, .800, '#c24f3a') + _.l('M24 4v40', '#9aa4b8', 1.600, 'stroke-dasharray="3 4"'); }
  };
  function kokuchi(x) {
    return '<div class="kkc">' + x.rows.map(function (r) {
      return '<button type="button" class="' + (r.ok ? 'ok' : 'ng') + '"' + sayAt(r.j) + '>' + _.svg('0 0 60 60', _.c(30, 30, 27, '#fff') + _.g('translate(7.500 6) scale(.940)', KOKU[r.p]()) + _.c(30, 30, 27, 'none', 'stroke="' + (r.ok ? '#2f9e5f' : '#d8332a') + '" stroke-width="4.500"') + (r.ok ? '' : _.l('M11.500 11.500l37 37', '#d8332a', 4.500)), 'kks') +
        '<span>' + J(r.j) + '<small><b aria-hidden="true">' + (r.ok ? '○' : '✕') + '</b> ' + Z(r.z) + '</small></span></button>'; }).join('') + '</div>';
  }

  /* ================= 水溫:貓的表情 + 溫度計 ================= */
  function ondo(x) {
    function hue(n) { return n > 85 ? '#d8332a' : n > 65 ? '#ee7430' : n > 50 ? '#f2a51f' : n > 25 ? '#8ab8c9' : '#3b8fd8'; }
    return '<div class="kod">' + x.rows.map(function (r) {
      return '<button type="button"' + sayAt(r.j) + '>' + _.svg('0 0 52 52', _.c(26, 27, 25, hue(r.n), 'opacity=".22"') + cat('yuzu', 26, 32, .900, { eye: r.e === 'wow' ? 'big' : r.e === 'open' ? 'dot' : r.e, meow: r.e === 'wow' ? 1 : 0 }) + (r.n > 85 ? _.l('M6 14l4 3M5 22h4M46 14l-4 3M47 22h-4', '#d8332a', 2.200) : r.n < 25 ? _.l('M5 20l4 2-4 2 4 2M47 20l-4 2 4 2-4 2', '#3b8fd8', 1.800) : ''), 'kof') +
        '<span class="kot"><b>' + Z(r.t) + '</b><i><em style="width:' + r.n + '%;background:' + hue(r.n) + '"></em></i></span><span class="koj">' + J(r.j) + '<small>' + Z(r.z) + '</small></span></button>'; }).join('') + '</div>';
  }

  /* ================= 登機證 ================= */
  function tojoken(x) {
    var pl = _.svg('0 0 38 15', '<path fill="currentColor" d="M2 8.500 7 7l6 2.500 5.500-1L10 1l3-1 13 7 5.500-1q4-.3 4.500 1.500-.2 2-4 2.700L12 13.500 5 12z"/>', 'ktp');
    return '<div class="ktk"><div class="kth">' + T('{搭乗券|とうじょうけん}') + '<small>登機證</small><b>' + Z(x.no) + '</b></div><p class="ktn">' + T(x.name) + '</p>' +
      '<div class="ktr"><span>' + T(x.from[0]) + '<small>' + Z(x.from[1]) + '</small></span>' + pl + '<span>' + T(x.to[0]) + '<small>' + Z(x.to[1]) + '</small></span></div>' +
      '<dl>' + x.rows.map(function (r) { return '<div class="' + (r[3] ? 'im' : '') + '"><dt>' + T(r[0]) + '<small>' + Z(r[1]) + '</small></dt><dd>' + Z(r[2]) + '</dd></div>'; }).join('') + '</dl><div class="ktbc" aria-hidden="true"></div></div>';
  }

  /* ================= 出發看板(LED 永遠是黑底)================= */
  function board(x) {
    return '<div class="kbd"><p class="kbh">' + T('{出発|しゅっぱつ}') + '<small>出發</small></p>' + x.rows.map(function (r) {
      var g = /^\d+$/.test(r[3]);
      return '<button type="button" class="' + r[6] + '" data-say="' + JP.esc(JP.plain(r[1]) + '、' + (g ? '搭乗口' + r[3] + '番、' : '') + JP.plain(r[4])) + '"><b>' + Z(r[0]) + '</b><span class="kbt">' + J(r[1]) + '<small>' + Z(r[2]) + '</small></span><i>' + (g ? r[3] : '<span class="sr">沒有登機門</span>-') + '</i><span class="kbs">' + J(r[4]) + '<small>' + Z(r[5]) + '</small></span></button>'; }).join('') + '</div>';
  }

  /* ================= 行李:隨身帶、託運、帶不回台灣 ================= */
  var MOTSU = {
    denchi: function () { return _.r(13, 6, 22, 36, '#3f4a5f', 4) + _.r(16, 10, 16, 21, '#e9eef6', 2) + _.p('M26 12l-7 10h5l-2 8 7-10h-5z', '#f2a51f') + _.r(18, 35, 5, 3, '#9aa4b8', 1) + _.r(26, 35, 4, 3, '#9aa4b8', 1); },
    ryoken: function () { return _.r(10, 5, 28, 38, '#2f6b4a', 3) + _.l('M14 6v36', '#235138', 1.400) + _.g('translate(25.500 21) scale(.950)', _.pad(0, 0, 1, '#f3d27a', 0)) + _.l('M19 34h13M21.500 38h8', '#f3d27a', 1.800); },
    sumaho: function () { return _.r(14, 4, 20, 40, '#2b3040', 4) + _.r(16, 8, 16, 30, '#8fc6ea', 1.500) + _.c(24, 41, 1.500, '#cfd6e2') + cat('sora', 24, 26, .400); },
    hocho: function () { return _.g('rotate(-38 24 24)', _.p('M2 17h27v14H13Q2 29 2 17z', '#d7dee9', 'stroke="#8d97ab" stroke-width="1.200"') + _.r(29, 17, 16, 8, '#6b4a2e', 2.500) + _.c(34, 21, 1.200, '#e9c9a0') + _.c(40, 21, 1.200, '#e9c9a0')); },
    bin: function () { return _.r(19, 4, 6, 8, '#6f7f98', 1) + _.p('M14 5h11v4H14z', '#6f7f98') + _.r(12, 12, 24, 32, '#f0a0c0', 5) + _.r(15, 20, 18, 15, '#fff', 2) + _.p('M24 22q5 6 5 8.500a5 5 0 0 1-10 0q0-2.500 5-8.500z', '#5ab4e0'); },
    miso: function () { return _.p('M6 18h36l-3 22q-.5 3-4 3H13q-3.500 0-4-3z', '#c9803a') + _.r(4, 12, 40, 8, '#e9b26c', 3) + _.r(12, 24, 24, 13, '#fff6e4', 2) + _.t(24, 34.500, 'みそ', 10, '#7a4a1e'); },
    niku: function () { return _.p('M9 7h30v34q-3-2-5 0t-5 0-5 0-5 0-5 0-5 0z', '#e2483d') + _.r(9, 7, 30, 5, '#b3271f') + _.p('M15 20q6-5 14 0t6 9-10 6-12-6 2-9z', '#8a3a24') + _.l('M18 24q5-3 9 0M18 29q6-2 11 1', '#d98a5e', 1.800); },
    manju: function () { return _.p('M5 34q-1-22 19-22t19 22q0 6-19 6T5 34z', '#fffaf0', 'stroke="#c9b799" stroke-width="1.500"') + _.l('M24 12q-1 6-6 9M24 12q1 6 6 9M24 12v8', '#c9b799', 1.700) + _.l('M14 8q-3-3 0-6M34 8q-3-3 0-6', '#a9b1c4', 1.900); },
    kudamono: function () { return _.p('M20 17q-13-6-15 8-1 14 9 19 4 1.500 6 0 3 1.500 6 0 10-5 9-19-2-14-15-8z', '#d8433a') + _.l('M20 17q0-7 4-10', '#7a5230', 2.600) + _.p('M23 10q7-6 12 0-7 4-12 0z', '#4aa564') + _.l('M11 25q0-4 4-5', '#fff', 2.200, 'opacity=".7"') + _.c(38, 35, 8, '#f79a2e') + _.c(35.500, 32.500, 1.200, '#fff', 'opacity=".8"'); }
  };
  var KABAN = [
    ['te', '{手荷物|てにもつ}', '隨身帶上飛機', function () { return _.p('M16 13V9q0-5 8-5t8 5v4', 'none', 'stroke="#2f7d4f" stroke-width="3"') + _.r(9, 12, 30, 31, '#4aa56e', 8) + _.r(14, 26, 20, 13, '#2f7d4f', 3) + _.l('M14 21h20', '#fff', 2.200) + _.r(22, 30, 4, 4, '#ffd25a', 1); }],
    ['azu', '{預|あず}ける', '託運', function () { return _.l('M18 12V5h12v7', '#8a5a34', 3) + _.r(7, 12, 34, 29, '#e8602f', 5) + _.l('M15 13v27M33 13v27', '#b8431c', 2.600) + _.r(19, 22, 10, 8, '#fff', 1.500) + _.c(14, 44, 2.600, '#4a5162') + _.c(34, 44, 2.600, '#4a5162'); }],
    ['dame', 'だめ', '不能帶回台灣', function () { return _.c(24, 24, 18, '#fff', 'stroke="#d8332a" stroke-width="5"') + _.l('M12 12l24 24', '#d8332a', 5); }]
  ];
  function kaban(x) {
    return '<div class="kbn">' + KABAN.map(function (k) {
      return '<div class="' + k[0] + '"><p class="kbnh">' + _.svg('0 0 48 48', k[3](), 'kbi') + '<span>' + T(k[1]) + '<small>' + k[2] + '</small></span></p><div class="kbl">' + x.rows.filter(function (r) { return r.to === k[0]; }).map(function (r) {
        return '<button type="button"' + sayAt(r.j) + '>' + _.svg('0 0 48 48', MOTSU[r.p](), 'kbm') + J(r.j) + '<small>' + Z(r.z) + '</small></button>'; }).join('') + '</div></div>'; }).join('') + '</div>';
  }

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

  /* ================= 講義 N3:房間的格局 ================= */
  function room(x, y, w, h, f, t, s) { return _.r(x, y, w, h, f) + _.r(x, y, w, h, 'none', 0, 'stroke="' + S + '" stroke-width="2.400"') + (t ? _.t(x + w / 2, y + h / 2 + (s || 9) * .36, t, s || 9, 'var(--ink)') : ''); }
  function doorA(x, y, q, a) { return _.g('translate(' + x + ' ' + y + ') rotate(' + a + ')', _.l('M0 0h' + q, CD, 3.600, 'style="stroke-linecap:butt"') + _.p('M0 0v' + q + 'A' + q + ' ' + q + ' 0 0 0 ' + q + ' 0z', CD, 'opacity=".75" stroke="' + S + '" stroke-width="1"')); }   /* 門:牆上開一個口 + 四分之一圓 */
  function winA(x, y, w, v) { return v ? _.r(x - 2, y, 4, w, 'var(--c-sky)', 1) : _.r(x, y - 2, w, 4, 'var(--c-sky)', 1); }
  function bed(x, y, w, h) { return _.r(x, y, w, h, '#5a93dc', 3) + _.r(x + 2, y + 2, w - 4, 8, '#fff', 2); }
  function sink(x, y) { return _.r(x, y, 20, 9, '#cfd8e6', 1, 'stroke="' + S + '" stroke-width=".800"') + _.c(x + 5, y + 4.500, 2.200, '#fff') + _.c(x + 14.500, y + 4.500, 2.600, '#6f7f98'); }
  var MADO = {
    '1K': function () {
      return room(46, 6, 82, 80, YB) + room(6, 6, 40, 30, 'var(--c-sky-bg)', '風呂', 9) + room(6, 36, 40, 50, 'var(--c-brown-bg)') + sink(10, 41) + _.t(35, 63, 'K', 12, 'var(--ink)') + doorA(46, 62, 14, 90) + doorA(12, 86, 14, 0) + _.t(26, 81.500, '玄関', 7, 'var(--ink)') + winA(128, 24, 40, 1) +
        bed(94, 48, 28, 34) + _.t(76, 24, '洋室', 9.500, 'var(--ink)') + cat('sato', 74, 62, .620, { eye: 'close' });
    },
    '1LDK': function () {
      return room(6, 38, 74, 48, YB) + room(80, 6, 48, 50, GB) + room(80, 56, 48, 30, 'var(--c-sky-bg)', '風呂', 9) + room(6, 6, 74, 32, 'var(--c-brown-bg)') + _.r(7.200, 34, 71.600, 8, YB) + sink(12, 11) + _.t(47, 30, 'LDK', 12, 'var(--ink)') + doorA(80, 38, 13, 90) + doorA(80, 84, 13, -90) + doorA(12, 86, 13, 0) + winA(100, 6, 20) + winA(30, 86, 40) +
        bed(98, 24, 25, 28) + _.t(104, 19, '寝室', 8.500, 'var(--ink)') + _.r(38, 60, 26, 12, '#e2705a', 3) + cat('sato', 51, 56, .560, { eye: 'happy' });
    },
    '2LDK': function () {
      return room(6, 40, 62, 46, YB) + room(6, 6, 62, 34, 'var(--c-brown-bg)') + _.r(7.200, 36, 59.600, 8, YB) + sink(11, 11) + _.t(41, 31, 'LDK', 12, 'var(--ink)') + room(68, 6, 60, 32, GB) + room(68, 54, 60, 32, 'var(--c-pink-bg)') + room(68, 38, 60, 16, 'var(--c-sky-bg)', '風呂', 8) + doorA(68, 22, 12, 90) + doorA(68, 70, 12, 90) + doorA(12, 86, 13, 0) + winA(90, 6, 28) + winA(90, 86, 28) + winA(30, 86, 28) +
        bed(104, 10, 20, 24) + _.t(90, 18, '寝室', 8, 'var(--ink)') + _.el(113, 75, 13, 5, '#e2705a') + cat('sato', 113, 67.500, .520) + _.t(85, 65, '寝室', 8, 'var(--ink)');
    }
  };
  function madori(x) {
    return '<div class="kmd">' + x.rows.map(function (r) { return '<div>' + _.svg('0 0 134 92', MADO[r.p](), 'kmdi') + '<div class="kmdb"><b>' + Z(r.p) + '</b><div class="gpj">' + T(r.j) + root.UI.sayBtn(r.j, true) + '</div><small>' + Z(r.z) + '</small></div></div>'; }).join('') + '</div>';
  }

  /* ================= 折線圖:增、減、不變、忽多忽少 ================= */
  var GRF = {
    up: ['M20 60l18-6 16-3 16-12 16-5 18-22', '#e2705a', function () { return cat('tora', 118, 18, .400) + cat('mike', 118, 40, .400); }],
    down: ['M20 14l18 6 16 4 16 14 16 5 18 17', '#3b8fd8', function () { return _.g('translate(118 48)', _.l('M0-9v18M-8-4.500l16 9M8-4.500l-16 9M-2.500-8L0-5.500 2.500-8M-2.500 8L0 5.500 2.500 8', '#5aa9dc', 1.800)); }],
    flat: ['M20 36h84', '#3f9a6a', function () { return _.p('M108 36l11-9 11 9z', RD) + _.r(111, 35, 16, 13, CD, 1, 'stroke="' + S + '" stroke-width="1"') + _.r(116.500, 40, 5, 8, BR, .5); }],
    zig: ['M20 44l13-22 13 26 14-28 14 28 14-26 16 22', '#8a5ac8', function () { return _.r(107, 48, 23, 9, '#aab2c0', 2) + _.r(113, 50, 11, 4, '#fff', 1) + cat('sato', 118.500, 38, .480, { eye: 'close' }); }]
  };
  function graph(x) {
    return '<div class="kzs">' + x.rows.map(function (r) {
      var g = GRF[r.p], e = /(-?[\d.]+)\D+(-?[\d.]+)$/.exec(g[0]);
      return '<button type="button"' + sayAt(r.j) + '><small class="kzst">' + Z(r.t) + '</small>' + _.svg('0 0 134 74', _.l('M20 24h90M20 42h90', LN, 1, 'stroke-dasharray="2 4"') + _.l('M14 6v60h112', S, 1.800) + _.l(g[0], g[1], 3.400) + g[2](), 'kzsi') + J(r.j) + '<small>' + Z(r.z) + '</small></button>'; }).join('') + '</div>';
  }

  /* ================= 調味料的順序:さしすせそ,罐子裡躲著同名的貓 ================= */
  var JAR = { sato: ['#fff8ee', '#e9d9c3'], shio: ['#f4f8fc', '#cfdbe8'], su: ['#f8efc4', '#e6d58c'], shoyu: ['#5a2f1f', '#3d1e13'], miso: ['#c98a45', '#a86a2b'] };
  function sashisu(x) {
    return '<div class="kss">' + x.rows.map(function (r, i) {
      var c = JAR[r.c || 'su'];
      return '<button type="button"' + sayAt(r.j) + '>' + _.svg('0 0 64 82', (r.c ? cat(r.c, 32, 24, r.c === 'sato' ? 1 : .860) : _.l('M16 34q-2-16 1-26l8 5q7-2 14 0l8-5q3 10 1 26', S, 1.600, 'stroke-dasharray="2.500 4"') + _.t(32, 30, '?', 15, S)) +
          _.p('M12 38h40q5 2 5 8v26q0 7-7 7H14q-7 0-7-7V46q0-6 5-8z', 'rgba(255,255,255,.55)', 'stroke="' + S + '" stroke-width="1.600"') + _.p('M9.500 48q6-3 11.500 0t11.500 0 11.500 0 10.500 0v24q0 5-5 5h-35q-5 0-5-5z', c[0]) + _.l('M9.500 48q6-3 11.500 0t11.500 0 11.500 0 10.500 0', c[1], 2) + _.r(9, 33.500, 46, 6.500, '#d9a86a', 3) +
          (r.c ? _.el(23, 35, 4.500, 3.600, r.c === 'shoyu' ? '#2b2530' : r.c === 'miso' ? '#b9793c' : '#fff', 'stroke="' + S + '" stroke-width=".900"') + _.el(41, 35, 4.500, 3.600, r.c === 'shoyu' ? '#2b2530' : r.c === 'miso' ? '#b9793c' : '#fff', 'stroke="' + S + '" stroke-width=".900"') : '') +
          _.r(18, 51, 28, 23, '#fff', 4, 'stroke="' + S + '" stroke-width="1"') + _.t(32, 69, r.w, 17, '#33222c'), 'ksi') +
        '<span><i aria-hidden="true">' + (i + 1) + '</i>' + J(r.j) + '<b>' + Z(r.t) + '</b><small>' + Z(r.z) + '</small></span></button>'; }).join('') + '</div>';
  }

  /* ================= 妹妹畫的海報(紙永遠是淺色)================= */
  function poster(x) {
    var pic = '';
    [[24, 20, 6], [52, 10, 4.500], [262, 16, 6], [288, 40, 5], [236, 34, 4], [14, 52, 4.500]].forEach(function (a) { pic += petals(a[0], a[1], a[2], '#ff9db8'); });
    pic += _.p('M0 104q80-16 150-8t150-4v28H0z', '#bfe0a8') + _.p('M196 92V58h70v34z', '#fff3df', 'stroke="#7a5230" stroke-width="2.600" stroke-linejoin="round"') + _.p('M186 60l45-28 45 28z', '#d8664a', 'stroke="#7a5230" stroke-width="2.600" stroke-linejoin="round"') + _.r(223, 68, 16, 24, '#8fc6ea', 1, 'stroke="#7a5230" stroke-width="2.200"') + _.r(204, 66, 12, 11, '#8fc6ea', 1, 'stroke="#7a5230" stroke-width="2"') + _.r(246, 66, 12, 11, '#8fc6ea', 1, 'stroke="#7a5230" stroke-width="2"') +
      _.el(112, 88, 62, 30, '#fffdf8', 'stroke="#7a5230" stroke-width="2.800"') + _.l('M168 80q26-4 20-28', '#7a5230', 15) + _.l('M168 80q26-4 20-28', '#fffdf8', 10) + _.g('translate(92 58) scale(1.120 1)', _.face('sato', 0, 0, 1.700, { eye: 'happy' })) + _.el(84, 112, 13, 7, '#fffdf8', 'stroke="#7a5230" stroke-width="2.200"') + _.el(132, 113, 13, 7, '#fffdf8', 'stroke="#7a5230" stroke-width="2.200"');
    return '<div class="kps"><i class="tp a"></i><i class="tp b"></i><p class="kph">' + T(x.head[0]) + '<small>' + Z(x.head[1]) + '</small></p>' + _.svg('0 0 300 122', pic, 'kpi') + '<p class="kpb">' + T(x.sub[0]) + root.UI.sayBtn(x.sub[0], true) + '<small>' + Z(x.sub[1]) + '</small></p><dl>' +
      x.rows.map(function (r) { return '<div><dt>' + T(r[0]) + '</dt><dd>' + T(r[1]) + root.UI.sayBtn(r[0] + ' 、 ' + r[1], true) + '<small>' + Z(r[2]) + '</small></dd></div>'; }).join('') + '</dl></div>';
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

  if (root.UI) { root.UI.FIG.map = map; root.UI.FIG.week = week; root.UI.FIG.cal = cal; root.UI.FIG.day = day; root.UI.FIG.fam = fam; root.UI.FIG.seas = seas; root.UI.FIG.clock = clock; ['michi', 'karada', 'kusuriji'].forEach(function (n) { root.UI.FIG[n] = steps(n); }); root.UI.FIG.nefuda = nefuda; root.UI.FIG.fukuro = fukuro; root.UI.FIG.kokuchi = kokuchi; root.UI.FIG.ondo = ondo; root.UI.FIG.tojoken = tojoken; root.UI.FIG.board = board; root.UI.FIG.kaban = kaban; root.UI.FIG.madori = madori; root.UI.FIG.graph = graph; root.UI.FIG.sashisu = sashisu; root.UI.FIG.poster = poster; }
  root.KOGIFIG = { TYPES: ['map', 'week', 'cal', 'day', 'fam', 'seas', 'clock', 'michi', 'karada', 'kusuriji', 'nefuda', 'fukuro', 'kokuchi', 'ondo', 'tojoken', 'board', 'kaban', 'madori', 'graph', 'sashisu', 'poster'], MADO: Object.keys(MADO), GRF: Object.keys(GRF), JAR: Object.keys(JAR), ITEM: Object.keys(ITEM), KOKU: Object.keys(KOKU), MOTSU: Object.keys(MOTSU), PIN: { michi: 5, karada: 7, kusuriji: 4 }, PIX: Object.keys(PIX), SKY: Object.keys(SKY), SEA: Object.keys(SEA), WEEK: WK.map(function (w) { return w[0]; }), DAY: DAY, FAM: FAM, CNT: Object.keys(CNT) };
})(typeof window !== 'undefined' ? window : globalThis);
