/* pg_grammar.js — 日文文法.html:文法區 · v1(2026-12-25)
   ------------------------------------------------------------------
   沒有 ?p → 五個分頁(網址 #list / #conj / #joshi / #vs / #quiz):
     文法表(照章節,接著學哪一個、過關的蓋肉球)· 變化機(選一個詞、選一種形,看它怎麼變)· 助詞(總覽)· 比較(所有「哪裡不一樣」)· 測驗
     變化機可以直接指定:?w=書く&f=te#conj
   ?p=代號 → 一個文法點,整頁往下看:一句話 → 公式 → 圖解、表格、比較 → 例句、反例 → 技巧 → 生活情境 → 考考看
     上面的分段是「跳到哪一段」;考考看答錯的排進錯題本(代號 g:文法點:題目),變化題是 c:詞:形
   內容 jp_grammar.js · 圖解、公式、進度 jp_gram.js · 變化規則 jp_conj.js */
(function () {
  'use strict';
  var Z = JP.zh, R = JP.rich, H = JP.html, IC = UI.IC, main = document.getElementById('main'), tabs = document.getElementById('tabs'), bar = document.getElementById('tabbar');
  var QS = new URLSearchParams(location.search), P = GRAM.find(QS.get('p')), RUN = null, cur = '', paint;
  function $(id) { return document.getElementById(id); }
  function halt() { if (RUN) { RUN.stop(); RUN = null; } UI.stop(); JP.closePop(); }
  /* 上一個、下一個:標題長的時候在「・」後面換行,詞不從中間斷 */
  function jnav(t) { return t.replace(/・ ?/g, '・\n').split('\n').map(function (x) { return '<span class="np">' + jt(x) + '</span>'; }).join(''); }
  function jt(t) { return '<span class="jv">' + H(t, { noTap: true, noRo: true }) + '</span>'; }
  function lv(p) { return '<span class="chip gray">' + (p.lv === '入門' ? '入門' : '約 ' + p.lv) + '</span>'; }
  var SAY = ['還沒看', '看過了', '過關了'];
  function paw(s) { return '<i class="gpw s' + s + '" role="img" aria-label="' + SAY[s] + '"></i>'; }
  function tb(items) { return '<div class="tb">' + items.map(function (b) { return '<button class="btn' + (b[3] ? ' ' + b[3] : '') + '" type="button" data-act="' + b[0] + '"' + (/^h[zj]$/.test(b[0]) ? ' aria-pressed="false"' : '') + '>' + IC(b[1]) + '<span>' + Z(b[2]) + '</span></button>'; }).join('') + '</div>'; }

  /* ---- 一輪測驗(變化機、測驗分頁共用)---- */
  function run(list, back, again) {
    halt(); main.className = 'wrap running';
    main.innerHTML = '<div class="steps"><span></span><button class="stq" type="button" data-go="' + back + '">先到這裡</button></div><div id="stepBox"></div>'; UI.top();
    RUN = QZ.run($('stepBox'), { list: list, requeue: true, onEnd: function (r) {
      RUN = null; main.className = 'wrap';
      var ids = r.wrong.map(function (q) { return q.id.split(':'); }).filter(function (a) { return a[0] === 'g'; }).map(function (a) { return a[1]; }).filter(function (x, i, a) { return a.indexOf(x) === i; });
      main.innerHTML = '<section class="card qres"><div class="qrf"><span class="av">' + UI.FACE('fuku') + '</span></div><div class="big">' + r.score + ' / ' + r.total + '</div><div class="msg">' + (r.score === r.total ? '全部答對,太厲害了!' : r.score >= r.total * .7 ? '很好!剩一點點。' : '沒關係,先回去看一下說明。') + '</div>' +
        (r.wrong.length ? '<p class="muted" style="margin:4px 0 0;font-size:.88rem">答錯的已經排進錯題本,明天再考。</p>' : '') + (ids.length ? '<div class="gsee"><span class="lb">再看一次</span>' + ids.map(function (id) { return '<a href="' + GRAM.href(id) + '">' + jt(GRAM.find(id).t) + '</a>'; }).join('') + '</div>' : '') +
        '<div class="acts"><button class="btn pri" type="button" data-again="1">' + IC('refresh') + '<span>再來一輪</span></button><button class="btn" type="button" data-go="' + back + '"><span>回去</span></button></div></section>';
      main.querySelector('[data-again]').onclick = again; UI.top();
    } });
  }

  /* ================= 文法表 ================= */
  var LV = '全部';
  function paneList() {
    var d = GRAM.done(), nx = GRAM.next();
    main.innerHTML = '<section class="card gnx"><div class="gnp"><b>' + d.n + '</b><span>/ ' + d.t + ' 個文法點過關</span></div><div class="qbar"><i style="width:' + Math.max(4, Math.round(d.n / d.t * 100)) + '%"></i></div>' +
      (nx ? '<a class="gnb" href="' + GRAM.href(nx.id) + '" style="' + UI.color(nx.ch.c) + '">' + '<span class="gnt"><small>' + (d.n || GRAM.state(nx.id) ? '接著學' : '從這裡開始') + ' · 第 ' + nx.ch.no + ' 章</small><b>' + jt(nx.t) + '</b><span>' + Z(nx.zh) + '</span></span><span class="lgo2">' + IC('chevron') + '</span></a>'
        : '<p class="muted" style="margin:10px 0 0">目前的文法點全部過關了!想複習可以去「測驗」。</p>') + '</section>' +
      '<div class="gflt"><span class="lb">程度</span><div class="segc" id="lv" role="tablist" aria-label="程度"></div></div><div id="gls"></div>' +
      '<section class="card">' + UI.tip('ふく先生的技巧:文法怎麼學才記得住', '**一天只學一個,但是要開口。**①看「一句話」和圖,先有畫面。②例句點喇叭,跟著念三遍。③蓋住中文,看著情境自己說一次。④做「考考看」,錯的明天會再考你。文法不是背規則,是背**一句會用的話**。') + '</section>';
    UI.seg($('lv'), ['全部', '入門', 'N5', 'N4'].map(function (v) { return [v, v]; }), LV, function (v) { LV = v; rows(); }); rows();
  }
  function rows() {
    var nx = GRAM.next(), all = LV === '全部';
    $('gls').innerHTML = GRAM.chapters().map(function (c) {
      var ps = c.pts.filter(function (p) { return all || p.lv === LV; }), ok = c.pts.filter(function (p) { return GRAM.state(p.id) === 2; }).length, open = !all || (nx ? nx.ch === c : c.no === 1);
      if (!ps.length) return '';
      return '<details class="card gch" style="' + UI.color(c.c) + '"' + (open ? ' open' : '') + '><summary><span class="gcn">' + c.no + '</span><span class="gct"><b>' + Z(c.t) + '</b><small>' + Z(c.d) + '</small></span><span class="gcc">' + ok + ' / ' + c.pts.length + '</span></summary><ol>' +
        ps.map(function (p) { return '<li><a href="' + GRAM.href(p.id) + '">' + paw(GRAM.state(p.id)) + '<span class="gtx2"><b>' + jt(p.t) + '</b><span>' + Z(p.zh) + '</span></span>' + lv(p) + '</a></li>'; }).join('') + '</ol></details>';
    }).join('');
  }

  /* ================= 變化機 ================= */
  var W = QS.get('w'), F = QS.get('f') || 'te', T = 'v';
  if (!W || CONJ.type(W) === null) W = '書く';
  T = typeof CONJ.type(W) === 'number' ? 'v' : 'a';
  function forms() { return T === 'v' ? CONJ.ORDER.concat(['masen', 'mashita', 'masend', 'nakatta']) : CONJ.AORDER; }
  function fm(f) { return (T === 'v' ? CONJ.FORMS : CONJ.AFORMS)[f]; }
  function kind(k) { var t = CONJ.type(k); return typeof t === 'number' ? '第 ' + t + ' 類動詞' : t === 'i' ? 'い形容詞' : t === 'na' ? 'な形容詞' : '名詞'; }
  /* 每一種形後面可以接什麼(只寫接法,不亂配動詞);第三欄是說明在哪一個文法點 */
  var CAN = { te: [['〜てください', '請…', 'kudasai'], ['〜ています', '正在…', 'teiru'], ['〜てもいいですか', '可以…嗎?', 'temoii'], ['〜てから', '…之後', 'tekara'], ['〜てみます', '…看看', 'temiru'], ['〜ておきます', '先…好', 'teoku'], ['〜てしまいました', '不小心…了', 'teshimau'], ['〜てもらえますか', '可以幫我…嗎?', 'teageru'], ['〜てきます', '…再回來', 'tekuru'], ['〜ても', '就算…也', 'temo'], ['〜てほしいです', '希望你…', 'tehoshii'], ['〜てよかったです', '還好有…', 'yokatta']], ta: [['〜たことがあります', '…過', 'takoto'], ['〜たほうがいいです', '…比較好', 'hougaii'], ['〜たり〜たりします', '…啦、…啦', 'tari'], ['〜たら', '…的話、…之後', 'tara'], ['〜た後で', '…之後', 'tekara'], ['〜たところです', '剛剛…', 'bakari'], ['〜たばかりです', '才…沒多久', 'bakari'], ['〜たまま', '…著就…', 'mama']], nai: [['〜ないでください', '請不要…', 'kudasai'], ['〜なければなりません', '必須…', 'nakereba'], ['〜なくてもいいです', '不…也可以', 'nakereba'], ['〜ないで', '沒…就…', 'naide'], ['〜ないうちに', '趁還沒…', 'aida']], tai: [['〜たいです', '想…', 'tai'], ['〜たくないです', '不想…', 'tai'], ['〜たいんですが…', '我想…(請人幫忙)', 'ndesu']], masu: [['〜ましょう', '…吧', 'vol'], ['〜ませんか', '要不要…?', 'vol'], ['〜ながら', '一邊…', 'nagara'], ['〜に行きます', '去…', 'niiku'], ['〜すぎます', '太…', 'sugiru'], ['〜やすい・〜にくい', '好…、難…', 'yasui'], ['〜方', '…的方法', 'kata'], ['〜始めます', '開始…', 'hajimeru']],   /* ながら 以後的:去掉「ます」再接 */
    ru: [['〜つもりです', '打算…', 'tsumori'], ['〜でしょう', '大概…', 'deshou'], ['〜はずです', '照理說…', 'hazu'], ['〜そうです', '聽說…', 'sou'], ['〜ことができます', '能…', 'koto'], ['〜前に', '…之前', 'tekara'], ['〜とき', '…的時候', 'toki'], ['〜かどうか', '是不是…', 'kadouka'], ['〜らしいです', '好像…', 'rashii'], ['〜ことにします', '決定…', 'kotonaru'], ['〜ようにします', '盡量…', 'younaru']], vol: [['〜と思っています', '在想要…', 'tsumori'], ['〜か', '要不要…?', 'vol']], ba: [['〜ばいいですか', '該…才好?', 'ba'], ['〜ばよかったです', '早知道就…', 'yokatta']], pot: [['〜ようになりました', '變得會…了', 'younaru']] };
  var ACAN = { adv: [['〜なる', '變…', 'naru'], ['〜する', '弄…']], ba: [['〜ばいいです', '…就好了']], sou: [['〜そうな', '後面接名詞'], ['〜そうに', '後面接動作']] };   /* 形容詞、名詞 */
  /* 一個詞拆成「不動的部分」+「會變的尾巴」 */
  function split(o) {
    var h = o.how, t = h.kind === 'dan' ? h.to + (h.tail || '') : h.kind === 'cut' ? h.tail : h.kind === 'irr' ? h.to : String(h.to || '').replace(' ', '');
    if (h.kind === 'cut' && o.f === 'ru') t = 'る';
    return [h.stem, t];
  }
  function blk(st, t, c) { return (st ? '<span class="cb jv">' + H(st, { noTap: true, noRo: true }) + '</span>' : '') + (t ? '<span class="cb ' + c + ' jv">' + H(t.replace(/=\S+/, ''), { noTap: true, noRo: true }) + '</span>' : ''); }
  function paneConj() {
    main.innerHTML = '<div id="cmx"></div>'; draw();
  }
  function draw() {
    if (!CONJ.make(W, F) || forms().indexOf(F) < 0) F = T === 'v' ? 'te' : 'p1';
    var o = CONJ.make(W, F), e = JP.dict()[W], base = CONJ.make(W, T === 'v' ? 'ru' : 'p0'), s = split(o), from = o.how.kind === 'adj' ? o.how.from : o.how.from, list = forms().filter(function (f) { return CONJ.make(W, f); });
    $('cmx').innerHTML = '<section class="card cmx"><div class="cmt"><span class="cmw jv">' + H(JP.mk(W)) + '</span><span class="zh">' + Z(BANK.gloss(W)) + '</span>' + UI.chip(kind(W)) + '</div>' +
      '<div class="tb"><button class="btn" type="button" data-act="pick">' + IC('list') + '<span>換一個詞</span></button><button class="btn" type="button" data-act="rand">' + IC('refresh') + '<span>隨便抽</span></button></div>' +
      '<div class="gscr"><div class="segc" id="cf" role="tablist" aria-label="變成哪一種形"></div></div>' +
      '<div class="cmb"><span class="cmg">' + blk(o.how.stem, String(from || ''), 'old') + '</span><span class="arw" aria-hidden="true">→</span><span class="cmg">' + blk(s[0], s[1], 'new') + '</span></div>' +
      '<p class="cmy">' + R(CONJ.why(o)) + '</p>' +
      '<div class="cmo"><div><div class="jv">' + H(o.m) + '</div><div class="zh">' + Z(fm(F).z) + '</div></div>' + UI.sayBtn(o.m) + '</div>' +
      ((T === 'v' ? CAN : ACAN)[F] ? '<div class="cmc"><span class="lb">後面可以接</span>' + (T === 'v' ? CAN : ACAN)[F].map(function (c) { var n = '<b>' + Z(c[0]) + '</b> ' + Z(c[1]); return c[2] && GRAM.find(c[2]) ? '<a href="' + GRAM.href(c[2]) + '">' + n + '</a>' : '<span>' + n + '</span>'; }).join('') + '</div>' : '') +
      (o.how.kind === 'dan' && o.how.from !== o.how.to ? '<div class="cmd"><span class="lb">換到哪一個月台</span>' + GRAM.dan({ v: W, on: o.how.dan, f: F }) + '</div>' : '') +
      (o.how.kind === 'te' && !o.how.go ? '<div class="cmd"><span class="lb">看最後一個音,是哪一組</span>' + teRow(o) + '</div>' : '') +
      (GRAM.find(fm(F).p) ? '<a class="gmo" href="' + GRAM.href(fm(F).p) + '"><span>看「' + Z(fm(F).t) + '」的說明、例句</span>' + IC('chevron') + '</a>' : T === 'a' ? '<a class="gmo" href="' + GRAM.href(CONJ.type(W) === 'i' ? 'iadj' : CONJ.type(W) === 'na' ? 'naadj' : 'desu') + '"><span>看' + Z(kind(W)) + '的說明、例句</span>' + IC('chevron') + '</a>' : '') + '</section>' +
      '<section class="card"><h3>' + IC('table') + '<span class="jv">' + H(JP.mk(W), { noTap: true, noRo: true }) + '</span>全部的變化</h3><p class="lead">點左邊的名稱,上面就會示範怎麼變;點日文可以聽。</p><div class="cml">' +
        (T === 'v' ? ['ru', 'masu', 'masen', 'mashita', 'masend', 'te', 'ta', 'nai', 'nakatta', 'tai', 'pot', 'vol', 'ba', 'pas', 'cau', 'imp', 'pro'] : list).filter(function (f) { return list.indexOf(f) >= 0; }).map(function (f) { return '<div' + (f === F ? ' class="on"' : '') + '><button type="button" data-f="' + f + '"' + (f === F ? ' aria-pressed="true"' : '') + '>' + Z(fm(f).t).replace('(', '<wbr><span class="nb">(').replace(/\)$/, ')</span>') + '</button>' + GRAM.form(W, f) + '<span class="zh">' + Z(fm(f).z) + '</span></div>'; }).join('') + '</div></section>' +
      '<section class="card"><h3>' + IC('target') + '考考看:變化題</h3><p class="lead">10 題,詞和形都隨機。答錯的會進錯題本。</p><div class="tb">' + (CONJ.q(CONJ.code(W, F)) ? '<button class="btn pri" type="button" data-act="cq1">' + IC('play') + '<span>只考「' + Z(fm(F).t) + '」</span></button>' : '') + '<button class="btn" type="button" data-act="cq2">' + IC('play') + '<span>每一種都考</span></button></div></section>' +
      '<section class="card">' + UI.tip('ふく先生的技巧:先分類,再變', '**看到動詞先問「第幾類」。**第 2 類最省事:拆掉「る」換上新的尾巴就好。第 1 類才要走月台。分不出來時,看「る」前面的音:い段、え段多半是第 2 類。') + '</section>';
    UI.seg($('cf'), forms().filter(function (f) { return CONJ.make(W, f); }).map(function (f) { return [f, fm(f).t]; }), F, function (v) { F = v; UI.stop(); JP.closePop(); draw(); JP.say(CONJ.make(W, F).s); });
  }
  function teRow(o) {
    return '<div class="gtes">' + ['って', 'んで', 'いて', 'いで', 'して'].map(function (t) { var on = CONJ.TE[o.how.from] === t; return '<span class="' + (on ? 'on' : '') + '" lang="ja"' + (on ? ' aria-current="true"' : '') + '><small>' + CONJ.TEG[t].split('・').join(' ') + '</small><b>' + (F === 'ta' ? t.replace(/て$/, 'た').replace(/で$/, 'だ') : t) + '</b></span>'; }).join('') + '</div>';
  }
  function setWord(k) { W = k; T = typeof CONJ.type(k) === 'number' ? 'v' : 'a'; UI.stop(); JP.closePop(); draw(); JP.say(JP.base(k)); }
  function pick() {
    function grp(t, ks) { return '<div class="cpg"><span class="lb">' + Z(t) + '</span><div class="cps">' + ks.map(function (k) { return '<button type="button" class="cpb' + (k === W ? ' on' : '') + '" data-k="' + JP.esc(k) + '"><span class="jv">' + H(JP.mk(k), { noTap: true, noRo: true }) + '</span><small>' + Z(BANK.gloss(k)) + '</small></button>'; }).join('') + '</div></div>'; }
    function of(t) { return CONJ.VERBS.filter(function (k) { return CONJ.type(k) === t; }); }
    var s = JP.sheet({ title: '換一個詞', cls: 'cpk', html: grp('第 1 類動詞', of(1)) + grp('第 2 類動詞', of(2)) + grp('第 3 類動詞', of(3)) + grp('い形容詞', CONJ.ADJS.filter(function (k) { return CONJ.type(k) === 'i'; })) + grp('な形容詞', CONJ.ADJS.filter(function (k) { return CONJ.type(k) === 'na'; })) + grp('名詞', CONJ.NOUNS) });
    s.addEventListener('click', function (ev) { var b = ev.target.closest('[data-k]'); if (!b) return; var k = b.getAttribute('data-k'); JP.closeSheet(function () { setWord(k); }); });
  }
  function conjQuiz(one) {
    var all = T === 'v' ? CONJ.VERBS : CONJ.ADJS.concat(CONJ.NOUNS), fs = one ? [F] : T === 'v' ? CONJ.ORDER : CONJ.AORDER, pool = [];
    all.forEach(function (k) { fs.forEach(function (f) { if (CONJ.q(CONJ.code(k, f))) pool.push(CONJ.code(k, f)); }); });
    pool = BANK.shuffle(pool);
    if (!one) { var used = {}; pool = pool.filter(function (c) { var k = c.split(':').slice(1, -1).join(':'); used[k] = (used[k] || 0) + 1; return used[k] <= 2; }); }   /* 同一個詞最多兩題 */
    run(pool.slice(0, 10).map(function (c) { return BANK.get(c); }), 'conj', function () { conjQuiz(one); });
  }

  /* ================= 助詞 ================= */
  var PT = [['は', 'wa', 'wa', '說到…(話題)'], ['が', 'waga', 'ga', '就是它(指出來)'], ['を', 'o', 'o', '抓住的東西'], ['に', 'ni', 'ni', '落在那一點'], ['で', 'de', 'de', '舞台、工具'], ['へ', 'e', 'e', '往…的方向'], ['と', 'to', 'to', '和…一起'], ['も', 'mo', 'mo', '也'], ['の', 'no', 'no', '…的'],
    ['から・まで', 'kara', 'kara', '從…到…'], ['や・など', 'to', 'ya', '…之類的'], ['だけ・しか', 'dake', 'dake', '只有'], ['より', 'kurabe', 'yori', '比…'], ['か', 'ka', 'ka', '…嗎?'], ['ね・よ', 'ne', 'ne', '…吧、…喔']];
  function paneJoshi() {
    main.innerHTML = '<section class="card xcard"><div class="xh">' + UI.tag('圖解') + '<h3>' + Z('助詞是火車的車鉤') + '</h3></div><p class="gb">掛在詞的**後面**,告訴你那節車廂載的是誰、什麼、哪裡。點圓圈裡的字看說明。</p>'.replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>') +
      GRAM.train({ rows: [{ cars: [['t', '{夏|なつ}=夏:名字', 'は'], ['w', '{七時|しちじ}', 'に=に:時間'], ['c', '{友達|ともだち}', 'と=と:一起'], ['h', '{電車|でんしゃ}', 'で=で:手段'], ['l', '{京都|きょうと}', 'へ'], ['v', '{行|い}きます=行く']], z: '小夏七點和朋友搭電車去京都。' }] }) + '</section>' +
      '<h2 class="sec">一個助詞,一個畫面<small>點一個看說明</small></h2><div class="gpg">' + PT.map(function (x) { return '<a href="' + GRAM.href(x[1]) + '">' + GRAM.pic(x[2]) + '<b lang="ja">' + x[0] + '</b><small>' + Z(x[3]) + '</small>' + paw(GRAM.state(x[1])) + '</a>'; }).join('') + '</div>' +
      '<section class="card">' + UI.tip('ふく先生的技巧:選助詞前先問一句', '不要背中文翻譯,問自己**「這個詞在句子裡當什麼?」**:被抓住的東西 →「を」;落腳的那一點 →「に」;做動作的舞台、用的工具 →「で」;正在聊的話題 →「は」。') + '</section>' +
      '<div class="next"><button class="btn pri" type="button" data-act="jq">' + IC('play') + '<span>考 10 題助詞</span></button></div>';
  }

  /* ================= 比較 ================= */
  function paneVs() {
    main.innerHTML = '<p class="lead">容易搞混的都集中在這裡。點標題打開。</p>' + GRAM.chapters().map(function (c) {
      var a = []; c.pts.forEach(function (p) { p.x.forEach(function (x, i) { if (x.k === '比較') a.push([p, x, i]); }); });
      return a.length ? '<section class="card gvs" style="' + UI.color(c.c) + '"><h3>' + Z(c.t) + '</h3>' + a.map(function (v) { return '<details data-p="' + v[0].id + '" data-i="' + v[2] + '"><summary><span>' + Z(v[1].t) + '</span><small>' + jt(v[0].t) + '</small></summary><div class="gvb"></div></details>'; }).join('') + '</section>' : '';
    }).join('');
    UI.all('.gvs details', main).forEach(function (d) {
      d.addEventListener('toggle', function () {
        var box = d.querySelector('.gvb'); if (!d.open || box.innerHTML) return;
        var p = GRAM.find(d.getAttribute('data-p')), x = p.x[+d.getAttribute('data-i')];
        box.innerHTML = UI.extra(x) + '<a class="gmo" href="' + GRAM.href(p.id) + '">看完整說明、例句' + IC('chevron') + '</a>';
      });
    });
  }

  /* ================= 測驗 ================= */
  var QC = 'all', QT = 'g';
  function paneQuiz() {
    main.innerHTML = '<section class="card"><h3>' + IC('target') + '挑 10 題</h3><div class="gflt"><span class="lb">範圍</span><div class="gscr"><div class="segc" id="qc" role="tablist" aria-label="範圍"></div></div></div><div class="gflt"><span class="lb">題目</span><div class="segc" id="qt" role="tablist" aria-label="題目"></div></div>' +
      '<div class="tb"><button class="btn pri" type="button" data-act="gq">' + IC('play') + '<span>開始</span></button></div><p class="lead" style="margin-bottom:0">「還沒過關」只從還沒過關的文法點出題。答錯的會進錯題本,隔天再考。</p></section>';
    UI.seg($('qc'), [['all', '全部']].concat(GRAM.chapters().map(function (c) { return [c.id, c.t.split(':')[0].replace('句子的', '').replace('動詞怎麼變', '動詞')]; })), QC, function (v) { QC = v; });
    UI.seg($('qt'), [['g', '全部出'], ['n', '還沒過關的']], QT, function (v) { QT = v; });
  }
  function gramQuiz(ch, only) {
    var ps = GRAM.pts().filter(function (p) { return (ch === 'all' || p.ch.id === ch) && (!only || GRAM.state(p.id) < 2); }), pool = [];
    if (!ps.length) { JP.toast('這個範圍都過關了,換一個範圍吧'); return; }
    ps.forEach(function (p) { pool = pool.concat(GRAM.qs(p)); });
    /* 每個文法點先各出一題,再補到 10 題 */
    var got = {}, a = [], b = []; BANK.shuffle(pool).forEach(function (q) { var k = q.id.split(':')[1]; if (got[k]) b.push(q); else { got[k] = 1; a.push(q); } });
    run(a.concat(b).slice(0, 10), cur, function () { gramQuiz(ch, only); });
  }

  /* ================= 一個文法點 ================= */
  var SEC = [['say', '說明'], ['eg', '例句'], ['use', '情境'], ['quiz', '考考看']], LOCK = 0;
  function useCard(u, i) {
    return '<section class="card ucard"><div class="us">' + UI.chip('情境 ' + (i + 1)) + ' ' + R(u.s) + '</div>' + (u.h ? '<div class="uh">提示:' + Z(u.h) + '</div>' : '') +
      '<div class="tb"><button class="btn" type="button" data-act="reveal">' + IC('check') + '<span>說好了,看答案</span></button></div><div class="ua" hidden><div class="eg-row"><div class="jv">' + H(u.a) + '</div>' + UI.sayBtn(u.a) + '</div><div class="zh">' + Z(u.z) + '</div>' +
      (u.alt || []).map(function (a) { return '<div class="alt"><span class="muted">也可以說:</span><span class="jv">' + H(a[0]) + '</span> <span class="zh">' + Z(a[1]) + '</span></div>'; }).join('') + '</div></section>';
  }
  function qStart() { var n = P.quiz.length, x = ST.read(GRAM.KEY)[P.id]; return '<section class="card qres gqs"><div class="msg">' + n + ' 題,答對 ' + GRAM.need(n) + ' 題就過關</div>' + (x && x.n ? '<p class="muted" style="margin:0;font-size:.86rem">上次最高 ' + x.b + ' / ' + x.t + '</p>' : '') + '<div class="acts"><button class="btn pri" type="button" data-act="go">' + IC('play') + '<span>開始</span></button></div></section>'; }
  function point() {
    var all = GRAM.pts(), nx = all[P.n], pv = all[P.n - 2], cf = Object.keys(CONJ.FORMS).filter(function (f) { return CONJ.FORMS[f].p === P.id; })[0], ca = { iadj: '高い', naadj: '静か' }[P.id];
    document.title = JP.plain(P.t) + ' · 日文文法'; document.body.setAttribute('data-lc', P.ch.c);
    $('hTitle').classList.toggle('hasrt', /\{/.test(P.t));   /* 標題有讀音:上面多留一點位置 */
    $('hTitle').innerHTML = jt(P.t) + ' <span class="h1jp h1zh">' + Z(P.zh) + '</span>';
    $('hSub').innerHTML = '<span class="chip">第 ' + P.ch.no + ' 章</span> ' + lv(P) + ' ' + Z(P.ch.t);
    /* 從課程(from=課程.分頁)、日記(from=d1)點過來的:返回回到那裡,看相關的文法點也不會忘記 */
    var fm = /^([a-z][a-z0-9]*)(?:\.([a-z]+))?$/.exec(QS.get('from') || ''), fl = fm && (typeof JPLESSONS !== 'undefined' ? JPLESSONS : []).filter(function (l) { return l.id === fm[1]; })[0], fd = fm && /^d([1-9])$/.exec(fm[1]);
    if (fl || fd) JP.from = fm[0];
    if (fl) { UI.up('日文文法.html', '文法表'); UI.up('日文課.html?id=' + encodeURIComponent(fl.id) + '#' + (fm[2] || 'gram'), '第 ' + fl.no + ' 課'); } else if (fd) { UI.up('日文文法.html', '文法表'); UI.up('日文日記.html?d=' + fm[1] + '#tips', '日記第 ' + fd[1] + ' 篇'); } else UI.up('日文文法.html', '文法表');
    main.innerHTML = '<div id="s-say"></div>' + GRAM.intro(P, cf || ca ? '<a class="gmo" href="日文文法.html?' + (cf ? 'f=' + cf : 'w=' + encodeURIComponent(ca)) + '#conj">用變化機試試看' + IC('chevron') + '</a>' : '') + P.x.map(UI.extra).join('') +
      '<h2 class="sec" id="s-eg">例句<small>點喇叭聽、點字看意思</small></h2><div id="egp">' + tb([['play', 'play', '全部念一次'], ['voice', 'mic', '跟讀'], ['hz', 'eyeoff', '遮住中文'], ['hj', 'eyeoff', '遮住日文']]) +
      '<section class="card geg">' + P.eg.map(function (e) { return UI.eg(e); }).join('') + P.ng.map(function (e) { return UI.eg(e, true); }).join('') + UI.tip('ふく先生的技巧', P.tip) + '</section></div>' +
      '<h2 class="sec" id="s-use">生活情境<small>先自己說,再看答案</small></h2>' + P.use.map(useCard).join('') +
      '<h2 class="sec" id="s-quiz">考考看</h2><div id="stepBox">' + qStart() + '</div>' +
      (P.see.length ? '<div class="gsee"><span class="lb">相關的文法</span>' + P.see.map(function (id) { var p = GRAM.find(id); return p ? '<a href="' + GRAM.href(id) + '">' + jt(p.t) + '<small>' + Z(p.zh) + '</small></a>' : ''; }).join('') + '</div>' : '') +
      '<nav class="gnav" aria-label="前後文法點">' + (pv ? '<a' + (/\{/.test(pv.t) ? ' class="hasrt"' : '') + ' href="' + GRAM.href(pv.id) + '"><small>上一個</small>' + jnav(pv.t) + '</a>' : '<span></span>') + (nx ? '<a class="nx' + (/\{/.test(nx.t) ? ' hasrt' : '') + '" href="' + GRAM.href(nx.id) + '"><small>下一個</small>' + jnav(nx.t) + '</a>' : '') + '</nav>';
    GRAM.seen(P.id);
    paint = UI.seg(tabs, SEC, cur = 'say', function (v) { jump(v, true); });
    function byHash() { var h = location.hash.slice(1); if (SEC.some(function (s) { return s[0] === h; })) jump(h); }
    if (location.hash) setTimeout(byHash, 60); window.addEventListener('hashchange', byHash);
    var tick = 0;
    window.addEventListener('scroll', function () { if (!tick) tick = requestAnimationFrame(function () { tick = 0; spy(); }); }, { passive: true });
  }
  function jump(v, smooth) {
    LOCK = Date.now() + (smooth ? 700 : 250); cur = v; paint(v);
    var y = v === 'say' ? main.getBoundingClientRect().top + window.scrollY - bar.offsetHeight : $('s-' + v).getBoundingClientRect().top + window.scrollY - bar.offsetHeight - 6;
    window.scrollTo({ top: Math.max(0, v === 'say' && window.scrollY < y ? window.scrollY : y), behavior: smooth ? 'smooth' : 'auto' });
  }
  function spy() {
    if (Date.now() < LOCK) return;
    var b = bar.getBoundingClientRect().bottom + 40, v = 'say';
    SEC.forEach(function (s) { var e = $('s-' + s[0]); if (e && e.getBoundingClientRect().top <= b) v = s[0]; });
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) v = 'quiz';   /* 已經到底:最後一段 */
    if (v !== cur) { cur = v; paint(v); }
  }
  function pointQuiz() {
    halt(); var box = $('stepBox');
    RUN = QZ.run(box, { list: GRAM.qs(P), requeue: true, onEnd: function (r) {
      RUN = null; var ok = r.score >= GRAM.need(r.total), was = GRAM.state(P.id) === 2; GRAM.save(P.id, r.score, r.total); var d = GRAM.done(), nx = GRAM.next();
      box.innerHTML = '<section class="card qres"><div class="big">' + r.score + ' / ' + r.total + '</div><div class="msg">' + (ok ? (was ? '一樣厲害!' : '過關!這是第 ' + d.n + ' 個。') : '差一點點,看一下解說再來一次。') + '</div>' + (ok && window.ART ? '<div class="stamp-box">' + ART.stamp('過關', JP.today()).replace('class="stamp"', 'class="stamp new"') + '</div>' : '') +
        (r.wrong.length ? '<p class="muted" style="margin:0;font-size:.86rem">答錯的已經排進錯題本,明天再考。</p>' : '') + '<div class="acts">' + (ok && nx ? '<a class="btn pri" href="' + GRAM.href(nx.id) + '">' + '<span>下一個:' + Z(nx.zh) + '</span>' + IC('arrow') + '</a>' : '') + '<button class="btn' + (ok ? '' : ' pri') + '" type="button" data-act="go">' + IC('refresh') + '<span>再考一次</span></button></div></section>';
    } });
    jump('quiz', true);
  }

  /* ================= 分頁、按鈕 ================= */
  var TABS = [['list', '文法表'], ['conj', '變化機'], ['joshi', '助詞'], ['vs', '比較'], ['quiz', '測驗']], PANE = { list: paneList, conj: paneConj, joshi: paneJoshi, vs: paneVs, quiz: paneQuiz };
  function show(t, scroll) {
    halt(); cur = PANE[t] ? t : 'list'; main.className = 'wrap'; paint(cur);
    try { history.replaceState(null, '', (cur === 'conj' ? location.search : location.pathname.split('/').pop()) + '#' + cur); } catch (e) {}
    PANE[cur](); if (scroll) UI.top();
  }
  main.addEventListener('click', function (ev) {
    var g = ev.target.closest('[data-go]'); if (g && !g.closest('#stepBox')) { show(g.getAttribute('data-go'), true); return; }
    var f = ev.target.closest('.cml [data-f]'); if (f) { F = f.getAttribute('data-f'); UI.stop(); JP.closePop(); draw(); UI.top(); JP.say(CONJ.make(W, F).s); return; }
    var b = ev.target.closest('[data-act]'); if (!b || b.disabled) return; var a = b.getAttribute('data-act');
    if (b.closest('.qhead,.qopts,.qorder,.qlisten,.qfb')) return;   /* 作答畫面自己處理 */
    if (a === 'pick') pick();
    else if (a === 'rand') { var all = CONJ.VERBS.concat(CONJ.ADJS), k; do { k = all[Math.floor(Math.random() * all.length)]; } while (k === W); setWord(k); }
    else if (a === 'cq1' || a === 'cq2') conjQuiz(a === 'cq1');
    else if (a === 'jq') { gramQuiz('joshi', false); }
    else if (a === 'gq') gramQuiz(QC, QT === 'n');
    else if (a === 'go') pointQuiz();
    else if (a === 'hz' || a === 'hj') UI.mask(b, $('egp'));
    else if (a === 'reveal') { var ua = b.closest('.ucard').querySelector('.ua'); ua.hidden = !ua.hidden; b.querySelector('span').textContent = ua.hidden ? '說好了,看答案' : '收起來'; }
    else if (a === 'play') { if (UI.playing(b)) { UI.stop(); return; } UI.play(b, egs().map(function (el, i) { return { el: el, text: JP.plain(P.eg[i][0]) }; })); }
    else if (a === 'voice') UI.voice(egs().map(function (el, i) { return { j: P.eg[i][0], z: P.eg[i][1].replace(/\*\*/g, ''), el: el }; }));
  });
  function egs() { return UI.all('.geg .egline:not(.ng)', main); }
  if (P) { point(); return; }
  paint = UI.seg(tabs, TABS, 'list', function (v) { show(v, true); });
  window.addEventListener('hashchange', function () { var h = location.hash.slice(1); if (h !== cur) show(h); });
  show(location.hash.slice(1));
})();
