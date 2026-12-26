/* jp_lesson.js — 日文情境課頁面(日文課.html?id=課程代號)· v2(2026-12-24)
   ------------------------------------------------------------------
   七段(頁首下方的分段按鈕切換,網址 #段落 記住):
     目標 → 單字 → 句型 → 對話 → 運用(換你說說看)→ 冷知識 → 測驗
   圖解 / 表格 / 比較(lesson.extras)依 at 放在相關段落的最後(目標放在「怎麼用」前面)。
   按鈕列(區塊自己的,不做浮動按鈕):全部念一次、連續播放、遮住中文、遮住日文、看答案
   測驗畫面用共用的 jp_quiz.js(答錯自動排進錯題本),題目由 jp_bank.js 依代號做出來
   進度:JP.progSet(課, p) → p.s[段] 第一次看的時間、p.best 測驗最高分、p.tot 題數、p.stamp 蓋章日期
   跟讀錄音、語音打分用 jp_voice.js;圖解 / 表格 / 比較、連續播放、遮住中文用共用的 jp_ui.js
   相依:jp_dict.js、jp_core.js(JP)、jp_store.js(ST)、jp_lessons.js、jp_bank.js(BANK)、jp_quiz.js(QZ)、jp_ui.js(UI)、jp_voice.js(VOICE)、icons.js、art.js */
