/* pg_home.js — 日文.html:日文首頁 · v2(2026-12-24)
   ------------------------------------------------------------------
   由上往下:今天的練習(進度圈、開始、錯題本 / 單字本 / 紀錄)→ 今日一句 → 情境會話課(旅行 / 生活 / 工作,只列做好的課)
     → 一項一項練(五十音、數字聽力、角色扮演、漢字、日記、出示卡)→ 御朱印帳 → 故事的主角。
   還沒做的不放「準備中」。課程在 jp_lessons.js,紀錄在 jp_store.js(ST),今日一句在 jp_bank.js(BANK.daily)。 */
(function () {
  'use strict';
  var esc = JP.esc, H = JP.html, Z = JP.zh, IC = UI.IC;   /* Z:中文字串(假名用日文字型);esc 只用在屬性值 */
  var LESSONS = typeof JPLESSONS !== 'undefined' ? JPLESSONS : [], SECS = 7;
  function $(id) { return document.getElementById(id); }

  /* ---- 今天的練習 ---- */
  function today() {
    var d = ST.day(), s = ST.streak(), g = ST.goal(), alive = function (id) { return !!BANK.info(id); };
    var due = ST.due().filter(alive).length, fresh = BANK.fresh(5).length, first = !s.total && !Object.keys(ST.srs()).length;
    var wrong = ST.wrong().filter(alive).length, star = ST.stars().filter(function (k) { return JP.dict()[k]; }).length;
    var head = first ? '第一天,從這裡開始' : d.q >= g ? '今天達標了!' : s.n > 1 ? '連續 ' + s.n + ' 天' : s.today ? '今天開始了!' : '歡迎回來';
    var sub = first ? '先學 5 個單字,再聽幾題數字,大約 5 分鐘。' : [due ? '該複習 ' + due + ' 題' : '', fresh && !(d.n > 0) ? '新單字 ' + fresh + ' 個' : '', d.q < g ? '還差 ' + (g - d.q) + ' 題達標' : ''].filter(Boolean).join(' · ') || '想多練一點也可以。';
    $('today').innerHTML = '<div class="pday"><div class="ring' + (d.q >= g ? ' full' : '') + '" style="--p:' + Math.min(100, Math.round(d.q / g * 100)) + '" role="img" aria-label="今天做了 ' + d.q + ' 題,目標 ' + g + ' 題"><div><b>' + d.q + '</b><span>/ ' + g + ' 題</span></div></div>' +
      '<div class="pdx"><h2 class="pdh">' + head + '</h2><div class="pds">' + sub + '</div><div class="tb" style="margin:9px 0 0"><a class="btn pri" href="日文複習.html">' + IC('play') + '<span>' + (d.q ? '繼續練習' : '開始今天的練習') + '</span></a></div></div></div>' +
      (first ? '<p class="hnew">五十音還不熟?<a href="日文假名.html">先學五十音</a></p>' : '') +
      '<div class="hrow"><a href="日文複習.html#wrong">' + IC('wrong') + '<span>錯題本</span>' + (wrong ? '<b>' + wrong + '</b>' : '') + '</a><a href="日文複習.html#words">' + IC('star') + '<span>單字本</span>' + (star ? '<b>' + star + '</b>' : '') + '</a><a href="日文紀錄.html">' + IC('chart') + '<span>紀錄</span></a></div>';
  }

  /* ---- 今日一句:同一天打開都是同一句 ---- */
  function sentence() {
    var t = BANK.daily(), el = $('daily'); if (!t) { el.hidden = true; return; }
    el.innerHTML = '<h3>' + IC('sparkle') + '今日一句</h3><div class="trow"><div class="tj jv">' + H(t.j) + '</div>' + UI.sayBtn(t.j) + '</div><div class="zh">' + Z(t.z) + '</div>' +
      '<div class="tb" style="margin-bottom:0"><button class="btn" type="button" data-a="voice">' + IC('mic') + '<span>跟讀</span></button><a class="tfrom" href="' + t.href + '">出自 ' + Z(t.from) + ' ›</a></div>';
    el.querySelector('[data-a="voice"]').onclick = function () { UI.voice([{ j: t.j, z: t.z }]); };
  }

  /* ---- 情境會話課:分類篩選(只列有課的分類) ---- */
  var CATS = ['旅行', '生活', '工作'].filter(function (c) { return LESSONS.some(function (L) { return (L.cat || []).indexOf(c) >= 0; }); });
  var cat = JP.LS.get('lang_jp_cat'); if (CATS.indexOf(cat) < 0) cat = '全部';
  function lesson(L) {
    var p = JP.prog(L.id), seen = Object.keys(p.s || {}).length, dots = '';
    for (var i = 0; i < SECS; i++) dots += '<i' + (i < seen ? ' class="on"' : '') + '></i>';
    var state = p.stamp ? '已完成' + (p.best != null ? ' · 最高 ' + p.best + '/' + (p.tot || (L.quiz || []).length) : '') : seen ? '看了 ' + Math.min(seen, SECS) + '/' + SECS + ' 段' : '還沒開始';
    return '<a class="lcard" href="日文課.html?id=' + encodeURIComponent(L.id) + '" style="' + UI.color(L.c) + '">' +
      '<span class="lic">' + IC(L.ic) + '</span><span class="ltx"><span class="lno">第 ' + L.no + ' 課 · ' + Z(L.lv) + ' · ' + Z((L.cat || []).join('、')) + '</span>' +
      '<span class="lnm">' + Z(L.t) + '<span lang="ja">' + Z(L.jp) + '</span></span>' +
      '<span class="lgo">' + Z(L.goal) + '</span>' +
      '<span class="lpr"><span class="dots" aria-hidden="true">' + dots + '</span><span>' + Z(state) + '</span></span></span>' +
      (p.stamp && window.ART ? '<span class="lst">' + ART.stamp(L.stamp, p.stamp) + '</span>' : '<span class="lgo2">' + IC('chevron') + '</span>') + '</a>';
  }
  function lessons() { $('lessons').innerHTML = LESSONS.filter(function (L) { return cat === '全部' || (L.cat || []).indexOf(cat) >= 0; }).map(lesson).join(''); }
  if (LESSONS.length > 3 && CATS.length > 1) UI.seg($('catf'), [['全部', '全部']].concat(CATS.map(function (c) { return [c, c]; })), cat, function (v) { cat = v; JP.LS.set('lang_jp_cat', v); lessons(); });
  else { cat = '全部'; $('catf').hidden = true; }

  /* ---- 一項一項練:第二行是現在的進度 ---- */
  function tiles() {
    var K = ST.read('lang_jp_kana'), w = Object.keys(K).filter(function (k) { return k.length < 3 && K[k].w > 0; }).length;
    var N = ST.read('lang_jp_num'), nb = Object.keys(N).reduce(function (m, k) { return Math.max(m, N[k].b || 0); }, -1);
    var Rr = ST.read('lang_jp_role'), rb = Object.keys(Rr)[0], D = ST.read('lang_jp_diary'), dn = Object.keys(D).length, dt = typeof JPDIARY !== 'undefined' ? JPDIARY.length : 0;
    var T = [
      ['日文假名.html', 'pink', 'kana', '五十音', w ? '會寫 ' + w + ' / 92 個' : '聽、寫、分清楚形近字'],
      ['日文數字.html', 'blue', 'num', '數字聽力', nb >= 0 ? '最高 ' + nb + ' / 10' : '價錢、時間、日期'],
      ['日文角色扮演.html', 'green', 'bubble', '角色扮演', rb ? '最好 ' + Rr[rb].b + ' / ' + Rr[rb].t + ' 項' : '手機當店員,你來答'],
      ['日文漢字.html', 'purple', 'kanji', '漢字小卡', '念法、和台灣的差別'],
      ['日文日記.html', 'orange', 'diary', '旅行日記', dn ? '讀完 ' + dn + ' / ' + dt + ' 篇' : '由淺到深的短文'],
      ['日文出示卡.html', 'red', 'phone', '出示卡', '大字直接給店員看']
    ];
    $('tiles').innerHTML = T.map(function (t) { return '<a class="htile" href="' + t[0] + '" style="' + UI.color(t[1]) + '"><span class="lic">' + IC(t[2]) + '</span><span class="htx"><b>' + t[3] + '</b><span>' + t[4] + '</span></span></a>'; }).join('');
  }

  /* ---- 御朱印帳 ---- */
  function stamps() {
    var got = LESSONS.filter(function (L) { return JP.prog(L.id).stamp; });
    $('stampbook').innerHTML = got.length
      ? '<div class="stamps">' + got.map(function (L) { return window.ART ? ART.stamp(L.stamp, JP.prog(L.id).stamp) : ''; }).join('') + '</div>' +
        '<p class="muted" style="margin:6px 0 0;font-size:.84rem">已經蓋了 ' + got.length + ' 個章,共 ' + LESSONS.length + ' 課。</p>'
      : '<p style="margin:0;font-size:.9rem">每完成一課的測驗,就會在這裡蓋一個章。<span class="muted">(像日本神社、寺廟蓋的「御朱印」)</span></p>';
  }

  /* ---- 故事的主角 ---- */
  var WHO = (window.ART && ART.who) || {};
  $('cast').innerHTML = ['natsu', 'haru', 'fuku'].map(function (w) {
    var o = WHO[w] || {};
    return '<div class="cm"><span class="av">' + UI.FACE(w) + '</span><div><div class="cn">' + Z(o.n || '') + '</div><div class="cd">' + Z(o.d || '') + '</div></div></div>';
  }).join('');

  function draw() { today(); sentence(); lessons(); tiles(); stamps(); }
  draw();
  /* 從別頁按「返回」回來時,手機可能直接拿剛才的畫面:重畫一次,進度才是新的 */
  window.addEventListener('pageshow', function (ev) { if (ev.persisted) draw(); });
})();
