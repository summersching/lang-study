/* pg_kanji.js — 日文漢字.html:漢字小卡 · v1(2026-12-24)
   ------------------------------------------------------------------
   漢字卡:照分組排成一格一格,點一格打開小卡(音讀、訓讀都能點來聽,部件、記法、台灣寫法、例詞),可以上一個 / 下一個。?k=字 直接打開那一張。
   和台灣比較:寫法不一樣的對照表(自動從 jp_kanji.js 的 o 產生)、寫法一樣但意思不一樣的詞(FAKE)。
   音讀・訓讀:怎麼猜念法(圖解、表格、例、反例)。
   測驗:漢字詞選讀音,一次 10 題,答錯的進錯題本。
   資料在 jp_kanji.js;例詞自動從詞庫 jp_dict.js 找。 */
(function () {
  'use strict';
  var Z = JP.zh, R = JP.rich, H = JP.html, esc = JP.esc, IC = UI.IC, main = document.getElementById('main'), RUN = null, cur = '', G = 'all';
  var ALL = Object.keys(JPKANJI), GS = [['all', '全部']].concat(JPKANJI_G);
  function list() { return ALL.filter(function (k) { return G === 'all' || JPKANJI[k].g === G; }); }
  function halt() { if (RUN) { RUN.stop(); RUN = null; } UI.stop(); JP.closePop(); }
  function short(m) { return m.split(/[;、]/)[0]; }

  /* 有這個字的詞:學過的課程、日記裡的排前面,短的排前面 */
  function wordsOf(c) {
    var D = JP.dict(), mine = {}; BANK.words().forEach(function (w) { mine[w.k] = 1; });
    return Object.keys(D).filter(function (k) { return JP.base(k).indexOf(c) >= 0 && !/慣用說法/.test(D[k].p || '') && !/[0-9]/.test(k); })
      .sort(function (a, b) { return (mine[b] || 0) - (mine[a] || 0) || JP.base(a).length - JP.base(b).length; }).slice(0, 5);
  }
  function rd(r, on) {   /* 讀音:點了會念;「.」後面是送假名 */
    var a = r.split('.');
    return '<button class="jrd' + (on ? ' on' : '') + '" type="button" data-say="' + esc(r.replace('.', '')) + '" lang="ja"><b>' + a[0] + '</b>' + (a[1] || '') + '</button>';
  }

  /* ---- 漢字卡 ---- */
  function paneCards() {
    halt();
    main.innerHTML = '<div class="tb"><div class="segc" id="kg" role="tablist" aria-label="分組"></div></div><p class="lead">點一格看念法。有 <b class="kne">≠</b> 的,寫法和台灣不同。</p>' +
      '<div class="jgrid">' + list().map(function (k) { var x = JPKANJI[k]; return '<button class="jcell" type="button" data-kj="' + k + '"><b lang="ja">' + k + '</b><span>' + Z(short(x.m)) + '</span>' + (x.o ? '<i class="kne">≠</i>' : '') + '</button>'; }).join('') + '</div>';
    UI.seg(document.getElementById('kg'), GS, G, function (v) { G = v; paneCards(); });
  }
  function open(k) {
    var x = JPKANJI[k], L = list(); if (L.indexOf(k) < 0) { G = 'all'; L = ALL; }
    var at = L.indexOf(k), pv = L[(at + L.length - 1) % L.length], nx = L[(at + 1) % L.length], ws = wordsOf(k);
    var el = JP.sheet({ title: '漢字小卡', onclose: function () { UI.stop(); }, html:
      '<div class="kjh"><div class="kjb" lang="ja">' + k + '</div><div class="kjm"><b>' + Z(x.m) + '</b>' + (x.o ? '<span>台灣寫 <b class="kjo">' + x.o + '</b></span>' : '<span>寫法和台灣一樣</span>') + '</div></div>' +
      '<div class="kjr"><span class="chip">音讀</span><div>' + (x.on.length ? x.on.map(function (r) { return rd(r, true); }).join('') : '<span class="muted">(很少用)</span>') + '</div></div>' +
      '<div class="kjr"><span class="chip gray">訓讀</span><div>' + (x.kun.length ? x.kun.map(function (r) { return rd(r); }).join('') : '<span class="muted">(沒有)</span>') + '</div></div>' +
      (x.x ? '<p class="kjx">比較少用:' + x.x.map(function (r) { return '<span lang="ja">' + r.replace('.', '') + '</span>'; }).join('、') + '</p>' : '') +
      (x.p ? '<div class="kjp">' + x.p.map(function (p) { return '<span><b>' + p[0] + '</b>' + Z(p[1]) + '</span>'; }).join('<i>+</i>') + '</div>' : '') +
      UI.tip('ふく先生的記法', x.h) + (x.t ? '<p class="kjt"><span class="tag cmp">' + IC('compare') + '台日</span> ' + R(x.t) + '</p>' : '') + (x.n ? '<p class="kjt"><span class="chip gray">念法提醒</span> ' + R(x.n) + '</p>' : '') +
      (ws.length ? '<div class="sec" style="margin:14px 0 4px">用到這個字的詞</div>' + ws.map(function (w) { return '<div class="kjw"><span class="jv">' + H(JP.mk(w)) + '</span>' + UI.sayBtn(JP.mk(w), true) + '<span class="zh">' + Z(BANK.gloss(w)) + '</span></div>'; }).join('') : '') +
      '<div class="vnav"><button class="btn" type="button" data-go="' + pv + '">← ' + pv + '</button><span>' + (at + 1) + ' / ' + L.length + '</span><button class="btn" type="button" data-go="' + nx + '">' + nx + ' →</button></div>' });
    el.onclick = function (ev) { var b = ev.target.closest('[data-go]'); if (b) open(b.getAttribute('data-go')); };
  }

  /* ---- 和台灣比較 ---- */
  /* 寫法一樣(或幾乎一樣),意思不一樣:[漢字, 讀音, 日文的意思, 不是…] */
  var FAKE = [['手紙', 'てがみ', '信', '不是衛生紙'], ['勉強', 'べんきょう', '念書、學習', '不是「不情願」'], ['大丈夫', 'だいじょうぶ', '沒問題;不用了', '不是男子漢'], ['新聞', 'しんぶん', '報紙', '新聞節目是ニュース'],
    ['娘', 'むすめ', '女兒', '不是媽媽'], ['湯', 'ゆ', '熱水', '喝的湯是スープ'], ['階段', 'かいだん', '樓梯', '不是一個階段'], ['切手', 'きって', '郵票', '不會切到手'], ['無料', 'むりょう', '免費', '不是沒有料'], ['注文', 'ちゅうもん', '點餐、訂購', '不是寫註解'],
    ['怪我', 'けが', '受傷', '不是怪我'], ['大家', 'おおや', '房東', '「大家」是みんな'], ['汽車', 'きしゃ', '蒸汽火車', '開的車是くるま'], ['油断', 'ゆだん', '粗心大意', '和油沒有關係']];
  function paneTw() {
    halt(); var o = ALL.filter(function (k) { return JPKANJI[k].o; });
    main.innerHTML = '<section class="card xcard"><div class="xh">' + UI.tag('比較') + '<h3>寫法一樣,意思不一樣</h3></div><p class="lead" style="margin-top:0">台灣人最容易搞錯的詞。點漢字會念。</p><div class="tbl-wrap"><table class="tbl fk"><thead><tr><th>日文</th><th>意思</th><th>小心</th></tr></thead><tbody>' +
        FAKE.map(function (f) { return '<tr><td class="k" data-say="' + f[1] + '"><b lang="ja">' + f[0] + '</b><small lang="ja">' + f[1] + '</small></td><td><b>' + Z(f[2]) + '</b></td><td class="muted">' + Z(f[3]) + '</td></tr>'; }).join('') + '</tbody></table></div>' +
        UI.eg(['トイレットペーパー を ください 。', '請給我衛生紙。']) + UI.eg(['{手紙|てがみ} を ください 。', '在廁所這樣喊,店員會以為你要一封信。'], true) + '</section>' +
      '<section class="card xcard"><div class="xh">' + UI.tag('比較') + '<h3>寫法不一樣的字</h3></div><p class="lead" style="margin-top:0">日本用的是簡化過的寫法,很多和台灣不同。點一格看小卡。</p><div class="jtw">' +
        o.map(function (k) { return '<button type="button" data-kj="' + k + '"><span><small>日本</small><b lang="ja">' + k + '</b></span><i>≠</i><span><small>台灣</small><b' + (JPKANJI[k].o.length > 1 ? ' class="sm"' : '') + '>' + JPKANJI[k].o + '</b></span></button>'; }).join('') + '</div></section>';
  }

  /* ---- 音讀・訓讀 ---- */
  function row(j, k, z) { return '<tr><td>' + Z(j) + '</td><td><b>' + Z(k) + '</b></td><td class="jv">' + z.map(function (m) { return '<span class="kjc">' + H(m, { noRo: true }) + '</span>'; }).join('') + '</td></tr>'; }
  function paneTip() {
    halt();
    main.innerHTML = '<section class="card"><h3>' + IC('bulb') + '同一個字,為什麼有好幾種念法?</h3><p style="margin:0 0 4px">' + R('**音讀**:以前漢字從中國傳到日本時,跟著學的念法,聽起來常常有點像國語或台語。**訓讀**:日本本來就有的詞,配上意思一樣的漢字。') + '</p>' +
        '<div class="prs" style="margin:10px 0 2px"><div class="kjv"><small>音讀</small>' + rd('シャ', true) + '<span class="jv">' + H('{電車|でんしゃ}') + '</span></div><span class="vsx">↔</span><div class="kjv"><small>訓讀</small>' + rd('くるま') + '<span class="jv">' + H('{車|くるま}') + '</span></div></div></section>' +
      '<section class="card xcard"><div class="xh">' + UI.tag('表格') + '<h3>先看樣子,就能猜八成</h3></div><div class="tbl-wrap"><table class="tbl jt"><thead><tr><th>看起來</th><th>多半念</th><th>例</th></tr></thead><tbody>' +
        row('兩個以上的漢字連在一起', '音讀', ['{電車|でんしゃ}', '{現金|げんきん}', '{病院|びょういん}']) + row('漢字後面拖著平假名', '訓讀', ['{食|た}べる', '{買|か}う', '{温|あたた}める']) + row('一個漢字自己站著', '訓讀', ['{車|くるま}', '{水|みず}', '{傘|かさ}']) +
        '</tbody></table></div>' + UI.tip('例外,直接整個記', '一個字卻是音讀:〔{駅|えき}〕、〔{本|ほん}〕、〔{円|えん}〕。整個詞一種念法,拆不開:〔{今日|きょう}〕、〔{明日|あした}〕、〔{昨日|きのう}〕、〔{一人|ひとり}〕。') + '</section>' +
      '<section class="card xcard"><div class="xh">' + UI.tag('圖解') + '<h3>音讀可以從國語、台語猜</h3></div><ol class="guess">' +
        [['國語最後是 ㄢ、ㄣ', 'ん', ['{電|デン}', '{現|ゲン}', '{金|キン}', '{店|テン}'], '電 ㄉㄧㄢˋ → デン'], ['國語最後是 ㄤ、ㄥ', '拉長音', ['{明|メイ}', '{病|ビョウ}', '{湯|トウ}', '{乗|ジョウ}'], '明 ㄇㄧㄥˊ → メイ'], ['台語念起來短短的、突然停住', 'く、つ、ち、き', ['{六|ロク}', '{薬|ヤク}', '{七|シチ}', '{食|ショク}'], '台語「六」lak → ロク']].map(function (g) {
          return '<li><div class="gq">' + Z(g[0]) + '</div><div class="ga"><i>→</i> 日文多半是 <b lang="ja">' + g[1] + '</b></div><div class="gx">' + g[2].map(function (m) { var a = /\{(.)\|(.+)\}/.exec(m); return '<button class="jrd on" type="button" data-say="' + a[2] + '"><span class="gk" lang="ja">' + a[1] + '</span><b lang="ja">' + a[2] + '</b></button>'; }).join('') + '</div><p>' + Z('例:' + g[3]) + '</p></li>'; }).join('') + '</ol>' +
        UI.eg(['{病院|びょういん}', '病 ㄅㄧㄥˋ → びょう(拉長),院 ㄩㄢˋ → いん(ん 結尾)']) + UI.eg(['{電車|でんくるま}', '兩個漢字連在一起,車要用音讀しゃ:でんしゃ。'], true) + '<p class="xnote">大部分猜得中,不是每個都對。聽到新的詞,還是點一下確認。</p></section>';
  }

  /* ---- 測驗 ---- */
  function pool() { var D = JP.dict(); return Object.keys(D).filter(function (k) { return BANK.types(k).indexOf('yomi') >= 0 && JP.base(k).split('').some(function (c) { return JPKANJI[c]; }) && !/慣用|量詞/.test(D[k].p || ''); }); }
  function paneQuiz() {
    halt(); var b = ST.read('lang_jp_kana')['quiz:j'];
    main.innerHTML = '<section class="card"><div class="nds" style="margin-top:2px"><span class="pi">' + IC('kanji') + '</span><div><b>看漢字詞,選出怎麼念</b><span>' + (b ? '最高 ' + b.b + ' / 10 · 考過 ' + b.n + ' 次' : '從 ' + pool().length + ' 個詞裡面出題') + '</span></div></div><div class="tb"><button class="btn pri" type="button" data-a="go">' + IC('play') + '<span>開始 10 題</span></button></div></section>' +
      '<section class="card">' + UI.tip('ふく先生的技巧:注意這三個地方', '選項只差一點點:**有沒有兩點**(か/が)、**有沒有拉長**(しょ/しょう)、**有沒有小っ**(きて/きって)。念出來比用看的準。') + '</section>';
  }
  function startQuiz() {
    halt(); var l = BANK.shuffle(pool()).slice(0, 10).map(function (k) { return BANK.get('w:' + k, 'yomi'); });
    main.innerHTML = '<div class="steps"><ol><li class="on">漢字怎麼念</li></ol><button class="stq" type="button" data-a="quit">先到這裡</button></div><div id="stepBox"></div>';
    RUN = QZ.run(document.getElementById('stepBox'), { list: l, requeue: true, onEnd: function (r) {
      RUN = null; var K = ST.read('lang_jp_kana'), x = K['quiz:j'] || { b: 0, n: 0 }; x.b = Math.max(x.b, r.score); x.n++; K['quiz:j'] = x; ST.write('lang_jp_kana', K);
      main.innerHTML = '<section class="card qres"><div class="big">' + r.score + ' / ' + r.total + '</div><div class="msg">' + (r.score === r.total ? '全對!漢字是台灣人的強項。' : r.score >= 7 ? '很棒!看招牌沒問題了。' : '看一下「音讀・訓讀」的技巧,再來一次。') + '</div><div class="acts"><button class="btn pri" type="button" data-a="go">' + IC('refresh') + '<span>再 10 題</span></button><button class="btn" type="button" data-a="tip">' + IC('bulb') + '<span>看技巧</span></button></div></section>' +
        (r.wrong.length ? '<section class="card"><h3>' + IC('wrong') + '答錯的 ' + r.wrong.length + ' 個</h3><p class="lead" style="margin-top:0">已經排進錯題本,明天再考。</p>' + r.wrong.map(function (q) { var k = q.id.slice(2); return '<div class="kjw"><span class="jv">' + H(JP.mk(k)) + '</span>' + UI.sayBtn(JP.mk(k), true) + '<span class="zh">' + Z(BANK.gloss(k)) + '</span></div>'; }).join('') + '</section>' : '');
      UI.top(); } });
    UI.top();
  }

  var PANE = { cards: paneCards, tw: paneTw, tip: paneTip, quiz: paneQuiz };
  function show(t, scroll) { cur = PANE[t] ? t : 'cards'; paint(cur); try { history.replaceState(null, '', location.pathname + '#' + cur); } catch (e) {} PANE[cur](); if (scroll) UI.top(); }
  var paint = UI.seg(document.getElementById('tabs'), [['cards', '漢字卡'], ['tw', '和台灣比較'], ['tip', '音讀・訓讀'], ['quiz', '測驗']], 'cards', function (v) { show(v, true); });
  main.addEventListener('click', function (ev) {
    var b = ev.target.closest('[data-kj]'); if (b) { open(b.getAttribute('data-kj')); return; }
    b = ev.target.closest('[data-a]'); if (!b) return; var a = b.getAttribute('data-a');
    if (a === 'go') startQuiz(); else if (a === 'quit') { paneQuiz(); UI.top(); } else if (a === 'tip') show('tip', true);
  });
  window.addEventListener('hashchange', function () { var h = location.hash.slice(1); if (h !== cur) show(h); });
  var want = new URLSearchParams(location.search).get('k'); if (want && JPKANJI[want]) G = JPKANJI[want].g;
  show(location.hash.slice(1)); if (want && JPKANJI[want]) open(want);
})();
