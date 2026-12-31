/* jp_test.js — 模擬小測的共用程式:題目格式、由代號做出一題、解說、聽力播放、成績 · v2(2026-12-30)
   ------------------------------------------------------------------
   題目一級一個檔案(jp_test_n5.js、jp_test_n4.js、jp_test_n3.js),用 TEST.add([回, 回…]) 加進來;畫面在 pg_level.js(日文級數.html)。
   題目全部自己寫,不是考古題。改完跑 開發工具\check_jp.js(題數、選項、字典、文法代號都會檢查)。
   一回:{ id 代號(n51 = N5 第 1 回), lv 級數, no 第幾回, min 建議幾分鐘, qs [題目…] },展開後固定 28 題。
   每一題:id 題號、k 題型、o 選項(第一個永遠是正解,畫面上會打散)、z 中文、ex 解說(可混〔日文標記〕、**粗體**)、g [文法點代號]
     文字・單字  yomi 漢字怎麼念 { s 句子(【】= 被問的詞), w 被問的詞(標記), o [讀音…] }
                kaki 字怎麼寫   { s, w, kana 題目上顯示的假名(不寫就用 w 的讀音), o [寫法…] }
                ume 填單字      { s 句子(___ = 空格), o [標記…] }
                iikae 換句話說  { s 句子, o [[日文, 中文]…] }
                yoho 詞的用法   { w 詞(標記), wz 中文意思, o [[日文句子, 中文]…] } 錯的三句,中文寫「應該怎麼說」
     文法       bun 選文法      { s, o } · nara 排句子 { pre 前面, parts [照正確順序的四塊], suf 後面 }
                tan 短文填空    { t 標題, p [[日文(裡面有 ___), 中文]…], qs [{ id, o, ex, g }…] } 一個空格算一題
     讀         doku 讀短文     { t 標題, p [[日文, 中文]…], q 問題, qz 問題的中文, o [[日文, 中文]…] }
                sagasu 找資訊   { t 標題, tb { head [日文…], rows [[格子…]…] }, z 整張告示的中文, q, qz, o }
     聽         kadai 接下來做什麼、point 抓重點  { n 旁白, nz, l [[F 女 | M 男, 日文, 中文]…], q, qz, o [[日文, 中文]…] }
                gaiyo 聽大意    { n, nz, l, q, qz, o [[日文, 中文]…] } 問題和選項都只用聽的,而且聽完才問
                hatsu 這時候說什麼 { n 旁白(說明場景), nz, o 三個 } · soku 馬上回答 { l [[F|M, 日文, 中文]], o 三個 }
   TEST.sets(級數) · TEST.find(回) · TEST.items(回) 展開成 28 題 · TEST.item(回, 題號) · TEST.q('t:n51:y1') 測驗畫面(QZ)用的一題
   TEST.ask(題) 題目要你做什麼 · TEST.stem(題, { left 聽力還能播幾次, fill 短文已經選好的詞 }) 題目本體 · TEST.opt(題, 第幾個) 一個選項 · TEST.detail(題) 完整句子、中文、逐字稿、文法連結
   TEST.need(題數) 幾題算過 · TEST.state(回) 0 沒考過 / 1 考過 / 2 過了 · TEST.done(級數) { n 過了幾回, t 共幾回 } · TEST.save(回, 結果) · TEST.study(回) 記一次「邊做邊看解說」
   成績存 lang_jp_test { 回: { n 考過幾次, b 最高答對, t 題數, l 最後一天, v g r h 各部分最多答對幾題, p 「邊做邊看解說」做過幾次 } };做到一半的存 lang_jp_trun(pg_exam.js)
   聽力用手機內建的日文語音念:女生、男生用不同的聲音或高低,念到誰、誰的頭像就會亮。 */
