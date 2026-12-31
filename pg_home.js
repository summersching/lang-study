/* pg_home.js — 日文.html:日文首頁 · v6(2026-12-28)
   ------------------------------------------------------------------
   由上往下:睡著的貓山(頁首)→ 今天的練習(車頭後面的貓越接越多)→ 貓貓列車(學、練、帶著走三排;講義、級數地圖是最長的兩節,各佔一整排;一隻貓 = 一頁)
     → 今日一句(寫在起霧的車窗上)→ 下車走走(情境會話課,只列做好的課)→ 御朱印帳 → 車上的人和貓。
   還沒做的不放「準備中」。課程在 jp_lessons.js,文法在 jp_grammar.js,講義在 jp_kogi_n5.js、jp_kogi_n4.js、jp_kogi_n3.js,路線圖在 jp_level.js(LV),紀錄在 jp_store.js(ST),今日一句在 jp_bank.js(BANK.daily),插圖在 cars.js。 */
(function () {
  'use strict';
  var esc = JP.esc, H = JP.html, Z = JP.zh, IC = UI.IC;   /* Z:中文字串(假名用日文字型);esc 只用在屬性值 */
  var LESSONS = typeof JPLESSONS !== 'undefined' ? JPLESSONS : [], SECS = 8;   /* 一課八段 */
  function $(id) { return document.getElementById(id); }

  /* ---- 今天的練習:完成一成,車頭後面就多接一隻貓 ---- */
  function today() {
    var d = ST.day(), s = ST.streak(), g = ST.goal(), alive = function (id) { return !!BANK.info(id); };
    var due = ST.due().filter(alive).length, fresh = BANK.fresh(5).length, first = !s.total && !Object.keys(ST.srs()).length;
    var head = first ? '第一天,從這裡上車' : d.q >= g ? '十隻貓都上車了!' : s.n > 1 ? '連續 ' + s.n + ' 天' : s.today ? '今天出發了!' : '歡迎回來';
    var sub = first ? '先學 5 個單字、1 個文法,再聽幾題數字,大約 8 分鐘。練越多,上車的貓越多。' : [due ? '該複習 ' + due + ' 題' : '', fresh && !(d.n > 0) ? '新單字 ' + fresh + ' 個' : '', typeof GRAM !== 'undefined' && !GRAM.today() && GRAM.next() ? '文法 1 個' : '', d.q < g ? '再 ' + (g - d.q) + ' 題全員上車' : ''].filter(Boolean).map(function (x) { return '<span class="nb">' + x + '</span>'; }).join(' · ') || '想多練一點也可以。';
    $('today').innerHTML = '<div class="tdh"><h2>' + head + '</h2><span class="tdn"><b>' + d.q + '</b> / ' + g + ' 題</span></div>' +
      '<div role="img" aria-label="今天做了 ' + d.q + ' 題,目標 ' + g + ' 題">' + CAR.train(d.q / g) + '</div><p class="pds">' + sub + '</p>' +
      '<div class="tb"><a class="btn pri" href="日文複習.html">' + IC('play') + '<span>' + (d.q ? '繼續練習' : '開始今天的練習') + '</span></a>' + (first ? '<a class="btn" href="日文假名.html">' + IC('kana') + '<span>先學五十音</span></a>' : '') + '</div>';
  }

  /* ---- 今日一句:同一天打開都是同一句 ---- */
  function sentence() {
    var t = BANK.daily(), el = $('daily'); if (!t) { el.hidden = true; return; }
    el.innerHTML = '<h2>今日一句 · 寫在起霧的車窗上</h2><div class="trow"><div class="tj jv">' + H(t.j) + '</div>' + UI.sayBtn(t.j) + '</div><div class="zh">' + Z(t.z) + '</div>' +
      '<div class="tb"><button class="btn" type="button" data-a="voice">' + IC('mic') + '<span>跟讀</span></button><a class="tfrom" href="' + t.href + '">出自 ' + Z(t.from) + ' ›</a></div>';
    el.querySelector('[data-a="voice"]').onclick = function () { UI.voice([{ j: t.j, z: t.z }]); };
  }

  /* ---- 下車走走(情境會話課):一個地方一張插圖;分類篩選只列有課的分類 ---- */
  var CATS = ['旅行', '生活', '工作'].filter(function (c) { return LESSONS.some(function (L) { return (L.cat || []).indexOf(c) >= 0; }); });
  var cat = JP.LS.get('lang_jp_cat'); if (CATS.indexOf(cat) < 0) cat = '全部';
  function lesson(L) {
    var p = JP.prog(L.id), seen = Object.keys(p.s || {}).length, dots = '';
    for (var i = 0; i < SECS; i++) dots += '<i' + (i < seen ? ' class="on"' : '') + '></i>';
    var state = p.stamp ? '已完成' + (p.best != null ? ' · 最高 ' + p.best + '/' + (p.tot || (L.quiz || []).length) : '') : seen ? '看了 ' + Math.min(seen, SECS) + '/' + SECS + ' 段' : '還沒開始';
    return '<a class="lcard" href="日文課.html?id=' + encodeURIComponent(L.id) + '" style="' + UI.color(L.c) + '">' +
      '<span class="lv">' + (CAR.has(L.id) ? CAR.scene(L.id) : '') + '</span><span class="ltx"><span class="lno">第 ' + L.no + ' 課 · ' + Z(L.lv) + ' · ' + Z((L.cat || []).join('、')) + '</span>' +
      '<span class="lnm">' + Z(L.t) + '<span lang="ja">' + Z(L.jp) + '</span></span>' +
      '<span class="lgo">' + Z(L.goal) + '</span>' +
      '<span class="lpr"><span class="dots" aria-hidden="true">' + dots + '</span><span>' + Z(state) + '</span></span></span>' +
      (p.stamp && window.ART ? '<span class="lst">' + ART.stamp(L.stamp, p.stamp) + '</span>' : '<span class="lgo2">' + IC('chevron') + '</span>') + '</a>';
  }
  function lessons() { $('lessons').innerHTML = LESSONS.filter(function (L) { return cat === '全部' || (L.cat || []).indexOf(cat) >= 0; }).map(lesson).join(''); }
  if (LESSONS.length > 3 && CATS.length > 1) UI.seg($('catf'), [['全部', '全部']].concat(CATS.map(function (c) { return [c, c]; })), cat, function (v) { cat = v; JP.LS.set('lang_jp_cat', v); lessons(); });
  else { cat = '全部'; $('catf').hidden = true; }

  /* ---- 貓貓列車:學、練、帶著走三排,每排三節(講義、級數地圖自己佔一排);第二行是現在的進度 ---- */
  function tiles() {
    var K = ST.read('lang_jp_kana'), w = Object.keys(K).filter(function (k) { return k.length < 3 && K[k].w > 0; }).length, alive = function (id) { return !!BANK.info(id); };
    var N = ST.read('lang_jp_num'), nb = Object.keys(N).reduce(function (m, k) { return Math.max(m, N[k].b || 0); }, -1);
    var Rr = ST.read('lang_jp_role'), rb = Object.keys(Rr)[0], D = ST.read('lang_jp_diary'), dn = Object.keys(D).length, dt = typeof JPDIARY !== 'undefined' ? JPDIARY.length : 0;
    var G = typeof GRAM !== 'undefined' ? GRAM.done() : { n: 0, t: 0 };
    var KN = KOGI.next(), KD = KOGI.done(KN ? KN.lv : ''), B = LV.now(), HS = LV.here(B.lv), LP = LV.pct(B.lv);
    var wrong = ST.wrong().filter(alive).length, star = ST.stars().filter(function (k) { return JP.dict()[k]; }).length, s = ST.streak();
    var ROWS = [
      ['學', '先讀講義,想查規則看文法', [
        ['日文講義.html', 'school', '講義', KN ? (KD.s ? KN.lv + ' 過了 ' + KD.n + ' / ' + KD.t + ' 章 · 接著讀' : '從頭讀到尾的課本 · 從') + '第 ' + KN.no + ' 章「' + Z(KN.t) + '」' + (KD.s ? '' : '開始') : KD.t + ' 章全部過關!', 1],
        ['日文假名.html', 'cargo', '五十音', w ? '會寫 ' + w + ' / 92 個' : '拼音、重音、手寫'],
        ['日文文法.html', 'tool', '文法', G.n ? '過了 ' + G.n + ' / ' + G.t + ' 點' : G.t + ' 個文法點'],
        ['日文漢字.html', 'books', '漢字小卡', '和台灣差在哪']]],
      ['練', '知道自己在哪一站', [
        ['日文級數.html', 'chizu', '級數地圖・模擬小測', HS ? B.lv + ' 線走了 ' + LP + '% · 下一站「' + Z(HS.t) + '」' : B.lv + ' 線走完了!', 1],
        ['日文數字.html', 'meter', '數字聽力', nb >= 0 ? '最高 ' + nb + ' / 10' : '價錢、時間'],
        ['日文角色扮演.html', 'dining', '角色扮演', rb ? '最好 ' + Rr[rb].b + ' / ' + Rr[rb].t + ' 項' : '對方問,你來答'],
        ['日文日記.html', 'sleeper', '旅行日記', dn ? '讀完 ' + dn + ' / ' + dt + ' 篇' : '由淺到深的短文']]],
      ['帶著走', '出門和複習', [
        ['日文出示卡.html', 'poster', '出示卡', '大字給店員看'],
        ['日文複習.html#' + (wrong || !star ? 'wrong' : 'words'), 'luggage', '錯題・單字本', wrong || star ? [wrong ? '錯題 ' + wrong : '', star ? '單字 ' + star : ''].filter(Boolean).join(' · ') : '自動幫你收好'],
        ['日文紀錄.html', 'deck', '學習紀錄', s.total ? '練了 ' + s.total + ' 天' : '走過的路']]]
    ];
    $('tiles').innerHTML = ROWS.map(function (R) {
      return '<h3 class="crow">' + R[0] + '<small>' + R[1] + '</small></h3><div class="consist">' + R[2].map(function (t) { return '<a class="wagon w-' + t[1] + (t[4] ? ' wide' : '') + '" href="' + t[0] + '">' + CAR.out(t[1]) + '<span class="rl"></span><b>' + Z(t[2]) + '</b><span class="ws">' + t[3] + '</span></a>'; }).join('') + '</div>';
    }).join('');
  }

  /* ---- 御朱印帳:一頁一課,還沒蓋的是虛線圈;至少四頁(像摺起來的本子) ---- */
  function stamps() {
    var got = LESSONS.filter(function (L) { return JP.prog(L.id).stamp; }), pg = LESSONS.map(function (L) {
      var p = JP.prog(L.id).stamp; return '<div class="pbk">' + (p && window.ART ? ART.stamp(L.stamp, p) : '<i><span>第 ' + L.no + ' 課<br>' + Z(L.t.split('・')[0]) + '</span></i>') + '</div>';
    });
    while (pg.length % 4) pg.push('<div class="pbk"></div>');
    $('stampbook').innerHTML = '<div class="pbook">' + pg.join('') + '</div><p class="pbn">' + (got.length ? '已經蓋了 ' + got.length + ' 個章,共 ' + LESSONS.length + ' 課。' : '完成一課的測驗,就在這裡蓋一個章(像日本神社、寺廟的「御朱印」)。') + '</p>';
  }

  /* ---- 車上的人(故事的主角)和十二隻貓:點一隻,看是誰、在哪一頁。
     下面一排是「下車才遇得到」的貓(情境課的 car):打開那一課之前只看得到影子 ---- */
  var WHO = (window.ART && ART.who) || {};
  $('cast').innerHTML = ['natsu', 'haru'].map(function (w) {
    var o = WHO[w] || {};
    return '<div class="cm"><span class="av">' + UI.FACE(w) + '</span><div><div class="cn">' + Z(o.n || '') + '</div><div class="cd">' + Z(o.d || '') + '</div></div></div>';
  }).join('');
  var AT = { loco: ['今天的練習', '日文複習.html'], school: ['講義', '日文講義.html'], chizu: ['級數地圖・模擬小測', '日文級數.html'], cargo: ['五十音', '日文假名.html'], tool: ['文法', '日文文法.html'], books: ['漢字小卡', '日文漢字.html'], meter: ['數字聽力', '日文數字.html'], dining: ['角色扮演', '日文角色扮演.html'], sleeper: ['旅行日記', '日文日記.html'], poster: ['出示卡', '日文出示卡.html'], luggage: ['錯題・單字本', '日文複習.html#wrong'], deck: ['學習紀錄', '日文紀錄.html'] };
  var CREW = Object.keys(AT), who = CREW[new Date().getDate() % CREW.length];
  var STOP = LESSONS.filter(function (L) { return L.car && CAR.NAME[L.car]; });
  function met(L) { return Object.keys(JP.prog(L.id).s || {}).length > 0; }
  function crew() {
    var one = function (n, w, label, un) { return '<button type="button" class="ct' + (n === who ? ' on' : '') + (un ? ' un' : '') + '" data-c="' + n + '" aria-pressed="' + (n === who) + '" aria-label="' + esc(label) + '">' + CAR.face(w) + '</button>'; };
    $('cats').innerHTML = CREW.map(function (n) { var c = CAR.CATS[CAR.NAME[n][2]]; return one(n, CAR.NAME[n][2], c.n + ' ' + c.z); }).join('') +
      (STOP.length ? '<p class="cth">下車才遇得到</p>' + STOP.map(function (L) { var w = CAR.NAME[L.car][2], c = CAR.CATS[w]; return one(L.id, w, met(L) ? c.n + ' ' + c.z : '還沒遇到的貓,在第 ' + L.no + ' 課 ' + L.t, !met(L)); }).join('') : '');
    var S = STOP.filter(function (L) { return L.id === who; })[0];
    if (S) {
      var sc = CAR.CATS[CAR.NAME[S.car][2]], at = '第 ' + S.no + ' 課「' + Z(S.t) + '」', go = '<a class="tfrom" href="日文課.html?id=' + encodeURIComponent(S.id) + '">';
      $('catd').innerHTML = met(S) ? '<b lang="ja">' + sc.n + '</b> <span class="muted">' + sc.z + ' · ' + at + '</span><p>' + sc.s + '</p>' + go + '去找牠:' + Z(S.t) + ' ›</a>' :
        '<b>?</b> <span class="muted">還沒遇到 · ' + at + '</span><p>有一隻貓在那裡。打開這一課,就會認識他。</p>' + go + '下車看看 ›</a>';
      return;
    }
    var a = CAR.NAME[who], c = CAR.CATS[a[2]];
    $('catd').innerHTML = '<b lang="ja">' + c.n + '</b> <span class="muted">' + c.z + ' · ' + a[0] + ' 號車「' + a[1] + '」</span><p>' + c.s + '</p><a class="tfrom" href="' + AT[who][1] + '">去找牠:' + Z(AT[who][0]) + ' ›</a>';
  }
  $('cats').onclick = function (e) { var b = e.target.closest('.ct'); if (!b) return; who = b.getAttribute('data-c'); crew(); $('cats').querySelector('[data-c="' + who + '"]').focus({ preventScroll: true }); };

  function draw() { today(); sentence(); lessons(); tiles(); stamps(); crew(); }
  draw();
  /* 從別頁按「返回」回來時,手機可能直接拿剛才的畫面:重畫一次,進度才是新的 */
  window.addEventListener('pageshow', function (ev) { if (ev.persisted) draw(); });
})();
