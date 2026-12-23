/* jp_lesson.js — 日文情境課頁面(日文課.html?id=課程代號)· v1(2026-12-21)
   ------------------------------------------------------------------
   七段(頁首下方的分段按鈕切換,網址 #段落 記住):
     目標 → 單字 → 句型 → 對話 → 運用(換你說說看)→ 冷知識 → 測驗
   圖解 / 表格 / 比較(lesson.extras)依 at 放在相關段落的最後(目標放在「怎麼用」前面)。
   按鈕列(區塊自己的,不做浮動按鈕):全部念一次、連續播放、遮住中文、遮住日文、看答案
   進度:JP.progSet(課, p) → p.s[段] 第一次看的時間、p.best 測驗最高分、p.tot 題數、p.stamp 蓋章日期
   相依:jp_dict.js、jp_core.js(JP)、jp_lessons.js、icons.js、art.js */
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
  document.title = '第 ' + L.no + ' 課 ' + L.t + ' · 日文';
  document.body.setAttribute('data-lc', L.c || 'green');
  $('#hTitle').innerHTML = '第 ' + L.no + ' 課 ' + Z(L.t) + ' <span class="h1jp" lang="ja">' + Z(L.jp) + '</span>';
  $('#hSub').innerHTML = '<span class="chip">' + Z(L.lv) + '</span> ' + (L.cat || []).map(function (c) { return '<span class="chip gray">' + Z(c) + '</span>'; }).join(' ') + ' ' + Z(L.goal);

  var TABS = [['goal', '目標'], ['words', '單字'], ['pats', '句型'], ['dlg', '對話'], ['use', '運用'], ['notes', '冷知識'], ['quiz', '測驗']];
  function tabName(t) { for (var i = 0; i < TABS.length; i++) if (TABS[i][0] === t) return TABS[i][1]; return ''; }
  var PITCH = { clerk: 1.12, natsu: 1.25, haru: 0.9 }, VOICE = { clerk: 1, natsu: 0, haru: 1 };

  /* ---- 小零件 ---- */
  function sayBtn(m, sm, extra) {
    return '<button class="say' + (sm ? ' sm' : '') + '" type="button" data-say="' + esc(JP.plain(m)) + '"' + (extra || '') + ' aria-label="念這句">' + IC('speaker') + '</button>';
  }
  function chip(t, gray) { return '<span class="chip' + (gray ? ' gray' : '') + '">' + Z(t) + '</span>'; }
  function nextBtn(t) { return '<div class="next"><button class="btn pri" type="button" data-go="' + t + '">下一段:' + Z(tabName(t)) + IC('arrow') + '</button></div>'; }
  function egLine(e, ng) {
    if (ng) return '<div class="egline ng"><div class="eg-row"><span class="egb no">反例</span><div class="jv">' + H(e[0], { noRo: true }) + '</div></div><div class="ngx">' + Z(e[1]) + '</div></div>';
    return '<div class="egline"><div class="eg-row"><span class="egb">例</span><div class="jv">' + H(e[0]) + '</div>' + sayBtn(e[0], true) + '</div><div class="zh">' + Z(e[1]) + '</div></div>';
  }
  function tipBox(title, text) { return '<div class="tipbox"><span class="tav">' + FACE('fuku') + '</span><div><div class="tt">' + Z(title) + '</div><p>' + R(text) + '</p></div></div>'; }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }

  /* ---- 圖解 / 表格 / 比較 ---- */
  var TAG = { '圖解': ['diag', 'flow'], '表格': ['table', 'table'], '比較': ['cmp', 'compare'] };
  function tagHtml(k) { var m = TAG[k] || TAG['圖解']; return '<span class="tag ' + m[0] + '">' + IC(m[1]) + Z(k) + '</span>'; }
  function flowHtml(x) {
    return '<ol class="flow">' + x.steps.map(function (s) {
      return '<li><div class="fq"><div class="fqb"><div class="fwho">' + Z(x.who || '對方') + '</div><div class="jv">' + H(s.c) + '</div><div class="zh">' + Z(s.cz) + '</div></div>' + sayBtn(s.c, true, ' data-pitch="' + PITCH.clerk + '"') + '</div>' +
        '<div class="fa">' + (s.a || []).map(function (a) {
          if (!a.j) return '<span class="fan no-l">' + Z(a.z || '') + '</span>';
          return '<span class="fan">' + (a.l ? '<span class="fl">' + Z(a.l) + '</span>' : '') + (a.z ? '<span class="muted" style="font-size:.8rem">' + Z(a.z) + '</span>' : '') +
            '<span class="jv">' + H(a.j) + '</span>' + sayBtn(a.j, true) + '</span>';
        }).join('') + '</div></li>';
    }).join('') + '</ol>';
  }
  function tableHtml(x) {
    var jc = x.jc || [], kc = x.kc || [], hl = {};
    (x.hl || []).forEach(function (p) { hl[p[0] + ',' + p[1]] = 1; });
    var head = '<tr>' + x.head.map(function (h) { return '<th>' + Z(h) + '</th>'; }).join('') + (x.say != null ? '<th><span class="sr">念</span></th>' : '') + '</tr>';
    var rows = x.rows.map(function (r, ri) {
      return '<tr>' + r.map(function (c, ci) {
        var cls = [], attr = '', inner;
        if (hl[ri + ',' + ci]) cls.push('hl');
        if (jc.indexOf(ci) >= 0) inner = '<span class="jv">' + H(c, { noRo: true }) + '</span>';
        else if (kc.indexOf(ci) >= 0) { cls.push('k'); attr = ' data-say="' + esc(c) + '" lang="ja"'; inner = Z(c); }
        else if (x.rich) inner = R(c);
        else { if (/^[\d,]+$/.test(c)) cls.push('num'); inner = Z(c); }
        return '<td' + (cls.length ? ' class="' + cls.join(' ') + '"' : '') + attr + '>' + inner + '</td>';
      }).join('') + (x.say != null ? '<td><button class="say sm" type="button" data-say="' + esc(r[x.say]) + '" aria-label="念">' + IC('speaker') + '</button></td>' : '') + '</tr>';
    }).join('');
    return '<div class="tbl-wrap"><table class="tbl"><thead>' + head + '</thead><tbody>' + rows + '</tbody></table></div>' +
      (kc.length ? '<p class="xnote" style="margin-top:4px">點假名就會念。</p>' : '');
  }
  function ladderHtml(x) {
    var n = x.rows.length;
    return '<ol class="ladder">' + x.rows.map(function (r, i) {
      var bars = ''; for (var k = 0; k < n; k++) bars += '<i' + (k > i ? ' class="off"' : '') + '></i>';
      return '<li><div class="lj"><span class="jv">' + H(r[0]) + '</span>' + sayBtn(r[0], true) + '</div><div class="ld">' + Z(r[1]) + '</div>' +
        '<div class="lvl" role="img" aria-label="程度 ' + (i + 1) + ' / ' + n + '">' + bars + '</div></li>';
    }).join('') + '</ol><div class="ladder-ax"><span>色條越多 = ' + Z(x.ax || '程度越高') + '</span></div>';
  }
  function vsHtml(x) {
    return '<div class="vs">' + x.items.map(function (it) {
      return '<div class="vi ' + (it.ok ? 'ok' : 'no') + '"><div class="vm">' + Z(it.m || (it.ok ? '✓ 這樣說' : '✗ 意思不一樣')) + '</div>' +
        '<div class="eg-row" style="display:flex;gap:8px;align-items:flex-start"><span class="jv" style="flex:1;min-width:0">' + H(it.j) + '</span>' + sayBtn(it.j, true) + '</div>' +
        '<div class="zh">' + Z(it.z) + '</div><div class="vd">' + Z(it.d) + '</div></div>';
    }).join('') + '</div>';
  }
  function extraHtml(x) {
    var body = x.ty === 'flow' ? flowHtml(x) : x.ty === 'table' ? tableHtml(x) : x.ty === 'ladder' ? ladderHtml(x) : x.ty === 'vs' ? vsHtml(x) : '';
    return '<section class="card xcard"><div class="xh">' + tagHtml(x.k) + '<h3>' + Z(x.t) + '</h3></div>' + body + (x.note ? '<p class="xnote">' + R(x.note) + '</p>' : '') + '</section>';
  }
  function extrasAt(at) { return (L.extras || []).filter(function (x) { return x.at === at; }).map(extraHtml).join(''); }
  function countK(k) { return (L.extras || []).filter(function (x) { return x.k === k; }).length; }

  /* ---- 各段 ---- */
  function paneGoal() {
    var cast = ['natsu', 'haru', 'fuku'].map(function (w) {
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
        '<div class="wm zh">' + Z(e.m || '') + '</div>' +
        '<div class="wmeta">' + (e.p ? chip(e.p, true) : '') + (e.lv ? chip('約 ' + e.lv) : '') + '</div>' +
        '<div class="weg"><div style="flex:1;min-width:0"><div class="jv">' + H(w.eg) + '</div><div class="zh">' + Z(w.z) + '</div></div>' + sayBtn(w.eg, true) + '</div></div>';
    }).join('');
    return '<h2>' + IC('cards') + '單字</h2><p class="lead">點字就會念。先按「遮住中文」,自己猜意思再點開看。</p>' +
      '<div class="tb"><button class="btn" type="button" data-act="playwords">' + IC('play') + '<span>全部念一次</span></button>' +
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
        (p.tip ? tipBox('ふく先生的技巧', p.tip) : '') + '</section>';
    }).join('');
    return '<h2>' + IC('book') + '句型</h2><p class="lead">先看公式(虛線框是要換的地方),再看「例」;紅色「反例」是常見的錯誤說法。</p>' +
      list + extrasAt('pats') + nextBtn('dlg');
  }
  function paneDlg() {
    var lines = L.dlg.map(function (d, i) {
      if (d.w === 'nar') return '<p class="dn">' + Z(d.z) + '</p>';
      if (d.w === 'fuku') return tipBox('ふく先生', d.t);
      var who = WHO[d.w] || { n: d.w };
      return '<div class="dl' + (d.w === 'natsu' ? ' me' : '') + '" data-i="' + i + '" data-w="' + esc(d.w) + '"><span class="av">' + FACE(d.w) + '</span>' +
        '<div class="dbub"><div class="dname">' + Z(who.n) + '</div><div class="jv">' + H(d.j) + '</div><div class="zh">' + Z(d.z) + '</div></div>' +
        sayBtn(d.j, true, ' data-pitch="' + (PITCH[d.w] || 1) + '" data-voice="' + (VOICE[d.w] || 0) + '"') + '</div>';
    }).join('');
    return '<h2>' + IC('chat') + '對話</h2><p class="lead">' + (L.dt ? Z(L.dt) + '。' : '') + '按「連續播放」聽整段;「遮住日文」練聽力。</p>' +
      '<div class="tb"><button class="btn" type="button" data-act="playdlg">' + IC('play') + '<span>連續播放</span></button>' +
      '<button class="btn" type="button" data-act="hj" aria-pressed="false">' + IC('eyeoff') + '<span>遮住日文</span></button>' +
      '<button class="btn" type="button" data-act="hz" aria-pressed="false">' + IC('eyeoff') + '<span>遮住中文</span></button></div>' +
      '<div class="dlg">' + lines + '</div>' + extrasAt('dlg') + nextBtn('use');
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
    return '<h2>' + IC('mic') + '換你說說看</h2><p class="lead">生活情境運用:先看情境,用剛學的句型把日文<b>說出聲</b>,再點「看答案」聽標準念法。</p>' +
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
  var Q = { i: 0, score: 0, wrong: [], list: [], retry: false, done: false };
  var FUKU_OK = ['〔すごい !〕好厲害!', '喵~完全正確!', '招財貓幫你招來好運!', '這題難不倒你!'];
  var FUKU_NG = ['〔ドンマイ !〕錯一次就記住了。', '差一點點!看一下解說喵。', '沒關係,再來一次就會了!'];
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
    var w = Q.wrong.slice();
    Q.list = onlyWrong && w.length ? w : L.quiz.map(function (_, i) { return i; });
    Q.i = 0; Q.score = 0; Q.wrong = []; Q.retry = !!onlyWrong; Q.done = false;
    quizShow();
  }
  function quizShow() {
    var box = $('#quizBox'), qi = Q.list[Q.i], q = L.quiz[qi], n = Q.list.length;
    var noRt = !!(q.noRt || q.ty === 'listen');
    var html = '<div class="qhead"><div class="qbar"><i style="width:' + Math.round(Q.i / n * 100) + '%"></i></div><span class="qnum">' + (Q.i + 1) + ' / ' + n + '</span></div>' +
      '<section class="card"><div class="qq">' + R(q.q, { noRt: noRt, noTap: true }) + '</div>';
    if (q.ty === 'listen') html += '<div class="qlisten"><button class="btn pri" type="button" data-act="qsay">' + IC('speaker') + '<span>播放</span></button></div>';
    if (q.ty === 'order') {
      var ord = q.parts.map(function (_, i) { return i; }), sh;
      do { sh = shuffle(ord); } while (q.parts.length > 1 && sh.join() === ord.join());
      html += '<div class="qorder"><div class="qslot" id="qslot"></div><div class="qpool" id="qpool">' +
        sh.map(function (pi) { return '<button class="qchip" type="button" data-pi="' + pi + '"><span class="jv">' + H(q.parts[pi], { noTap: true, noRo: true }) + '</span></button>'; }).join('') +
        '</div><div class="tb"><button class="btn pri" type="button" data-act="qcheck" disabled>確定</button><button class="btn" type="button" data-act="qreset">重排</button></div></div>';
    } else {
      html += '<div class="qopts">' + shuffle(q.o.map(function (_, i) { return i; })).map(function (oi) {
        var label = q.zh ? '<span>' + Z(q.o[oi]) + '</span>' : '<span class="jv">' + H(q.o[oi], { noTap: true, noRt: noRt, noRo: true }) + '</span>';
        return '<button class="qopt" type="button" data-oi="' + oi + '"><span class="mk" aria-hidden="true"></span>' + label + (q.oz ? '<span class="oz">' + Z(q.oz[oi]) + '</span>' : '') + '</button>';
      }).join('') + '</div>';
    }
    html += '<div id="qfb" aria-live="polite"></div></section>';
    box.innerHTML = html;
    if (q.ty === 'listen') setTimeout(function () { JP.say(q.say); }, 300);
  }
  function quizFeedback(ok, q, extra) {
    if (ok) Q.score++; else Q.wrong.push(Q.list[Q.i]);
    var lines = ok ? FUKU_OK : FUKU_NG, line = lines[Math.floor(Math.random() * lines.length)];
    var last = Q.i + 1 >= Q.list.length;
    $('#qfb').innerHTML = '<div class="qfb ' + (ok ? 'ok' : 'no') + '"><span class="tav av">' + FACE('fuku') + '</span><div style="flex:1;min-width:0">' +
      '<div class="qr">' + (ok ? '答對了!' : '答錯了') + ' <span class="muted" style="font-weight:600;font-size:.84rem">' + R(line) + '</span></div>' +
      (extra || '') + '<p>' + R(q.ex || '') + '</p>' +
      '<div class="tb" style="margin-bottom:0"><button class="btn pri" type="button" data-act="qnext">' + (last ? '看結果' : '下一題') + IC('arrow') + '</button></div></div></div>';
    var fb = $('#qfb');
    if (fb && fb.getBoundingClientRect().bottom > window.innerHeight) fb.scrollIntoView({ block: 'end', behavior: 'smooth' });
  }
  function quizEnd() {
    var n = Q.list.length, s = Q.score, first = !JP.prog(L.id).stamp;
    var p = JP.progSet(L.id, function (p) {
      if (!Q.retry) { p.best = Math.max(p.best || 0, s); p.tot = n; }
      p.last = Date.now(); if (!p.stamp) p.stamp = JP.today();
      p.s = p.s || {}; p.s.quiz = p.s.quiz || Date.now();
    });
    var msg = s === n ? '全對!太厲害了!' : s >= n * 0.8 ? '很棒!' + (L.win || '這一課難不倒你了。') : s >= n * 0.6 ? '不錯喔!錯的題目再看一下解說。' : '再練一次會更好,可以先回去看句型和對話。';
    var st = window.ART ? ART.stamp(L.stamp, p.stamp) : '';
    if (first) st = st.replace('class="stamp"', 'class="stamp new"');
    $('#quizBox').innerHTML = '<section class="card qres"><div class="big">' + s + ' / ' + n + '</div><div class="msg">' + Z(msg) + '</div>' +
      '<div class="stamp-box">' + st + '</div>' +
      (first ? '<p class="muted" style="margin:0">第一次完成!御朱印帳蓋了一個「' + Z(L.stamp) + '」章。</p>' : '') +
      '<div class="acts">' + (Q.wrong.length ? '<button class="btn pri" type="button" data-act="qwrong">' + IC('refresh') + '<span>錯的 ' + Q.wrong.length + ' 題再練一次</span></button>' : '') +
      '<button class="btn" type="button" data-act="qstart">' + IC('refresh') + '<span>全部重新測驗</span></button><a class="btn" href="日文.html">回日文首頁</a></div></section>';
    Q.done = true;
  }
  function quizClick(t) {
    var q = L.quiz[Q.list[Q.i]];
    var opt = t.closest('.qopt');
    if (opt && !opt.disabled) {
      var oi = +opt.getAttribute('data-oi'), ok = oi === q.a;
      $$('.qopt', $('#quizBox')).forEach(function (b) {
        b.disabled = true;
        var bi = +b.getAttribute('data-oi');
        if (bi === q.a) { b.classList.add('ok'); b.querySelector('.mk').textContent = '✓'; }
        else if (b === opt) { b.classList.add('no'); b.querySelector('.mk').textContent = '✗'; }
      });
      quizFeedback(ok, q);
      return true;
    }
    var ch = t.closest('.qchip');
    if (ch && !ch.disabled) {
      var slot = $('#qslot'), pool = $('#qpool');
      if (ch.parentNode === pool) slot.appendChild(ch); else pool.appendChild(ch);
      $('[data-act="qcheck"]', $('#quizBox')).disabled = pool.children.length > 0;
      return true;
    }
    return false;
  }

  /* ---- 連續播放(全部念一次、對話連續播放) ---- */
  var PLAY = null;
  function setPlayBtn(btn, on) {
    if (!btn) return;
    if (!btn.getAttribute('data-lbl')) btn.setAttribute('data-lbl', btn.querySelector('span').textContent);
    btn.innerHTML = IC(on ? 'stop' : 'play') + '<span>' + (on ? '停止' : btn.getAttribute('data-lbl')) + '</span>';
    btn.classList.toggle('on', on);
  }
  function stopPlay() {
    if (PLAY) { PLAY.stop = true; clearTimeout(PLAY.t); setPlayBtn(PLAY.btn, false); PLAY = null; }
    $$('.playing').forEach(function (x) { x.classList.remove('playing'); });
    JP.stop();
  }
  function inView(el) {
    var r = el.getBoundingClientRect(), bar = $('#tabbar'), top = bar ? bar.getBoundingClientRect().bottom : 0;
    if (r.top < top + 4 || r.bottom > window.innerHeight - 8) el.scrollIntoView({ block: 'center', behavior: 'smooth' });
  }
  function playSeq(btn, items) {
    stopPlay();
    if (!items.length) return;
    var st = PLAY = { stop: false, btn: btn, t: 0 }, i = 0;
    setPlayBtn(btn, true);
    function step() {
      if (st.stop) return;
      $$('.playing').forEach(function (x) { x.classList.remove('playing'); });
      if (i >= items.length) { setPlayBtn(btn, false); PLAY = null; return; }
      var it = items[i++], moved = false;
      it.el.classList.add('playing'); inView(it.el);
      function next() { if (moved || st.stop) return; moved = true; clearTimeout(st.t); st.t = setTimeout(step, 450); }
      var ok = JP.say(it.text, { pitch: it.pitch, voice: it.voice, onend: next });
      /* 保險:有些手機不會通知「念完了」,就依句子長度估計時間再往下 */
      st.t = setTimeout(next, ok ? Math.max(1800, it.text.length * 300 / JP.rate()) + 1200 : 700);
    }
    step();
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
    if (scroll) { var bar = $('#tabbar'), y = bar.getBoundingClientRect().top + window.scrollY; if (window.scrollY > y) window.scrollTo(0, y); }
  }
  tabs.addEventListener('click', function (ev) { var b = ev.target.closest('[data-tab]'); if (b) show(b.getAttribute('data-tab'), true); });
  main.addEventListener('click', function (ev) {
    var t = ev.target;
    /* 連續播放中點了某個字或喇叭:先停掉連續播放,不然馬上被下一句打斷(遮住日文時點一下是偷看,不停) */
    var hidj = t.closest('.hj .jv');
    if (PLAY && !(hidj && !hidj.classList.contains('peek')) && !t.closest('.hz .zh') && t.closest('.jw,[data-say]')) stopPlay();
    var go = t.closest('[data-go]');
    if (go) { show(go.getAttribute('data-go'), true); return; }
    if ($('#quizBox') && $('#quizBox').contains(t) && quizClick(t)) return;
    var a = t.closest('[data-act]');
    if (!a) return;
    var act = a.getAttribute('data-act'), pane = a.closest('.pane');
    if (act === 'hz' || act === 'hj') {
      var on = pane.classList.toggle(act);
      a.classList.toggle('on', on); a.setAttribute('aria-pressed', on ? 'true' : 'false');
      $$(act === 'hz' ? '.zh.peek' : '.jv.peek', pane).forEach(function (x) { x.classList.remove('peek'); });
      return;
    }
    if (act === 'playwords') {
      if (PLAY && PLAY.btn === a) { stopPlay(); return; }
      playSeq(a, $$('.wcard', pane).map(function (c) { var w = L.words[+c.getAttribute('data-i')]; return { el: c, text: JP.plain(w.w) }; }));
      return;
    }
    if (act === 'playdlg') {
      if (PLAY && PLAY.btn === a) { stopPlay(); return; }
      playSeq(a, $$('.dl', pane).map(function (c) { var d = L.dlg[+c.getAttribute('data-i')]; return { el: c, text: JP.plain(d.j), pitch: PITCH[d.w] || 1, voice: VOICE[d.w] || 0 }; }));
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
    if (act === 'qsay') { JP.say(L.quiz[Q.list[Q.i]].say); return; }
    if (act === 'qreset') { var pool = $('#qpool'); $$('.qchip', $('#qslot')).forEach(function (c) { pool.appendChild(c); }); $('[data-act="qcheck"]').disabled = true; return; }
    if (act === 'qcheck') {
      var q = L.quiz[Q.list[Q.i]], got = $$('.qchip', $('#qslot')).map(function (c) { return +c.getAttribute('data-pi'); });
      var ok = got.join() === q.parts.map(function (_, i) { return i; }).join();
      $('#qslot').classList.add(ok ? 'ok' : 'no');
      $$('.qchip', $('#quizBox')).forEach(function (c) { c.disabled = true; });
      a.disabled = true; $('[data-act="qreset"]').disabled = true;
      quizFeedback(ok, q, ok ? '' : '<p style="margin:4px 0 0">正確順序:<span class="jv">' + H(q.parts.join(' ')) + '</span></p>');
      return;
    }
    if (act === 'qnext') { Q.i++; if (Q.i >= Q.list.length) quizEnd(); else quizShow(); var qb = $('#quizBox'); if (qb.getBoundingClientRect().top < 0) qb.scrollIntoView({ block: 'start' }); return; }
  });
  document.addEventListener('visibilitychange', function () { if (document.hidden) stopPlay(); });
  window.addEventListener('pagehide', stopPlay);
  /* 同一頁只換 #段落(例如按瀏覽器的上一頁、或從別處貼網址)也要跟著切換 */
  window.addEventListener('hashchange', function () { show((location.hash || '').slice(1), false); });
  show((location.hash || '').slice(1), false);
})();