(function (root) {
  'use strict';
  var KEY = 'lang_jp_test', SETS = [], IX = {}, NT = { noTap: true, noRo: true };
  var SEC = [['v', '文字・單字'], ['g', '文法'], ['r', '讀'], ['h', '聽']];
  /* 題型:[哪一部分, 名稱, 題目要你做什麼, 正式考試從哪一級開始才有(每一級都有就不寫)] */
  var K = {
    yomi: ['v', '漢字怎麼念', '畫線的詞怎麼念?'], kaki: ['v', '字怎麼寫', '畫線的詞怎麼寫?'], ume: ['v', '填單字', '空格放哪一個最適合?'], iikae: ['v', '換句話說', '跟這句意思差不多的是哪一句?'], yoho: ['v', '詞的用法', '這個詞用在哪一句才對?', 'N4'],
    bun: ['g', '選文法', '空格放哪一個?'], nara: ['g', '排句子', '把四塊排成一句話。'], tan: ['g', '短文填空', ''],
    doku: ['r', '讀短文', '讀短文,回答問題。'], sagasu: ['r', '找資訊', '看告示,回答問題。'],
    kadai: ['h', '接下來做什麼', '先看選項再聽:接下來要做什麼?'], point: ['h', '抓重點', '先看問題再聽,只抓問的那一點。'], gaiyo: ['h', '聽大意', '先聽他在說什麼,聽完才會問。', 'N3'], hatsu: ['h', '這時候說什麼', '聽場景,選這時候要說的話。'], soku: ['h', '馬上回答', '聽一句話,選最適合的回答。']
  };
  /* 選項只用聽的題型:作答前只看得到號碼(gaiyo 連問題也是聽完才知道)*/
  function ear(x) { return /^(hatsu|soku|gaiyo)$/.test(x.k); }
  function JP() { return root.JP; }
  function H(m, o) { return root.JP.html(m, o || { noRo: true }); }
  function Z(s) { return root.JP.zh(s); }
  function R(s, o) { return root.JP.rich(s, o); }

  /* ================= 找題目 ================= */
  function add(list) { list.forEach(function (s) { IX[s.id] = s; SETS.push(s); }); }
  function sets(lv) { return SETS.filter(function (s) { return !s.hide && (!lv || s.lv === lv); }); }   /* hide:解題技巧的示範題 */
  function find(id) { return IX[id] || null; }
  function items(S) {
    if (S.all) return S.all;
    var a = [];
    S.qs.forEach(function (q) {
      if (q.k === 'tan') q.qs.forEach(function (x, i) { a.push({ id: x.id, k: 'tan', q: x, p: q, i: i }); });
      else a.push({ id: q.id, k: q.k, q: q });
    });
    a.forEach(function (x, i) { x.S = S; x.n = i + 1; x.sec = K[x.k][0]; x.code = S.id + ':' + x.id; });
    return (S.all = a);
  }
  function item(s, id) { var S = find(s); return S ? items(S).filter(function (x) { return x.id === id; })[0] || null : null; }

  /* ================= 題目本體 ================= */
  /* 被問的詞畫底線、不標讀音(標了就是答案)*/
  function under(s, w) { return H(s.replace('【】', '\ue000' + w + '\ue001'), NT).replace(/\ue000([^\ue001]*)\ue001/, '<u class="tu">$1</u>'); }
  function kana(q) { return q.kana || root.JP.parse(q.w)[0].r; }
  function blanks(h, on, fill) { var n = 0; return h.replace(/<span class="jblank"[^>]*><\/span>/g, function () { n++; var f = n !== on && fill && fill[n - 1]; return '<b class="tbk' + (n === on ? ' on' : '') + (f ? ' fil' : '') + '" aria-label="空格 ' + n + '">' + n + (f ? '<span class="jv">' + H(f, NT) + '</span>' : '') + '</b>'; }); }
  function paper(q, on, fill) { return '<div class="tpp">' + (q.t ? '<h4 class="jv">' + H(q.t, NT) + '</h4>' : '') + blanks(q.p.map(function (l) { return '<p class="jv">' + H(l[0], NT) + '</p>'; }).join(''), on, fill) + '</div>'; }
  function notice(q) {
    return '<div class="tnt"><h4 class="jv">' + H(q.t, NT) + '</h4><table><thead><tr>' + q.tb.head.map(function (c) { return '<th><span class="jv">' + H(c, NT) + '</span></th>'; }).join('') + '</tr></thead><tbody>' +
      q.tb.rows.map(function (r) { return '<tr>' + r.map(function (c) { return '<td><span class="jv">' + H(c, NT) + '</span></td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div>';
  }
  function asked(q, late) { return late ? '<p class="tqs tgq"><span class="thx jv">' + H(q.q, NT) + '</span><span class="thq">問題也只用聽的,聽完才會問</span></p>' : '<p class="tqs jv">' + H(q.q, NT) + '</p>'; }
  var WHO = { N: ['旁白', 'fuku'], F: ['女生', 'mike'], M: ['男生', 'kuro'] };
  /* 聽力的舞台:會說話的人排一排,念到誰誰就亮;left = 還能播幾次(不寫就不限次數)*/
  function stage(x, left) {
    var q = x.q, w = [];
    (q.n ? ['N'] : []).concat((q.l || []).map(function (l) { return l[0]; })).concat(q.n ? [] : ['N']).forEach(function (a) { if (w.indexOf(a) < 0) w.push(a); });
    return '<div class="tls" data-code="' + x.code + '"' + (left == null ? '' : ' data-left="' + left + '"') + '><div class="tlw">' + w.map(function (a) { return '<span class="tlf" data-w="' + a + '"><span class="av">' + root.UI.FACE(WHO[a][1]) + '</span><small>' + WHO[a][0] + '</small></span>'; }).join('') + '</div>' +
      '<div class="tb tlb"><button class="btn pri" type="button" data-tplay="1">' + root.UI.IC('play') + '<span>播放</span></button><button class="btn" type="button" data-tplay="slow">' + root.UI.IC('play') + '<span>慢一點</span></button><button class="btn" type="button" data-ttext="1" aria-pressed="false"><span>看文字</span></button></div>' +
      (left == null ? '' : '<p class="tll">' + leftTx(left) + '</p>') + '<div class="tltx" hidden>' + script(x) + '</div></div>';
  }
  function leftTx(n) { return n > 0 ? '還可以播 ' + n + ' 次' : '播完了,選一個答案吧'; }
  function script(x) { var q = x.q; return (q.n ? '<p class="jv">' + H(q.n, NT) + '</p>' : '') + (q.l || []).map(function (l) { return '<p class="jv"><small>' + (l[0] === 'F' ? '女' : '男') + '</small>' + H(l[1], NT) + '</p>'; }).join(''); }
  function ask(x) { return x.k === 'tan' ? '短文的空格 ' + (x.i + 1) + ' 放哪一個?' : K[x.k][2]; }
  function stem(x, o) {
    var q = x.q, k = x.k, h; o = o || {};
    if (k === 'yomi') h = '<p class="tsj jv">' + under(q.s, root.JP.plain(q.w)) + '</p>';
    else if (k === 'kaki') h = '<p class="tsj jv">' + under(q.s, kana(q)) + '</p>';
    else if (k === 'ume' || k === 'bun' || k === 'iikae') h = '<p class="tsj jv">' + H(q.s, NT) + '</p>';
    else if (k === 'yoho') h = '<p class="tsj tyw jv">' + H(q.w, NT) + '</p>';
    else if (k === 'nara') h = '<p class="tsj jv">' + H(q.pre + ' ___ ___ ___ ___ ' + q.suf, NT) + '</p>';
    else if (k === 'tan') h = paper(x.p, x.i + 1, o.fill);
    else if (k === 'doku') h = paper(q) + asked(q);
    else if (k === 'sagasu') h = notice(q) + asked(q);
    else h = stage(x, o.left) + (q.q ? asked(q, k === 'gaiyo') : '');
    return '<div class="tsm">' + h + '</div>';
  }
  /* 一個選項。hatsu、soku、gaiyo 正式考試只用聽的:還沒作答時只看得到號碼(按「看文字」才會出現)*/
  function opt(x, i) {
    var o = x.q.o[i], m = typeof o === 'string' ? o : o[0], h = '<span class="jv">' + H(m, NT) + '</span>';
    return ear(x) ? '<span class="thn"></span><span class="thx">' + h + '</span><span class="thq" aria-hidden="true">用聽的</span>' : h;
  }
  function right(x) { var o = x.q.o ? x.q.o[0] : ''; return x.k === 'nara' ? x.q.parts.join(' ') : typeof o === 'string' ? o : o[0]; }

  /* ================= 解說:完整的句子、中文、逐字稿、文法連結 ================= */
  function full(x) { var q = x.q; return x.k === 'yomi' || x.k === 'kaki' ? q.s.replace('【】', q.w) : x.k === 'nara' ? q.pre + ' ' + q.parts.join(' ') + ' ' + q.suf : x.k === 'iikae' ? q.s : x.k === 'yoho' ? q.o[0][0] : q.s.replace('___', q.o[0]); }
  function line(j, z, w) { return '<div class="tdl"><div>' + (w ? '<small class="tdw">' + w + '</small>' : '') + '<span class="jv">' + H(j) + '</span>' + (z ? '<div class="zh">' + Z(z) + '</div>' : '') + '</div>' + root.UI.sayBtn(j, true) + '</div>'; }
  function opts(x, from) { return '<ul class="tdo">' + x.q.o.map(function (o, i) { return typeof o === 'string' || i < (from || 0) ? '' : '<li' + (i ? '' : ' class="ok"') + '><span class="jv">' + H(o[0]) + '</span><span class="zh">' + Z(o[1]) + '</span></li>'; }).join('') + '</ul>'; }
  function glinks(x) {
    var a = (x.q.g || []).map(function (id) { return root.GRAM && root.GRAM.find(id); }).filter(Boolean);
    return a.length ? '<div class="tdg">' + a.map(function (p) { return '<a class="gmo" href="' + root.GRAM.href(p.id) + '">文法:<span class="jv">' + H(p.t, NT) + '</span>' + root.UI.IC('chevron') + '</a>'; }).join('') + '</div>' : '';
  }
  /* one:短文填空只寫這一個空格(邊做邊看解說的時候,不要把後面的答案說出來)*/
  function detail(x, one) {
    var q = x.q, k = x.k, h = '', n;
    if (/^(yomi|kaki|ume|bun|nara|iikae)$/.test(k)) h = line(full(x), q.z) + (k === 'iikae' ? opts(x) : '');
    else if (k === 'yoho') h = line(q.w, q.wz) + line(full(x), q.o[0][1], '對') + opts(x, 1);
    else if (k === 'tan') { n = 0; h = x.p.p.map(function (l) { var hit = false, j = l[0].replace(/___/g, function () { var i = n++; if (i === x.i) hit = true; return one && i !== x.i ? '___' : x.p.qs[i].o[0]; }); return one && !hit ? '' : line(j, l[1]); }).join(''); }
    else if (k === 'doku') h = q.p.map(function (l) { return line(l[0], l[1]); }).join('') + line(q.q, q.qz, '問') + opts(x);
    else if (k === 'sagasu') h = '<p class="tdz">' + R(q.z) + '</p>' + line(q.q, q.qz, '問') + opts(x);
    else h = (q.n ? line(q.n, q.nz) : '') + (q.l || []).map(function (l) { return line(l[1], l[2], l[0] === 'F' ? '女' : '男'); }).join('') + (q.q ? line(q.q, q.qz, '問') : '') + opts(x);
    return '<div class="tdt">' + h + glinks(x) + '</div>';
  }

  /* ================= 錯題本、邊做邊看解說用的一題(QZ 的格式)================= */
  function label(x) {
    var q = x.q, k = x.k;
    if (k === 'yomi') return '〔' + root.JP.plain(q.w) + '〕怎麼念?';
    if (k === 'kaki') return '〔' + kana(q) + '〕怎麼寫?';
    if (k === 'ume' || k === 'bun') return '〔' + q.s + '〕';
    if (k === 'iikae') return '換句話說:〔' + q.s + '〕';
    if (k === 'yoho') return '〔' + q.w + '〕用在哪一句才對?';
    if (k === 'nara') return '排句子:〔' + q.pre + ' ___ ' + q.suf + '〕';
    if (k === 'tan') return '短文〔' + x.p.t + '〕的空格 ' + (x.i + 1);
    if (k === 'doku' || k === 'sagasu') return (k === 'doku' ? '讀短文:' : '找資訊:') + '〔' + q.q + '〕';
    return '聽力:' + (q.q ? '〔' + q.q + '〕' : k === 'hatsu' ? '這時候說什麼(' + q.nz.replace(/。[^。]*$/, '') + ')' : '馬上回答(' + q.l[0][2].replace(/[。]+$/, '') + ')');
  }
  function q(code) {
    var a = String(code).split(':'), x = item(a[1], a[2]), o; if (!x) return null;
    o = { id: 't:' + x.code, kind: 't', q: ask(x), label: x.S.lv + ' 第 ' + x.S.no + ' 回 · ' + label(x), pic: stem(x), ex: x.q.ex, after: detail(x, true), a: 0, ans: right(x) };
    if (x.k === 'nara') { o.ty = 'order'; o.parts = x.q.parts; }
    else { o.html = true; o.o = x.q.o.map(function (_, i) { return opt(x, i); }); }
    return o;
  }

  /* ================= 聽力:一句一句念,女生、男生的聲音不一樣 ================= */
  var MAN = /otoya|hattori|ichiro|keita|daichi|naoki|(^|[^e])male/i, WOMAN = /kyoko|haruka|ayumi|sayaka|nanami|aoi|mayu|shiori|o-?ren|female/i;
  function tone(w) {
    if (w === 'N') return { pitch: 1, voice: 0 };
    var V = root.JP.voices(), i, re = w === 'M' ? MAN : WOMAN, p = w === 'M' ? .95 : 1.1;
    for (i = 0; i < V.length; i++) if (re.test(V[i].name || '')) return { pitch: p, voice: i };
    return w === 'M' ? { pitch: .72, voice: V.length > 1 ? 1 : 0 } : { pitch: 1.3, voice: 0 };   /* 手機只有一種日文語音:用高低分 */
  }
  function lines(x, ord) {
    var q = x.q, a = [], NO = ['いち', 'に', 'さん', 'よん'];
    function put(m, w, pre) { var t = tone(w); a.push({ w: w, text: (pre || '') + root.JP.plain(m), pitch: t.pitch, voice: t.voice }); }
    if (q.n) put(q.n, 'N');
    if (q.q && x.k !== 'gaiyo') put(q.q, 'N');   /* 聽大意:聽完才問 */
    (q.l || []).forEach(function (l) { put(l[1], l[0]); });
    if (q.q) put(q.q, 'N');
    if (ear(x)) (ord || q.o.map(function (_, i) { return i; })).forEach(function (oi, i) { put(q.o[oi][0], 'N', NO[i] + '。'); });
    return a;
  }
  function play(btn) {
    var st = btn.closest('.tls'), x, box, ord, left, slow = btn.getAttribute('data-tplay') === 'slow'; if (!st) return;
    if (root.UI.playing(btn)) { root.UI.stop(); return; }
    left = st.getAttribute('data-left');
    if (left === '0') { root.JP.toast('播完了,選一個答案吧。交卷以後可以再聽。', 2600); return; }
    if (left != null) { left = +left - 1; st.setAttribute('data-left', left); st.querySelector('.tll').textContent = leftTx(left); }
    x = item.apply(null, st.getAttribute('data-code').split(':')); box = st.closest('.card,.wrb') || document;
    ord = Array.prototype.map.call(box.querySelectorAll('.qopt[data-oi]'), function (b) { return +b.getAttribute('data-oi'); });
    root.UI.play(btn, lines(x, ord.length ? ord : null).map(function (l) { return { el: st.querySelector('[data-w="' + l.w + '"]') || st, text: l.text, pitch: l.pitch, voice: l.voice, rate: slow ? .65 : 0 }; }));
    if (API.onplay && left != null) API.onplay(x, left);
  }
  function text(btn) {
    var st = btn.closest('.tls'), box = st.closest('.card,.wrb'), on = !box.classList.contains('tshow');
    box.classList.toggle('tshow', on); st.querySelector('.tltx').hidden = !on; btn.classList.toggle('on', on); btn.setAttribute('aria-pressed', on ? 'true' : 'false');
  }
  if (root.document) document.addEventListener('click', function (ev) {
    var b = ev.target.closest && ev.target.closest('[data-tplay],[data-ttext]');
    if (b) { if (b.hasAttribute('data-tplay')) play(b); else text(b); return; }
    /* 選了答案、按下一題:還在念的先停 */
    b = ev.target.closest && ev.target.closest('.qopt,[data-act="qnext"]'); if (b && root.UI && root.UI.playing() && document.querySelector('.tls')) root.UI.stop();
  });

  /* ================= 成績 ================= */
  function need(t) { return Math.ceil(t * .7); }   /* 七成就過 */
  function log() { return root.ST ? root.ST.read(KEY) : {}; }
  function study(id) { var L = log(), o = L[id] || { n: 0, b: 0 }; o.p = (o.p || 0) + 1; o.l = root.ST.today(); L[id] = o; root.ST.write(KEY, L); }
  function state(id) { var r = log()[id]; return !r || !(r.n || r.p) ? 0 : !r.n ? 1 : r.b >= need(r.t) ? 2 : 1; }
  function done(lv) { var a = sets(lv); return { n: a.filter(function (s) { return state(s.id) === 2; }).length, t: a.length }; }
  /* r = { ok 答對, t 題數, sec { v g r h 各部分答對幾題 } } */
  function save(id, r) {
    var L = log(), o = L[id] || { n: 0, b: 0 }; o.n++; o.b = Math.max(o.b || 0, r.ok); o.t = r.t; o.l = root.ST.today();
    SEC.forEach(function (s) { o[s[0]] = Math.max(o[s[0]] || 0, r.sec[s[0]] || 0); }); L[id] = o; root.ST.write(KEY, L); return o;
  }

  var API = { KEY: KEY, SEC: SEC, K: K, add: add, sets: sets, find: find, items: items, item: item, ask: ask, stem: stem, opt: opt, right: right, full: full, detail: detail, label: label, q: q, lines: lines, tone: tone, need: need, state: state, done: done, save: save, study: study, log: log, stage: stage };
  root.TEST = API;
})(typeof window !== 'undefined' ? window : globalThis);
