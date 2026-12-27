/* art.js — 角色頭像與印章(全部本站自己畫的 SVG,不用別人的圖)· v4(2026-12-25)
   ------------------------------------------------------------------
   ART.face('natsu')  頭像:natsu 小夏、haru ハル、clerk 店員、eki 站務員、iza 居酒屋店員、furo 飯店櫃台、kan 美術館館員、ann 廣播、fuku ふく先生(招財貓)、megane めがね(講義的老師貓)
   ART.who            角色名字與介紹
   ART.stamp(字, 日期, 上排小字)  完成一課蓋的「御朱印」風格印章
   角色是原創的(名字也避開知名作品,例如招財貓不叫「ニャンコ先生」那類名字) */
(function () {
  'use strict';
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var S = '<svg viewBox="0 0 48 48" aria-hidden="true" focusable="false">';
  var F = {
    /* 小夏:台灣來的旅人,咖啡色短髮、向日葵髮夾 */
    natsu: S + '<circle cx="24" cy="24" r="24" fill="#ffe7b0"/>' +
      '<path d="M10.5 27c0-9.5 6-16.5 13.5-16.5S37.5 17.5 37.5 27v8.5c0 1.7-1.2 2.8-2.8 2.8H13.3c-1.6 0-2.8-1.1-2.8-2.8z" fill="#5b3a29"/>' +
      '<ellipse cx="24" cy="28" rx="10" ry="10.8" fill="#f9d6bb"/>' +
      '<path d="M13.6 25c.8-7.2 4.8-11 10.4-11s9.7 3.8 10.4 11c-4.2-.6-7.4-2.6-9.2-5.6-1.9 3.1-6.2 5-11.6 5.6z" fill="#5b3a29"/>' +
      '<ellipse cx="20" cy="29" rx="1.4" ry="1.8" fill="#2b2a27"/><ellipse cx="28" cy="29" rx="1.4" ry="1.8" fill="#2b2a27"/>' +
      '<circle cx="17.3" cy="32.3" r="1.8" fill="#f4a3a3" opacity=".75"/><circle cx="30.7" cy="32.3" r="1.8" fill="#f4a3a3" opacity=".75"/>' +
      '<path d="M21.4 33.2q2.6 2.3 5.2 0" stroke="#a5523a" stroke-width="1.4" fill="none" stroke-linecap="round"/>' +
      '<g transform="translate(33.5 16.5)"><circle r="3.6" fill="#f6b21b"/><circle r="1.5" fill="#8a5a1c"/></g></svg>',
    /* ハル:小夏的日本朋友,黑色短髮、眼鏡、愛吐槽 */
    haru: S + '<circle cx="24" cy="24" r="24" fill="#d6e8fb"/>' +
      '<ellipse cx="24" cy="28" rx="10" ry="10.8" fill="#f3d1b4"/>' +
      '<path d="M13.4 26.5c-1.2-9.4 3.8-15.5 10.8-15.5 7.6 0 12 6 10.6 15.4-1.7-3.6-4.6-5.6-7.6-5.9l-2.2-3-1.9 3.1c-4 .2-7.6 2.3-9.7 5.9z" fill="#22252a"/>' +
      '<circle cx="20" cy="29" r="3.4" fill="none" stroke="#2b2a27" stroke-width="1.3"/><circle cx="28" cy="29" r="3.4" fill="none" stroke="#2b2a27" stroke-width="1.3"/>' +
      '<path d="M23.4 29h1.2" stroke="#2b2a27" stroke-width="1.3"/>' +
      '<circle cx="20" cy="29.3" r="1.05" fill="#2b2a27"/><circle cx="28" cy="29.3" r="1.05" fill="#2b2a27"/>' +
      '<path d="M21.6 34.2q3 1.3 5.6-.9" stroke="#8a4b36" stroke-width="1.4" fill="none" stroke-linecap="round"/></svg>',
    /* 店員:綠色帽子、笑咪咪(不是任何一家店的制服) */
    clerk: S + '<circle cx="24" cy="24" r="24" fill="#d9efe0"/>' +
      '<path d="M14 27c0-3 1-5 2-6h16c1 1 2 3 2 6z" fill="#6b4a33"/>' +
      '<ellipse cx="24" cy="29" rx="10" ry="10.3" fill="#f6d5bc"/>' +
      '<path d="M13.6 22.5c1-6.2 5-9.6 10.4-9.6s9.4 3.4 10.4 9.6z" fill="#2f7d4f"/>' +
      '<path d="M12.5 22.3h23c0 1.6-1 2.5-2.5 2.5H15c-1.5 0-2.5-.9-2.5-2.5z" fill="#245f3c"/>' +
      '<circle cx="24" cy="17.6" r="1.7" fill="#f4c542"/>' +
      '<path d="M18.4 29.4q1.6-1.7 3.2 0M26.4 29.4q1.6-1.7 3.2 0" stroke="#2b2a27" stroke-width="1.4" fill="none" stroke-linecap="round"/>' +
      '<path d="M21 33.4q3 2.6 6 0" stroke="#a5523a" stroke-width="1.4" fill="none" stroke-linecap="round"/></svg>',
    /* 站務員:藍綠色帽子、黃色帽帶(不是任何一家鐵路公司的制服) */
    eki: S + '<circle cx="24" cy="24" r="24" fill="#cfe9ee"/><path d="M14 28c0-3 .8-5 1.800-6h16.400c1 1 1.800 3 1.800 6z" fill="#2b2a33"/><ellipse cx="24" cy="29.500" rx="9.800" ry="10" fill="#f3d1b4"/>' +
      '<path d="M12.600 17.500q11.400-9.500 22.800 0l-1.900 5.300h-19z" fill="#0f5c6e"/><path d="M14.200 20.400q9.800-3.400 19.600 0l-.700 2.600H14.900z" fill="#ffcf33"/><path d="M14.200 23q9.800-2.800 19.600 0l1.200 2.200q-11-3-22 0z" fill="#0b3f4c"/><circle cx="24" cy="16.600" r="1.900" fill="#ffcf33"/>' +
      '<circle cx="20" cy="30" r="1.300" fill="#2b2a27"/><circle cx="28" cy="30" r="1.300" fill="#2b2a27"/><path d="M21 34.600q3 2.200 6 0" stroke="#a5523a" stroke-width="1.400" fill="none" stroke-linecap="round"/></svg>',
    /* 居酒屋店員:藍色頭巾扭成一條綁著、深藍短外套 */
    iza: S + '<defs><clipPath id="izA"><circle cx="24" cy="24" r="24"/></clipPath></defs><circle cx="24" cy="24" r="24" fill="#ffdcc6"/><g clip-path="url(#izA)"><path d="M10 50q0-13 14-13t14 13z" fill="#2b4a86"/><path d="M24 40l-5 10M24 40l5 10" stroke="#fff" stroke-width="2.200" fill="none"/><path d="M13.300 27C12.200 17 16.800 11.300 24 11.300S35.800 17 34.700 27z" fill="#2b2a27"/><ellipse cx="24" cy="28.500" rx="9.900" ry="10.200" fill="#f3d1b4"/>' +
      '<path d="M33.500 20.600l6-3.800-.7 4.700 3 3.200-6.300-.4z" fill="#24448a"/><path d="M13 19.200q11-4.800 22 0v4.600q-11-4.300-22 0z" fill="#2f55a4"/><path d="M16.700 18.300l1.900 4.200M22 17.100l1 4.100M27.400 17.300l-.500 4.100M32.200 18.700l-1.700 4" stroke="#fff" stroke-width="1.200" opacity=".8"/>' +
      '<path d="M18.200 28.800q1.700-2 3.400 0M26.400 28.800q1.700-2 3.400 0" stroke="#2b2a27" stroke-width="1.500" fill="none" stroke-linecap="round"/><path d="M20.300 32.300h7.400q-.5 4.700-3.700 4.700t-3.700-4.700z" fill="#a8403c"/></g></svg>',
    /* 飯店櫃台:深藍外套、酒紅色領巾、頭髮盤起來(不是任何一家飯店的制服) */
    furo: S + '<defs><clipPath id="frA"><circle cx="24" cy="24" r="24"/></clipPath></defs><circle cx="24" cy="24" r="24" fill="#ffe7a6"/><g clip-path="url(#frA)"><circle cx="24.600" cy="9.800" r="5.200" fill="#3b2a22"/><path d="M8 50q0-13 16-13t16 13z" fill="#24365f"/><path d="M13 29C11.500 18 16 12.200 24 12.200S36.500 18 35 29z" fill="#3b2a22"/><path d="M20.500 36h7v5h-7z" fill="#e9c2a4"/><ellipse cx="24" cy="28.500" rx="9.900" ry="10.200" fill="#f6d5bc"/>' +
      '<path d="M13.900 27.200c1-7.700 5.500-11 10.800-10.800 5.200.200 8.700 4 9.400 10.800-4.200-1.700-8.900-4-12.400-6.900-1.500 3.200-4.200 5.500-7.800 6.900z" fill="#3b2a22"/><path d="M16.500 38.500l7.500 3.500 7.500-3.500 1 5-6.500 1.500 1 5h-6l1-5-6.500-1.500z" fill="#b02c56"/><path d="M34 43h5v2.400h-5z" fill="#ffd257"/>' +
      '<circle cx="20.200" cy="29.500" r="1.300" fill="#2b2a27"/><circle cx="27.800" cy="29.500" r="1.300" fill="#2b2a27"/><path d="M21 33.700q3 2.400 6 0" stroke="#a5523a" stroke-width="1.400" fill="none" stroke-linecap="round"/></g></svg>',
    /* 美術館館員:灰綠色外套、別著小畫框名牌、耳邊夾一支鉛筆 */
    kan: S + '<defs><clipPath id="knA"><circle cx="24" cy="24" r="24"/></clipPath></defs><circle cx="24" cy="24" r="24" fill="#e5dcf6"/><g clip-path="url(#knA)"><path d="M12.600 36V26c0-9 4.800-14.400 11.400-14.400S35.400 17 35.400 26v10z" fill="#4a3a52"/><path d="M8 50q0-12.500 16-12.500T40 50z" fill="#5d7f74"/><path d="M19 37.800l5 5.400 5-5.400" fill="#fff" stroke="#fff" stroke-width="2" stroke-linejoin="round"/><ellipse cx="24" cy="28" rx="9.800" ry="10.400" fill="#f3d1b4"/>' +
      '<path d="M14 27.600c.2-8.200 4-13 10.200-13 5.900 0 9.600 4.600 9.800 13-2.800-2.700-4.600-5.200-5.500-8.200-3.500 4.200-8.300 7-14.500 8.200z" fill="#4a3a52"/><path d="M33.200 27.500l6-8.300" stroke="#f0a52a" stroke-width="2.200" stroke-linecap="round"/><path d="M39.200 19.200l.9-1.200" stroke="#2b2a27" stroke-width="1.600" stroke-linecap="round"/><path d="M29.500 43.600h6.500v4.200h-6.500z" fill="#fff" stroke="#c08a10" stroke-width="1.200"/>' +
      '<circle cx="20.100" cy="29" r="1.300" fill="#2b2a27"/><circle cx="27.900" cy="29" r="1.300" fill="#2b2a27"/><circle cx="17.600" cy="32.200" r="1.600" fill="#f4a3a3" opacity=".7"/><circle cx="30.400" cy="32.200" r="1.600" fill="#f4a3a3" opacity=".7"/><path d="M21.600 33.600q2.400 1.900 4.800 0" stroke="#a5523a" stroke-width="1.400" fill="none" stroke-linecap="round"/></g></svg>',
    /* 車站廣播:喇叭 */
    ann: S + '<circle cx="24" cy="24" r="24" fill="#ffe9a8"/><path d="M11 20.500h6l12-7v21l-12-7h-6z" fill="#0f5c6e"/><path d="M14 27.500h5l2 8h-5z" fill="#0b3f4c"/><path d="M33 19q3 5 0 10M36.500 16q5 8 0 16" stroke="#875500" stroke-width="2.200" fill="none" stroke-linecap="round"/></svg>',
    /* めがね:講義的老師貓(臉同教室車那一隻) */
    megane: !window.CAR ? '' : S + '<circle cx="24" cy="24" r="24" fill="#e2efb4"/>' + CAR._.face('megane', 24, 27, .92) + '</svg>',
    /* ふく先生:會說話的招財貓,也是車長。臉和車頭裡那隻同一份(cars.js),加車長帽、紅項圈、金鈴鐺 */
    fuku: !window.CAR ? '' : S + '<defs><clipPath id="fkA"><circle cx="24" cy="24" r="24"/></clipPath></defs><circle cx="24" cy="24" r="24" fill="#ffe0c9"/><g clip-path="url(#fkA)">' +
      '<path d="M8 52q0-14 16-14t16 14z" fill="#fffdf8"/>' + CAR._.face('fuku', 24, 28, .86) +
      '<path d="M14.200 15.400q9.800-7.400 19.600 0l-1.300 4.600q-8.500-3.400-17 0z" fill="#d63a2e"/><path d="M15 18.200q9-3.600 18 0l-.500 2q-8.500-3.400-17 0z" fill="#ffc63a"/><circle cx="24" cy="14.400" r="1.700" fill="#ffc63a"/>' +
      '<path d="M13.500 41.400q10.500 4.200 21 0" stroke="#d63a2e" stroke-width="2.800" fill="none" stroke-linecap="round"/><circle cx="24" cy="44" r="2.700" fill="#ffc730" stroke="#b8860b" stroke-width=".8"/></g></svg>'
  };
  var WHO = {
    natsu: { n: '小夏', d: '從台灣來的旅人,好奇心旺盛,常常出糗' },
    haru: { n: 'ハル', d: '小夏的日本朋友,很會吐槽,其實很照顧人' },
    clerk: { n: '店員', d: '' },
    eki: { n: '站務員', d: '一天被問一百次「幾號月台」,還是笑咪咪' },
    iza: { n: '店員', d: '居酒屋的老闆,聲音很大,點什麼都記得住' },
    furo: { n: '櫃台', d: '海邊小飯店的櫃台,客人要什麼都找得到,除了鑰匙' },
    kan: { n: '館員', d: '小美術館的館員,說話很輕,因為貓館長在睡覺' },
    ann: { n: '車站廣播', d: '' },
    fuku: { n: 'ふく先生', d: '會說話的招財貓,貓貓列車的車長,專門教你小技巧' }
  };
  /* 御朱印風格的印章:雙圓框、上排小字、中間大字、下排日期(微微傾斜,像真的蓋上去) */
  function stamp(title, date, sub) {
    title = String(title || '');
    var fs = title.length <= 2 ? 30 : title.length === 3 ? 25 : title.length === 4 ? 20 : 16;
    var font = "'Yu Mincho','Hiragino Mincho ProN','Noto Serif JP','Noto Serif CJK JP','Source Han Serif','PMingLiU',serif";
    return '<svg class="stamp" viewBox="0 0 120 120" role="img" aria-label="' + esc(title) + ' 的印章">' +
      '<g transform="rotate(-8 60 60)">' +
      '<circle cx="60" cy="60" r="53" fill="none" stroke="currentColor" stroke-width="4"/>' +
      '<circle cx="60" cy="60" r="45.5" fill="none" stroke="currentColor" stroke-width="1.4"/>' +
      '<g fill="currentColor" text-anchor="middle" font-family="' + font + '" font-weight="700">' +
      '<text x="60" y="38" font-size="11" letter-spacing="1">' + esc(sub || '小夏の旅') + '</text>' +
      '<text x="60" y="' + (60 + fs * 0.36) + '" font-size="' + fs + '" lang="ja">' + esc(title) + '</text>' +
      '<text x="60" y="92" font-size="10">' + esc(date || '') + '</text></g></g></svg>';
  }
  window.ART = { face: function (w) { return F[w] || ''; }, who: WHO, stamp: stamp };
})();
