/* art.js — 角色頭像與印章(全部本站自己畫的 SVG,不用別人的圖)· v4(2026-12-25)
   ------------------------------------------------------------------
   ART.face('natsu')  頭像:natsu 小夏、haru ハル、clerk 店員、eki 站務員、iza 居酒屋店員、furo 飯店櫃台、kan 美術館館員、mise 服飾店店員、omawari 派出所的人、unten 計程車司機、yaku 藥師、uke 診所櫃台、ban 溫泉櫃台、jouren 溫泉的常客、chikin 機場地勤、okami 旅館老闆娘、itamae 旅館廚師、oya 房東、panya 麵包店老闆、imo 小夏的妹妹、ann 廣播、fuku ふく先生(招財貓)、megane めがね(講義的老師貓)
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
    /* 服飾店店員:咖啡色長髮、脖子上掛一條量尺寸的皮尺 */
    mise: S + '<defs><clipPath id="msA"><circle cx="24" cy="24" r="24"/></clipPath></defs><circle cx="24" cy="24" r="24" fill="#ffd3e6"/><g clip-path="url(#msA)"><path d="M10.500 45V25.500C10.500 16.500 16 11 24 11s13.500 5.500 13.500 14.500V45z" fill="#8d4f34"/><path d="M8 50q0-12.500 16-12.500T40 50z" fill="#fffdf8"/><path d="M20.500 35h7v5.500h-7z" fill="#e9c2a4"/><ellipse cx="24" cy="28.300" rx="9.900" ry="10.300" fill="#f6d5bc"/>' +
      '<path d="M13.900 27.800c.3-8.300 4.200-13.200 10.300-13.200 6 0 9.600 4.700 9.900 13.200-2.700-2.300-4.500-4.900-5.300-7.700-3 3.900-8.200 6.700-14.900 7.700z" fill="#8d4f34"/><path d="M17.500 38.500q.8 4.500-.500 11M30.500 38.500q-.8 4 .300 9" stroke="#ffc220" stroke-width="3.600" fill="none"/><path d="M15.800 43h2M15.600 46h2M30.300 42.500h2M30.500 45.500h2" stroke="#8a5a1c" stroke-width="1"/>' +
      '<path d="M18.300 29.200q1.700-1.900 3.400 0M26.300 29.200q1.700-1.900 3.400 0" stroke="#2b2a27" stroke-width="1.500" fill="none" stroke-linecap="round"/><circle cx="17.500" cy="32.400" r="1.600" fill="#f4a3a3" opacity=".7"/><circle cx="30.500" cy="32.400" r="1.600" fill="#f4a3a3" opacity=".7"/><path d="M20.800 32.600h6.400q-.4 4-3.200 4t-3.200-4z" fill="#a8403c"/></g></svg>',
    /* 派出所的人:深藍色帽子(沒有真的警徽)、淺藍色制服 */
    omawari: S + '<defs><clipPath id="omA"><circle cx="24" cy="24" r="24"/></clipPath></defs><circle cx="24" cy="24" r="24" fill="#d3e2f8"/><g clip-path="url(#omA)"><path d="M8 50q0-12.500 16-12.500T40 50z" fill="#6f97d2"/><path d="M19.500 37.500l4.500 4.500 4.500-4.500 1.700 3-4.200 3 1.200 8h-6.400l1.200-8-4.200-3z" fill="#31457a"/><path d="M14 28c0-3 .8-5 1.800-6h16.400c1 1 1.800 3 1.800 6z" fill="#2b2a33"/><ellipse cx="24" cy="29" rx="9.800" ry="10" fill="#f3d1b4"/>' +
      '<path d="M10.800 15.600q13.200-7.600 26.400 0l-2.900 7H13.700z" fill="#31457a"/><path d="M13.800 21q10.200-3 20.400 0l1.300 4q-11.500-3.200-23 0z" fill="#1d2a50"/><path d="M14.300 19.900q9.700-2.600 19.400 0" stroke="#c9d5ee" stroke-width="1.300" fill="none"/>' +
      '<circle cx="20" cy="30" r="1.300" fill="#2b2a27"/><circle cx="28" cy="30" r="1.300" fill="#2b2a27"/><path d="M21 34.300q3 2.300 6 0" stroke="#a5523a" stroke-width="1.400" fill="none" stroke-linecap="round"/></g></svg>',
    /* 計程車司機:深綠色帽子、灰白頭髮、白襯衫;後面是方向盤 */
    unten: S + '<defs><clipPath id="unA"><circle cx="24" cy="24" r="24"/></clipPath></defs><circle cx="24" cy="24" r="24" fill="#ffe59a"/><g clip-path="url(#unA)"><path d="M8 50q0-12.500 16-12.500T40 50z" fill="#fffdf8"/><path d="M22.300 38h3.400l1.500 3-3.200 9-3.200-9z" fill="#3d6b57"/><path d="M14 28.500c0-3 .8-5.500 1.800-6.500h16.400c1 1 1.800 3.500 1.800 6.500z" fill="#9a9ea8"/><ellipse cx="24" cy="29" rx="9.800" ry="10" fill="#f3d1b4"/>' +
      '<path d="M12 16.200q12-8.400 24 0l-2.200 6.600H14.200z" fill="#3d6b57"/><path d="M14 21.200q10-2.900 20 0l1.200 3.600q-11.200-3-22.400 0z" fill="#274a3b"/><circle cx="24" cy="16.200" r="1.800" fill="#ffcf33"/>' +
      '<path d="M18.300 30.300q1.700-1.900 3.400 0M26.300 30.300q1.700-1.900 3.400 0" stroke="#2b2a27" stroke-width="1.500" fill="none" stroke-linecap="round"/><path d="M20.600 34q3.400 2.900 6.800 0" stroke="#a5523a" stroke-width="1.500" fill="none" stroke-linecap="round"/><path d="M6 47a18 10 0 0 1 36 0" stroke="#3a3f4e" stroke-width="3" fill="none"/><circle cx="13" cy="41" r="3.200" fill="#fff" stroke="#c9ced8" stroke-width=".8"/><circle cx="35" cy="41" r="3.200" fill="#fff" stroke="#c9ced8" stroke-width=".8"/></g></svg>',
    /* 藥師:白袍、薄荷綠的髮夾 */
    yaku: S + '<defs><clipPath id="ykA"><circle cx="24" cy="24" r="24"/></clipPath></defs><circle cx="24" cy="24" r="24" fill="#c8efdf"/><g clip-path="url(#ykA)"><path d="M11 40V26c0-9 5-14.600 13-14.600S37 17 37 26v14z" fill="#33303f"/><path d="M8 50q0-12.500 16-12.500T40 50z" fill="#fff"/><path d="M18.500 37.800l5.500 6.700 5.500-6.700 2 1.700-7.500 9.500-7.500-9.500z" fill="#4fc08d"/><ellipse cx="24" cy="28.200" rx="9.900" ry="10.300" fill="#f9d6bb"/>' +
      '<path d="M13.900 27.600c.4-8.200 4.300-13.100 10.300-13.100s9.600 4.900 9.900 13.100c-4.600-1.300-8.600-3.800-12.400-8.200-1.600 3.800-4 6.600-7.800 8.200z" fill="#33303f"/><path d="M30 15.600l4.600 4" stroke="#4fc08d" stroke-width="3.200" stroke-linecap="round"/><path d="M31.500 44h5v2.600h-5z" fill="#4fa3d8"/>' +
      '<circle cx="20.100" cy="29.300" r="1.300" fill="#2b2a27"/><circle cx="27.900" cy="29.300" r="1.300" fill="#2b2a27"/><circle cx="17.600" cy="32.500" r="1.600" fill="#f4a3a3" opacity=".7"/><circle cx="30.400" cy="32.500" r="1.600" fill="#f4a3a3" opacity=".7"/><path d="M21.200 33.900q2.800 2.200 5.600 0" stroke="#a5523a" stroke-width="1.400" fill="none" stroke-linecap="round"/></g></svg>',
    /* 診所櫃台:粉紅色制服、戴口罩 */
    uke: S + '<defs><clipPath id="ukA"><circle cx="24" cy="24" r="24"/></clipPath></defs><circle cx="24" cy="24" r="24" fill="#fde0e6"/><g clip-path="url(#ukA)"><circle cx="13" cy="17" r="4.600" fill="#4a3428"/><circle cx="35" cy="17" r="4.600" fill="#4a3428"/><path d="M8 50q0-12.500 16-12.500T40 50z" fill="#f2a0b0"/><path d="M19.500 37.600l4.500 5.200 4.500-5.200" fill="#fff" stroke="#fff" stroke-width="2.200" stroke-linejoin="round"/><path d="M13 29C11.800 18 16.200 12 24 12s12.200 6 11 17z" fill="#4a3428"/><ellipse cx="24" cy="28.300" rx="9.900" ry="10.300" fill="#f6d5bc"/>' +
      '<path d="M13.900 26.800c.6-7.600 4.400-11.800 10.100-11.800s9.500 4.200 10.100 11.800c-1.900-2.500-3.500-4.400-4.700-5.900q-5.400 1.800-10.800 0c-1.200 1.500-2.800 3.400-4.700 5.900z" fill="#4a3428"/><path d="M14.800 31.500q9.200-2 18.400 0l-1.700 5.400Q28 39 24 39t-7.500-2.100z" fill="#fff" stroke="#c7d3e4" stroke-width=".900"/><path d="M18.500 34h11M19.200 36.200h9.600" stroke="#d9e2ee" stroke-width=".900"/><path d="M14.600 32l-1.200-2.500M33.400 32l1.200-2.500" stroke="#c7d3e4" stroke-width="1"/>' +
      '<path d="M18.300 28.300q1.700-1.900 3.400 0M26.300 28.300q1.700-1.900 3.400 0" stroke="#2b2a27" stroke-width="1.500" fill="none" stroke-linecap="round"/></g></svg>',
    /* 溫泉櫃台:灰白頭髮梳成一顆、藍色頭巾、法被的領子是柚子黃 */
    ban: S + '<defs><clipPath id="bnA"><circle cx="24" cy="24" r="24"/></clipPath></defs><circle cx="24" cy="24" r="24" fill="#ffe98f"/><g clip-path="url(#bnA)"><circle cx="24" cy="8.500" r="5" fill="#b3ada6"/><path d="M8 50q0-12.500 16-12.500T40 50z" fill="#2b4a9b"/><path d="M18.500 38l5.500 7 5.500-7 2 1-6 11h-3l-6-11z" fill="#fffdf8"/><path d="M17 38.300l4.500 12M31 38.300l-4.500 12" stroke="#f7c91e" stroke-width="3.400" fill="none"/><path d="M13 30.500C11.600 18.500 16 12.500 24 12.500s12.400 6 11 18z" fill="#b3ada6"/><ellipse cx="24" cy="29" rx="9.900" ry="10" fill="#f6d5bc"/>' +
      '<path d="M12.600 24.600q11.400-5.400 22.800 0l.300-5.300q-11.700-7-23.400 0z" fill="#2f4f9e"/><circle cx="17.500" cy="21" r="1.150" fill="#fff"/><circle cx="24" cy="19.400" r="1.150" fill="#fff"/><circle cx="30.500" cy="21" r="1.150" fill="#fff"/>' +
      '<path d="M17.900 30q1.900-2.100 3.800 0M26.300 30q1.900-2.100 3.800 0" stroke="#2b2a27" stroke-width="1.500" fill="none" stroke-linecap="round"/><path d="M15.800 32.300l-1-.8M32.200 32.300l1-.8" stroke="#d9a88a" stroke-width="1" stroke-linecap="round"/><circle cx="17.500" cy="33.300" r="1.700" fill="#f4a3a3" opacity=".75"/><circle cx="30.500" cy="33.300" r="1.700" fill="#f4a3a3" opacity=".75"/><path d="M20.600 33.700h6.800q-.4 3.700-3.400 3.700t-3.400-3.700z" fill="#a8403c"/></g></svg>',
    /* 常客:頭上一條折好的毛巾、臉紅紅的、格子浴衣 */
    jouren: S + '<defs><clipPath id="jrA"><circle cx="24" cy="24" r="24"/></clipPath></defs><circle cx="24" cy="24" r="24" fill="#cdeaf2"/><g clip-path="url(#jrA)"><path d="M8 50q0-12.500 16-12.500T40 50z" fill="#fffdf8"/><path d="M12 42v8M16.500 40v10M31.500 40v10M36 42v8M9 45.500h30" stroke="#5a83c9" stroke-width="1.300"/><path d="M18.500 37.800l5.500 7.500 5.500-7.500" fill="none" stroke="#3d62a8" stroke-width="2.600"/><path d="M13.300 30c-.8-4 .2-7.600 2-9.600l1 7.600zM34.700 30c.8-4-.2-7.600-2-9.600l-1 7.600z" fill="#e4e1da"/><ellipse cx="24" cy="28.200" rx="9.900" ry="10.500" fill="#f3c5a6"/>' +
      '<rect x="13.800" y="11.500" width="20.400" height="8.400" rx="2.800" fill="#fff" stroke="#b9c7d8" stroke-width="1"/><path d="M14.300 15.700h19.400" stroke="#e2705a" stroke-width="1.700"/><path d="M28.500 12v7.500" stroke="#dbe3ec" stroke-width="1"/>' +
      '<path d="M17.700 24.800h4.200M26.100 24.800h4.200" stroke="#cfc9bf" stroke-width="1.900" stroke-linecap="round"/><path d="M18 28.800q1.800 1.700 3.600 0M26.400 28.800q1.800 1.700 3.600 0" stroke="#2b2a27" stroke-width="1.500" fill="none" stroke-linecap="round"/><circle cx="17.300" cy="32.300" r="2" fill="#f08f7f" opacity=".7"/><circle cx="30.700" cy="32.300" r="2" fill="#f08f7f" opacity=".7"/><path d="M20.600 33.900q3.400 2.900 6.800 0" stroke="#8a4b36" stroke-width="1.500" fill="none" stroke-linecap="round"/></g></svg>',
    /* 機場地勤:紫色小帽、頭髮挽起來、琥珀色領巾 */
    chikin: S + '<defs><clipPath id="ckA"><circle cx="24" cy="24" r="24"/></clipPath></defs><circle cx="24" cy="24" r="24" fill="#ddd8f7"/><g clip-path="url(#ckA)"><circle cx="35.500" cy="31.500" r="4.600" fill="#3a2c3f"/><path d="M8 50q0-12.500 16-12.500T40 50z" fill="#4b3f8f"/><path d="M17.500 38l6.500 6.500 6.500-6.500 2 2.200-7 7.300h-3l-7-7.300z" fill="#ffc94d"/><path d="M24 44.500l-3.500 5.500h7z" fill="#e8a51f"/><path d="M13.200 30C11.800 18.500 16 12.500 24 12.500S36.200 18.500 34.800 30z" fill="#3a2c3f"/><ellipse cx="24" cy="28.600" rx="9.900" ry="10.200" fill="#f9d6bb"/>' +
      '<path d="M13.900 27.500c.6-7.800 4.500-12 10.500-12 5.800 0 9.200 4.200 9.700 12-3.500-1.900-6.600-4.800-8.200-8.300-2.700 4-6.900 7-12 8.300z" fill="#3a2c3f"/><path d="M13.600 17.500Q15.500 9 24 9t10.400 8.500q-10.400-4.700-20.800 0z" fill="#4b3f8f"/><path d="M13.800 17.300q10.200-4.600 20.400 0" stroke="#ffc94d" stroke-width="1.700" fill="none"/>' +
      '<circle cx="20.100" cy="29.700" r="1.350" fill="#2b2a27"/><circle cx="27.900" cy="29.700" r="1.350" fill="#2b2a27"/><circle cx="17.500" cy="32.900" r="1.600" fill="#f4a3a3" opacity=".7"/><circle cx="30.500" cy="32.900" r="1.600" fill="#f4a3a3" opacity=".7"/><path d="M21.100 34q2.900 2.300 5.800 0" stroke="#a5523a" stroke-width="1.400" fill="none" stroke-linecap="round"/></g></svg>',
    /* 旅館老闆娘:頭髮盤得很整齊、插一朵椿花,紫藤色和服、白色的內領 */
    okami: S + '<defs><clipPath id="okA"><circle cx="24" cy="24" r="24"/></clipPath></defs><circle cx="24" cy="24" r="24" fill="#f6dde8"/><g clip-path="url(#okA)"><ellipse cx="24" cy="11" rx="8.200" ry="5.800" fill="#2c2433"/><path d="M8 50q0-12.500 16-12.500T40 50z" fill="#8f63a8"/><path d="M19.800 35.500h8.400v5.500h-8.400z" fill="#e9c2a4"/><path d="M16.800 37.800l7.200 8.200 7.200-8.200" fill="none" stroke="#fffdf8" stroke-width="3.200" stroke-linejoin="round"/><path d="M14.200 38.600l9.800 11.400 9.800-11.400" fill="none" stroke="#6b4286" stroke-width="2.600"/><path d="M12.800 30C11.400 18.600 16 12.600 24 12.600S36.600 18.600 35.200 30z" fill="#2c2433"/><ellipse cx="24" cy="28.500" rx="9.900" ry="10.200" fill="#f9d6bb"/>' +
      '<path d="M13.800 27c.7-7.900 4.600-11.700 10.200-11.700S33.500 19.100 34.200 27c-3.300-1.500-5.500-3.700-6.500-6.700-3.200 3.600-7.600 5.900-13.900 6.700z" fill="#2c2433"/><path d="M34.800 16.800l4.300-3.400" stroke="#ffd257" stroke-width="1.500" stroke-linecap="round"/><g transform="translate(33.200 17.600)"><circle cx="-1.900" cy="-1.200" r="2.300" fill="#d8344c"/><circle cx="1.900" cy="-1.200" r="2.300" fill="#d8344c"/><circle cx="0" cy="1.900" r="2.300" fill="#c1273f"/><circle r="1.500" fill="#ffd257"/></g>' +
      '<path d="M18.200 29.600q1.800-2 3.600 0M26.200 29.600q1.800-2 3.600 0" stroke="#2b2a27" stroke-width="1.500" fill="none" stroke-linecap="round"/><circle cx="17.500" cy="32.700" r="1.600" fill="#f4a3a3" opacity=".7"/><circle cx="30.500" cy="32.700" r="1.600" fill="#f4a3a3" opacity=".7"/><path d="M21.300 33.700q2.700 2.300 5.400 0" stroke="#b5323f" stroke-width="1.700" fill="none" stroke-linecap="round"/></g></svg>',
    /* 旅館廚師:白色的矮廚師帽、粗眉毛、一點鬍碴,領巾上有一條小魚 */
    itamae: S + '<defs><clipPath id="itA"><circle cx="24" cy="24" r="24"/></clipPath></defs><circle cx="24" cy="24" r="24" fill="#d5ecd8"/><g clip-path="url(#itA)"><path d="M8 50q0-12.500 16-12.500T40 50z" fill="#fffdf8"/><path d="M24 43v8" stroke="#cfd6de" stroke-width="1.200"/><path d="M15.500 38.500q8.500 5 17 0l1.200 3.200q-9.700 5.600-19.400 0z" fill="#c9462f"/><path d="M21 42.800q2.600-2 5 0l1.900-1.300v2.800L26 43.200q-2.400 1.900-5-.4z" fill="#fffdf8"/><path d="M13.800 29c-.6-3.600 0-6.600 1.600-8.600h17.200c1.600 2 2.200 5 1.600 8.600z" fill="#3a3029"/><ellipse cx="24" cy="29" rx="9.900" ry="10" fill="#f0c9a8"/>' +
      '<path d="M16.300 32.500q1.400 6.300 7.700 6.300t7.700-6.300q-2.700 2.900-7.700 2.900t-7.700-2.900z" fill="#c9a183" opacity=".55"/><path d="M13.900 21.800q-.9-10.300 10.100-10.300t10.100 10.300q-10.100-3.200-20.200 0z" fill="#fff" stroke="#c6d0da" stroke-width="1"/><path d="M13.700 19.300q10.300-3.400 20.600 0l.2 3.900q-10.500-3.300-21 0z" fill="#fff" stroke="#c6d0da" stroke-width="1"/><path d="M17.200 26.200q2.200-1.500 4.500-.3M26.300 25.900q2.300-1.200 4.500.3" stroke="#3a3029" stroke-width="2" fill="none" stroke-linecap="round"/>' +
      '<circle cx="20" cy="29.300" r="1.350" fill="#2b2a27"/><circle cx="28" cy="29.300" r="1.350" fill="#2b2a27"/><path d="M20.700 33.200h6.600q-.4 3.500-3.300 3.500t-3.300-3.500z" fill="#a8403c"/></g></svg>',
    /* 大家さん:老房子的房東,也是商店街會長。毛呢帽、白鬍子、墨綠色背心,口袋露出一條小魚乾 */
    oya: S + '<defs><clipPath id="oyA"><circle cx="24" cy="24" r="24"/></clipPath></defs><circle cx="24" cy="24" r="24" fill="#efe3b6"/><g clip-path="url(#oyA)"><path d="M8 50q0-12.500 16-12.500T40 50z" fill="#fffdf8"/><path d="M8 50q0-10.500 10.500-12.200L24 47l5.500-9.200Q40 39.500 40 50z" fill="#55713a"/><path d="M31 44.200l4.600-1.400" stroke="#3f562a" stroke-width="1.300"/><path d="M32.600 43.600l1-4.200 1.700.4-1.100 3.600z" fill="#c98a4b"/><path d="M13.600 29.500c-.5-3.400 0-6.300 1.500-8.200h17.800c1.500 1.900 2 4.800 1.500 8.200z" fill="#e7e4dd"/><ellipse cx="24" cy="29" rx="9.800" ry="10" fill="#f1cdae"/>' +
      '<path d="M11.500 20.800c.6-7.200 5.600-10.600 12.900-10.600 7 0 11.600 3.500 12.100 9.600q-12.500-3.600-25 1z" fill="#8a6a48"/><path d="M24.200 10.400v8.200M17.700 12l-1.300 7.200M30.700 12l1.600 6.900" stroke="#a88760" stroke-width=".9" fill="none"/><path d="M10.200 22.200q1.400-3.200 8-3.600 9-.6 18.600 1.200l-.2 1.700q-9.600-1.400-17.600-.4-5 .7-8 2.200-1.200 0-.8-1.100z" fill="#6d5236"/>' +
      '<path d="M17 25.900q2-1.300 4.300-.3M26.700 25.600q2.300-1 4.300.3" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M18.200 29.500q1.700-1.800 3.400 0M26.400 29.500q1.700-1.800 3.400 0" stroke="#2b2a27" stroke-width="1.500" fill="none" stroke-linecap="round"/><path d="M22.200 36q1.800 1.500 3.600 0" stroke="#a5523a" stroke-width="1.400" fill="none" stroke-linecap="round"/><path d="M24 32.300q-1.600-1-3.800-.3-2.600.9-3.700 2.900 4.200 1.300 7.500-1 3.300 2.300 7.500 1-1.100-2-3.700-2.900-2.200-.7-3.800.3z" fill="#fff" stroke="#d3ccbf" stroke-width=".6"/></g></svg>',
    /* パン屋さん:隔壁麵包店的老闆。捲捲的頭髮、藍綠色點點頭巾、雀斑,鼻子上永遠有麵粉 */
    panya: S + '<defs><clipPath id="pnA"><circle cx="24" cy="24" r="24"/></clipPath></defs><circle cx="24" cy="24" r="24" fill="#fbdcc0"/><g clip-path="url(#pnA)"><g fill="#b5622d"><circle cx="13.500" cy="27" r="4.200"/><circle cx="34.500" cy="27" r="4.200"/><circle cx="13.300" cy="32.500" r="3.600"/><circle cx="34.700" cy="32.500" r="3.600"/></g><path d="M8 50q0-12.500 16-12.500T40 50z" fill="#fffdf8"/><path d="M16.500 39.200V51h15V39.200q-7.500 4.600-15 0z" fill="#1f7f86"/><path d="M20 46.200h8" stroke="#fff" stroke-width="1.200" opacity=".75"/><ellipse cx="24" cy="28.600" rx="9.900" ry="10.200" fill="#f9d3b4"/>' +
      '<path d="M14 25.500q1-4.500 4-6 2 3 5 1.500 3 2 5.500 0 3.500 1 5.500 4.500 0-5-3-8H17q-3 3-3 8z" fill="#b5622d"/><path d="M12.900 21.600Q13.600 11.200 24 11.200t11.100 10.400q-11.100-4.800-22.200 0z" fill="#1f7f86"/><g fill="#fff"><circle cx="18.500" cy="16.800" r="1.100"/><circle cx="24" cy="14.200" r="1.100"/><circle cx="29.500" cy="16.800" r="1.100"/><circle cx="24" cy="18" r="1"/></g>' +
      '<circle cx="20" cy="29" r="1.350" fill="#2b2a27"/><circle cx="28" cy="29" r="1.350" fill="#2b2a27"/><g fill="#d9925f"><circle cx="17.300" cy="31.800" r=".550"/><circle cx="18.900" cy="32.600" r=".550"/><circle cx="29.100" cy="32.600" r=".550"/><circle cx="30.700" cy="31.800" r=".550"/></g><ellipse cx="24.600" cy="31.600" rx="1.900" ry="1.100" fill="#fff"/><path d="M20.600 34.200h6.800q-.4 3.200-3.400 3.200t-3.400-3.200z" fill="#a8403c"/></g></svg>',
    /* 妹妹:和小夏一樣的咖啡色頭髮,綁一條側馬尾,水藍色髮圈 */
    imo: S + '<circle cx="24" cy="24" r="24" fill="#ffdcd2"/><path d="M34.500 14.500q8 1.500 6.800 11-.6 5-3.300 7.500-.3-5.500-3.200-8.500z" fill="#5b3a29"/><path d="M11.500 28c-.6-10 4.600-17 12.500-17s13.100 7 12.500 17l-2 4.500h-21z" fill="#5b3a29"/><ellipse cx="24" cy="28.500" rx="9.900" ry="10.500" fill="#f9d6bb"/>' +
      '<path d="M13.900 25.800c.4-7.400 4.600-11.600 10.200-11.600 5.700 0 9.500 4 10 11.600-2.600-1-4.600-2.400-6-4.400-1.200 1.500-2.500 2.600-4 3.300.1-1.200 0-2.200-.3-3.100-2.600 2.500-5.900 3.900-9.900 4.200z" fill="#5b3a29"/><circle cx="35.200" cy="15.800" r="2.500" fill="#39a0c9"/>' +
      '<ellipse cx="20" cy="29.300" rx="1.400" ry="1.800" fill="#2b2a27"/><ellipse cx="28" cy="29.300" rx="1.400" ry="1.800" fill="#2b2a27"/><circle cx="17.300" cy="32.600" r="1.800" fill="#f4a3a3" opacity=".75"/><circle cx="30.700" cy="32.600" r="1.800" fill="#f4a3a3" opacity=".75"/><path d="M20.900 33.500h6.200q-.4 3.200-3.100 3.200t-3.100-3.200z" fill="#a8403c"/></svg>',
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
    mise: { n: '店員', d: '服飾店的店員,脖子上掛著皮尺,看一眼就知道你穿幾號' },
    omawari: { n: '派出所的人', d: '街角派出所的人,一天要畫三十張地圖' },
    unten: { n: '司機', d: '開了三十年計程車,連巷子裡的貓都認識' },
    yaku: { n: '藥師', d: '小藥局的藥師,講話慢慢的,怕你聽漏' },
    uke: { n: '櫃台', d: '小診所的櫃台,戴著口罩也看得出在笑' },
    ban: { n: '溫泉櫃台', d: '坐在溫泉櫃台四十年,看腳步就知道誰泡過頭' },
    jouren: { n: '常客', d: '每天都來泡的常客,頭上永遠有一條毛巾' },
    chikin: { n: '地勤', d: '機場櫃台的地勤,看過行李箱裡的各種東西,只差貓' },
    okami: { n: '老闆娘', d: '海邊小旅館的老闆娘,說貓是「自己跑來的」,卻準備了三個坐墊' },
    itamae: { n: '廚師', d: '旅館的廚師。在廚房不敢大聲說「味噌」,因為貓會跑過來' },
    oya: { n: '房東', d: '老房子的房東,也是商店街會長。忘東忘西,就是沒忘過貓的晚餐時間' },
    panya: { n: '麵包店老闆', d: '隔壁麵包店的老闆,凌晨三點起床,鼻子上永遠有麵粉' },
    imo: { n: '妹妹', d: '小夏的妹妹,負責照顧 トラ,每天傳三十張照片' },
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
  /* 其他的貓(聽力的女生、男生,きっぷ的技巧):圓底加上那隻貓的臉 */
  var BGC = { kippu: '#eadcf7', mike: '#ffe3c2', kuro: '#d9e2f2' };
  function cat(w) { return window.CAR && CAR.CATS[w] ? S + '<circle cx="24" cy="24" r="24" fill="' + (BGC[w] || '#efe9dc') + '"/>' + CAR._.face(w, 24, 27, .92) + '</svg>' : ''; }
  window.ART = { face: function (w) { return F[w] || cat(w); }, who: WHO, stamp: stamp };
})();
