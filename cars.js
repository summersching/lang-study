/* cars.js — 貓貓列車:整列火車的插圖(全部本站自己畫的 SVG,不是任何一部作品、角色或真的列車)· v4(2026-12-25)
   ------------------------------------------------------------------
   每一頁是一隻不一樣的貓(花色、個性、車廂用途都不同)。淺色模式是白天(傍晚 4~7 點打開是夕陽、清晨 5~7 點是朝霞),深色模式是晚上。
   CAR.out(名稱)      車廂外觀(首頁:點哪一隻就進哪一頁)
   CAR.train(完成比例)  今天的練習:車頭 + 十隻小貓,練越多接越長
   CAR.view()         日文首頁最上面的風景(山是睡著的貓)
   CAR.scene(名稱)    每一頁頁首的場景
   CAR.face(誰, 大小)  一隻貓的臉(清單、介紹、小圖示)· CAR.CATS 每隻貓的名字、花色、個性
   車廂:loco 車頭 ふく先生 · cargo 積木車 みけ · tool 毛線車 とら · books 墨水車 くろ · meter 聽聲車 みかん · dining 食堂車 くつした
        sleeper 寢台車 ゆめ · poster 看板車 ラムネ · luggage 紙箱車 きなこ · deck 展望車 もふ · school 教室車 めがね(講義,特別長的一節)· depot 車庫 ねじ
   顏色:會跟著白天晚上變的用 CSS 變數(--sky1 --sky2 --sea --h1 --h2 --h3 --win …,寫在 neko.css);貓的顏色固定
   造型原則:貓是坐在車上的乘客兼車廂,有輪子、有連結器;不畫多隻腳的貓公車、不在車頭正面畫臉、不用別人的角色特徵 */
