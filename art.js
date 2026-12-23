/* art.js — 角色頭像與印章(全部本站自己畫的 SVG,不用別人的圖)· v1(2026-12-21)
   ------------------------------------------------------------------
   ART.face('natsu')  頭像:natsu 小夏、haru ハル、clerk 店員、fuku ふく先生(招財貓)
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
    /* ふく先生:會說話的招財貓,白貓、紅項圈、金鈴鐺 */
    fuku: S + '<circle cx="24" cy="24" r="24" fill="#ffe0d3"/>' +
      '<path d="M11.8 21 13.6 9.6l8.2 6.6z" fill="#fff" stroke="#c9b8a8" stroke-width="1"/><path d="M36.2 21 34.4 9.6l-8.2 6.6z" fill="#fff" stroke="#c9b8a8" stroke-width="1"/>' +
      '<path d="M14.3 17.8 15.1 12.6l3.6 2.9z" fill="#f6a5b5"/><path d="M33.7 17.8 32.9 12.6l-3.6 2.9z" fill="#f6a5b5"/>' +
      '<ellipse cx="24" cy="27.5" rx="13.2" ry="11.6" fill="#fff" stroke="#c9b8a8" stroke-width="1"/>' +
      '<path d="M27.6 16.4c3.2.1 6 2.2 7 5.2-3.1 0-5.3-1.3-7-5.2z" fill="#f2a65a"/>' +
      '<path d="M17.4 27.4q2-2.2 4 0M26.6 27.4q2-2.2 4 0" stroke="#2b2a27" stroke-width="1.5" fill="none" stroke-linecap="round"/>' +
      '<path d="M24 30.2l-1.1 1h2.2z" fill="#e57373"/>' +
      '<path d="M24 31.2q-1.5 2-3 .8M24 31.2q1.5 2 3 .8" stroke="#2b2a27" stroke-width="1.1" fill="none" stroke-linecap="round"/>' +
      '<path d="M11.6 29.4h5.2M11.8 32l5-.8M36.4 29.4h-5.2M36.2 32l-5-.8" stroke="#9c8f84" stroke-width=".9" stroke-linecap="round"/>' +
      '<path d="M15.2 37q8.8 3.6 17.6 0" stroke="#d64541" stroke-width="2.6" fill="none" stroke-linecap="round"/>' +
      '<circle cx="24" cy="39.6" r="2.3" fill="#f4c542" stroke="#b8860b" stroke-width=".8"/></svg>'
  };
  var WHO = {
    natsu: { n: '小夏', d: '從台灣來的旅人,好奇心旺盛,常常出糗' },
    haru: { n: 'ハル', d: '小夏的日本朋友,很會吐槽,其實很照顧人' },
    clerk: { n: '店員', d: '' },
    fuku: { n: 'ふく先生', d: '會說話的招財貓,專門教你小技巧' }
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