(function () {
  'use strict';
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  var esc = JP.esc, H = JP.html, R = JP.rich, Z = JP.zh;   /* Z:中文字串(裡面的假名用日文字型);esc 只用在屬性值 */
  function IC(n) { return window.ICONS ? ICONS.svg(n) : ''; }
  function FACE(w) { return window.ART ? ART.face(w) : ''; }
  var WHO = (window.ART && ART.who) || {};
  var LESSONS = typeof JPLESSONS !== 'undefined' ? JPLESSONS : [];
  var id = new URLSearchParams(location.search).get('id') || (LESSONS[0] && LESSONS[0].id);
  var L = LESSONS.filter(function (x) { return x.id === id; })[0];
  var main = $('#main');
  if (!L) {
    main.innerHTML = '<section class="card"><p>找不到這一課。</p><p><a href="日文.html">回日文首頁</a></p></section>';
    $('#tabbar').hidden = true; $('#hTitle').textContent = '日文'; return;
  }
  JP.from = L.id;   /* 從這一課點去文法點,那一頁的「返回」會回到這裡 */
  document.title = '第 ' + L.no + ' 課 ' + L.t + ' · 日文';
  document.body.setAttribute('data-lc', L.c || 'green');
  $('#hTitle').innerHTML = '第 ' + L.no + ' 課 ' + Z(L.t) + ' <span class="h1jp" lang="ja">' + Z(L.jp) + '</span>';
  $('#hSub').innerHTML = '<span class="chip">' + Z(L.lv) + '</span> ' + (L.cat || []).map(function (c) { return '<span class="chip gray">' + Z(c) + '</span>'; }).join(' ') + ' ' + Z(L.goal);

  var TABS = [['goal', '目標'], ['words', '單字'], ['pats', '句型'], ['dlg', '對話'], ['use', '運用'], ['notes', '冷知識'], ['quiz', '測驗']];
  function tabName(t) { for (var i = 0; i < TABS.length; i++) if (TABS[i][0] === t) return TABS[i][1]; return ''; }
  var PITCH = UI.PITCH, VOICE_OF = UI.VOICE_OF, chip = UI.chip, sayBtn = UI.sayBtn, egLine = UI.eg, tipBox = UI.tip, extraHtml = UI.extra, stopPlay = UI.stop, playSeq = UI.play;

  /* ---- 小零件 ---- */
  function nextBtn(t) { return '<div class="next"><button class="btn pri" type="button" data-go="' + t + '">下一段:' + Z(tabName(t)) + IC('arrow') + '</button></div>'; }
  function extrasAt(at) { return (L.extras || []).filter(function (x) { return x.at === at; }).map(extraHtml).join(''); }
  function countK(k) { return (L.extras || []).filter(function (x) { return x.k === k; }).length; }

  /* ---- 各段 ---- */
  function paneGoal() {
    var cast = (L.cast || ['natsu', 'haru', 'fuku']).map(function (w) {
      var o = WHO[w] || {};
      return '<div class="cm"><span class="av">' + FACE(w) + '</span><div><div class="cn">' + Z(o.n || '') + '</div><div class="cd">' + Z(o.d || '') + '</div></div></div>';
    }).join('');
    var st = [L.words.length + ' 個單字', L.pats.length + ' 個句型', '1 段對話', (L.use || []).length + ' 個生活情境'];
    if (countK('圖解')) st.push(countK('圖解') + ' 張圖解');
    if (countK('表格')) st.push(countK('表格') + ' 個表格');
    if (countK('比較')) st.push(countK('比較') + ' 組比較');
    st.push((L.notes || []).length + ' 則冷知識', (L.quiz || []).length + ' 題測驗');
    return '<section class="card"><div class="cast">' + cast + '</div><p class="story">' + Z(L.story) + '</p></section>' +
      '<section class="card"><h3>' + IC('target') + '這課學完,你能…</h3><ul class="cando">' + L.cando.map(function (c) { return '<li>' + Z(c) + '</li>'; }).join('') + '</ul>' +
      '<div class="stats">' + st.map(function (s) { return chip(s); }).join('') + '</div></section>' +
      extrasAt('goal') +
      '<section class="card howuse"><h3>' + IC('bulb') + '怎麼用</h3><ul>' +
      '<li>點任何一個日文字:會念出來,並顯示讀音和意思(點讀)</li>' +
      '<li>按喇叭念整句;對話可以「連續播放」</li>' +
      '<li>下面有虛線的詞(像價錢)讀音比較長,點一下就看得到</li>' +
      '<li>右上角「Aa」可以切換讀音(標假名、加羅馬拼音、不標)和朗讀速度</li>' +
      '<li>「遮住中文」先自己猜,點一下被遮住的地方就能偷看</li></ul></section>' +
      nextBtn('words');
  }
  function paneWords() {
    var D = JP.dict();
    var list = L.words.map(function (w, i) {
      var t = JP.parse(w.w)[0], e = D[t ? t.k : ''] || {};
      return '<div class="wcard" data-i="' + i + '"><div class="wtop"><div class="wj jv">' + H(w.w) + '</div>' + sayBtn(w.w) + '</div>' +
        ACC.row(JP.parse(w.w)[0].k) + '<div class="wm zh">' + Z(e.m || '') + '</div>' +
        '<div class="wmeta">' + (e.p ? chip(e.p, true) : '') + (e.lv ? chip('約 ' + e.lv) : '') + '</div>' +
        '<div class="weg"><div style="flex:1;min-width:0"><div class="jv">' + H(w.eg) + '</div><div class="zh">' + Z(w.z) + '</div></div>' + sayBtn(w.eg, true) + '</div></div>';
    }).join('');
    return '<h2>' + IC('cards') + '單字</h2><p class="lead">點字就會念。先按「遮住中文」,自己猜意思再點開看。</p>' +
      '<div class="tb"><button class="btn" type="button" data-act="playwords">' + IC('play') + '<span>全部念一次</span></button>' +
      '<button class="btn" type="button" data-act="voice" data-set="words">' + IC('mic') + '<span>跟讀</span></button>' +
      '<button class="btn" type="button" data-act="hz" aria-pressed="false">' + IC('eyeoff') + '<span>遮住中文</span></button></div>' +
      '<div class="wlist">' + list + '</div>' + extrasAt('words') + nextBtn('pats');
  }
  function formulaHtml(f) {
    if (f.indexOf(' → ') >= 0) {
      var p = f.split(' → ');
      return '<div class="pfr"><span class="cond">' + Z(p[0]) + '</span><span class="plus">→</span><span class="fix jv">' + H(p[1], { noRo: true }) + '</span></div>';
    }
    return '<div class="pfr">' + f.split(' + ').map(function (part, i) {
      var s = /^\[(.*)\]$/.exec(part);
      return (i ? '<span class="plus">+</span>' : '') + (s ? '<span class="slot">' + Z(s[1]) + '</span>' : '<span class="fix jv">' + H(part, { noRo: true }) + '</span>');
    }).join('') + '</div>';
  }
  function panePats() {
    var list = L.pats.map(function (p) {
      return '<section class="card pcard"><div class="phead"><span class="pt" lang="ja">' + Z(p.t) + '</span><span class="pz">' + Z(p.zh) + '</span>' + (p.lv ? chip(p.lv) : '') + '</div>' +
        '<div class="pform"><div class="pfl">公式</div>' + p.f.map(formulaHtml).join('') + '</div>' +
        (p.eg || []).map(function (e) { return egLine(e); }).join('') +
        (p.ng || []).map(function (e) { return egLine(e, true); }).join('') +
        (p.tip ? tipBox('ふく先生的技巧', p.tip) : '') +
        (p.g ? '<div class="jpk plk">為什麼這樣說?看文法 ' + p.g.map(function (g) { return '<a class="jpg" href="' + JP.gramHref(g[0]) + '">' + Z(g[1]) + '</a>'; }).join('') + '</div>' : '') + '</section>';
    }).join('');
    return '<h2>' + IC('book') + '句型</h2><p class="lead">句型是整句背起來就能用的話。先看公式(虛線框是要換的地方),再看「例」;紅色「反例」是常見的錯誤說法。</p>' +
      '<div class="tb"><button class="btn" type="button" data-act="voice" data-set="pats">' + IC('mic') + '<span>跟讀例句</span></button></div>' +
      list + extrasAt('pats') + nextBtn('dlg');
  }
  function roleBtn(pri) { return L.role ? '<a class="btn' + (pri ? ' pri' : '') + '" href="日文角色扮演.html?id=' + encodeURIComponent(L.id) + '&amp;from=1">' + IC('bubble') + '<span>換你上場:角色扮演</span></a>' : ''; }
  function paneDlg() {
    var lines = L.dlg.map(function (d, i) {
      if (d.w === 'nar') return '<p class="dn">' + Z(d.z) + '</p>';
      if (d.w === 'fuku') return tipBox('ふく先生', d.t);
      var who = WHO[d.w] || { n: d.w };
      return '<div class="dl' + (d.w === 'natsu' ? ' me' : '') + '" data-i="' + i + '" data-w="' + esc(d.w) + '"><span class="av">' + FACE(d.w) + '</span>' +
        '<div class="dbub"><div class="dname">' + Z(who.n) + '</div><div class="jv">' + H(d.j) + '</div><div class="zh">' + Z(d.z) + '</div></div>' +
        sayBtn(d.j, true, ' data-pitch="' + (PITCH[d.w] || 1) + '" data-voice="' + (VOICE_OF[d.w] || 0) + '"') + '</div>';
    }).join('');
    return '<h2>' + IC('chat') + '對話</h2><p class="lead">' + (L.dt ? Z(L.dt) + (/[!?。…]$/.test(L.dt) ? '' : '。') : '') + '按「連續播放」聽整段;「遮住日文」練聽力。</p>' +
      '<div class="tb"><button class="btn" type="button" data-act="playdlg">' + IC('play') + '<span>連續播放</span></button>' +
      '<button class="btn" type="button" data-act="voice" data-set="dlg">' + IC('mic') + '<span>跟讀</span></button>' +
      '<button class="btn" type="button" data-act="hj" aria-pressed="false">' + IC('eyeoff') + '<span>遮住日文</span></button>' +
      '<button class="btn" type="button" data-act="hz" aria-pressed="false">' + IC('eyeoff') + '<span>遮住中文</span></button></div>' +
      '<div class="dlg">' + lines + '</div>' + (L.role ? '<div class="tb">' + roleBtn() + '</div>' : '') + extrasAt('dlg') + nextBtn('use');
  }
  function paneUse() {
    var list = (L.use || []).map(function (u, i) {
      return '<section class="card ucard"><div class="us">' + chip('情境 ' + (i + 1)) + ' ' + R(u.s) + '</div><div class="uh">提示:' + Z(u.h) + '</div>' +
        '<div class="tb" style="margin-bottom:0"><button class="btn" type="button" data-act="reveal" aria-expanded="false">' + IC('mic') + '<span>說好了,看答案</span></button></div>' +
        '<div class="ua" hidden><div class="eg-row"><div class="jv">' + H(u.a) + '</div>' + sayBtn(u.a) + '</div><div class="zh">' + Z(u.z) + '</div>' +
        (u.alt || []).map(function (a) {
          return '<div class="alt"><div class="altl">也可以這樣說</div><div class="eg-row" style="display:flex;gap:8px;align-items:flex-start"><div class="jv" style="flex:1;min-width:0">' + H(a[0]) + '</div>' + sayBtn(a[0], true) + '</div><div class="zh">' + Z(a[1]) + '</div></div>';
        }).join('') + '</div></section>';
    }).join('');
    return '<h2>' + IC('mic') + '換你說說看</h2><p class="lead">生活情境運用:先看情境,用剛學的句型把日文<b>說出聲</b>,再點「看答案」聽標準念法。想知道別人聽不聽得懂,用「說說看打分」。</p>' +
      '<div class="tb"><button class="btn" type="button" data-act="voice" data-set="use">' + IC('mic') + '<span>說說看打分</span></button></div>' +
      list + extrasAt('use') + nextBtn('notes');
  }
  function paneNotes() {
    var list = (L.notes || []).map(function (n, i) {
      return '<section class="card ncard"><h4><span class="nn">' + (i + 1) + '</span><span>' + Z(n.t) + '</span></h4><p>' + R(n.b) + '</p>' +
        (n.eg || []).map(function (e) { return egLine(e); }).join('') +
        (n.src ? '<div class="src">出處:<a href="' + esc(n.src[1]) + '" target="_blank" rel="noopener">' + Z(n.src[0]) + '</a></div>' : '') + '</section>';
    }).join('');
    return '<h2>' + IC('bulb') + '冷知識</h2>' + (L.nt ? '<p class="lead">' + Z(L.nt) + '</p>' : '') + list + extrasAt('notes') + nextBtn('quiz');
  }

  /* ---- 測驗 ---- */
  var QLIST = L.quiz.map(function (q) { return BANK.get('q:' + L.id + ':' + q.id); }).filter(Boolean), QWRONG = [];
  function quizIntro() {
    var p = JP.prog(L.id);
    return '<section class="card" style="text-align:center"><p class="qq" style="margin-top:4px">' + L.quiz.length + ' 題 · 大約 3 分鐘</p>' +
      '<p class="muted" style="margin:0 0 10px;font-size:.88rem">聽音選字、情境選擇、填空、排序。做完就在御朱印帳蓋一個「' + Z(L.stamp) + '」章!</p>' +
      (p.best != null ? '<p class="muted" style="font-size:.85rem;margin:0 0 8px">最高分 ' + p.best + ' / ' + (p.tot || L.quiz.length) + '</p>' : '') +
      (p.stamp && window.ART ? '<div class="qres" style="padding:0"><div class="stamp-box">' + ART.stamp(L.stamp, p.stamp) + '</div></div>' : '') +
      '<button class="btn pri" type="button" data-act="qstart">' + IC('play') + '<span>' + (p.best != null ? '再測一次' : '開始測驗') + '</span></button></section>';
  }
  function paneQuiz() { return '<h2>' + IC('clipboard') + '測驗</h2><div id="quizBox">' + quizIntro() + '</div>'; }
  function quizStart(onlyWrong) {
    var redo = onlyWrong && QWRONG.length > 0;
    QZ.run($('#quizBox'), { list: redo ? QWRONG : QLIST, onEnd: function (r) { quizEnd(r, redo); } });
  }
  function quizEnd(r, redo) {
    var n = r.total, s = r.score, first = !JP.prog(L.id).stamp;
    QWRONG = r.wrong;
    var p = JP.progSet(L.id, function (p) {
      if (!redo) { p.best = Math.max(p.best || 0, s); p.tot = n; }
      p.last = Date.now(); if (!p.stamp) p.stamp = JP.today();
      p.s = p.s || {}; p.s.quiz = p.s.quiz || Date.now();
    });
    var msg = s === n ? '全對!太厲害了!' : s >= n * 0.8 ? '很棒!' + (L.win || '這一課難不倒你了。') : s >= n * 0.6 ? '不錯喔!錯的題目再看一下解說。' : '再練一次會更好,可以先回去看句型和對話。';
    var st = window.ART ? ART.stamp(L.stamp, p.stamp) : '';
    if (first) st = st.replace('class="stamp"', 'class="stamp new"');
    $('#quizBox').innerHTML = '<section class="card qres"><div class="big">' + s + ' / ' + n + '</div><div class="msg">' + Z(msg) + '</div>' +
      '<div class="stamp-box">' + st + '</div>' +
      (first ? '<p class="muted" style="margin:0">第一次完成,御朱印帳蓋章了!</p>' : '') +
      (r.wrong.length ? '<p class="muted" style="margin:0;font-size:.86rem">答錯的 ' + r.wrong.length + ' 題放進錯題本,明天會再考你一次。</p>' : '') +
      '<div class="acts">' + (r.wrong.length ? '<button class="btn pri" type="button" data-act="qwrong">' + IC('refresh') + '<span>錯的 ' + r.wrong.length + ' 題再練一次</span></button>' : '') +
      '<button class="btn" type="button" data-act="qstart">' + IC('refresh') + '<span>全部重新測驗</span></button>' + roleBtn(!r.wrong.length) + '<a class="btn" href="日文.html">回日文首頁</a></div></section>';
  }

  /* ---- 開口練習的句子(跟讀、打分) ---- */
  function voiceItems(set, pane) {
    var out = [];
    if (set === 'words') $$('.wcard', pane).forEach(function (c) { var w = L.words[+c.getAttribute('data-i')], t = JP.parse(w.w)[0]; out.push({ j: w.w, z: BANK.gloss(t.k), el: c }); out.push({ j: w.eg, z: w.z }); });
    if (set === 'pats') $$('.pcard', pane).forEach(function (c, i) { (L.pats[i].eg || []).forEach(function (e, n) { if (e[0].indexOf('→') < 0) out.push({ j: e[0], z: e[1], el: n ? null : c }); else out.push({ j: e[0].split('→')[1], z: e[1].split('→').pop().replace(/^\s*你:/, ''), el: n ? null : c }); }); });
    if (set === 'dlg') $$('.dl', pane).forEach(function (c) { var d = L.dlg[+c.getAttribute('data-i')]; out.push({ j: d.j, z: d.z, el: c, pitch: PITCH[d.w] || 1, voice: VOICE_OF[d.w] || 0 }); });
    if (set === 'use') $$('.ucard', pane).forEach(function (c, i) { var u = L.use[i]; out.push({ j: u.a, z: u.z, cue: u.s, alt: (u.alt || []).map(function (a) { return a[0]; }), el: c }); });
    return out;
  }

  /* ---- 組畫面 ---- */
  var RENDER = { goal: paneGoal, words: paneWords, pats: panePats, dlg: paneDlg, use: paneUse, notes: paneNotes, quiz: paneQuiz };
  var tabs = $('#tabs');
  tabs.innerHTML = TABS.map(function (t) { return '<button type="button" role="tab" data-tab="' + t[0] + '" aria-controls="p-' + t[0] + '">' + t[1] + '</button>'; }).join('');
  main.innerHTML = TABS.map(function (t) { return '<section class="pane" id="p-' + t[0] + '" role="tabpanel" hidden>' + RENDER[t[0]]() + '</section>'; }).join('');
  var cur = '';
  function show(tab, scroll) {
    if (!RENDER[tab]) tab = 'goal';
    if (tab === cur) return;
    cur = tab;
    stopPlay(); JP.closePop();
    $$('button', tabs).forEach(function (b) { var on = b.getAttribute('data-tab') === tab; b.classList.toggle('on', on); b.setAttribute('aria-selected', on ? 'true' : 'false'); });
    $$('.pane', main).forEach(function (p) { p.hidden = p.id !== 'p-' + tab; });
    try { history.replaceState(null, '', '#' + tab); } catch (e) {}
    JP.progSet(L.id, function (p) { p.s = p.s || {}; if (!p.s[tab]) p.s[tab] = Date.now(); });
    if (scroll) UI.top();
  }
  tabs.addEventListener('click', function (ev) { var b = ev.target.closest('[data-tab]'); if (b) show(b.getAttribute('data-tab'), true); });
  main.addEventListener('click', function (ev) {
    var t = ev.target;
    var go = t.closest('[data-go]');
    if (go) { show(go.getAttribute('data-go'), true); return; }
    var a = t.closest('[data-act]');
    if (!a) return;
    var act = a.getAttribute('data-act'), pane = a.closest('.pane');
    if (act === 'hz' || act === 'hj') { UI.mask(a, pane); return; }
    if (act === 'voice') { UI.voice(voiceItems(a.getAttribute('data-set'), pane)); return; }
    if (act === 'playwords') {
      if (UI.playing(a)) { stopPlay(); return; }
      playSeq(a, $$('.wcard', pane).map(function (c) { var w = L.words[+c.getAttribute('data-i')]; return { el: c, text: JP.plain(w.w) }; }));
      return;
    }
    if (act === 'playdlg') {
      if (UI.playing(a)) { stopPlay(); return; }
      playSeq(a, $$('.dl', pane).map(function (c) { var d = L.dlg[+c.getAttribute('data-i')]; return { el: c, text: JP.plain(d.j), pitch: PITCH[d.w] || 1, voice: VOICE_OF[d.w] || 0 }; }));
      return;
    }
    if (act === 'reveal') {
      var box = a.closest('.ucard').querySelector('.ua'), open = box.hidden;
      box.hidden = !open;
      a.setAttribute('aria-expanded', open ? 'true' : 'false');
      a.innerHTML = IC(open ? 'eyeoff' : 'mic') + '<span>' + (open ? '收起答案' : '說好了,看答案') + '</span>';
      if (open) { var sb = box.querySelector('.say'); if (sb) JP.say(sb.getAttribute('data-say')); }
      return;
    }
    if (act === 'qstart') { quizStart(false); return; }
    if (act === 'qwrong') { quizStart(true); return; }
  });
  /* 同一頁只換 #段落(例如按瀏覽器的上一頁、或從別處貼網址)也要跟著切換 */
  window.addEventListener('hashchange', function () { show((location.hash || '').slice(1), false); });
  show((location.hash || '').slice(1), false);
})();
