/* jp_num.js — 日文數字的念法與聽力出題(單一來源)· v1(2026-12-23)
   ------------------------------------------------------------------
   價錢、時間、日期、數量的念法(含變音),數字聽力(日文數字.html)、今天的練習、錯題本、打分時的數字換算都用這一份。
   NUM.int(n) 整數念法 · NUM.pieces(n) 照位數拆開 [[數字, 念法, 1=變音]]
   NUM.T[種類] = { t 名稱, lv [入門, 普通, 挑戰] 的說明, gen(級) 隨機出一個值, fmt(值) 顯示, kana(值) 念法, say(值) 給語音念的字,
                   parts(值) 拆解, near(值) 容易聽錯的選項, note(值) 技巧 }
   NUM.list(種類, 級, 題數) 一次出好幾題(種類 yen / time / date / cnt / mix 混合)
   NUM.TIP / NUM.CMP 技巧、容易聽錯的一對
   NUM.q(代號) 做出一題;代號:n:yen:1380、n:time:4.15、n:day:20、n:date:4.1、n:dow:4.1.3(3=星期三)、n:cnt:hon.3
   念法是一般語言知識,全部自己整理;兩種念法都有人用的,寫在 alt。 */
(function (root) {
  'use strict';
  var ONE = ['', 'いち', 'に', 'さん', 'よん', 'ご', 'ろく', 'なな', 'はち', 'きゅう'];
  var HUN = ['', 'ひゃく', 'にひゃく', 'さんびゃく', 'よんひゃく', 'ごひゃく', 'ろっぴゃく', 'ななひゃく', 'はっぴゃく', 'きゅうひゃく'];
  var THO = ['', 'せん', 'にせん', 'さんぜん', 'よんせん', 'ごせん', 'ろくせん', 'ななせん', 'はっせん', 'きゅうせん'];
  function low(n) {   /* 1~9999 */
    var a = Math.floor(n / 1000), b = Math.floor(n % 1000 / 100), c = Math.floor(n % 100 / 10), d = n % 10, r = [];
    if (a) r.push([String(a * 1000), THO[a], a === 3 || a === 8 ? 1 : 0]);
    if (b) r.push([String(b * 100), HUN[b], b === 3 || b === 6 || b === 8 ? 1 : 0]);
    if (c) r.push([String(c * 10), (c > 1 ? ONE[c] : '') + 'じゅう', 0]);
    if (d) r.push([String(d), ONE[d], 0]);
    return r;
  }
  function pieces(n) {
    n = Math.floor(n);
    if (n === 0) return [['0', 'ゼロ', 0]];
    var m = Math.floor(n / 10000), r = [];
    if (m) r.push([m + '萬', low(m).map(function (x) { return x[1]; }).join('') + 'まん', 0]);
    return r.concat(low(n % 10000));
  }
  function int(n) { return pieces(n).map(function (x) { return x[1]; }).join(''); }

  var HOUR = ['れいじ', 'いちじ', 'にじ', 'さんじ', 'よじ', 'ごじ', 'ろくじ', 'しちじ', 'はちじ', 'くじ', 'じゅうじ', 'じゅういちじ', 'じゅうにじ',
    'じゅうさんじ', 'じゅうよじ', 'じゅうごじ', 'じゅうろくじ', 'じゅうしちじ', 'じゅうはちじ', 'じゅうくじ', 'にじゅうじ', 'にじゅういちじ', 'にじゅうにじ', 'にじゅうさんじ'];
  var MIN = ['', 'いっぷん', 'にふん', 'さんぷん', 'よんぷん', 'ごふん', 'ろっぷん', 'ななふん', 'はっぷん', 'きゅうふん'];
  function minute(m) { if (!m) return ''; var t = Math.floor(m / 10), o = m % 10, ten = t ? (t > 1 ? ONE[t] : '') : ''; return o ? (t ? ten + 'じゅう' : '') + MIN[o] : ten + 'じゅっぷん'; }
  var MON = ['', 'いちがつ', 'にがつ', 'さんがつ', 'しがつ', 'ごがつ', 'ろくがつ', 'しちがつ', 'はちがつ', 'くがつ', 'じゅうがつ', 'じゅういちがつ', 'じゅうにがつ'];
  var DAY = ['', 'ついたち', 'ふつか', 'みっか', 'よっか', 'いつか', 'むいか', 'なのか', 'ようか', 'ここのか', 'とおか',
    'じゅういちにち', 'じゅうににち', 'じゅうさんにち', 'じゅうよっか', 'じゅうごにち', 'じゅうろくにち', 'じゅうしちにち', 'じゅうはちにち', 'じゅうくにち', 'はつか',
    'にじゅういちにち', 'にじゅうににち', 'にじゅうさんにち', 'にじゅうよっか', 'にじゅうごにち', 'にじゅうろくにち', 'にじゅうしちにち', 'にじゅうはちにち', 'にじゅうくにち', 'さんじゅうにち', 'さんじゅういちにち'];
  var WK = ['日', '月', '火', '水', '木', '金', '土'], WKR = ['にちようび', 'げつようび', 'かようび', 'すいようび', 'もくようび', 'きんようび', 'どようび'];
  var MDAYS = [0, 31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  /* 量詞:k 念法 1~10,irr 變音或特別念法的位置,alt 另一種也通用的念法 */
  var CNT = {
    tsu: { u: 'つ', t: '東西(萬用)', k: ['ひとつ', 'ふたつ', 'みっつ', 'よっつ', 'いつつ', 'むっつ', 'ななつ', 'やっつ', 'ここのつ', 'とお'], irr: [] },
    nin: { u: '人', t: '人', k: ['ひとり', 'ふたり', 'さんにん', 'よにん', 'ごにん', 'ろくにん', 'しちにん', 'はちにん', 'きゅうにん', 'じゅうにん'], irr: [1, 2, 4], alt: { 7: 'ななにん', 9: 'くにん' } },
    mai: { u: '枚', t: '扁平的東西(車票、襯衫)', k: ['いちまい', 'にまい', 'さんまい', 'よんまい', 'ごまい', 'ろくまい', 'ななまい', 'はちまい', 'きゅうまい', 'じゅうまい'], irr: [] },
    ko: { u: '個', t: '小東西(蛋、蘋果)', k: ['いっこ', 'にこ', 'さんこ', 'よんこ', 'ごこ', 'ろっこ', 'ななこ', 'はっこ', 'きゅうこ', 'じゅっこ'], irr: [1, 6, 8, 10], alt: { 8: 'はちこ' } },
    kai: { u: '階', t: '樓層', k: ['いっかい', 'にかい', 'さんがい', 'よんかい', 'ごかい', 'ろっかい', 'ななかい', 'はっかい', 'きゅうかい', 'じゅっかい'], irr: [1, 3, 6, 8, 10], alt: { 3: 'さんかい', 8: 'はちかい' } },
    hon: { u: '本', t: '細長的東西(飲料、傘)', k: ['いっぽん', 'にほん', 'さんぼん', 'よんほん', 'ごほん', 'ろっぽん', 'ななほん', 'はっぽん', 'きゅうほん', 'じゅっぽん'], irr: [1, 3, 6, 8, 10] },
    hai: { u: '杯', t: '杯、碗', k: ['いっぱい', 'にはい', 'さんばい', 'よんはい', 'ごはい', 'ろっぱい', 'ななはい', 'はっぱい', 'きゅうはい', 'じゅっぱい'], irr: [1, 3, 6, 8, 10] },
    hiki: { u: '匹', t: '小動物(貓、狗、魚)', k: ['いっぴき', 'にひき', 'さんびき', 'よんひき', 'ごひき', 'ろっぴき', 'ななひき', 'はっぴき', 'きゅうひき', 'じゅっぴき'], irr: [1, 3, 6, 8, 10] }
  };

  /* ---- 小工具 ---- */
  function rnd(n) { return Math.floor(Math.random() * n); }
  function pick(a) { return a[rnd(a.length)]; }
  function comma(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  function p2(n) { return (n < 10 ? '0' : '') + n; }
  function mix(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = rnd(i + 1), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  /* 選項:先拿最像的,不夠再補;不重複、不等於正解 */
  function take(v, cands, ok, n) { var out = []; cands.forEach(function (c) { if (out.length < n && String(c) !== String(v) && out.indexOf(c) < 0 && ok(c)) out.push(c); }); return out; }

  var T = {};
  /* ---- 價錢 ---- */
  T.yen = {
    t: '價錢', lv: ['幾百日圓', '幾千日圓', '上萬、有零頭'],
    gen: function (l) {
      if (l === 1) return (1 + rnd(9)) * 100 + (rnd(2) ? rnd(10) * 10 : 0);
      if (l === 2) return (100 + rnd(900)) * 10;
      var n; do { n = rnd(3) ? (1000 + rnd(4900)) * 10 : 1000 + rnd(9000); } while (n % 10 === 4);   /* 尾數 4 圓有人念よえん、有人念よんえん,不考 */
      return n;
    },
    fmt: function (v) { return comma(v) + '円'; },
    kana: function (v) { return int(v) + 'えん'; },
    say: function (v) { return v + '円'; },
    parts: function (v) { return pieces(v).concat([['円', 'えん', 0]]); },
    near: function (v) {
      var s = String(v), c = [], i, j, sw = { 1: [7, 8], 2: [3, 5], 3: [4, 8], 4: [7, 3], 5: [2, 9], 6: [8, 3], 7: [4, 1], 8: [6, 1], 9: [5, 7] };
      function put(k, d) { return +(s.slice(0, k) + d + s.slice(k + 1)); }
      for (i = 0; i < s.length; i++) (sw[s.charAt(i)] || []).forEach(function (d) { c.push(put(i, d)); });
      for (i = 0; i < s.length - 1; i++) for (j = i + 1; j < s.length; j++) if (s.charAt(i) !== s.charAt(j) && s.charAt(j) !== '0') c.push(+(s.slice(0, i) + s.charAt(j) + s.slice(i + 1, j) + s.charAt(i) + s.slice(j + 1)));
      c = mix(c);
      if (v % 100 === 0) c.unshift(v < 1000 ? v * 10 : v / 10);   /* 三百 ↔ 三千 */
      return take(v, c.concat([v + 100, v + 10, v + 200, v + 1000]), function (x) { return x >= 10 && x === Math.floor(x) && x % 10 !== 4 && (v % 10 !== 0 || x % 10 === 0); }, 3);
    },
    note: function (v) {
      var irr = pieces(v).filter(function (x) { return x[2]; }).map(function (x) { return x[0].replace(/\B(?=(\d{3})+$)/g, ',') + ' 念 ' + x[1]; });
      if (irr.length) return '★ 是變音:' + irr.join('、') + '。';
      if (v >= 10000) return '一萬一定要加「いち」:いちまん;一千、一百前面不加:せん、ひゃく。';
      return v < 1000 ? '這個沒有變音;幾百裡只有 300、600、800 會變。' : '照位數一段一段聽:幾千 → 幾百 → 幾十。會變音的只有 300、600、800 和 3,000、8,000。';
    }
  };
  /* ---- 時間 ---- */
  T.time = {
    t: '時間', lv: ['整點、半', '每 5 分鐘', '24 小時制、任何幾分'],
    gen: function (l) { return l === 1 ? (1 + rnd(12)) + '.' + pick([0, 0, 30]) : l === 2 ? (1 + rnd(12)) + '.' + (1 + rnd(11)) * 5 : (6 + rnd(18)) + '.' + (1 + rnd(59)); },
    hm: function (v) { var a = String(v).split('.'); return [+a[0], +a[1]]; },
    fmt: function (v) { var a = T.time.hm(v); return a[0] + ':' + p2(a[1]); },
    kana: function (v) { var a = T.time.hm(v); return HOUR[a[0]] + (a[1] === 30 ? 'はん' : minute(a[1])); },
    say: function (v) { var a = T.time.hm(v); return a[0] + '時' + (a[1] === 30 ? '半' : a[1] ? a[1] + '分' : ''); },
    parts: function (v) {
      var a = T.time.hm(v), r = [[a[0] + '時', HOUR[a[0]], [4, 7, 9].indexOf(a[0] % 10) >= 0 ? 1 : 0]];
      if (a[1] === 30) r.push(['半', 'はん', 0]);
      else if (a[1]) r.push([a[1] + '分', minute(a[1]), [1, 3, 4, 6, 8, 0].indexOf(a[1] % 10) >= 0 ? 1 : 0]);
      return r;
    },
    near: function (v) {
      var a = T.time.hm(v), h = a[0], m = a[1], c = [], hs = { 1: [7, 8], 7: [1, 4], 4: [7, 10], 8: [1, 6], 9: [6, 10], 2: [12, 3], 3: [4, 2], 5: [6, 2], 6: [8, 9], 10: [11, 9], 11: [10, 1], 12: [2, 10] };
      (hs[h] || [h - 1, h + 1, h > 12 ? h - 10 : h + 1]).forEach(function (x) { c.push(x + '.' + m); });
      if (m) {
        var o = m % 10, t = Math.floor(m / 10);
        if (t && o && o * 10 + t < 60) c.push(h + '.' + (o * 10 + t));                     /* 15 ↔ 51 */
        if (t === 1 && o && o < 6) c.push(h + '.' + o * 10);                              /* 15 ↔ 50 */
        if (!o && t > 1) c.push(h + '.' + (10 + t));                                     /* 50 ↔ 15 */
        c.push(h + '.' + (m + 5) % 60, h + '.' + (m + 10) % 60, h + '.' + (m + 50) % 60);
      } else c.push(h + '.30');
      c = mix(c); c.push((h % 12 + 1) + '.' + m, ((h + 4) % 12 + 1) + '.' + m, ((h + 7) % 12 + 1) + '.' + m);
      return take(v, c, function (x) { var y = T.time.hm(x); return y[0] >= 1 && y[0] <= 23 && y[1] >= 0 && y[1] < 60; }, 3);
    },
    note: function (v) {
      var a = T.time.hm(v), h = a[0] % 10, o = a[1] % 10, n = [];
      if (h === 4) n.push('4 點念よじ(不是よんじ)'); if (h === 7) n.push('7 點念しちじ'); if (h === 9) n.push('9 點念くじ(不是きゅうじ)');
      if (a[1] === 30) n.push('30 分常說「半」はん,也可以說さんじゅっぷん');
      else if (a[1] && [1, 3, 4, 6, 8, 0].indexOf(o) >= 0) n.push('尾數 1、3、4、6、8、0 的「分」念ぷん');
      else if (a[1]) n.push('尾數 2、5、7、9 的「分」念ふん');
      if (a[1] === 15 || a[1] === 50) n.push('15 じゅうご、50 ごじゅう最容易聽反:聽「じゅう」在前面還是後面');
      return n.length ? n.join(';') + '。' : '數字後面加「時」じ 就是幾點。';
    }
  };
  /* ---- 日期 ---- */
  function dayNote(d) {
    var m = { 1: '每個月的 1 日有自己的名字ついたち,和數字無關', 2: '和 20 日最像:2 日ふつか、20 日はつか,聽開頭是ふ還是は', 3: '3 日みっか中間有停頓「っ」;6 日むいか沒有', 4: '4 日よっか是停頓「っ」,8 日ようか是拉長「う」',
      5: '5 日いつか、2 日ふつか只差第一個音', 6: '6 日むいか沒有停頓;3 日みっか有停頓「っ」', 7: '7 日なのか、9 日ここのか都以のか結尾,9 日前面多了ここ',
      8: '8 日ようか是拉長「う」,4 日よっか是停頓「っ」', 9: '9 日ここのか、7 日なのか都以のか結尾,9 日前面多了ここ', 10: '10 日とおか,と要拉長', 14: '14 日=じゅう+よっか', 20: '20 日はつか,2 日ふつか:聽開頭是は還是ふ', 24: '24 日=にじゅう+よっか',
      17: '17 日也有人念じゅうななにち', 27: '27 日也有人念にじゅうななにち' };
    return m[d] || '11 日以後大多是「數字+にち」,只有 14、20、24 日特別';
  }
  var SP = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 14, 20, 24];
  function dayNear(d) { var m = { 1: [2, 10], 2: [20, 5, 3], 3: [4, 6, 8], 4: [8, 3, 14], 5: [2, 6, 9], 6: [3, 5, 8], 7: [9, 10, 6], 8: [4, 3, 6], 9: [5, 7, 10], 10: [9, 7, 1], 14: [4, 24, 8], 20: [2, 10, 24], 24: [14, 20, 4] }; return (m[d] || []).concat(mix([d - 1, d + 1, d - 10, d + 10])); }
  T.day = {
    t: '日期', kana: function (v) { return DAY[+v]; }, fmt: function (v) { return v + '日'; }, say: function (v) { return SP.indexOf(+v) >= 0 ? DAY[+v] : v + '日'; },
    parts: function (v) { return [[v + '日', DAY[+v], SP.indexOf(+v) >= 0 ? 1 : 0]]; },
    near: function (v) { return take(+v, dayNear(+v).concat([1, 5, 8, 12, 22]), function (x) { return x >= 1 && x <= 31; }, 3); },
    note: function (v) { return dayNote(+v) + '。'; }
  };
  function md(v) { return String(v).split('.').map(Number); }
  T.date = {
    t: '日期', lv: ['1〜10 日(特別念法)', '幾月幾日', '幾月幾日、星期幾'],
    gen: function (l) {
      if (l === 1) return String(1 + rnd(10));
      var m = 1 + rnd(12), d = rnd(2) ? pick(SP) : 1 + rnd(MDAYS[m] - (m === 2 ? 1 : 0));
      return m + '.' + d + (l === 3 ? '.' + new Date(2027, m - 1, d).getDay() : '');
    },
    fmt: function (v) { var a = md(v); return a[0] + '月' + a[1] + '日'; }, kana: function (v) { var a = md(v); return MON[a[0]] + DAY[a[1]]; }, say: function (v) { return T.date.fmt(v); },
    parts: function (v) { var a = md(v); return [[a[0] + '月', MON[a[0]], [4, 7, 9].indexOf(a[0]) >= 0 ? 1 : 0], [a[1] + '日', DAY[a[1]], SP.indexOf(a[1]) >= 0 ? 1 : 0]]; },
    near: function (v) {
      var a = md(v), c = dayNear(a[1]).slice(0, 3).map(function (d) { return a[0] + '.' + d; }), ms = { 1: [7, 8], 4: [7, 1], 7: [1, 4], 8: [7, 1], 9: [10, 5], 10: [9, 11], 2: [12, 3], 11: [10, 1], 12: [2, 10] }[a[0]] || [a[0] + 1, a[0] - 1];
      c = mix(c.concat(ms.map(function (m) { return m + '.' + a[1]; }), [ms[0] + '.' + dayNear(a[1])[0]]));
      return take(v, c.concat([a[0] + '.' + (a[1] % 28 + 1), a[0] + '.' + ((a[1] + 9) % 28 + 1), (a[0] % 12 + 1) + '.' + a[1]]), function (x) { var y = md(x); return y[0] >= 1 && y[0] <= 12 && y[1] >= 1 && y[1] <= MDAYS[y[0]]; }, 3);
    },
    note: function (v) { var a = md(v), n = [], m = { 4: '4 月念しがつ(不是よんがつ)', 7: '7 月念しちがつ', 9: '9 月念くがつ' }[a[0]]; if (m) n.push(m); n.push(dayNote(a[1])); return n.join(';') + '。'; }
  };
  T.dow = {
    t: '日期', fmt: function (v) { var a = md(v); return a[0] + '月' + a[1] + '日(' + WK[a[2]] + ')'; }, kana: function (v) { var a = md(v); return T.date.kana(v) + WKR[a[2]]; }, say: function (v) { var a = md(v); return T.date.fmt(v) + '、' + WK[a[2]] + '曜日'; },
    parts: function (v) { var a = md(v); return T.date.parts(v).concat([[WK[a[2]] + '曜日', WKR[a[2]], 0]]); },
    near: function (v) {
      var a = md(v), base = T.date.near(a[0] + '.' + a[1]), w = mix([0, 1, 2, 3, 4, 5, 6].filter(function (x) { return x !== a[2]; }));
      return take(v, [a[0] + '.' + a[1] + '.' + w[0], base[0] + '.' + a[2], base[1] + '.' + w[1], base[2] + '.' + a[2]], function () { return true; }, 3);
    },
    note: function (v) { return T.date.note(v) + '星期:日にち、月げつ、火か、水すい、木もく、金きん、土ど,後面加ようび。'; }
  };
  /* ---- 數量 ---- */
  function cv(v) { var a = String(v).split('.'); return [a[0], +a[1]]; }
  T.cnt = {
    t: '數量', lv: ['〜つ、〜人', '〜枚、〜個、〜階', '〜本、〜杯、〜匹(變音多)'],
    gen: function (l) { return pick(l === 1 ? ['tsu', 'nin'] : l === 2 ? ['mai', 'ko', 'kai'] : ['hon', 'hai', 'hiki']) + '.' + (1 + rnd(10)); },
    fmt: function (v) { var a = cv(v); return a[1] + (a[0] === 'tsu' ? (a[1] === 10 ? ' 個(とお)' : 'つ') : CNT[a[0]].u); },
    kana: function (v) { var a = cv(v); return CNT[a[0]].k[a[1] - 1]; },
    say: function (v) { var a = cv(v); return a[0] === 'tsu' ? CNT.tsu.k[a[1] - 1] : a[1] + CNT[a[0]].u; },
    parts: function (v) { var a = cv(v), c = CNT[a[0]]; return [[a[1] + (a[0] === 'tsu' ? ' 個' : c.u), c.k[a[1] - 1], c.irr.indexOf(a[1]) >= 0 ? 1 : 0]]; },
    near: function (v) {
      var a = cv(v), n = { 1: [8, 7], 2: [5, 3], 3: [4, 8], 4: [8, 3], 5: [2, 9], 6: [8, 3], 7: [8, 4], 8: [6, 1, 4], 9: [6, 5], 10: [8, 6] }[a[1]].concat(mix([1, 2, 3, 4, 5, 6, 7, 8, 9]));
      return take(v, n.map(function (x) { return a[0] + '.' + x; }), function () { return true; }, 3).map(function (x) { return x; });
    },
    note: function (v) {
      var a = cv(v), c = CNT[a[0]], al = c.alt && c.alt[a[1]], n = [];
      if (a[0] === 'tsu') n.push('「〜つ」是日本固有的數法,什麼東西都能用');
      else if (a[0] === 'nin') n.push(a[1] <= 2 ? '1 人ひとり、2 人ふたり是特別念法,3 人以後才是「數字+にん」' : a[1] === 4 ? '4 人念よにん(不是よんにん)' : '3 人以後是「數字+にん」');
      else if (c.irr.length === 0) n.push('「枚」完全不變音,最好記');
      else if (c.irr.indexOf(a[1]) >= 0) n.push('★ 是變音:' + c.irr.join('、') + ' 最容易聽錯');
      else n.push('「' + c.u + '」只有 ' + c.irr.join('、') + ' 會變音');
      if (al) n.push('也念' + al);
      return n.join(';') + '。';
    }
  };

  /* ---- 出題 ---- */
  var ASK = { yen: '聽價錢:是多少?', time: '聽時間:是幾點?', day: '聽日期:是幾日?', date: '聽日期:是幾月幾日?', dow: '聽日期:是哪一天?', cnt: '聽數量:是多少?' };
  function partsHtml(ps) {
    return '<div class="npz">' + ps.map(function (p) { return '<span class="npc' + (p[2] ? ' irr' : '') + '"><b>' + root.JP.zh(/^\d+$/.test(p[0]) ? comma(+p[0]) : p[0]) + '</b><span lang="ja">' + p[1] + '</span></span>'; }).join('<i>+</i>') + '</div>';
  }
  function valid(ty, v) {
    if (ty === 'yen') return /^\d{2,6}$/.test(v);
    if (ty === 'time') { if (!/^\d{1,2}\.\d{1,2}$/.test(v)) return false; var a = T.time.hm(v); return a[0] < 24 && a[1] < 60; }
    if (ty === 'day') return /^\d{1,2}$/.test(v) && +v >= 1 && +v <= 31;
    if (ty === 'date' || ty === 'dow') { var b = md(v); return b.length === (ty === 'dow' ? 3 : 2) && b[0] >= 1 && b[0] <= 12 && b[1] >= 1 && b[1] <= 31 && (ty === 'date' || (b[2] >= 0 && b[2] < 7)); }
    if (ty === 'cnt') { var c = cv(v); return !!CNT[c[0]] && c[1] >= 1 && c[1] <= 10; }
    return false;
  }
  function q(id) {
    var a = String(id).split(':'), ty = a[1], v = a[2];
    if (a[0] !== 'n' || !T[ty] || !valid(ty, v)) return null;
    if (ty === 'yen' || ty === 'day') v = +v;
    var t = T[ty], o = [v].concat(t.near(v)), kana = t.parts(v).map(function (p) { return p[1]; }).join(' ');
    return { id: id, kind: 'n', ty: 'listen', q: ASK[ty], say: t.say(v), o: o.map(function (x) { return t.fmt(x); }), zh: true, big: true, a: 0,
      ex: '**' + t.fmt(v) + '** 念〔' + kana + '〕。' + t.note(v), after: partsHtml(t.parts(v)), label: t.t + ' ' + t.fmt(v) };
  }
  /* 隨機出一題:kind yen / time / date / cnt / mix,level 1~3 */
  function make(kind, level) {
    if (kind === 'mix') kind = pick(['yen', 'time', 'date', 'cnt']);
    var v = String(T[kind].gen(level)), ty = kind;
    if (kind === 'date') ty = level === 1 ? 'day' : level === 3 ? 'dow' : 'date';
    return 'n:' + ty + ':' + v;
  }

  /* ---- 技巧與容易聽錯的一對(數字聽力頁用) ---- */
  var TIP = {
    yen: { t: '先抓單位,再聽前面的數字', b: '單位只有三個:**ひゃく**(百)、**せん**(千)、**まん**(萬)。100 念ひゃく、1,000 念せん,前面都不加いち;只有 10,000 要說**いち**まん。300、600、800、3,000、8,000 會變音,最容易聽錯。',
      eg: [['{1,380円|せんさんびゃくはちじゅうえん}=円 です 。', '1,380 日圓:せん(1,000)+ さんびゃく(300)+ はちじゅう(80)。']], ng: [['いちせんえん', '1,000 日圓直接說せんえん,不加いち。']] },
    time: { t: '4 點、7 點、9 點念法特別', b: '4 點**よ**じ、7 點**しち**じ、9 點**く**じ;「半」(はん)就是 30 分。「分」的念法:1、3、4、6、8、10 分念**ぷん**,2、5、7、9 分念**ふん**。',
      eg: [['{電車|でんしゃ} は {9時半|くじはん}=時 です 。', '電車是九點半。']], ng: [['よんじ', '4 點說よじ。']] },
    date: { t: '1〜10 日、14 日、20 日、24 日要另外記', b: '打 ★ 的日子念法特別,其他都是「數字+にち」。月份只有三個要小心:4 月**し**がつ、7 月**しち**がつ、9 月**く**がつ。',
      eg: [['{4月1日|しがつついたち}=日:日期 に=に:時間 {帰|かえ}ります=帰る 。', '我 4 月 1 日回去。']], ng: [['いちにち', '「1 日(1 號)」說ついたち;いちにち是「一整天」。']] },
    cnt: { t: '不知道用哪個,就說ひとつ、ふたつ', b: '「〜つ」什麼東西都能數(只到十)。用別的量詞時,數字和量詞會一起變音:1、6、8、10 變成小「っ」(いっぽん、ろっぽん),3 常變濁音(さんぼん、さんがい)。',
      eg: [['お{茶|ちゃ} を {3本|さんぼん}=本:量詞 ください 。', '請給我三瓶茶。'], ['これ を {三|みっ}つ=三つ ください 。', '請給我三個這個。(不會量詞也能用)']], ng: [['さんほん', '3 瓶說さんぼん。']] }
  };
  /* [念法, 意思, 念法, 意思, 怎麼分] */
  var CMP = {
    yen: [['さんびゃく', '300', 'はっぴゃく', '800', '「さん」後面是び;「はっ」停一下,後面是ぴ'], ['ろっぴゃく', '600', 'はっぴゃく', '800', '聽開頭:ろ還是は'], ['せん', '1,000', 'さんぜん', '3,000', '3,000 的せ變成ぜ']],
    time: [['いちじ', '1 點', 'しちじ', '7 點', '聽開頭:い還是し'], ['じゅうごふん', '15 分', 'ごじゅっぷん', '50 分', '「じゅう」在前面是 15,在後面是 50'], ['くじ', '9 點', 'ろくじ', '6 點', '6 點前面多一個ろ']],
    date: [['ふつか', '2 日', 'はつか', '20 日', '聽開頭:ふ還是は'], ['よっか', '4 日', 'ようか', '8 日', '4 日停一拍(っ),8 日拉長一拍(う)'], ['いちがつ', '1 月', 'しちがつ', '7 月', '聽開頭:い還是し']],
    cnt: [['ひとつ', '1 個', 'ふたつ', '2 個', '聽開頭:ひと還是ふた'], ['みっつ', '3 個', 'むっつ', '6 個', '聽開頭:み還是む'], ['よっつ', '4 個', 'やっつ', '8 個', '聽開頭:よ還是や'], ['いっぽん', '1 支', 'はっぽん', '8 支', '聽開頭:い還是は']]
  };

  /* 一次出 n 題,不重複;mix 四種輪流出 */
  function list(kind, level, n) {
    var ks = kind === 'mix' ? mix(['yen', 'time', 'date', 'cnt']) : [kind], ids = [], tries = 0;
    while (ids.length < n && tries < n * 30) { var id = make(ks[ids.length % ks.length], level); tries++; if (ids.indexOf(id) < 0) ids.push(id); }
    return ids.map(q);
  }

  /* ---- 打分用:把聽寫文字裡的數字換成念法(1380円 → せんさんびゃくはちじゅうえん、5つ → いつつ) ---- */
  var KN = { '一': 1, '二': 2, '三': 3, '四': 4, '五': 5, '六': 6, '七': 7, '八': 8, '九': 9 }, KU = { '十': 10, '百': 100, '千': 1000 };
  function kanjiInt(t) {   /* 千三百八十 → 1380 */
    var all = 0, sec = 0, d = 0;
    t.split('').forEach(function (c) { if (KN[c]) d = KN[c]; else if (KU[c]) { sec += (d || 1) * KU[c]; d = 0; } else if (c === '万') { all += (sec + d || 1) * 10000; sec = d = 0; } });
    return all + sec + d;
  }
  function readText(s) {
    s = String(s).replace(/[\uff10-\uff19]/g, function (c) { return String.fromCharCode(c.charCodeAt(0) - 0xfee0); }).replace(/(\d),(?=\d{3})/g, '$1');
    s = s.replace(/[一二三四五六七八九十百千万]+(?=円|時|分|月|日|つ|人|枚|個|階|本|杯|匹)/g, function (t) { return kanjiInt(t); });
    s = s.replace(/(\d{1,2}):(\d{2})/g, '$1時$2分');
    s = s.replace(/(\d{1,2})時半/g, function (_, h) { return (HOUR[+h] || int(+h) + 'じ') + 'はん'; });
    s = s.replace(/(\d+)(円|時|分|月|日|つ|人|枚|個|階|本|杯|匹)?/g, function (_, n, u) {
      n = +n; if (n > 99999999) return _;
      if (u === '円') return int(n) + 'えん'; if (u === '時' && HOUR[n]) return HOUR[n]; if (u === '分' && n > 0 && n < 60) return minute(n);
      if (u === '月' && MON[n]) return MON[n]; if (u === '日' && DAY[n]) return DAY[n];
      for (var k in CNT) if (u === CNT[k].u && n >= 1 && n <= 10) return CNT[k].k[n - 1];
      return int(n) + (u || '');
    });
    return s;
  }

  root.NUM = { int: int, pieces: pieces, minute: minute, HOUR: HOUR, MON: MON, DAY: DAY, WK: WK, WKR: WKR, CNT: CNT, SP: SP, T: T, q: q, make: make, list: list, TIP: TIP, CMP: CMP, partsHtml: partsHtml, readText: readText, comma: comma, mix: mix, pick: pick, rnd: rnd };
})(typeof window !== 'undefined' ? window : globalThis);