(function (root) {
  'use strict';
  var K = '#1c2447', W = 'var(--wk)', UID = 0;   /* 線條:深藍黑;車輪、底盤、連結器:晚上會亮一點 */
  var SK = { natsu: '#f9d6bb', haru: '#f3d1b4', clerk: '#f6d5bc' };
  function r(x, y, w, h, f, rx, more) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '"' + (rx ? ' rx="' + rx + '"' : '') + ' fill="' + f + '"' + (more ? ' ' + more : '') + '/>'; }
  function c(x, y, q, f, more) { return '<circle cx="' + x + '" cy="' + y + '" r="' + q + '" fill="' + f + '"' + (more ? ' ' + more : '') + '/>'; }
  function el(x, y, a, b, f, more) { return '<ellipse cx="' + x + '" cy="' + y + '" rx="' + a + '" ry="' + b + '" fill="' + f + '"' + (more ? ' ' + more : '') + '/>'; }
  function p(d, f, more) { return '<path d="' + d + '" fill="' + (f || 'none') + '"' + (more ? ' ' + more : '') + '/>'; }
  function l(d, s, w, more) { return '<path d="' + d + '" fill="none" stroke="' + s + '" stroke-width="' + (w || 2) + '" stroke-linecap="round" stroke-linejoin="round"' + (more ? ' ' + more : '') + '/>'; }
  function t(x, y, s, size, f, more) { return '<text x="' + x + '" y="' + y + '" font-size="' + size + '" fill="' + f + '" text-anchor="middle" font-weight="800" lang="ja"' + (more ? ' ' + more : '') + '>' + s + '</text>'; }
  function g(tr, s, more) { return '<g transform="' + tr + '"' + (more ? ' ' + more : '') + '>' + s + '</g>'; }
  function clip(d, s) { var id = 'k' + (++UID); return '<clipPath id="' + id + '"><path d="' + d + '"/></clipPath><g clip-path="url(#' + id + ')">' + s + '</g>'; }
  function wheel(x, y, q) { return '<g class="whl" style="transform-origin:' + x + 'px ' + y + 'px">' + c(x, y, q, W) + c(x, y, q * .62, 'var(--wh)') + l('M' + (x - q * .6) + ' ' + y + 'h' + q * 1.2 + 'M' + x + ' ' + (y - q * .6) + 'v' + q * 1.2, W, 1.1) + c(x, y, q * .22, W) + '</g>'; }
  function under(a, f) { return l('M-2 88h14M158 88h14', W, 4) + r(13, 83.5, 144, 6.5, f || W, 3) + (a || [34, 56, 114, 136]).map(function (x) { return wheel(x, 95.5, 8); }).join(''); }
  function svg(vb, s, cls) { return '<svg class="' + cls + '" viewBox="' + vb + '" aria-hidden="true" focusable="false">' + s + '</svg>'; }

  /* ---------- 貓 ----------
     b 底色 · d 深色花紋 · o 第二個花色 · e 耳朵裡面 · eye 眼睛(dot 圓點 / big 大眼 / close 睡著 / happy 笑 / wink 裝睡)· ec 眼珠 · ln 眼睛嘴巴的線 · wh 鬍鬚 · n 名字 · z 花色 · d1 個性 */
  var CATS = {
    fuku: { n: 'ふく先生', z: '白貓', b: '#fffdf8', e: '#f7b3b8', ol: '#dccfc2', eye: 'happy', s: '車長。負責拉車,也負責教你技巧。' },
    mike: { n: 'みけ', z: '三花貓', ol: '#dccfc2', b: '#fffaf1', d: '#4b3d39', o: '#f1943c', e: '#f7b3a8', eye: 'dot', s: '最愛玩積木,一次疊一個假名。' },
    tora: { n: 'とら', z: '銀色虎斑貓', b: '#c9d0dc', d: '#69738c', e: '#f0b9b2', eye: 'big', ec: '#a5d86a', s: '把毛線一條一條接起來,句子就通了。' },
    kuro: { n: 'くろ', z: '黑貓', b: '#2d2c36', d: '#17161d', e: '#6b5560', eye: 'big', ec: '#ffcd3c', ln: '#fff', wh: 'rgba(255,255,255,.6)', s: '尾巴沾墨水就能寫字。話很少。' },
    mikan: { n: 'みかん', z: '橘貓', b: '#f9ab48', d: '#dc7718', e: '#ffd9c2', eye: 'dot', mz: '#ffe9cf', s: '耳朵最靈,多少錢、幾點都聽得出來。' },
    kutsu: { n: 'くつした', z: '黑白貓', b: '#34343f', d: '#fffdf8', e: '#f0a7ad', eye: 'big', ec: '#8fd3a8', wh: 'rgba(28,36,71,.4)', s: '天生穿著禮服和白襪子,是食堂車的店員。' },
    yume: { n: 'ゆめ', z: '藍灰貓', b: '#8f9dbd', d: '#7382a6', e: '#d9b6cf', eye: 'close', s: '白天在寫日記,寫著寫著就睡著了。' },
    ramune: { n: 'ラムネ', z: '暹羅貓', ol: '#dcc9ac', b: '#f7ead6', d: '#5d4338', e: '#a77f73', eye: 'big', ec: '#4db4f2', wh: 'rgba(255,255,255,.7)', s: '很愛講話。不會說的時候,他幫你舉牌子。' },
    kinako: { n: 'きなこ', z: '棕色虎斑貓', b: '#cfa06a', d: '#80572f', e: '#f3cdb6', eye: 'big', ec: '#9ccb52', mz: '#f3dfc2', s: '把答錯的題目、想記的單字全部收進紙箱。' },
    mofu: { n: 'もふ', z: '長毛貓', b: '#fff3df', d: '#eebf8c', e: '#f7b3a8', ol: '#e3c7a4', eye: 'dot', tuft: 1, s: '坐在最後一節,看走過的路有多長。' },
    neji: { n: 'ねじ', z: '灰貓', b: '#aab0bd', d: '#7f8798', e: '#e3b8b4', eye: 'close', s: '在車庫顧零件,其實都在睡覺。' },
    megane: { n: 'めがね', z: '奶油貓', b: '#f6e7c9', d: '#7a5236', e: '#f3c3ae', ol: '#dcc7a0', eye: 'big', ec: '#8cc7e8', s: '臉上的花紋剛好像戴眼鏡。講義都是他寫的,一句一句念過才放上去。' },
    /* 下車遇到的貓(情境課) */
    sabi: { n: 'さび', z: '玳瑁貓', b: '#4d3b36', d: '#2b2221', o: '#e08c3b', e: '#b58578', eye: 'big', ec: '#f0d64f', ln: '#fff', wh: 'rgba(255,255,255,.62)', s: '每天坐在月台看車,自己從來沒上過車。' },
    shake: { n: 'しゃけ', z: '茶白貓', b: '#f0a055', d: '#fffdf8', o: '#cf7426', e: '#ffd9c2', eye: 'big', ec: '#b9d65a', s: '店裡的招牌貓。客人一坐下,他就坐到最靠近烤魚的位子。' },
    mame: { n: 'まめ', z: '乳牛貓', b: '#fdfbf6', d: '#2f2e37', e: '#f3b2ae', ol: '#d9d3c8', eye: 'big', ec: '#f0b429', s: '飯店的貓。客人來辦入住,他就先把鑰匙壓在肚子底下。' }
  };
  var HP = 'M-19 3C-20.600-5-20.400-16-18.600-25.400c.5-2.400 2.600-2.800 4.300-1.200L-6.600-19Q0-20.400 6.600-19l7.700-7.600c1.700-1.600 3.800-1.200 4.300 1.200C20.400-16 20.600-5 19 3 17.400 12.600 9.600 17 0 17S-17.400 12.600-19 3z';
  var EAR = 'M-16.300-21.800c.2-1.100 1-1.200 1.700-.600l5.300 5.200q-4.500 2.100-7.200 6.300-.4-5.500.2-10.900z';
  /* 臉上的花紋(畫在頭的範圍裡) */
  function mask(w, C) {
    if (w === 'mike') return p('M-24-30H1C2-20-1-11-9-8S-21-4-24-2z', C.o) + p('M5-30H24V2C16 2 9-5 8-12S4-22 5-30z', C.d);
    if (w === 'tora' || w === 'mikan' || w === 'kinako') return l('M0-20v8.500M-5.600-19.500-4.300-13M5.600-19.500 4.300-13', C.d, 2.8) + l('M-21-1l6.500 1M-20.500 5l6-.4M21-1l-6.500 1M20.500 5l-6-.4', C.d, 2.4) + (C.mz ? el(0, 9.500, 9.500, 7, C.mz) : el(0, 9.500, 9, 6.500, '#eef1f6'));
    if (w === 'kutsu') return p('M0-13C-2.500-5-6-1-12 2.500c-4 3-6 9-4 16h32c2-7 0-13-4-16C6-1 2.500-5 0-13z', '#fffdf8');
    if (w === 'shake') return l('M0-20v7M-6-19.500-5-13.500M6-19.500 5-13.500M-20.500-3l5 .600M20.500-3l-5 .600', C.o, 2.600) + p('M0-8C-2-1-5 1.500-10 5.500c-4 3.500-5 8-4 13h28c1-5 0-9.500-4-13C5 1.500 2-1 0-8z', C.d);
    if (w === 'ramune') return el(0, 5.500, 13.500, 11.500, C.d) + el(-15.500, -22, 7.500, 11, C.d) + el(15.500, -22, 7.500, 11, C.d);
    if (w === 'mofu') return p('M-24-32H-4Q-6-18-12-12T-24-4z', C.d) + p('M24-32H4Q6-18 12-12T24-4z', C.d) + el(0, 12, 13, 9, '#fffdf8');
    if (w === 'sabi') return p('M-24-32H-5C-2-25-3-18-9-15S-17-9-24-12z', C.o) + p('M24-5C18-7 13-2 14 4S10 12 6 18H24z', C.o) + p('M-21 7C-14 5-9 10-10 18H-24z', C.o) + p('M6-30H24V-12C17-10 10-14 9-19z', C.d) + l('M1-18l3 4M-4-9l-3 2M11-10l4-1', C.o, 2);
    if (w === 'mame') return p('M-24-32H-5C-1-25 0-13-2.500-5S-13 9-24 6z', C.d) + p('M24-31H15q-1 5 3 9l6 1zM24 7q-9-1-11 5l1 7h10z', C.d);
    if (w === 'megane') return c(-8, 0, 7.300, 'none', 'stroke="' + C.d + '" stroke-width="2.700"') + c(8, 0, 7.300, 'none', 'stroke="' + C.d + '" stroke-width="2.700"') + l('M-1.200-1.500q1.200-1 2.400 0M-15.200-1.500l-6-2.500M15.200-1.500l6-2.500', C.d, 2.400) + p('M-22-30l8 1-1 7q-4 2-8 7zM22-30l-8 1 1 7q4 2 8 7z', C.d);
    if (w === 'yume' || w === 'neji') return l('M-4.500-19-3.600-14.500M4.500-19 3.600-14.500M0-19.400v5.400', C.d, 2.200);
    return '';
  }
  function face(w, x, y, k, o) {
    o = o || {}; var C = CATS[w], eye = o.eye || C.eye, ln = C.ln || K, wh = C.wh || 'rgba(28,36,71,.42)', s = '';
    if (C.tuft) s += p('M-19-2q-8 3-9 9 4-1 6 1-3 4-2 8 5-3 9-1l30 0q4-2 9 1 1-4-2-8 2-2 6-1-1-6-9-9z', C.b, 'stroke="' + C.ol + '" stroke-width="1.200" stroke-linejoin="round"');
    s += p(HP, C.b) + clip(HP, mask(w, C)) + p(EAR, C.e) + g('scale(-1 1)', p(EAR, C.e));
    if (C.tuft) s += l('M-15.500-14.500q3-1 5 1M15.500-14.500q-3-1-5 1', '#fff3df', 2.200);
    if (C.ol) s += p(HP, 'none', 'stroke="' + C.ol + '" stroke-width="1.300"');
    if (o.cheek !== 0 && !/kuro|kutsu|ramune|sabi|mame/.test(w)) s += el(-12.600, 7, 3, 1.900, '#f59a8f', 'opacity=".5"') + el(12.600, 7, 3, 1.900, '#f59a8f', 'opacity=".5"');
    s += o.live ? '<g class="blk" style="transform-origin:0px 1px;animation-delay:' + (-(LIV.indexOf(w) * 1.7 + 1)) + 's">' : '<g>';
    if (eye === 'dot') s += el(-7.800, 1.200, 2.500, 3.200, ln) + el(7.800, 1.200, 2.500, 3.200, ln) + c(-6.900, .1, .95, '#fff') + c(8.700, .1, .95, '#fff');
    else if (eye === 'big') s += c(-8, 0, 5, C.ec) + c(8, 0, 5, C.ec) + el(-8 + (o.look || 0), .2, 2.500, 4, '#1a1a24') + el(8 + (o.look || 0), .2, 2.500, 4, '#1a1a24') + c(-6.700 + (o.look || 0), -1.800, 1.250, '#fff') + c(9.300 + (o.look || 0), -1.800, 1.250, '#fff');
    else if (eye === 'wink') s += c(-8, 0, 5, C.ec) + el(-7, .2, 2.500, 4, '#1a1a24') + c(-5.900, -1.800, 1.250, '#fff') + l('M4.200.8q3.700 3.400 7.400 0', ln, 1.900);   /* 裝睡:一隻眼睛偷看 */
    else if (eye === 'close') s += l('M-11.600.8q3.700 3.400 7.400 0M4.200.8q3.700 3.400 7.400 0', ln, 1.800);
    else s += l('M-11.600 2.600q3.700-4.600 7.400 0M4.200 2.600q3.700-4.600 7.400 0', ln, 1.900);
    s += '</g>';
    var ml = w === 'ramune' ? '#f7ead6' : ln === '#fff' ? '#fff' : K;
    s += p('M-2.300 5h4.600q.5 0 .3.500Q1.900 7.300 0 8-1.900 7.300-2.600 5.500-2.800 5-2.300 5z', w === 'kuro' ? '#8d6a72' : w === 'ramune' ? '#2f211b' : '#ea7f78') + (o.meow ? p('M-3.200 9.200q3.200-1.600 6.400 0 .2 5.200-3.200 5.200T-3.200 9.200z', '#a8403c') + p('M-1.700 12.700q1.700-1.200 3.400 0-.5 1.700-1.700 1.700t-1.700-1.700z', '#f59a8f') : l('M0 8v1.500q-2 2.600-4.300.8M0 9.500q2 2.600 4.300.8', ml, 1.300));
    s += l('M-13.500 8.200l-10-1.200M-13.200 11.200l-9.400 2M13.500 8.200l10-1.200M13.200 11.200l9.400 2', wh, .95) + (o.ext || '');
    return g('translate(' + x + ' ' + y + ') scale(' + (k || 1) + ')', s, o.more);
  }
  /* 花紋:身體(先畫底色,再把花紋切在身體範圍裡) */
  function coat(w, d, s) { return p(d, CATS[w].b) + clip(d, s); }
  function stripes(f, a, w) { return a.map(function (q) { return l(q, f, w || 5); }).join(''); }
  function paw(x, y, f, k, ln) { return g('translate(' + x + ' ' + y + ') scale(' + (k || 1) + ')', el(0, 0, 7.500, 5.200, f) + l('M-2.500 1v3M2.500 1v3', ln || 'rgba(28,36,71,.35)', 1.100)); }
  function pad(x, y, k, f, rot) { return g('translate(' + x + ' ' + y + ') rotate(' + (rot || 0) + ') scale(' + (k || 1) + ')', p('M0-1c3.600 0 6 3 6 5.600C6 7 4 7.600 0 7.600S-6 7-6 4.600C-6 2-3.600-1 0-1z', f) + el(-6, -3, 2, 2.700, f, 'transform="rotate(-24 -6 -3)"') + el(-2.200, -5.800, 2, 2.800, f, 'transform="rotate(-8 -2.200 -5.800)"') + el(2.200, -5.800, 2, 2.800, f, 'transform="rotate(8 2.200 -5.800)"') + el(6, -3, 2, 2.700, f, 'transform="rotate(24 6 -3)"')); }
  function fish(x, y, k, f, more) { return g('translate(' + x + ' ' + y + ') scale(' + (k || 1) + ')', p('M-10 0Q-3-7 5-5 9-3.500 10 0 9 3.500 5 5-3 7-10 0l-6 4.500q1.500-4.500 0-9z', f) + c(5.500, -1, 1, '#fff'), more); }
  function bell(x, y, k) { return g('translate(' + x + ' ' + y + ') scale(' + (k || 1) + ')', c(0, 0, 5, '#ffc730') + l('M-4.800-.4h9.600', '#c98a10', 1.300) + c(0, 2, 1.200, '#8a5a10') + l('M0 2.600v2.200', '#8a5a10', 1)); }
  function port(x, y, q, rim) { return c(x, y, q, 'var(--win)') + p('M' + (x - q * .55) + ' ' + (y + q * .1) + 'l' + q * .7 + '-' + q * .7, 'none', 'stroke="#fff" stroke-width="' + q * .28 + '" stroke-linecap="round" opacity=".75"') + c(x, y, q, 'none', 'stroke="' + rim + '" stroke-width="2.4"'); }
  function yarn(x, y, q, f, d) { return c(x, y, q, f) + l('M' + (x - q * .8) + ' ' + (y - q * .3) + 'q' + q * .9 + '-' + q * .7 + ' ' + q * 1.600 + ' ' + q * .1 + 'M' + (x - q * .9) + ' ' + (y + q * .2) + 'q' + q + '-' + q * .8 + ' ' + q * 1.800 + ' 0M' + (x - q * .6) + ' ' + (y + q * .650) + 'q' + q * .7 + '-' + q * .7 + ' ' + q * 1.300 + '-.200M' + (x - q * .2) + ' ' + (y - q * .9) + 'q-' + q * .5 + ' ' + q * .9 + ' ' + q * .1 + ' ' + q * 1.700, d, q * .11 + .5); }
  function block(x, y, s, f, q) { q = q || 25; return r(x, y, q, q, f, q * .18) + r(x + 2, y + 2, q - 4, q * .16, '#fff', q * .08, 'opacity=".34"') + t(x + q / 2, y + q * .76, s, q * .62, f === '#f0a912' ? '#1c2447' : '#fff'); }
  function sun(x, y, q) { for (var i = 0, s = ''; i < 12; i++) s += '<ellipse cx="' + x + '" cy="' + (y - q * .72) + '" rx="' + q * .2 + '" ry="' + q * .36 + '" fill="#ffc220" transform="rotate(' + i * 30 + ' ' + x + ' ' + y + ')"/>'; return s + c(x, y, q * .5, '#8a4f1c') + c(x, y, q * .32, '#a9652a'); }
  /* 坐著的長毛貓:邊緣一撮一撮的毛、胸前的圍兜毛、大尾巴。look -1 看左、1 看右 */
  function fluff(x, y, k, look) {
    var ol = 'stroke="#e3c7a4" stroke-width="1.600" stroke-linejoin="round"';
    return g('translate(' + x + ' ' + y + ') scale(' + k + ')', p('M22-2q26 6 44-8t24-26q2-10-6-10-6-8-12 0-9-3-10 6-7 14-22 16-16 2-24 8z', '#eebf8c', 'stroke="#d9a469" stroke-width="1.600" stroke-linejoin="round"') + p('M84-46q8-2 10 6l-8 12-8-3-7 2q1-12 13-17z', '#fff3df') +
      p('M-32 2q-6-6-2-13-6-3-1-10-5-5 1-10-3-6 4-9L-18-54H18l12 14q7 3 4 9 6 5 1 10 5 7-1 10 4 7-2 13z', '#fff3df', ol) + p('M-32 2q-6-6-2-13-3-2-2-6l14 5 3 14zM32 2q6-6 2-13 3-2 2-6l-14 5-3 14z', '#eebf8c') + p('M-17-38l3 9 4-3 2 10 5-5 3 9 3-9 5 5 2-10 4 3 3-9q-17 9-34 0z', '#fffdf8') +
      face('mofu', 0, -48, 1.340, { eye: 'happy' }));
  }
  /* 乘客(人;很小,只畫頭) */
  function head(w, x, y, k) {
    if (w === 'fuku') return face('fuku', x, y - 1, (k || 1) * .42);
    var s = '<g transform="translate(' + x + ' ' + y + ') scale(' + (k || 1) + ')">';
    if (w === 'natsu') s += p('M-7.6 6V-1a7.6 7.6 0 0 1 15.2 0v7z', '#5b3a29') + c(0, .6, 5.7, SK.natsu) + p('M-6-.6C-5.6-4.6-3-6.8 0-6.8S5.6-4.6 6-.6C3.4-1 1.4-2 .4-3.8-.8-1.8-3-.8-6-.6z', '#5b3a29') + c(-2, 1.4, .85, K) + c(2, 1.4, .85, K) + l('M-1.3 3.6q1.3 1.2 2.6 0', '#a5523a', .9) + c(5.6, -4.6, 2.1, '#ffc220') + c(5.6, -4.6, .9, '#8a5a1c');
    else if (w === 'haru') s += c(0, .6, 5.8, SK.haru) + p('M-6.6.4C-7.4-5-4.4-8.4 0-8.4S7.4-5 6.6.4C5.6-1.8 4-3 2.2-3.2L1-4.8 0-3.1C-2.6-3-5-1.8-6.6.4z', '#22252a') + c(-2.2, 1.4, 2, 'none', 'stroke="#22252a" stroke-width=".8"') + c(2.2, 1.4, 2, 'none', 'stroke="#22252a" stroke-width=".8"') + c(-2.2, 1.5, .7, K) + c(2.2, 1.5, .7, K) + l('M-1.2 4.4q1.4.8 2.8-.4', '#8a4b36', .9);
    else if (w === 'iza') s += c(0, .600, 5.800, SK.haru) + p('M-6.500.4C-7.200-5-4.200-8.300 0-8.300S7.200-5 6.500.4L5.800-2.400H-5.800z', '#2b2a27') + p('M6-3.300l3.600-2.200-.4 2.900 1.700 2-3.800-.2z', '#24448a') + p('M-6.700-4q6.700-2.700 13.400 0v2.800q-6.700-2.500-13.400 0z', '#2f55a4') + l('M-3.300 1.500q1.100-1.200 2.200 0M1.100 1.500q1.100-1.200 2.200 0', K, .9) + p('M-2.300 3.500h4.600q-.300 2.700-2.300 2.700t-2.300-2.700z', '#a8403c');
    else if (w === 'clerk') s += c(0, 1, 5.7, SK.clerk) + p('M-6-2.4C-5.4-6.4-3.2-8.4 0-8.4s5.4 2 6 6z', '#2f7d4f') + r(-7, -2.8, 14, 1.8, '#245f3c', .9) + l('M-3 1.6q1-1 2 0M1 1.6q1-1 2 0', K, .9) + l('M-1.6 4q1.6 1.4 3.2 0', '#a5523a', .9);
    else if (w === 'furo') s += c(.4, -9.200, 3, '#3b2a22') + p('M-6.700 1.500C-7.400-5-4.300-8.300 0-8.300S7.400-5 6.700 1.500z', '#3b2a22') + c(0, .9, 5.700, SK.clerk) + p('M-6-.300C-5.300-4.900-2.600-6.700.6-6.600 3.900-6.200 5.500-3.400 6-.3 3.200-1.700.4-3-1.800-4.700-2.700-2.600-4.200-1.200-6-.3z', '#3b2a22') + c(-2.100, 1.700, .85, K) + c(2.100, 1.700, .85, K) + l('M-1.500 4q1.500 1.300 3 0', '#a5523a', .9);
    return s + '</g>';
  }

  /* ---------- 外觀 170×106(軌道面在 y=104)---------- */
  var BOOK = ['#e2483d', '#f2b41f', '#2f7fd6', '#fff3da', '#8a4fd0', '#f07f22', '#1f9e8f', '#e0558f'];
  var LOAF = 'M22 86C10 86 7 78 8 67 9.500 50 24 43 42 43H128c22 0 34 11 34.500 28C163 81 158 86 149 86z';
  function tail(d, f, w, tip, tw) { return l(d, f, w || 10) + (tip ? l(tip, tw || '#fff', w || 10) : ''); }
  var OUT = {
    cargo: function () {   /* 五十音:みけ把假名積木背在背上 */
      return tail('M148 70q14-3 12-20t1-20', '#f1943c', 9, 'M161 38q-.6-4 0-8', '#4b3d39') +
        g('rotate(-5 91 30)', block(79, 17, 'あ', '#e2483d', 26)) + block(106, 18, 'い', '#2f7fd6', 26) + g('rotate(7 145 30)', block(132, 19, 'う', '#2a9558', 25)) +
        coat('mike', LOAF, el(96, 46, 27, 17, '#f1943c') + el(150, 74, 25, 19, '#4b3d39') + el(60, 88, 14, 9, '#4b3d39')) + port(88, 69, 8, '#fff') + port(112, 69, 8, '#fff') + port(136, 69, 8, '#fff') +
        under(null, '#2aa58c') + paw(27, 83, '#fffaf1') + paw(47, 83, '#fffaf1') + face('mike', 37, 42, 1.32);
    },
    tool: function () {   /* 文法:とら用毛線把詞接起來 */
      return tail('M148 72q17 0 13-19t-3-23', '#c9d0dc', 9) + stripes('#69738c', ['M157 60l9-1.500', 'M154.500 46l9.500-1', 'M154 35l9-1.500'], 3.600) + yarn(142, 31, 14, '#ff7a6b', '#d9503f') + yarn(114, 32, 11, '#ffd04a', '#d79a12') + yarn(90, 34, 9, '#59c9a5', '#2f9a7a') +
        coat('tora', LOAF, stripes('#69738c', ['M72 38q-3 9 1 18', 'M88 38q-3 11 1 22', 'M104 38q-3 11 1 22', 'M120 38q-3 11 1 22', 'M136 38q-3 11 2 21', 'M151 40q-3 9 2 18'], 5)) +
        l('M142 45q-6 22-26 22t-22 9-24-6', '#ff7a6b', 2.600) + g('rotate(-6 84 73)', r(75, 64, 18, 17, '#fff', 4) + t(84, 77.500, 'は', 12.500, '#2f4b8f')) + g('rotate(5 112 70)', r(103, 62, 18, 17, '#fff', 4) + t(112, 75.500, 'を', 12.500, '#2f4b8f')) + g('rotate(-4 139 71)', r(130, 62, 18, 17, '#fff', 4) + t(139, 75.500, 'に', 12.500, '#2f4b8f')) +
        under(null, '#34508f') + paw(27, 83, '#eef1f6') + paw(47, 83, '#eef1f6') + face('tora', 37, 42, 1.32, { look: 1 });
    },
    books: function () {   /* 漢字:くろ的尾巴是毛筆 */
      return r(84, 8, 62, 42, '#fffaf0', 2) + r(80, 4, 70, 5, '#8a5a3a', 2.500) + r(80, 48, 70, 5, '#8a5a3a', 2.500) + t(108, 38, '字', 29, '#23222b') + r(88, 34, 9, 9, '#c0392b', 1.500) +
        coat('kuro', LOAF, el(100, 92, 70, 12, '#1d1c25')) + port(84, 69, 7.500, '#c0392b') + port(107, 69, 7.500, '#c0392b') + port(130, 69, 7.500, '#c0392b') +
        tail('M147 74q18-1 13-24-2-12-14-16', '#2d2c36', 9) + p('M148 28.500q-9 0-17 7 9 5 16 3 4-4 1-10z', '#fff7e6') + p('M139 30q-5 2-8 5.400 4 2.600 8.500 3z', '#23222b') +
        under(null, '#4a4652') + paw(27, 83, '#2d2c36', 1, 'rgba(255,255,255,.35)') + paw(47, 83, '#2d2c36', 1, 'rgba(255,255,255,.35)') + face('kuro', 37, 42, 1.32) + l('M20 61q17 8 34 0', '#c0392b', 4) + bell(37, 66, .8);
    },
    meter: function () {   /* 數字聽力:みかん戴著耳機 */
      return tail('M148 72q17 0 12-20t1-22', '#f9ab48', 9) + stripes('#dc7718', ['M155.500 60l9-2', 'M154 46l9.500 0', 'M155 35l9 1'], 3.600) +
        l('M96 27l-5-6M128 27l5-6', '#7a3f10', 4) + c(98, 20, 5.500, '#ffd766') + c(126, 20, 5.500, '#ffd766') + c(112, 34, 17, '#fff') + c(112, 34, 17, 'none', 'stroke="#7a3f10" stroke-width="3.400"') + l('M112 34V24M112 34l7 4.500', '#7a3f10', 3) + c(112, 34, 2, '#e2483d') +
        coat('mikan', LOAF, stripes('#dc7718', ['M72 38q-3 9 1 18', 'M88 38q-3 9 1 17', 'M136 38q-3 11 2 19', 'M151 40q-3 9 2 18'], 5.500)) + g('rotate(-3 112 70)', r(84, 60, 56, 20, '#2b1a10', 5) + t(112, 75.500, '¥850', 15, '#ffcf5c')) +
        under(null, '#c95f0b') + paw(27, 83, '#ffe9cf') + paw(47, 83, '#ffe9cf') + face('mikan', 37, 43, 1.32, { ext: l('M-19-1C-21-27 21-27 19-1', '#2f4b8f', 4) + r(-24, -6, 8.500, 15, '#2f4b8f', 4) + r(15.500, -6, 8.500, 15, '#2f4b8f', 4) });
    },
    dining: function () {   /* 角色扮演:くつした是食堂車的店員 */
      for (var i = 0, a = ''; i < 8; i++) a += p('M' + (13 + i * 18) + ' 8h18v8a9 7 0 0 1-18 0z', i % 2 ? '#fffaf0' : '#d8443a');
      return r(17, 14, 136, 72, '#1f6b4a', 6) + r(24, 20, 122, 48, 'var(--win)', 3) + p('M60 70q0-17 23-17t23 17z', '#34343f') + p('M75 70q-2-12 8-15 10 3 8 15z', '#fffdf8') + l('M104 63q10-3 13-15', '#34343f', 7) + face('kutsu', 83, 45, .98) + p('M83 62l-7.500-4v8zM83 62l7.500-4v8z', '#e2483d') + c(83, 62, 1.900, '#b32c22') +
        c(117.500, 47, 4.400, '#fffdf8') + r(103, 40.500, 31, 3.400, '#c3cbe0', 1.700) + p('M108 40.500a10.500 10.500 0 0 1 21 0z', '#fff') + p('M108 40.500a10.500 10.500 0 0 1 21 0', 'none', 'stroke="#c3cbe0" stroke-width="1.400"') + c(118.500, 29, 1.900, '#c3cbe0') + r(12, 65, 146, 6.500, '#f0dcb4', 3) + r(36, 55.500, 13, 9.500, '#fff', 2) + l('M49 58q5 0 4 3t-4 2.500', '#fff', 1.900) + '<g class="puf">' + l('M40 52q-2-3 0-6M45 52q-2-3 0-6', '#fff', 1.700) + '</g>' +
        a + r(10, 4, 150, 6, '#174f37', 3) + t(85, 81.500, 'しょくどう', 9.500, '#f0dcb4', 'letter-spacing="2"') + under(null, '#174f37');
    },
    sleeper: function () {   /* 旅行日記:ゆめ在床上睡著了 */
      return r(8, 26, 9, 60, '#6f5bd0', 4) + r(153, 42, 9, 44, '#6f5bd0', 4) + r(10, 56, 150, 28, '#4d3fa8', 4) + r(16, 46, 46, 17, '#fff', 8) + face('yume', 45, 42, 1.12, { ext: p('M-15-19Q-3-43 24-29q4 2 3 6-10-7-15 6-14-5-27-2z', '#ff9fc0') + c(26, -21, 4.300, '#fff') }) +
        p('M54 60q9-13 40-13t62 11v15H54z', '#8f7bea') + clip('M54 60q9-13 40-13t62 11v15H54z', [66, 88, 110, 132].map(function (x, i) { return r(x, 40, 11, 40, i % 2 ? '#ffd766' : '#ff9fc0', 0, 'opacity=".75"'); }).join('')) + p('M54 60q9-13 40-13t62 11', 'none', 'stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-dasharray="5 4"') +
        tail('M150 57q12-3 9-15t-8-8', '#8f9dbd', 8) + [30, 58, 86, 114, 142].map(function (x) { return p('M' + x + ' 72l1.600 3.600 3.900.4-2.900 2.600.8 3.800-3.400-2-3.400 2 .8-3.800-2.900-2.600 3.900-.4z', '#ffe08a'); }).join('') + p('M112 6a12 12 0 1 0 11 17A10 10 0 0 1 112 6z', '#ffd766') + t(78, 30, 'z', 15, 'var(--zz)', 'class="zz"') + t(90, 19, 'z', 11, 'var(--zz)', 'class="zz z2"') + under(null, '#33288a');
    },
    poster: function () {   /* 出示卡:ラムネ幫你舉牌子 */
      return tail('M66 78Q38 84 34 66t-12-18', '#5d4338', 8) + p('M58 86q-3-28 28-30 31 2 28 30z', '#f7ead6') + l('M64 70 44 34M108 70l20-36', '#f7ead6', 9.500) +
        g('rotate(-2 86 16)', r(22, 4, 128, 30, '#fff', 5) + r(22, 4, 128, 30, 'none', 5, 'stroke="#1f94cf" stroke-width="3"') + t(86, 24, 'これ ください', 15.500, '#1c2447')) + face('ramune', 86, 58, 1.080, { meow: 1 }) + c(42, 35, 6, '#5d4338') + c(130, 33, 6, '#5d4338') +
        r(16, 72, 138, 14, '#23a0d9', 5) + r(16, 72, 138, 4.500, '#fff', 2.200) + [40, 63, 86, 109, 132].map(function (x) { return c(x, 81, 2.300, '#fff'); }).join('') + under(null, '#156e9c');
    },
    luggage: function () {   /* 錯題本、單字本:きなこ在紙箱裡 */
      return tail('M124 60q20-6 15-25t3-20', '#cfa06a', 9) + stripes('#80572f', ['M134.500 44l10-1', 'M133.500 31l10 .500'], 3.600) + p('M22 47 6 34l18-9 18 14zM148 47l15-14-15-8-22 14z', '#c89058') + p('M22 46h126l-8-8H30z', '#8a5a2f') + face('kinako', 78, 36, 1.180, { look: 1 }) +
        r(22, 46, 126, 40, '#ddaa72', 3) + r(22, 46, 126, 5, '#c89058') + r(74, 46, 22, 40, '#efd6ac', 0, 'opacity=".8"') + paw(58, 47, '#f3dfc2') + paw(98, 47, '#f3dfc2') + g('rotate(-4 44 69)', r(28, 59, 32, 19, '#fff', 3) + t(44, 73, 'だいじ', 9.500, '#c0392b')) + l('M116 76v-9m-4 3.500 4-4 4 4M130 76v-9m-4 3.500 4-4 4 4M110 80h26', '#8a5a2f', 2) + under(null, '#8a5a2f');
    },
    deck: function () {   /* 學習紀錄:もふ坐在最後一節看夕陽 */
      return c(120, 38, 30, '#ffb0a0') + c(120, 38, 22, '#ffd98a') + fluff(56, 88, .84, 1) +
        l('M10 84V60h150v24M35 60v24M60 60v24M85 60v24M110 60v24M135 60v24', '#d6507f', 3) + r(6, 57, 158, 5, '#e8709a', 2.500) + paw(42, 57, '#fffdf8', .9) + paw(62, 57, '#fffdf8', .9) + r(134, 42, 22, 15, '#3a3f58', 3) + c(145, 49.500, 5, '#9fd8f5') + c(145, 49.500, 5, 'none', 'stroke="#fff" stroke-width="1.600"') + r(138, 39, 8, 4, '#3a3f58', 1) + under(null, '#a5275c');
    },
    school: function () {   /* 講義:めがね身體特別長,背上背著黑板,窗戶裡是來上課的小貓 */
      var win = ['mike', 'kuro', 'mikan', 'yume', 'mofu'].map(function (w, i) { var x = 84 + i * 45, b = box(x, 51, 35, 27, 6); return p(b, 'var(--win)') + clip(b, face(w, x + 17.500, 70, .82, w === 'yume' ? {} : { eye: 'happy' })) + p(b, 'none', 'stroke="#fff8e6" stroke-width="2.600"'); }).join('');
      return '<g class="tl" style="transform-origin:318px 74px">' + tail('M314 74q18-2 13-22t2-18', '#f6e7c9', 10, 'M328.500 42q-1-4 .500-8', '#7a5236') + '</g>' +
        r(92, 27, 34, 8, '#e2483d', 1.500) + r(96, 19, 28, 8, '#2f7fd6', 1.500) + r(93, 11, 30, 8, '#f2b41f', 1.500) + r(90, 35, 38, 8, '#1f9e8f', 1.500) + l('M150 44V34M256 44V34', '#a56b3a', 5) + r(138, 4, 130, 36, '#a56b3a', 4) + r(142, 8, 122, 28, '#2c5a48', 2) + t(188, 27, 'きょうの こうぎ', 11, '#f6faf2') + g('translate(249 22) scale(.5)', maru('#ff9aa8')) +
        g('rotate(8 292 26)', r(286, 6, 11, 32, '#f2b41f', 1) + p('M286 38h11l-5.500 9z', '#f3d9b0') + r(286, 1, 11, 6, '#ee8aa0', 2)) +
        coat('megane', 'M22 86C10 86 7 78 8 67 9.500 50 24 43 42 43H298c22 0 34 11 34.500 28C333 81 328 86 319 86z', el(318, 78, 26, 20, '#e6cfa3') + el(74, 90, 18, 10, '#e6cfa3')) + win +
        l('M-2 88h14M328 88h14', W, 4) + r(13, 83.500, 314, 6.500, '#6c8a1e', 3) + [34, 56, 125, 147, 193, 215, 284, 306].map(function (x) { return wheel(x, 95.500, 8); }).join('') + paw(27, 83, '#fffaf0') + paw(47, 83, '#fffaf0') + face('megane', 37, 42, 1.320);
    }
  };
  /* 花丸:日本老師打在作業上的花,代表「很棒」 */
  function maru(f) { return l('M1-1q-3-2-4 1t3 5 8-2 1-10-13-1-1 15 17 1', f, 2.600) + l('M-6-15q6-8 12 0 9-3 10 6 8 4 3 11 3 9-7 11-4 8-11 3-8 5-12-3-9-1-8-10-7-6 0-11 0-9 13-7z', f, 2.600); }
  /* 車頭(往左開):紅色小蒸汽車頭,ふく先生在駕駛室招手;煙是魚的形狀 */
  function loco() {
    return '<g class="smk">' + fish(60, 11, .62, 'var(--smk)') + fish(82, 5, .46, 'var(--smk)') + '</g>' +
      p('M44 42l-3-17h20l-3 17z', '#7d1d17') + r(38, 20, 26, 7, '#ffc63a', 3.500) + p('M74 42v-5a8 8 0 0 1 16 0v5z', '#ffc63a') + l('M82 28v-4', '#ffc63a', 3) +
      r(22, 40, 94, 35, '#d63a2e', 15) + r(22, 53, 94, 6, '#ffc63a') + r(66, 40, 4, 35, '#a52820') + r(92, 40, 4, 35, '#a52820') +
      p('M106 17l3-13q.6-2 2.300-.7l9 7h23l9-7q1.700-1.300 2.300.7l3 13z', '#a52820') + r(108, 20, 50, 66, '#d63a2e', 5) + r(102, 14, 62, 9, '#ffc63a', 4.500) + r(114, 27, 38, 32, 'var(--win)', 5) + clip('M114 32a5 5 0 0 1 5-5h28a5 5 0 0 1 5 5v27h-38z', p('M120 62q0-10 13-10t13 10z', '#fffdf8') + face('fuku', 133, 45, .72)) + r(114, 27, 38, 32, 'none', 5, 'stroke="#ffe9b0" stroke-width="2.600"') + g('', '<g class="wave" style="transform-origin:112px 50px">' + l('M113 51q-7-2-7-12', '#fffdf8', 7) + c(106, 38, 4.600, '#fffdf8') + l('M104.500 36.500v2M107 36v2', 'rgba(28,36,71,.35)', 1) + '</g>') + r(108, 66, 50, 5, '#ffc63a') +
      r(18, 72, 142, 13, '#7d1d17', 4) + p('M20 82 6 101h26z', '#ffc63a') + l('M15 95l9-10M23 99l3-14', '#c48a0c', 1.8) + c(24, 57, 12, '#ffe9b0') + c(24, 57, 9, '#fff') + pad(24, 56.500, .82, '#d63a2e') +
      l('M158 88h14', W, 4) + wheel(48, 93, 10.5) + wheel(75, 93, 10.5) + wheel(102, 93, 10.5) + l('M48 95h54', '#ffe9b0', 3) + wheel(138, 95.5, 8);
  }
  /* 今天的練習:車頭後面接十隻小貓,做完一成接一隻 */
  var LIV = ['mike', 'tora', 'kuro', 'mikan', 'kutsu', 'yume', 'ramune', 'kinako', 'mofu', 'neji'];
  function mini(x, w, on, i) {
    if (!on) return g('translate(' + x + ' 0)', g('translate(13.500 28.500) scale(.55 .53)', '<path d="' + HP + '" fill="none" stroke="var(--rail2)" stroke-width="2.600" stroke-dasharray="4.500 4"/>'));
    return g('translate(' + x + ' 0)', '<g class="mc" style="animation-delay:' + i * .05 + 's">' + l('M24 38.500h4', W, 2) + r(3, 35.500, 21, 4, W, 2) + face(w, 13.500, 28, .56, { cheek: 0 }) + c(8.500, 41, 3, W) + c(18.500, 41, 3, W) + '</g>');
  }
  function train(rate) {
    var n = Math.max(0, Math.min(10, Math.floor(rate * 10 + 1e-6))), s = '';
    for (var i = 0; i < 10; i++) s += mini(74 + i * 27.4, LIV[i], i < n, i);
    return svg('0 0 350 47', l('M0 45h350', 'var(--rail)', 2) + '<g transform="translate(0 -1) scale(.435)">' + loco() + '</g>' + s, 'ctrain');
  }

  /* ---------- 窗外的風景(三層,速度不同;火車往左開,風景往右跑)---------- */
  function tree(x, y, k, f) { return '<g transform="translate(' + x + ' ' + y + ') scale(' + (k || 1) + ')">' + r(-1.4, -6, 2.8, 8, '#7a5230') + c(0, -11, 7, f || 'var(--h3)') + c(-4.5, -7, 4.6, f || 'var(--h3)') + c(4.5, -7, 4.6, f || 'var(--h3)') + '</g>'; }
  function house(x, y, k, f) { return '<g transform="translate(' + x + ' ' + y + ') scale(' + (k || 1) + ')">' + r(-9, -10, 18, 11, 'var(--hs)') + p('M-12-9.5l2-8 4 3.500L0-18l6 4 4-3.500 2 8z', f || '#d9533f') + r(-5.5, -6.5, 4.5, 4.5, 'var(--hw)') + r(2, -6.5, 4.5, 7.5, '#8a5a3a') + '</g>'; }   /* 屋頂有貓耳朵 */
  /* 睡著的貓山:耳朵、閉起來的眼睛、捲起來的尾巴 */
  function hillcat(x, y, k, f, ln, flip) {
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + (flip ? -k : k) + ' ' + k + ')">' + p('M-70 2C-73-15-64-28-53-31l-2-13q0-2 2-1l11 8q8-2 16 0l11-8q2-1 2 1l-2 13q7 3 10 8 15-14 40-11 38 5 45 36z', f) + l('M-51-18q4 3.200 8 0M-33-18q4 3.200 8 0M-40.500-12.500q2.500 2.500 5 0', ln, 2) + l('M-58-12l-9-1M-57.500-8l-8 2M-19-12l8-1.500M-19-8l8 1', ln, 1.200) + l('M58-10q-4-14-18-15', ln, 1.800, 'opacity=".55"') + '</g>';
  }
  function cloud(x, y, k, cls) { return '<g class="' + (cls || '') + '"><g transform="translate(' + x + ' ' + y + ') scale(' + k + ')">' + p('M0 0a9 9 0 0 1 9-9 13 13 0 0 1 25-3 10 10 0 0 1 15 12z', 'var(--cloud)') + '</g></g>'; }
  function catcloud(x, y, k, cls) { return '<g class="' + (cls || '') + '"><g transform="translate(' + x + ' ' + y + ') scale(' + k + ')">' + p('M-26 0a10 10 0 0 1 9-10l-1-13q0-3 3-1.500l9 7q7-2 13 0l9-7q3-1.500 3 1.500l-1 13q2 .300 3 1 6-7 14-4 8-2 11 5a7 7 0 0 1 0 8z', 'var(--cloud)') + '</g></g>'; }
  function two(s) { return '<g transform="translate(-390 0)">' + s + '</g>' + s; }
  function land(hz) {   /* hz:地平線的高度 */
    var far = p('M0 ' + hz + 'v-10q28-24 58-10t52-4q34-24 70-6t62 4q38-18 74-4t74 20v' + 10 + 'z', 'var(--h1)') + hillcat(196, hz + 1, .52, 'var(--h1)', 'var(--sky2)');
    var sea = r(-390, hz, 780, 60, 'var(--sea)');
    var mid = l('M24 ' + (hz + 7) + 'h26M120 ' + (hz + 11) + 'h34M236 ' + (hz + 6) + 'h20M300 ' + (hz + 12) + 'h30', 'var(--sea2)', 1.8) + p('M168 ' + (hz + 4) + 'l9 0-2.5 4h-9zM172 ' + (hz + 3) + 'v-11l7 10z', '#fff') +
      p('M0 ' + (hz + 26) + 'q46-22 92-12t74 10q48-16 96-8t64 6q36-10 64 4v44H0z', 'var(--h2)') + house(64, hz + 18, .9) + house(88, hz + 19, .75, '#e0a02c') + tree(112, hz + 23, .8) + tree(230, hz + 20, .95) + tree(248, hz + 21, .7) + house(284, hz + 20, .85, '#4a78c8') + tree(334, hz + 24, .85);
    var near = p('M0 ' + (hz + 42) + 'q24-12 52-5t56 1q30-11 62-2t60 0q34-10 66 0t94 6v30H0z', 'var(--h3)') + [58, 188, 318].map(function (x) { return l('M' + x + ' ' + (hz + 44) + 'v-46M' + (x - 9) + ' ' + (hz + 4) + 'h18', 'var(--pole)', 2.4); }).join('') + l('M-72 ' + (hz + 4) + 'q65 10 130 0t130 0 130 0 72 5', 'var(--pole)', .8);
    return r(0, -20, 390, 240, 'url(#skG)') + c(306, hz - 34, 11, 'var(--sunc)') + '<g class="stars">' + [[22, 8], [64, 20], [118, 6], [160, 24], [206, 10], [248, 18], [352, 8], [372, 26], [90, 32], [186, 38]].map(function (a) { return c(a[0], a[1], .9, '#fff'); }).join('') + '</g>' +
      '<g class="mv m1">' + two(far) + '</g>' + sea + '<g class="mv m2">' + two(mid) + '</g><g class="mv m3">' + two(near) + '</g>';
  }
  var SKY = '<linearGradient id="skG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--sky1)"/><stop offset=".62" style="stop-color:var(--sky2)"/></linearGradient>';
  function glass(shapes, hz, frame, w) { var id = 'w' + (++UID); return '<defs>' + SKY + '<clipPath id="' + id + '">' + shapes.map(function (d) { return '<path d="' + d + '"/>'; }).join('') + '</clipPath></defs><g clip-path="url(#' + id + ')">' + land(hz) + '</g>' + shapes.map(function (d) { return p(d, 'none', 'stroke="' + frame + '" stroke-width="' + (w || 4) + '"'); }).join(''); }
  function box(x, y, w, h, q) { return 'M' + (x + q) + ' ' + y + 'h' + (w - 2 * q) + 'a' + q + ' ' + q + ' 0 0 1 ' + q + ' ' + q + 'v' + (h - 2 * q) + 'a' + q + ' ' + q + ' 0 0 1-' + q + ' ' + q + 'H' + (x + q) + 'a' + q + ' ' + q + ' 0 0 1-' + q + '-' + q + 'V' + (y + q) + 'a' + q + ' ' + q + ' 0 0 1 ' + q + '-' + q + 'z'; }
  function arch(x, y, w, h) { var q = w / 2; return 'M' + x + ' ' + (y + h) + 'V' + (y + q) + 'a' + q + ' ' + q + ' 0 0 1 ' + w + ' 0v' + (h - q) + 'z'; }
  function swing(x, i, s) { return '<g class="swg" style="transform-origin:' + x + 'px 0px;animation-delay:' + (-i * .6) + 's">' + s + '</g>'; }
  function starsAt(a) { return '<g class="stars">' + a.map(function (q, i) { return c(q[0], q[1], i % 3 ? 1 : 1.500, '#fff'); }).join('') + '</g>'; }

  /* ---------- 每一頁頁首 390×108。構圖都不一樣;底色由 neko.css 的 --wall 決定 ---------- */
  var IN = {
    cargo: function () {   /* 五十音:みけ躺在積木堆裡,伸手拍吊著的「ん」 */
      return el(34, 16, 74, 34, '#fff', 'opacity=".32"') + el(352, 104, 92, 44, '#fff', 'opacity=".32"') + el(232, -8, 66, 30, '#f8b56f') + el(312, 24, 24, 13, '#5b4a44', 'opacity=".55"') + r(-10, 98, 410, 12, 'var(--floor)') +
        block(6, 72, 'さ', '#e2483d', 27) + block(34, 72, 'し', '#2f7fd6', 27) + block(62, 72, 'す', '#2a9558', 27) + block(19, 44, 'せ', '#8a4fd0', 27) + g('rotate(-9 60 57)', block(47, 43, 'そ', '#dd640f', 27)) +
        g('translate(100 14.500) scale(.98)', '<g class="tl" style="transform-origin:150px 72px">' + tail('M150 72q20 0 20-14t14-12', '#f1943c', 10, 'M176 50q4-3 8-4', '#4b3d39') + '</g>' + coat('mike', LOAF, el(96, 48, 27, 18, '#f1943c') + el(148, 74, 24, 19, '#4b3d39') + el(64, 90, 16, 9, '#4b3d39'))) +
        swing(232, 0, l('M232 0v17', K, 2) + block(219, 17, 'ん', '#f0a912', 27)) + l('M196 66q12-6 18-20', '#fffaf1', 13) + paw(215, 44, '#fffaf1', 1.050) + paw(117, 96, '#fffaf1', 1.100) + paw(140, 96, '#fffaf1', 1.100) + face('mike', 140, 53, 1.620, { live: 1 }) +
        block(300, 72, 'た', '#e0558f', 27) + block(328, 72, 'ち', '#1f8fa8', 27) + block(356, 72, 'つ', '#e2483d', 27) + block(345, 44, 'っ', '#2f7fd6', 27) + g('rotate(8 324 58)', block(312, 45, 'て', '#2a9558', 26));
    },
    tool: function () {   /* 文法:とら用一條毛線把詞串成句子 */
      function tag(x, y, s, f, i, w) { return swing(x, i, l('M' + x + ' ' + (y - 6) + 'v6', '#f0d9a8', 2.600) + r(x - w / 2, y, w, 23, '#fff', 5) + r(x - w / 2, y, w, 5, f, 2.500) + t(x, y + 18.500, s, 11.500, K)); }
      function btn(x, y, s, f) { return c(x, y, 11.500, f) + c(x, y, 8.600, 'none', 'stroke="#fff" stroke-width="1.200" stroke-dasharray="2.600 2.200" opacity=".85"') + t(x, y + 4.300, s, 12, '#fff'); }
      return '<defs><pattern id="knit" width="11" height="9" patternUnits="userSpaceOnUse"><path d="M1 1l4.500 5.500L10 1" fill="none" stroke="var(--wall2)" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round"/></pattern></defs>' + r(-10, 0, 410, 108, 'url(#knit)') +
        l('M-8 12Q40 34 88 22T186 24 246 40 274 68', '#ff8d7e', 3.400) + tag(30, 30, 'わたし', '#5aa2f0', 0, 44) + btn(68, 30, 'は', '#e2574a') + tag(107, 28, 'おちゃ', '#ffb44d', 1, 44) + btn(146, 21, 'を', '#e2574a') + tag(196, 30, 'のみます', '#e86b9a', 2, 54) +
        r(-10, 99, 410, 11, 'var(--floor)') + yarn(26, 84, 16, '#ffd04a', '#d79a12') + yarn(58, 89, 11, '#59c9a5', '#2f9a7a') + yarn(82, 92, 8, '#e7a6f0', '#b06cc0') + l('M40 98 66 58M34 98 74 62', '#f0d9a8', 3) + c(66, 57, 2.800, '#ff8d7e') + c(75, 61, 2.800, '#ff8d7e') +
        g('translate(232 18) scale(.9)', tail('M146 72q18-4 10-24t2-20', '#c9d0dc', 9) + stripes('#69738c', ['M151.500 60l10-2', 'M149 47l9.500-1', 'M150 36l9.500 1'], 3.800) + coat('tora', LOAF, stripes('#69738c', ['M84 38q-3 11 1 22', 'M100 38q-3 11 1 22', 'M116 38q-3 11 1 22', 'M132 38q-3 11 2 21', 'M149 40q-3 9 2 18'], 5.500))) +
        face('tora', 278, 57, 1.560, { look: -1.400, live: 1 }) + l('M274 68q6 16-22 20', '#ff8d7e', 3) + yarn(240, 90, 13, '#ff8d7e', '#d9503f') + paw(260, 97, '#eef1f6', 1.050) + paw(292, 97, '#eef1f6', 1.050);
    },
    books: function () {   /* 漢字:くろ的尾巴沾了墨水,在紙上寫「猫」 */
      for (var i = 0, sh = ''; i < 6; i++) sh += l('M' + (232 + i * 32) + ' -2v98', '#c9a67a', 2.200); for (i = 0; i < 3; i++) sh += l('M200 ' + (18 + i * 27) + 'h200', '#c9a67a', 2.200);
      return r(200, -2, 200, 98, '#fff6e2') + sh + r(-10, 96, 410, 14, 'var(--floor)') + r(12, 6, 172, 84, '#fffefa', 1) + r(12, 6, 172, 84, 'none', 1, 'stroke="#e2d3b5" stroke-width="1.400"') + r(6, 2, 7, 92, '#7a4f30', 3.500) + r(183, 2, 7, 92, '#7a4f30', 3.500) +
        '<text x="62" y="73" font-size="66" text-anchor="middle" fill="#23222b" lang="ja" font-weight="700" style="font-family:\'Hiragino Mincho ProN\',\'Yu Mincho\',\'YuMincho\',\'Noto Serif JP\',\'Noto Serif CJK JP\',serif">猫</text>' + r(150, 66, 17, 17, '#c0392b', 2) + t(158.500, 78.500, 'ねこ', 7, '#fff') + t(116, 34, 'ねこ', 15, '#8a7a66') + l('M100 44h34', '#d8c8a8', 1.500) + t(116, 59, '11画', 11, '#a2917a') + c(140, 22, 2.400, '#23222b') + c(146, 28, 1.400, '#23222b') +
        g('translate(214 12)', coat('kuro', 'M20 86C6 86 3 72 8 58 16 40 34 40 60 42H122c24 0 34 14 34 30 0 10-6 14-14 14z', '')) + tail('M352 92q22-6 14-30t-34-24-70-14-88 24', '#2d2c36', 9) + p('M178 42q-12 2-22 13 14 6 24 0 6-8-2-13z', '#fff7e6') + p('M166 46q-8 4-10 9 8 4 15 2.500z', '#23222b') +
        face('kuro', 262, 56, 1.720, { look: -1.400, live: 1 }) + l('M240 82q22 10 44 0', '#c0392b', 5) + bell(262, 88, 1.100) + paw(236, 95, '#2d2c36', 1.200, 'rgba(255,255,255,.4)') + paw(290, 95, '#2d2c36', 1.200, 'rgba(255,255,255,.4)') + el(338, 97, 22, 5, '#3a3842') + el(338, 95.500, 15, 3, '#17161d');
    },
    meter: function () {   /* 數字聽力:みかん戴耳機,把聽到的數字全抓下來 */
      var ray = [46, 78, 112, 148, 186, 226].map(function (q) { return c(195, 56, q, 'none', 'stroke="#fff" stroke-width="13" opacity=".2"'); }).join('');
      function wave(x, d) { return [0, 1, 2].map(function (k) { return '<g class="zz" style="animation-delay:' + k * .25 + 's">' + l('M' + (x + d * k * 9) + ' ' + (52 - k * 5) + 'q' + d * (6 + k) + ' ' + (9 + k * 5) + ' 0 ' + (18 + k * 10), '#fff', 3) + '</g>'; }).join(''); }
      return ray + wave(145, -1) + wave(245, 1) + g('rotate(-5 62 48)', r(14, 28, 98, 38, '#2b1a10', 8) + r(18, 32, 90, 30, '#3d2616', 5) + t(63, 55, '¥1,280', 22, '#ffcf5c')) + c(330, 47, 27, '#fff') + c(330, 47, 27, 'none', 'stroke="#7a3f10" stroke-width="5"') + [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map(function (k) { return '<path d="M330 24.500v' + (k % 3 ? 3 : 5) + '" stroke="#7a3f10" stroke-width="' + (k % 3 ? 1.400 : 2.600) + '" transform="rotate(' + k * 30 + ' 330 47)"/>'; }).join('') + l('M330 47V31M330 47l11 7', '#7a3f10', 3.600) + c(330, 47, 3, '#e2483d') + l('M311 21l-7-8M349 21l7-8', '#7a3f10', 5) + c(302, 13, 6.500, '#ffd766') + c(358, 13, 6.500, '#ffd766') +
        '<g class="tl" style="transform-origin:232px 104px">' + tail('M232 104q26-4 24-22t10-14', '#f9ab48', 10) + '</g>' + p('M146 112Q146 66 195 66t49 46z', '#f9ab48') + clip('M146 112Q146 66 195 66t49 46z', stripes('#dc7718', ['M144 92l14 3', 'M144 104l13 2', 'M246 92l-14 3', 'M246 104l-13 2'], 6) + el(195, 112, 26, 26, '#ffe9cf')) +
        face('mikan', 195, 52, 1.660, { live: 1, ext: l('M-19-1C-21-27.500 21-27.500 19-1', '#2b55b5', 4.200) + r(-25, -6.500, 9, 16, '#2b55b5', 4.500) + r(16, -6.500, 9, 16, '#2b55b5', 4.500) + r(-23, -4, 3, 11, '#7fa4f0', 1.500) + r(20, -4, 3, 11, '#7fa4f0', 1.500) }) + r(-10, 98, 410, 12, 'var(--floor)') + paw(170, 98, '#ffe9cf', 1.250) + paw(220, 98, '#ffe9cf', 1.250) + g('rotate(6 60 90)', r(30, 80, 46, 16, '#fff', 3) + t(53, 92, '10じ15ふん', 8, '#7a3f10')) + g('rotate(-4 330 90)', r(304, 81, 52, 15, '#fff', 3) + t(330, 92.500, '4がつ20か', 9, '#7a3f10'));
    },
    dining: function () {   /* 角色扮演:くつした端菜來了,小夏坐在窗邊 */
      return '<defs><pattern id="ging" width="14" height="14" patternUnits="userSpaceOnUse"><rect width="14" height="14" fill="#fffaf0"/><rect width="7" height="14" fill="#d8443a" opacity=".5"/><rect width="14" height="7" fill="#d8443a" opacity=".5"/></pattern></defs>' + glass([arch(12, 10, 78, 70), arch(100, 10, 78, 70)], 46, '#f0dcb4', 5) + r(-10, 0, 410, 6, 'var(--wall2)') + r(188, 12, 54, 44, '#2b2a33', 3) + r(188, 12, 54, 44, 'none', 3, 'stroke="#c99a5b" stroke-width="3.400"') + t(215, 26, 'きょうの', 9, '#fff') + t(215, 38, 'おすすめ', 9, '#ffd766') + fish(215, 47.500, .62, '#8fd3f0') +
        l('M95 6v8', '#f0dcb4', 2.400) + p('M85 23q0-9 10-9t10 9z', '#f0dcb4') + p('M86 24h18l13 34H73z', '#ffe9a8', 'class="glow"') + r(-10, 98, 410, 12, 'var(--floor)') +
        head('natsu', 62, 58, 2.500) + p('M40 96q0-19 22-19t22 19z', '#ffb400') + p('M6 82h178l10 28H-6z', 'url(#ging)') + p('M6 82h178l1.500 4H4.500z', '#fff') + p('M100 70h46q0 12-10 14h-26q-10-2-10-14z', '#fff') + r(98, 67, 50, 4, '#e2483d', 2) + l('M106 66q8-7 16-2t18 0', '#ffd98a', 4) + c(116, 64, 3.600, '#f7a5b8') + '<g class="puf">' + l('M112 56q-4-5 0-10M124 56q-4-5 0-10M136 56q-4-5 0-10', '#fff', 2.200) + '</g>' +
        p('M296 112q-6-46 34-48 40 2 34 48z', '#34343f') + p('M312 112q-6-36 18-42 24 6 18 42z', '#fffdf8') + l('M300 82q-22 0-26-18', '#34343f', 13) + face('kutsu', 330, 42, 1.420, { live: 1 }) + p('M330 70l-13-7v14zM330 70l13-7v14z', '#e2483d') + c(330, 70, 3.200, '#b32c22') + c(273, 62, 6.500, '#fffdf8') + g('translate(0 -2)', r(246, 52, 54, 5, '#c3cbe0', 2.500) + p('M254 52a19 17 0 0 1 38 0z', '#fff') + p('M254 52a19 17 0 0 1 38 0', 'none', 'stroke="#c3cbe0" stroke-width="2"') + c(273, 33, 3, '#c3cbe0')) + l('M360 84q14 4 12 16', '#34343f', 11) + c(372, 101, 6.500, '#fffdf8');
    },
    sleeper: function () {   /* 旅行日記:ゆめ蓋著拼布被睡著了,窗外永遠是晚上 */
      var q = 'M88 112V88q20-24 62-20 40-14 84 0 40-10 66 8l14 36z', col = ['#ff9fc0', '#8f7bea', '#ffd766', '#7fb9f0', '#f08f8f', '#a9e0c0'], pt = ''; for (var i = 0; i < 9; i++) for (var j = 0; j < 3; j++) pt += r(84 + i * 26, 60 + j * 20, 26, 20, col[(i * 2 + j) % 6]); for (i = 0; i < 10; i++) pt += l('M' + (84 + i * 26) + ' 56v60', '#fff', 1.300, 'stroke-dasharray="3 3"'); for (j = 0; j < 3; j++) pt += l('M80 ' + (60 + j * 20) + 'h240', '#fff', 1.300, 'stroke-dasharray="3 3"');
      return '<g class="nite"><defs>' + SKY + '</defs><g>' + land(50) + '</g><path d="M318 8a19 19 0 1 0 17 27A16 16 0 0 1 318 8z" fill="#ffd766"/></g>' + r(-10, 96, 410, 14, 'var(--floor)') + r(-4, 40, 12, 62, 'var(--wall2)', 5) + r(-10, 84, 330, 20, 'var(--wall2)', 4) + r(10, 66, 96, 30, '#fff', 14) + el(58, 80, 40, 10, '#e9e6fb') +
        clip(q, pt) + p('M88 88q20-24 62-20 40-14 84 0 40-10 66 8', 'none', 'stroke="#fff" stroke-width="5" stroke-linecap="round"') + face('yume', 62, 60, 1.560, { ext: p('M-15-19Q-3-44 25-29q4 2 3 6-10-7-16 6-14-5-27-2z', '#ff9fc0') + c(27, -21, 4.600, '#fff') + l('M-14-19.500q12-5 24 0', '#fff', 3) }) + paw(106, 84, '#8f9dbd', 1.100) + tail('M286 90q22-2 20-16t-10-10', '#8f9dbd', 9) +
        t(116, 40, 'z', 18, '#fff', 'class="zz"') + t(134, 24, 'z', 13, '#fff', 'class="zz z2"') + p('M322 90l24-7 24 7-24 3z', '#7a4f30') + p('M322 87q12-9 24-3 12-6 24 3v2.500q-12-7-24-1-12-6-24 1z', '#fffaf0', 'stroke="#d8cdb6" stroke-width=".8"') + pad(334, 84, .42, '#ff9fc0') + l('M352 82l10-14', '#ffc63a', 3.400) + l('M352 82l2-3', K, 3.400);
    },
    poster: function () {   /* 出示卡:一群貓舉牌子,ラムネ舉最大的那一張 */
      function sign(x, y, w, s, sz, f, i, rot, e) { return '<g class="swg" style="transform-origin:' + x + 'px 112px;animation-delay:' + (-i * .7) + 's">' + g('rotate(' + rot + ' ' + x + ' 100)', l('M' + x + ' ' + y + 'V112', '#e7c79a', 5) + r(x - w / 2, y, w, 30, '#fff', 6) + r(x - w / 2, y, w, 30, 'none', 6, 'stroke="' + f + '" stroke-width="3.400"') + t(x, y + 20.500, s, sz, K) + (e || '')) + '</g>'; }
      function ears(w, x, y, k) { return face(w, x, y, k, { eye: 'dot' }); }
      return cloud(16, 24, .8, 'cl1') + cloud(330, 20, .7, 'cl2') + [0, 1, 2, 3, 4, 5, 6, 7, 8].map(function (i) { return c(22 + i * 43, 10 + (i % 3) * 22, 2.200, '#fff', 'opacity=".7"'); }).join('') +
        sign(62, 20, 90, 'すみません', 14.500, '#e0558f', 0, -5) + sign(330, 18, 96, 'いくらですか', 13.500, '#f07f22', 1, 5) + ears('mike', 36, 88, .92) + ears('mikan', 94, 93, .84) + ears('kinako', 298, 93, .86) + ears('mofu', 356, 88, .92) +
        p('M150 112q-6-36 45-38 51 2 45 38z', '#f7ead6') + l('M162 96 134 44M228 96l28-52', '#f7ead6', 13) + g('rotate(-1.500 195 24)', r(112, 6, 166, 38, '#fff', 8) + r(112, 6, 166, 38, 'none', 8, 'stroke="#0d6a9c" stroke-width="4.500"') + t(195, 32, 'これ ください', 21, K)) + face('ramune', 195, 74, 1.450, { meow: 1, live: 1 }) + c(130, 45, 8, '#5d4338') + c(260, 43, 8, '#5d4338') + r(-10, 104, 410, 8, 'var(--floor)');
    },
    luggage: function () {   /* 錯題本、單字本:紙箱裡都是貓 */
      function bx(x, y, w, h, tg, f, more) { return r(x, y, w, h, '#ddaa72', 2.500) + r(x, y, w, 4.500, '#c08a50') + r(x + w / 2 - 6, y, 12, h, '#efd6ac', 0, 'opacity=".75"') + r(x, y, w, h, 'none', 2.500, 'stroke="#a8743f" stroke-width="1.200"') + (tg ? g('rotate(-5 ' + (x + w * .28) + ' ' + (y + h * .62) + ')', r(x + 5, y + h * .62 - 8.500, tg.length * 9.400 + 6, 17, '#fff', 2.500) + t(x + 8 + tg.length * 4.700, y + h * .62 + 3.700, tg, 9.600, f || '#c0392b')) : '') + (more || ''); }
      function peek(x, y, w, ec) { return r(x, y, w, 17, '#3f2712', 3) + c(x + w / 2 - 7, y + 9, 4, ec) + c(x + w / 2 + 7, y + 9, 4, ec) + el(x + w / 2 - 7, y + 9, 1.500, 3.200, '#1a1a24') + el(x + w / 2 + 7, y + 9, 1.500, 3.200, '#1a1a24'); }
      for (var i = 0, cr = ''; i < 40; i++) cr += l('M' + (i * 10 + 2) + ' 0v100', 'var(--wall2)', 1.600, 'opacity=".5"');
      return cr + r(-10, 98, 410, 12, 'var(--floor)') + bx(6, 58, 66, 41, 'たんご', '#17695f') + bx(14, 20, 50, 38, '', '', peek(24, 32, 30, '#a5d86a')) + bx(318, 56, 68, 43, 'もういちど', '#c0392b') + bx(326, 16, 48, 40, '', '', peek(335, 28, 30, '#ffcd3c')) + '<g class="tl" style="transform-origin:302px 90px">' + tail('M302 90q-14-22 0-34t2-24', '#2d2c36', 8) + '</g>' + bx(252, 66, 60, 33, '?', '#2b55b5') + bx(76, 68, 46, 31, 'ことば', '#2b55b5') +
        '<g class="tl" style="transform-origin:236px 62px">' + tail('M236 62q18-6 14-24t6-18', '#cfa06a', 9) + stripes('#80572f', ['M246 46l10-1', 'M246 32l10 1'], 4) + '</g>' + p('M132 60 110 46l24-12 26 18zM240 60l22-14-22-12-26 18z', '#c89058') + p('M130 60h112l-10-9H140z', '#6f4622') + face('kinako', 186, 46, 1.500, { live: 1 }) + r(130, 60, 112, 40, '#ddaa72', 2.500) + r(130, 60, 112, 5, '#c08a50') + r(178, 60, 16, 40, '#efd6ac', 0, 'opacity=".8"') + r(130, 60, 112, 40, 'none', 2.500, 'stroke="#a8743f" stroke-width="1.400"') + paw(160, 61, '#f3dfc2', 1.150) + paw(212, 61, '#f3dfc2', 1.150) + g('rotate(-4 154 82)', r(136, 73, 38, 19, '#fff', 3) + t(155, 87, 'だいじ', 11, '#c0392b')) + l('M208 92v-10m-4.500 4 4.500-4.500 4.500 4.500M222 92v-10m-4.500 4 4.500-4.500 4.500 4.500', '#8a5a2f', 2);
    },
    deck: function () {   /* 學習紀錄:もふ坐在最後一節,看走過的鐵軌;外面永遠是夕陽 */
      var sl = ''; for (var i = 0; i < 7; i++) sl += '<g class="slp rev" style="transform-origin:245px 44px;animation-delay:' + (-i * .5) + 's">' + p('M185 92h120l4 6H181z', '#8a5a4a') + '</g>';
      function pic(x, y, s, i, f) { return swing(x, i, l('M' + x + ' ' + (y - 5) + 'v5', '#fff', 1.500) + r(x - 13, y, 26, 29, '#fff', 1.500) + r(x - 10, y + 3, 20, 18, f) + s); }
      return '<g class="sset"><defs>' + SKY + '</defs>' + r(0, -2, 390, 104, 'url(#skG)') + starsAt([[20, 40], [60, 58], [180, 36], [270, 30], [330, 40], [372, 34], [310, 16]]) + c(245, 42, 26, 'var(--halo)') + c(245, 42, 17, 'var(--sunc)') + p('M0 48V36q40-18 86-4t74 6 60 0 70-6 100 12v8z', 'var(--h1)') + hillcat(340, 48, .420, 'var(--h1)', 'var(--sky2)') + r(0, 46, 390, 56, 'var(--sea)') + l('M270 58h40M326 66h36M344 56h30M282 74h26M150 60h30', 'var(--sea2)', 2) + p('M244 46h2l96 56H148z', 'var(--h2)') + p('M244 46h2l68 56H176z', '#c9a48e') + sl + l('M244.500 46 192 102M245.500 46 298 102', '#6b4a5c', 2.600) + tree(318, 74, .8) + tree(348, 88, 1) + tree(216, 58, .420) + '</g>' +
        l('M-6 4Q60 20 128 8T262 12 396 2', '#fff', 1.600) + pic(172, 15, pud(172, 34, .52), 0, '#ffe9d2') + pic(290, 15, face('fuku', 290, 28, .36), 1, '#bfe3f7') + pic(356, 11, p('M347 32q9-16 18 0z', '#2f8f5d') + c(361, 18, 2.400, '#ffd766'), 2, '#bfe3f7') +
        r(-10, 98, 410, 12, 'var(--floor)') + fluff(74, 101, 1.060, 1) + paw(58, 99, '#fffdf8', 1.150) + paw(90, 99, '#fffdf8', 1.150);
    },
    school: function () {   /* 講義:めがね在黑板前上課,小貓坐在下面(有人舉手,有人睡著) */
      function back(w, x, y, k, pt, rot) { return g('translate(' + x + ' ' + y + ') rotate(' + (rot || 0) + ') scale(' + k + ')', p(HP, CATS[w].b) + clip(HP, pt) + (CATS[w].ol ? p(HP, 'none', 'stroke="' + CATS[w].ol + '" stroke-width="1.200"') : '')); }
      return glass([box(-12, 12, 78, 56, 9)], 48, '#fff8e6', 4.500) + r(-10, 86, 410, 14, 'var(--wall2)') + r(-10, 98, 410, 12, 'var(--floor)') +
        r(84, 7, 194, 76, '#a56b3a', 4) + r(90, 13, 182, 62, '#2c5a48', 2) + t(166, 37, 'わたしは', 18, '#f6faf2') + t(166, 61, 'ねこです。', 18, '#f6faf2') + l('M122 66.500q22 3 44 0', '#ffe27a', 2.400) + g('translate(246 42) scale(1.020)', maru('#ff9aa8')) + r(98, 74, 13, 3.600, '#fff', 1.500) + r(116, 74, 9, 3.600, '#ffe27a', 1.500) + r(130, 74, 11, 3.600, '#ff9aa8', 1.500) +
        '<g class="tl" style="transform-origin:352px 104px">' + tail('M350 102q26 0 22-22t6-14', '#f6e7c9', 10, 'M376.500 75q-2-5 1.500-9', '#7a5236') + '</g>' + p('M290 112Q288 68 322 66t34 46z', '#f6e7c9') + p('M290 112Q288 68 322 66t34 46', 'none', 'stroke="#dcc7a0" stroke-width="1.500"') + el(322, 104, 17, 20, '#fffaf0') +
        l('M284 88 262 54', '#8a5a34', 3.200) + l('M304 94q-10 2-18-6', '#f6e7c9', 11) + g('translate(259.500 49) rotate(-33)', c(0, 0, 7.500, '#fffaf0', 'stroke="#dcc7a0" stroke-width="1"') + pad(0, .800, .720, '#ee8aa0')) + face('megane', 322, 48, 1.620, { look: -1.400, live: 1 }) +
        back('mike', 44, 101, 1.150, el(-16, -14, 15, 14, '#f1943c') + el(15, -8, 13, 13, '#4b3d39')) + back('kuro', 106, 104, 1.150, '') + back('yume', 166, 107, 1.150, l('M-6-20-4.500-8M0-20v13M6-20 4.500-8', '#7382a6', 3), -13) + t(186, 82, 'z', 12, '#fff', 'class="zz"') + t(195, 73, 'z', 9, '#fff', 'class="zz z2"') +
        '<g class="wave" style="transform-origin:248px 110px">' + l('M246 108V86', '#f9ab48', 10) + el(246, 83, 6.500, 7, '#ffe9cf') + '</g>' + back('mikan', 226, 102, 1.150, l('M-6-20-4.500-8M0-20v13M6-20 4.500-8', '#dc7718', 3.400) + l('M-20 0l7 1M20 0l-7 1', '#dc7718', 3));
    },
    depot: function () {   /* 出處與授權:車庫。ねじ在工具箱裡睡覺,零件一個一個攤開來看 */
      function gear(x, y, q, f) { for (var i = 0, s = ''; i < 8; i++) s += '<rect x="' + (x - q * .17) + '" y="' + (y - q * 1.24) + '" width="' + q * .34 + '" height="' + q * .4 + '" rx="1" fill="' + f + '" transform="rotate(' + i * 45 + ' ' + x + ' ' + y + ')"/>'; return '<g class="whl" style="transform-origin:' + x + 'px ' + y + 'px">' + s + c(x, y, q, f) + c(x, y, q * .42, 'var(--wall)') + '</g>'; }
      return p('M16 100V40q0-34 84-34t84 34v60z', 'var(--wall2)') + p('M16 100V40q0-34 84-34t84 34v60', 'none', 'stroke="#dfe5f1" stroke-width="4"') + g('translate(20 6) scale(.92)', loco()) + r(-10, 98, 410, 12, 'var(--floor)') + gear(206, 30, 15, '#ffc63a') + gear(235, 42, 9, '#ff8a6b') + l('M338 8v26M357 8v30M376 8v22', '#dfe5f1', 1.600) + p('M334 34h8v14a4 4 0 0 1-8 0z', '#c9d2e4') + r(353, 36, 8, 20, '#e2483d', 3) + p('M372 30h8l-1 20h-6z', '#ffc63a') +
        face('neji', 272, 58, 1.460) + r(214, 74, 118, 26, '#e2483d', 5) + r(214, 82, 118, 5, '#9c2820') + r(264, 78, 18, 12, '#ffc63a', 2) + paw(246, 75, '#aab0bd', 1.100) + paw(298, 75, '#aab0bd', 1.100) + '<g class="tl" style="transform-origin:326px 92px">' + tail('M326 92q26 4 28-12t12-8', '#aab0bd', 9) + '</g>' + t(310, 40, 'z', 14, '#fff', 'class="zz"') + t(319, 25, 'z', 10, '#fff', 'class="zz z2"');
    },
    /* 第 2 課 車站:剪票口「ピンポーン」叫,小夏以為中獎了;さび每天坐在月台的長椅上看車。牆的顏色用 --ekw(首頁的課程卡也會畫這張) */
    eki: function () {
      function gate(x, lamp) { return r(x, 60, 15, 38, '#e9eef0', 4) + r(x, 60, 15, 8, '#7f97a1', 4) + r(x + 2.500, 71, 10, 7, lamp, 2) + r(x + 4.500, 83, 6, 2, '#a9bac1', 1) + r(x + 4.500, 87, 6, 2, '#a9bac1', 1); }
      for (var i = 0, b = ''; i < 32; i++) { var a = i * Math.PI / 16, k = i % 2 ? .8 : 1; b += (i ? 'L' : 'M') + (113 + Math.cos(a) * 48 * k).toFixed(1) + ' ' + (31 + Math.sin(a) * 21 * k).toFixed(1); }
      return r(-10, -20, 410, 140, 'var(--ekw)') + r(-10, 72, 410, 30, 'var(--ekw2)') + r(-10, 70, 410, 2.500, '#ffcf33') + [20, 132, 244, 356].map(function (x) { return r(x, 3, 52, 3.500, '#fff', 2, 'opacity=".5"'); }).join('') +
        '<g class="arrive">' + p('M336 42l3-11q.6-2.200 2.400-.700l7 6.700h24l7-6.700q1.800-1.500 2.400.7l3 11z', '#fffdf6') + p('M320 100V60q1-21 21-21h64v61z', '#fffdf6') + r(320, 76, 90, 8, '#ffcf33') + r(320, 86, 90, 4, '#e2483d') + r(328, 46, 27, 23, 'var(--win)', 6) + clip('M328 46h27v23h-27z', p('M330 72q0-9 11-9t11 9z', '#fffdf8') + face('fuku', 341.500, 59, .46, { cheek: 0 })) + r(362, 46, 40, 23, 'var(--win)', 5) + c(326, 80, 2.600, '#fff') + '</g>' +
        l('M196-20v34M268-20v34', '#cfdadd', 2) + r(184, 13, 96, 26, '#fff', 3) + r(184, 34.500, 96, 4.500, '#ffcf33', 2) + c(200, 24, 8.500, '#e2483d') + t(200, 28.500, '3', 12.500, '#fff') + t(236, 28.500, 'のりば', 13, K) + l('M264 24h9M269.500 20l4 4-4 4', K, 2) +
        l('M304-20v32', '#cfdadd', 2) + c(304, 24, 12, '#fff') + c(304, 24, 12, 'none', 'stroke="#7f97a1" stroke-width="2.400"') + l('M304 14.500v1.500M304 32v1.500M294.500 24h1.500M312 24h1.500', '#7f97a1', 1.300) + l('M304 24l-4.600-3.200M304 24l6.600-3.800', K, 1.900) +
        l('M226 82v16M286 82v16', '#a9bac1', 3) + r(214, 77, 84, 5.500, '#ff8f4d', 2.700) + g('translate(290 42) scale(-.42 .42)', '<g class="tl" style="transform-origin:148px 72px">' + tail('M146 74q24 2 22-14t10-14', '#4d3b36', 10, 'M175 48q2-3 4-3', '#e08c3b') + '</g>' + coat('sabi', LOAF, el(72, 48, 20, 13, '#e08c3b') + el(122, 78, 26, 15, '#e08c3b') + el(152, 52, 16, 13, '#2b2221') + el(92, 86, 17, 10, '#2b2221') + l('M98 52l8 5M60 72l6 4M136 60l7 3', '#e08c3b', 4)) + paw(28, 83, '#e08c3b', 1.100) + paw(48, 83, '#4d3b36', 1.100, 'rgba(255,255,255,.4)') + face('sabi', 37, 42, 1.380, { live: 1, look: -1.200 })) +
        gate(84, '#e2483d') + gate(127, '#49c07a') + gate(170, '#49c07a') + r(99, 74, 13.500, 13, '#e2483d', 3) + r(113.500, 74, 13.500, 13, '#e2483d', 3) + l('M103.500 78l4.500 5M108 78l-4.500 5M118 78l4.500 5M122.500 78l-4.500 5', '#fff', 1.500) + '<g class="wave" style="transform-origin:113px 31px">' + p(b + 'z', '#ffcf33') + t(113, 35.200, 'ピンポーン', 12, K) + '</g>' +
        head('haru', 16, 64, 1.9) + p('M1 98V86q0-10 15-10t15 10v12z', '#2f6fd6') + p('M31 47q4 6 0 8.500-4-2.500 0-8.500z', '#9fdcf5') + l('M41 87 33 66M65 87l8-21', '#ffb400', 6.500) + c(32, 63, 3.400, SK.natsu) + c(74, 63, 3.400, SK.natsu) + head('natsu', 53, 63, 1.9) + p('M38 98V88q0-10 15-10t15 10v10z', '#ffb400') + r(36, 44, 4, 4, '#ff8f4d', 1, 'transform="rotate(20 38 46)"') + r(66, 46, 4, 4, '#9fdcf5', 1, 'transform="rotate(40 68 48)"') + r(24, 38, 3.500, 3.500, '#ffcf33', 1, 'transform="rotate(12 25 39)"') +
        r(-10, 96, 410, 16, 'var(--ekf)') + r(-10, 98.500, 410, 6, '#ffcf33') + l('M-8 101.500h406', '#b98a00', 2, 'stroke-dasharray=".01 6"');
    },
    /* 第 3 課 餐廳:晚上的居酒屋。しゃけ坐在吧台上盯著烤雞串,小夏正要點一份「とりあえず」 */
    resto: function () {
      function lamp(x, y, i, s) { return '<g class="swg" style="transform-origin:' + x + 'px ' + (y - 44) + 'px;animation-delay:' + (-i * .9) + 's">' + l('M' + x + ' ' + (y - 60) + 'v44', '#1c0f0d', 1.600) + c(x, y, 27, '#ffb45e', 'opacity=".17"') + r(x - 6.500, y - 18.500, 13, 4.500, '#1c0f0d', 1.500) + el(x, y, 14.500, 15.500, '#dd4a2c') + l('M' + (x - 12.600) + ' ' + (y - 7) + 'q12.600 4 25.200 0M' + (x - 14.300) + ' ' + (y - .5) + 'q14.300 4 28.600 0M' + (x - 12.800) + ' ' + (y + 6) + 'q12.800 4 25.600 0', '#b43318', 1.100) + r(x - 6.500, y + 14, 13, 4, '#1c0f0d', 1.500) + s + '</g>'; }
      function menu(x, s) { return r(x, 3, 16, 34, '#ecc98c', 1.500) + r(x, 3, 16, 3, '#c99a52', 1) + s.split('').map(function (q, i) { return t(x + 8, 15.500 + i * 9.500, q, 8.500, '#3a2410'); }).join(''); }
      function kushi(x, i) { return l('M' + x + ' 50v23', '#e8cf9a', 1.500) + [0, 1, 2].map(function (k) { return r(x - 4, 51 + k * 5.600, 8, 5, k === 1 && i % 2 ? '#7fae4c' : '#b8652a', 1.800); }).join(''); }
      return r(-10, -20, 410, 140, 'var(--rsw)') + r(-10, 46, 410, 34, 'var(--rsw2)') + l('M-8 46h406', '#7a4a34', 2) + [22, 74, 126, 178, 230, 282, 334].map(function (x) { return l('M' + x + ' 48v30', 'var(--rsw)', 1.500); }).join('') +
        menu(211, 'さしみ') + menu(231, 'おでん') + menu(251, 'うどん') + menu(271, 'とうふ') + lamp(191, 20, 0, pad(191, 19.500, 1, '#fff1d8')) + lamp(305, 18, 1, fish(305, 18, .95, '#fff1d8')) + lamp(384, 24, 2, pad(384, 23.500, 1, '#fff1d8')) + lamp(4, 18, 3, fish(6, 18, .95, '#fff1d8')) +
        l('M314 40q-5-5 0-10t0-10M362 42q-5-5 0-10t0-10', '#fff', 2.200, 'opacity=".32"') + head('iza', 338, 38, 1.950) + p('M319 76V64q0-11 19-11t19 11v12z', '#2b4a86') + l('M338 54l-6 14M338 54l6 14', '#fff', 2.200) + r(304, 66, 70, 13, '#33343f', 3) + l('M308 69h62', '#ff8f4d', 2.400, 'stroke-dasharray="5 4"') + [312, 325, 338, 351, 364].map(kushi).join('') +
        head('haru', 40, 53, 1.950) + p('M23 80V74q0-10 17-10t17 10v6z', '#2f6fd6') + l('M104 76 121 47', '#ffb400', 7) + c(122, 45, 3.700, SK.natsu) + head('natsu', 94, 53, 1.950) + p('M77 80V74q0-10 17-10t17 10v6z', '#ffb400') +
        '<g class="wave" style="transform-origin:128px 34px">' + p('M106 5h54q6 0 6 6v11q0 6-6 6h-24l-9 8v-8h-21q-6 0-6-6V11q0-6 6-6z', '#fffdf8') + t(133, 21, 'とりあえず', 10.500, K) + '</g>' +
        g('translate(292 42) scale(-.42 .42)', '<g class="tl" style="transform-origin:148px 72px">' + tail('M146 74q24 2 22-14t10-14', '#f0a055', 10, 'M176 47q2-2 3-2', '#fffdf8') + '</g>' + coat('shake', LOAF, p('M8 90q4-30 34-26t40 26z', '#fffdf8') + el(120, 92, 34, 12, '#fffdf8') + l('M84 46v13M102 45v14M120 46v13', '#cf7426', 5)) + p('M20 62q17 9 36 0l-4 18q-14 9-28 0z', '#fff') + l('M23 68q15 8 30 0M24 75q14 7 27 0', '#e2483d', 2.400) + paw(26, 85, '#fffdf8', 1.100) + paw(50, 85, '#fffdf8', 1.100) + face('shake', 37, 42, 1.380, { live: 1, look: -1.300, meow: 1, ext: p('M4.500 13.500q2.600 4.200 0 5.600-2.600-1.400 0-5.600z', '#8fd4f2') })) +
        r(-10, 78, 410, 7, '#d79a57') + r(-10, 85, 410, 30, '#8e5b34') + l('M-8 93h406M-8 101.500h406', '#7a4b28', 1.300) +
        r(62, 65, 11, 14, '#ffc63a', 2) + r(60.500, 62, 14, 5, '#fffdf8', 2.500) + l('M74 68q5 0 5 4t-5 4', '#ffe9b0', 2) + r(136, 66, 13, 13, '#fff4dc', 2) + l('M139 66l-3-13M141 66l-1-15M143 66v-15M145 66l2-15M147 66l4-13', '#d9b06a', 1.600) + el(160, 78, 9, 2.200, '#fff4dc') + c(157, 76, 2, '#7fae4c') + c(161, 75.500, 2, '#7fae4c') + c(164.500, 76.200, 1.800, '#7fae4c');
    },
    /* 第 4 課 飯店:老派的大廳。まめ壓在 203 號房的鑰匙上裝睡,一隻眼睛偷看;東京和台北的時鐘差一小時 */
    hotel: function () {
      function clock(x, s, h) { var a = h * Math.PI / 6; return c(x, 17, 12.500, '#c08a26') + c(x, 17, 10.300, '#fffaf0') + l('M' + x + ' 17l' + (Math.sin(a) * 5.400).toFixed(1) + ' ' + (-Math.cos(a) * 5.400).toFixed(1), K, 2) + l('M' + x + ' 17v-7.800', K, 1.400) + c(x, 17, 1.300, '#8a1f43') + r(x - 13, 31.500, 26, 10.500, '#8a1f43', 2) + t(x, 39.700, s, 8.400, '#fff'); }
      function key(x, i, n) { return c(x, 11, 1.500, '#ffe08a') + t(x, 8, n, 6, '#ffe9b8') + (i ? '<g class="swg" style="transform-origin:' + x + 'px 11px;animation-delay:' + (-i * .7) + 's">' + c(x, 14.500, 2.500, 'none', 'stroke="#ffd257" stroke-width="1.400"') + l('M' + x + ' 17v8.500M' + x + ' 22h2.600M' + x + ' 25h2.600', '#ffd257', 1.500) + '</g>' : ''); }
      function dia(x) { return p('M' + x + ' 94l6 4.500-6 4.500-6-4.500z', '#e0ac3c', 'opacity=".5"'); }
      return r(-10, -20, 410, 140, 'var(--htw)') + [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16].map(function (i) { return r(i * 24 - 6, 0, 11, 66, '#fff', 0, 'opacity=".15"'); }).join('') + r(-10, -1, 410, 3, 'var(--htw2)') + r(-10, 62, 410, 26, 'var(--htw2)') + l('M-8 62h406', '#8a1f43', 2.400) +
        r(13, 5, 62, 47, '#8a5a1c', 2) + r(17, 9, 54, 39, 'var(--sky1)') + c(57, 19, 5.500, 'var(--sunc)') + r(17, 31, 54, 17, 'var(--sea)') + l('M23 36h10M41 35h9M30 41h12M52 42h12', 'var(--sea2)', 1.600) + p('M36 32h12l-2.500 4h-7zM41 30.500V22l6 8.500z', '#fff') + l('M44 9v39', '#8a5a1c', 2) + l('M7 4.500h74', '#c08a26', 3) + p('M9 5h15q-1 20-12 34 1 7-1 13-4-1-5-2 3-24 3-45z', '#8a1f43') + p('M79 5H64q1 20 12 34-1 7 1 13 4-1 5-2-3-24-3-45z', '#8a1f43') + l('M9 38.500l6-3M79 38.500l-6-3', '#ffd257', 2.200) +
        clock(100, '東京', 3) + clock(134, '台北', 2) + r(170, 1, 105, 33, '#6b3a22', 3) + r(173, 4, 99, 27, '#59301b', 2) + [['201', 1], ['202', 2], ['203', 0], ['204', 3], ['205', 4]].map(function (a, i) { return key(183 + i * 19.500, a[1], a[0]); }).join('') +
        head('furo', 330, 40, 1.950) + p('M312 80V66q0-10 18-10t18 10v14z', '#24365f') + p('M322 57l8 7 8-7 2.500 5-7.500 4.500 2 8-5-4-5 4 2-8-7.500-4.500z', '#b02c56') + r(338, 69, 7, 3.400, '#ffd257', 1) +
        r(-10, 86, 410, 32, 'var(--htf)') + l('M-8 88.500h406', '#e0ac3c', 1.600) + [12, 44, 76, 108, 140, 172].map(dia).join('') +
        r(17, 71, 25, 30, '#1f9e8f', 4) + l('M24 71v-7h11v7', '#4a5a66', 2.200) + l('M24.500 73v26M34.500 73v26', '#157a6e', 1.800) + c(22, 102.500, 2.400, K) + c(37, 102.500, 2.400, K) + g('translate(29.500 86) scale(.7)', p('M0-5.500 1.600-1.700 5.700-1.500 2.500 1.100 3.600 5 0 2.800-3.600 5-2.500 1.100-5.700-1.500-1.600-1.700z', '#ffd257')) +
        head('haru', 82, 58, 1.950) + p('M65 104V84q0-10 17-10t17 10v20z', '#2f6fd6') + l('M66 84 41 66', '#2f6fd6', 6.500) + c(38, 64.500, 3.500, SK.haru) + head('natsu', 130, 60, 1.950) + p('M113 104V86q0-10 17-10t17 10v18z', '#ffb400') + l('M144 85l17-14', '#ffb400', 6.500) + c(164, 69, 3.600, SK.natsu) +
        '<g class="wave" style="transform-origin:164px 60px">' + p('M156 38h34q6 0 6 6v8q0 6-6 6h-23l-9 7v-7h-2q-6 0-6-6v-8q0-6 6-6z', '#fffdf8') + t(173, 52, '鍵は?', 10.500, K) + '</g>' +
        g('translate(292 39.500) scale(-.42 .42)', '<g class="tl" style="transform-origin:148px 72px">' + tail('M146 74q24 2 22-14t10-14', '#2f2e37', 10, 'M176 47q2-2 3-2', '#fdfbf6') + '</g>' + coat('mame', LOAF, el(112, 44, 26, 16, '#2f2e37') + el(150, 78, 20, 17, '#2f2e37') + el(70, 88, 15, 10, '#2f2e37')) + p(LOAF, 'none', 'stroke="#d9d3c8" stroke-width="1.600"') + l('M21 60q17 8 33 0', '#8a1f43', 4.500) + bell(38, 65.500, .95) + paw(26, 85, '#fdfbf6', 1.100) + paw(50, 85, '#fdfbf6', 1.100) + face('mame', 37, 42, 1.380, { eye: 'wink' })) +
        '<g class="zz">' + t(296, 32, 'z', 10, 'var(--zz)') + t(303, 24, 'z', 13, 'var(--zz)') + '</g>' +
        r(196, 75.500, 210, 5.500, '#e0ac3c', 1.500) + r(200, 81, 210, 34, '#8e2548') + r(206, 86, 52, 22, 'none', 2, 'stroke="#c4577a" stroke-width="1.400"') + r(338, 86, 48, 22, 'none', 2, 'stroke="#c4577a" stroke-width="1.400"') + r(266, 87, 64, 16, '#ffd766', 3) + t(298, 99.200, 'フロント', 11, '#4a1024') +
        '<g class="swg" style="transform-origin:246px 77px;animation-delay:-1.300s">' + c(246, 79, 2.600, 'none', 'stroke="#ffe08a" stroke-width="1.500"') + p('M246 81.500l8 5v11q0 3-3 3h-10q-3 0-3-3v-11z', '#ffd257', 'stroke="#a8741a" stroke-width="1.200" stroke-linejoin="round"') + t(246, 95.600, '203', 7, '#4a1024') + '</g>' +
        el(216, 75, 9, 2, '#a8741a') + p('M208 74.500q0-8 8-8t8 8z', '#ffd257') + c(216, 65.500, 1.700, '#ffe9a8') + p('M356 75h18l-3-4h-12z', '#a8741a') + l('M365 72V56', '#a8741a', 2.600) + c(366, 49, 19, '#fff3c0', 'opacity=".2"') + p('M356 39h18l6 17h-30z', '#fff0c2') + l('M350 56h30', '#e0ac3c', 2);
    },
    /* 課程的地方(下車):第 1 課 超商 */
    konbini: function () {
      return '<defs>' + SKY + '</defs>' + r(0, -20, 390, 140, 'url(#skG)') + starsAt([[20, 14], [44, 34], [350, 12], [372, 40], [330, 28]]) + c(352, 24, 11, 'var(--sunc)') + catcloud(38, 30, .6, 'cl1') + p('M0 74q40-26 90-14t100-6 100 2 100 8v30H0z', 'var(--h1)') + p('M0 84q60-14 130-8t140-4 120 8v24H0z', 'var(--h2)') +
        r(74, 22, 232, 74, '#fffaf0', 4) + p('M86 18l3-16q.6-2.500 3-1l14 11q30-2 60 0l14-11q2.400-1.500 3 1l3 16z', '#ffc63a', 'transform="translate(54 0)"') + r(68, 16, 244, 21, '#ffc63a', 4) + r(68, 31, 244, 4, '#ee7a1c') + pad(94, 24, .9, '#c95f0b') + pad(286, 24, .9, '#c95f0b') + t(190, 31, 'コンビニ', 15, K, 'letter-spacing="3"') + r(82, 42, 214, 54, 'var(--shop)', 2) +
        [90, 136].map(function (x, k) { return r(x, 52, 40, 3, '#d9b98a') + r(x, 68, 40, 3, '#d9b98a') + r(x, 84, 40, 3, '#d9b98a') + [0, 1, 2, 3, 4].map(function (i) { return r(x + 1 + i * 8, 45, 6, 7, BOOK[(i + k) % 8], 1) + r(x + 1 + i * 8, 60, 6, 8, BOOK[(i + 3 + k) % 8], 1) + r(x + 1 + i * 8, 76, 6, 8, BOOK[(i + 5 + k) % 8], 1); }).join(''); }).join('') +
        r(236, 72, 58, 24, '#2f7d4f', 2) + r(234, 69, 62, 4, '#d9b98a', 2) + head('clerk', 266, 55, 1.7) + p('M252 70q0-9 14-9t14 9z', '#2f7d4f') + r(184, 42, 48, 54, 'none', 0, 'stroke="#8d97b8" stroke-width="2.4"') + l('M208 42v54M203 66v10M213 66v10', '#8d97b8', 2.4) + r(82, 42, 214, 54, 'none', 2, 'stroke="#8d97b8" stroke-width="2.4"') +
        r(-10, 94, 410, 20, 'var(--road)') + r(28, 44, 34, 52, '#2f7fd6', 4) + r(32, 49, 26, 22, 'var(--shop)', 2) + [35, 42, 49].map(function (x, i) { return r(x, 53, 5, 8, BOOK[i], 1.5) + r(x, 63, 5, 6, BOOK[i + 4], 1.5); }).join('') + r(36, 82, 18, 8, K, 2) + l('M12 96V34q0-8 8-8', 'var(--pole)', 3) + p('M16 23h14l3 6H13z', '#ffd766') + p('M14 30h20l8 64H4z', '#ffe9a8', 'class="beam lamp"') +
        g('translate(140 60) scale(.42)', tail('M150 72q18-4 10-24t2-16', '#f1943c', 9) + coat('mike', LOAF, el(96, 48, 27, 17, '#f1943c') + el(148, 74, 24, 19, '#4b3d39')) + face('mike', 37, 42, 1.32)) + head('natsu', 332, 66, 1.9) + p('M317 98V88q0-10 15-10t15 10v10z', '#ffb400') + head('haru', 366, 64, 1.9) + p('M351 98V86q0-10 15-10t15 10v12z', '#2f5fa8');
    }
  };
  /* 今天的練習:車頭拉著今天接好的貓,在海邊跑 */
  function run(rate) {
    var n = Math.max(0, Math.min(10, Math.floor(rate * 10 + 1e-6))), s = ''; for (var i = 0; i < 10; i++) s += '<g transform="translate(' + (88 + i * 29.6) + ' 53) scale(1.08)">' + mini(0, LIV[i], i < n, i) + '</g>';
    return svg('0 0 390 108', '<defs>' + SKY + '</defs>' + land(44) + r(-10, 98, 410, 14, 'var(--floor)') + l('M-10 98.500h410', 'var(--rail)', 2.5) + '<g class="jog"><g transform="translate(8 48) scale(.48)">' + loco() + '</g>' + s + '</g>', 'cscene s-loco');
  }
  /* 入口頁:月台。貓貓列車停在 1 號月台等人上車 */
  function station() {
    var tie = ''; for (var i = 0; i < 20; i++) tie += r(i * 21 - 6, 189, 11, 5, 'var(--tie)', 1);
    return svg('0 -46 390 256', '<defs>' + SKY + '</defs>' + r(0, -46, 390, 256, 'url(#skG)') + starsAt([[24, -8], [80, 62], [150, 4], [220, 46], [262, -20], [320, 84], [366, 8], [190, 70], [40, 78]]) + c(330, 44, 27, 'var(--halo)') + c(330, 44, 18, 'var(--sunc)') + catcloud(226, 40, .95, 'cl1') + cloud(236, 84, .6, 'cl2') + cloud(20, 74, .5, 'cl2') +
      hillcat(96, 162, 1.350, 'var(--h1)', 'var(--sky2)') + p('M0 162v-20q60-16 150-4t120-14 120 8v30z', 'var(--h1)') + p('M0 170v-22q60-20 120-6t110-4 160 8v24z', 'var(--h2)') + tree(22, 156, 1) + house(60, 152, 1) + tree(94, 152, .8) + house(352, 152, 1, '#4a78c8') + tree(322, 154, .9) +
      r(0, 166, 390, 44, 'var(--floor)') + tie + l('M0 190h390', 'var(--rail)', 3) + '<g class="arrive"><g transform="translate(6 86)">' + loco() + '</g><g transform="translate(176 86)">' + OUT.cargo() + '</g><g transform="translate(346 86)">' + OUT.dining() + '</g></g>' + r(0, 200, 390, 10, 'var(--plat)') + r(0, 198, 390, 3, '#ffd766'), 'cview cstn');
  }

  /* ---------- 首頁的風景 390×232:山是睡著的貓,貓貓列車正在過橋 ---------- */
  function view() {
    var ar = 'M-4 196h398v44H-4z'; for (var i = -1; i < 8; i++) ar += 'M' + (i * 56 + 6) + ' 240v-24a22 22 0 0 1 44 0v24z';
    var s = '<defs>' + SKY + '</defs>' + r(0, 0, 390, 232, 'url(#skG)') + starsAt([[18, 60], [44, 30], [150, 18], [186, 60], [214, 26], [262, 14], [286, 66], [352, 20], [376, 84], [120, 78], [236, 88], [80, 100]]) +
      c(334, 84, 27, 'var(--halo)') + c(334, 84, 18, 'var(--sunc)') + catcloud(246, 74, .92, 'cl1') + cloud(286, 116, .55, 'cl2') + cloud(20, 118, .5, 'cl2') +
      p('M0 156V138q34-20 66-8 60-14 120 4 90-18 158-2 26-6 46 4v20z', 'var(--h1)') + hillcat(214, 155, 1.250, 'var(--h1)', 'var(--sky2)') + r(0, 152, 390, 84, 'var(--sea)') + l('M60 206h30M206 214h34M300 222h30M150 163h30M206 170h40M262 160h22M120 178h28M286 178h36M214 184h20', 'var(--sea2)', 2) +
      p('M170 166h20l-4 7h-14zM178 164v-18l12 16zM175 164v-12l-7 11z', '#fff') + l('M177 166v-20', '#fff', 1.4) +
      p('M286 176q14-20 40-18 30-6 64 10v44H270q6-26 16-36z', 'var(--h2)') + p('M330 160l3-32h10l3 32z', '#fff') + p('M331.6 146h12.800l.8 8h-14.400zM332.7 134h10.600l.5 5h-11.600z', '#e2483d') + r(332, 121, 12, 8, 'var(--hw)', 1) + p('M329 122l1-10 4 4q4-1.500 8 0l4-4 1 10z', '#e2483d') + p('M332 124l-60-14v26z', '#ffe9a8', 'class="beam"') + tree(366, 172, .9) + tree(300, 178, .8) +
      p('M0 212V150q34-16 70 0t62 30v32z', 'var(--h2)') + house(28, 158, 1) + house(54, 160, .85, '#e0a02c') + house(82, 170, .8, '#4a78c8') + tree(104, 176, .85) + tree(10, 156, .8) + tree(118, 184, .6) +
      p(ar, 'var(--brg)', 'fill-rule="evenodd"') + r(-4, 193, 398, 6, 'var(--brg2)') + l('M0 193h390', 'var(--rail)', 1.6) +
      '<g class="arrive"><g transform="translate(12 157) scale(.345)">' + loco() + '</g>' + [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(function (i) { return '<g transform="translate(' + (70 + i * 31.800) + ' 142.500) scale(1.160)">' + mini(0, LIV[i], true, i) + '</g>'; }).join('') + '</g>' +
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
     依 <body data-car="…"> 畫場景,並把手機最上面狀態列的顏色換成這隻貓的牆面色 */
  var NAME = { loco: ['1', '車頭', 'fuku'], cargo: ['2', '積木車', 'mike'], tool: ['3', '毛線車', 'tora'], books: ['4', '墨水車', 'kuro'], meter: ['5', '聽聲車', 'mikan'], dining: ['6', '食堂車', 'kutsu'], sleeper: ['7', '寢台車', 'yume'], poster: ['8', '看板車', 'ramune'], luggage: ['9', '紙箱車', 'kinako'], deck: ['10', '展望車', 'mofu'], school: ['11', '教室車', 'megane'], depot: ['', '車庫', 'neji'], place: ['', '超商', 'mike'], eki: ['', '車站', 'sabi'], resto: ['', '餐廳', 'shake'], hotel: ['', '飯店', 'mame'] };
  function label(n) { var a = NAME[n]; return a ? (a[0] ? a[0] + ' 號車 · ' : '') + a[1] : ''; }
  /* 頁首標題上面那一行:幾號車、哪一隻貓 */
  function plate(n) { var a = NAME[n]; if (!a) return ''; var C = CATS[a[2]]; return label(n) + ' · <span lang="ja">' + C.n + '</span>(' + C.z + ')'; }
  function bar() {
    var w = getComputedStyle(document.body).getPropertyValue('--wall').trim(); if (!w) return;
    var m = document.querySelectorAll('meta[name="theme-color"]'); for (var i = 0; i < m.length; i++) { m[i].removeAttribute('media'); m[i].setAttribute('content', w); }
  }
  function tod(h) { return h >= 16 && h < 19 ? 'dusk' : h >= 5 && h < 7 ? 'dawn' : ''; }
  function mount(html) {
    var h = tod(new Date().getHours()); if (h) document.documentElement.setAttribute('data-tod', h); else document.documentElement.removeAttribute('data-tod');
    var b = document.body, n = b.getAttribute('data-car'), el = document.getElementById('scene'), no = document.getElementById('carno');
    if (el) el.innerHTML = html || (IN[n] ? scene(n) : '');
    if (no) no.innerHTML = plate(n);
    bar();
  }

  /* 同一頁換到另一節車廂(日文複習.html:今天 = 車頭,錯題本、單字本 = 紙箱車) */
  function swap(n, lc, html) { document.body.setAttribute('data-car', n); document.body.setAttribute('data-lc', lc); mount(html); }
  /* 情境課、角色扮演:這一課有自己的地方(car)就換上那裡的配色、場景和貓;沒有就用後面兩個 */
  function visit(l, n, lc) { if (l && l.car) swap(l.car, l.c, scene(l.id)); else swap(n, lc, n === 'place' ? scene(l.id) : ''); }
  function faceSvg(w, o) { return svg('-26 -31 52 52', face(w, 0, 0, 1, o), 'cface'); }

  root.CAR = { view: view, station: station, scene: scene, run: run, photo: photo, mount: mount, swap: swap, visit: visit, bar: bar, label: label, plate: plate, has: function (n) { return !!IN[n]; }, out: function (n) { return svg(n === 'school' ? '0 0 340 106' : '0 0 170 106', (n === 'loco' ? loco() : OUT[n]()), 'cout'); }, train: train, head: head, face: faceSvg, CATS: CATS, NAME: NAME, LIV: LIV, _: { maru: maru, r: r, c: c, el: el, p: p, l: l, t: t, g: g, svg: svg, sun: sun, block: block, wheel: wheel, loco: loco, face: face, paw: paw, pad: pad, fish: fish, yarn: yarn, bell: bell, clip: clip, K: K, BOOK: BOOK } };
})(typeof window !== 'undefined' ? window : globalThis);
