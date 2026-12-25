/* pg_sound.js — 五十音頁的「拼音」「連音」「重音」三段畫面 · v1(2026-12-25)
   ------------------------------------------------------------------
   內容在 jp_sound.js(SOUND),車廂和重音線由 jp_accent.js(ACC)畫。每一段再分成幾小節,一次只看一節。
   SNDP.has(段落) · SNDP.show(段落, 小節) 畫在 #main · SNDP.click(事件) 處理點擊(有處理回傳 true)· SNDP.halt() 停止聲音和測驗
   紀錄:lang_jp_kana { 'quiz:spell' / 'quiz:link' / 'quiz:accent': { b 最高分, n 次數 } };答錯的題目(s:…)進錯題本 */
(function () {
  'use strict';
  var Z = JP.zh, R = JP.rich, esc = JP.esc, IC = UI.IC, S = SOUND, T = ACC.train, main = document.getElementById('main'), RUN = null, cur = '', at = {}, QN = 8;
  var ST8 = { beat: 1, join: {}, demo: 2, c: 'k', v: 'a', long: false, n: false };

  /* ---- 小零件 ---- */
  function card(tag, title, body) { return '<section class="card xcard"><div class="xh">' + (tag ? UI.tag(tag) : '') + '<h3><span>' + Z(title) + '</span></h3></div>' + body + '</section>'; }
  function p(t, cls) { return '<p class="' + (cls || 'sp') + '">' + R(t) + '</p>'; }
  function sayB(t) { return '<button class="btn" type="button" data-say="' + esc(t) + '">' + IC('speaker') + '<span>念</span></button>'; }
  function humB(l) { return '<button class="btn" type="button" data-hum aria-pressed="false">' + IC('note') + '<span>' + l + '</span></button>'; }
  function nBeat(s) { return ACC.cars(s).length; }
  function table(head, rows, cls) { return '<div class="tbl-wrap"><table class="tbl ' + (cls || '') + '"><thead><tr>' + head.map(function (h) { return '<th>' + Z(h) + '</th>'; }).join('') + '</tr></thead><tbody>' + rows.map(function (r) { return '<tr>' + r.map(function (c) { return '<td>' + c + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div>'; }
  function jw(s, say) { return '<button class="sw" type="button" data-say="' + esc(say || S.bare(s)) + '" lang="ja">' + S.bare(s) + '</button>'; }
  function ng(j, t) { return '<div class="egline ng"><div class="eg-row"><span class="egb no">反例</span><div class="jv"><s lang="ja">' + j + '</s></div></div><div class="ngx">' + R(t) + '</div></div>'; }
  function eg(j, t, say) { return '<div class="egline"><div class="eg-row"><span class="egb">例</span><div class="jv" lang="ja">' + j + '</div><button class="say sm" type="button" data-say="' + esc(say || j) + '" aria-label="念這個">' + IC('speaker') + '</button></div><div class="zh">' + R(t) + '</div></div>'; }
  /* 比較:兩列車上下對齊,看得出差幾節 */
  function pairs(g) {
    return S.PAIR.filter(function (x) { return x.g === g; }).map(function (x) {
      return '<div class="pr2">' + x.l.map(function (v) { return '<div class="p2"><div class="p2h"><b lang="ja">' + S.bare(v[0]) + '</b><span>' + Z(v[1]) + ' · ' + nBeat(v[0]) + ' 拍</span><button class="say sm" type="button" data-say="' + esc(v[2]) + '" aria-label="念 ' + S.bare(v[0]) + '">' + IC('speaker') + '</button></div>' + T(v[0], { sm: 1 }) + '</div>'; }).join('') + p(x.t, 'xnote') + '</div>'; }).join('');
  }

  /* ---- 拼音 ---- */
  function beat() {
    return card('圖解', '一個假名=一節車廂=一拍', '<div class="segc" id="bw" role="tablist" aria-label="看哪個詞"></div><div id="bst"></div>') +
      card('表格', '怎麼數拍子', table(['看到', '算幾拍', '例'], [
        ['一般的假名', '各 <b>1</b> 拍', jw('さくら', '桜') + ' 3'], ['小<b lang="ja">ゃゅょ</b>', '和前面<b>合起來 1</b> 拍', jw('きょ') + ' 1'], ['小<b lang="ja">っ</b>', '自己 <b>1</b> 拍(停住)', jw('きって', '切手') + ' 3'],
        ['<b lang="ja">ん</b>', '自己 <b>1</b> 拍', jw('さんぽ', '散歩') + ' 3'], ['<b lang="ja">ー</b>、拉長的音', '自己 <b>1</b> 拍', jw('コーヒー') + ' 4']], 'cnt')) +
      '<section class="card">' + UI.tip('ふく先生的技巧:用手打拍子', '一邊念、一邊每一拍輕輕拍一下手。**拍的次數對了,長短就對了。**日本人念俳句「五、七、五」,數的就是這個拍子。') + eg('コーヒー', 'コ・ー・ヒ・ー,拍 **4** 下。', 'コーヒー') + ng('コヒ', '只拍 2 下,把兩個ー都吃掉了,店員會聽不懂。') + '</section>';
  }
  function drawBeat() { var x = S.BEAT[ST8.beat]; document.getElementById('bst').innerHTML = '<div class="tst">' + T(x[0]) + '</div><p class="tcap"><b lang="ja">' + S.bare(x[0]) + '</b> ' + Z(x[1]) + ' · <b>' + nBeat(x[0]) + ' 拍</b></p>' + p(x[3]) + '<div class="tb">' + sayB(x[2]) + humB('數拍子') + '</div>'; }

  function spell() {
    return card('圖解', '子音+母音=一個假名', p('先選子音,再選母音,黏在一起就是一個假名。整張五十音表都是這樣拼出來的。') +
      '<div class="spk"><span class="lb">子音</span><div class="segc" id="sc" role="tablist" aria-label="子音"></div></div><div class="spk"><span class="lb">母音</span><div class="segc" id="sv" role="tablist" aria-label="母音"></div></div><div id="spb"></div>') +
      '<section class="card">' + UI.tip('ふく先生的技巧:濁音只差喉嚨', '**k→g、s→z、t→d、h→b** 嘴形一模一樣,差在喉嚨有沒有先震動。把手放在喉嚨上,か和が各念一次就感覺得到。') +
      '<div class="xh" style="margin:12px 0 4px">' + UI.tag('比較') + '<b>和英文、注音不一樣的六個音</b></div>' + table(['假名', '念', '注意'], [['し', 'shi', '像「西」,不是 si'], ['ち', 'chi', '像「七」,不是 ti'], ['つ', 'tsu', '像「ㄘ」,不是 tu'], ['ふ', 'fu', '嘴唇靠近吹氣,不咬嘴唇'], ['じ', 'ji', '像「機」,喉嚨要震動'], ['を', 'o', '和お一樣,只當助詞']].map(function (r) { return [jw(r[0], KANA.say(r[0])), '<b>' + r[1] + '</b>', Z(r[2])]; })) + '</section>';
  }
  function drawSpell() {
    var x = S.spell(ST8.c, ST8.v, { long: ST8.long, n: ST8.n }), b = document.getElementById('spb'), tg = function (k, l) { return '<button class="tg' + (ST8[k] ? ' on' : '') + '" type="button" data-tg="' + k + '" aria-pressed="' + ST8[k] + '">' + l + '</button>'; };
    if (!x) { b.innerHTML = '<div class="spr none"><b>' + (ST8.c || '') + ' + ' + ST8.v + '</b><p>日文沒有這個音,換一個試試看。</p></div>'; return; }
    var w = S.find(x.h) || S.find(KANA.toH(x.k)), whole = JP.romaji(x.h);
    b.innerHTML = '<div class="spr"><div class="spq"><span>' + (ST8.c || '(無)') + '</span><i>+</i><span>' + ST8.v + '</span><i>=</i><b lang="ja">' + x.k + '</b><b class="kk" lang="ja">' + KANA.toK(x.k) + '</b><em>' + x.ro + '</em></div>' +
      (x.odd ? p(x.odd, 'spo') : '') + '<p class="spz">像注音 <b>' + x.z + '</b>' + (x.voiced ? ',喉嚨要震動' : /^r/.test(ST8.c) ? ',舌尖彈一下' : '') + '</p>' +
      '<div class="tb">' + tg('long', '拉長一拍') + tg('n', '後面加 <span lang="ja">ん</span>') + '</div>' + (ST8.long || ST8.n ? '<div class="tst">' + T(x.cars) + '</div><p class="tcap"><b lang="ja">' + x.h + '</b>  <b lang="ja">' + x.kk + '</b> ' + whole + ' · <b>' + nBeat(x.cars) + ' 拍</b></p>' : '') +
      '<div class="tb"><button class="btn pri" type="button" data-say="' + esc(ST8.long || ST8.n ? x.h : KANA.say(x.k)) + '">' + IC('speaker') + '<span>念</span></button><button class="btn" type="button" data-s="rand">' + IC('refresh') + '<span>隨便拼一個</span></button></div>' +
      (w ? '<div class="kdw"><span class="chip gray">例</span><span class="jv">' + JP.html(JP.mk(w)) + '</span>' + UI.sayBtn(JP.mk(w), true) + '<span class="zh">' + Z(BANK.gloss(w)) + '</span></div>' : '') + '</div>';
  }

  function yo() {
    return card('圖解', '小ゃゅょ:兩個字擠一節', p('い段的字(き、し、ち、に、ひ、み、り)後面加**小**ゃゅょ,兩個字一口氣念完,**只算一拍**。') + '<div class="tst">' + T('きょ') + '</div><p class="tcap"><span>き + ょ → <b>きょ</b> · 1 拍</span></p>') +
      card('表格', '用注音幫你起頭', p('點一格會念。注音只是像,**以聲音為準**:ㄍ、ㄐ、ㄅ那幾行喉嚨要震動,り那一行舌尖要彈。') + '<div class="ngrid">' + S.YO.map(function (x) { return ['ゃ', 'ゅ', 'ょ'].map(function (y, i) { var c = x[0].charAt(0) + y; return '<button class="ncell" type="button" data-say="' + c + '"><b lang="ja">' + c + '</b><span>' + x[1].slice(0, -1) + ['ㄚ', 'ㄨ', 'ㄛ'][i] + '</span></button>'; }).join(''); }).join('') + '</div>') +
      card('比較', '小ょ和大よ,差一拍', pairs('yo')) + '<section class="card">' + UI.tip('ふく先生的技巧:看字的大小', '橫著寫的時候,小字會**靠下面、比較小**。菜單、招牌上看不清楚就看高度:小字只有一半高。') + '</section>';
  }
  function tt() {
    return card('圖解', '小っ:停一拍的空車廂', p('小っ沒有自己的聲音,是「**停一下**」。') + '<ol class="stp"><li>嘴巴先擺好<b>下一個音</b>的樣子</li><li>憋住,停一整拍</li><li>放開,念出後面的字</li></ol>' + '<div class="tst">' + T('きって') + '</div><p class="tcap"><span>き・(停)・て · 3 拍</span></p><div class="tb">' + sayB('切手') + humB('數拍子') + '</div>') +
      card('表格', '停住的時候,嘴巴在做什麼', table(['後面是', '停住的時候', '例'], [['か行', '舌根頂住,沒有聲音', jw('がっこう', '学校')], ['た行', '舌尖頂住,沒有聲音', jw('きって', '切手')], ['ぱ行', '嘴唇閉緊,沒有聲音', jw('いっぱい', '一杯')], ['さ行', '不用頂住,「嘶」的氣音<b>拉長一拍</b>', jw('ざっし', '雑誌')]])) +
      card('比較', '有沒有停,意思不一樣', pairs('tt')) + '<section class="card">' + UI.tip('ふく先生的技巧:羅馬拼音怎麼寫', '小っ寫成**把後面的子音寫兩次**:kitte、gakkou、zasshi。用電腦、手機打字也是這樣打。只有 ch 前面寫 t:matcha。') + eg('まっちゃ', '抹茶,羅馬拼音 ma**t**cha。', '抹茶') + ng('まちゃ', '少停一拍,就不是抹茶了。') + '</section>';
  }
  function long() {
    return card('圖解', '拉長:把前一節接長', p('嘴巴**不要動**,聲音不要斷,多念一拍。') + '<div class="tst">' + T('おかあ~さん') + '</div><p class="tcap"><span>お・か・<b>あ</b>・さ・ん · 5 拍</span></p><div class="tb">' + sayB('お母さん') + humB('數拍子') + '</div>') +
      card('表格', '哪一段的音,就加哪個字', table(['前面是', '加', '例'], S.LONG.map(function (r) { return [Z(r[0]), '<b lang="ja">' + Z(r[1]) + '</b>', jw(r[2], r[4]) + '<small>' + Z(r[3]) + '</small>']; }), 'lgt')) +
      '<section class="card">' + UI.tip('ふく先生的技巧:寫う念お、寫い念え', 'お段後面的う、え段後面的い,**念的是前面那個音**。おとうさん不是 o-to-**u**-san,是把と拉長;せんせい聽起來像 se-n-se-**e**。') + eg('せんせい', '老師。最後的い不要用力念成「一」。', '先生') +
      '<div class="xh" style="margin:12px 0 4px">' + UI.tag('比較') + '<b>看起來一樣,但是不拉長</b></div>' + table(['字', '怎麼念', '為什麼'], [[jw('おもう', '思う'), 'o-mo-<b>u</b>', '動詞最後的う要念出來'], [jw('かう', '買う'), 'ka-<b>u</b>', '同上'], [jw('いう', '言う'), '<b>yū</b>', '特別的:寫いう,念「ゆー」']].map(function (r) { return [r[0], r[1], Z(r[2])]; })) + '</section>' +
      card('比較', '有沒有拉長,意思不一樣', pairs('long'));
  }
  function nn() {
    return card('圖解', 'ん:會偷看後面的音', p('ん自己算一拍。它的嘴形**跟著後面的音走**,所以聽起來有時像 n、有時像 m。') + '<div class="tst">' + T('さんぽ') + '</div><p class="tcap"><span>下一個是<b>ぽ</b>,所以念<b>ん</b>的時候嘴巴已經閉起來</span></p>') +
      card('表格', '後面接什麼,ん就怎麼念', table(['後面是', '實際的音', '例'], S.NN.map(function (r) { return [Z(r[0]), Z(r[1]), r.slice(2).map(function (w) { return jw(w[0], w[1]); }).join(' ')]; }))) +
      '<section class="card">' + UI.tip('ふく先生的技巧:這張表不用背', '嘴巴**先準備好後面那個字**,ん自己就會變對。要記的只有一件事:**ん要念滿一拍**。') + '</section>' +
      card('比較', 'ん後面接母音,不要連起來', pairs('n') + ng('きねん', '「きんえん」連在一起念就變成「紀念」。看到禁菸標誌,ん和え中間要分開。'));
  }
  function kx() {
    return card('表格', '寫外來語才會用的拼法', p('片假名多了「大字+小ァィゥェォ」的組合,一樣是**一節車廂、一拍**。點一格會念。') + '<div class="ngrid kxg">' + S.KX.map(function (x) { return '<button class="ncell" type="button" data-say="' + x[2] + '"><b lang="ja">' + x[0] + ' <small>' + x[1] + '</small></b><span lang="ja">' + x[2] + '</span><small>' + Z(x[3]) + '</small></button>'; }).join('') + '</div>') +
      '<section class="card">' + UI.tip('ふく先生的技巧:大字出子音,小字出母音', '前面的大字**只留子音**,母音換成後面小字的:フ(**f**u)+ァ(**a**)→ ファ fa;チ(**ch**i)+ェ(**e**)→ チェ che。') + eg('カフェ', 'カ・フェ,2 拍。', 'カフェ') + ng('カフエ', '工寫大就變成 3 拍的 ka-fu-e。') + '</section>';
  }

  /* ---- 連音 ---- */
  function joinBox(g) { return '<div class="segc" id="jw" role="tablist" aria-label="看哪個詞"></div><div id="jst" data-g="' + g + '"></div>'; }
  function drawJoin(g) {
    var l = joins(g), x = l[ST8.join[g] || 0], a = ACC.cars(x.a[1]), b = ACC.cars(x.b[1]), r = ACC.cars(x.r), all = a.concat(b), hl = []; r.forEach(function (c, i) { if (!all[i] || all[i].t !== c.t) hl.push(i); });
    document.getElementById('jst').innerHTML = '<div class="jn"><div class="jnp"><small lang="ja">' + x.a[0] + '</small>' + T(x.a[1]) + '</div><i class="jns" aria-hidden="true">+</i><div class="jnp"><small lang="ja">' + x.b[0] + '</small>' + T(x.b[1], { from: a.length }) + '</div></div><div class="jnd" aria-hidden="true">' + (hl.length ? '喀!掛在一起' : '掛在一起') + '</div><div class="tst">' + T(x.r, { hl: hl }) + '</div><p class="tcap"><b lang="ja">' + x.w + '</b>(' + S.bare(x.r) + ') ' + Z(x.z) + '</p>' + p(x.e || S.WHY[x.g] || '') + '<div class="tb">' + sayB(x.w) + humB('數拍子') + '</div>';
  }
  function joins(g) { var G = { daku: ['daku'], tt: ['tt'], n: ['pa', 'ba', 'nn'] }[g]; return S.JOIN.filter(function (x) { return G.indexOf(x.g) >= 0; }); }
  function keepRow(id) { var x = S.JOIN.filter(function (y) { return y.id === id; })[0]; return ['<span lang="ja">' + S.bare(x.a[1]) + '+' + S.bare(x.b[1]) + '</span>', jw(x.r, x.w)]; }
  function daku() {
    var no = [keepRow('harukaze').concat('後面的詞<b>本來就有濁音</b>'), keepRow('shirokuro').concat('「A 和 B」<b>並排</b>的詞'), ['<span lang="ja">バス+タオル</span>', jw('バスタオル'), '<b>外來語</b>通常不變']];
    return card('圖解', '兩個詞掛在一起,後面的變濁音', p('後面那個詞的第一個音常常**加兩點**。就像車廂掛上去會「喀」一聲。') + joinBox('daku')) +
      card('表格', '怎麼變', table(['原本', '變成', '例'], [['か行', 'が行', jw('てがみ', '手紙')], ['さ行', 'ざ行', jw('あおぞら', '青空')], ['た行', 'だ行', jw('ほんだな', '本棚')], ['は行', 'ば行', jw('ごみばこ', 'ごみ箱')]].map(function (r) { return [Z(r[0]), '<b>' + Z(r[1]) + '</b>', r[2]]; }))) +
      card('比較', '什麼時候不變', table(['兩個詞', '連起來', '原因'], no) + ng('はるがぜ', 'かぜ已經有ぜ,前面就不會再變一次。')) +
      '<section class="card">' + UI.tip('ふく先生的技巧:查不到字典時,把兩點拿掉', '聽到「ばこ」查不到,就查**はこ**(箱子);聽到「ぶくろ」就查**ふくろ**(袋子)。沒有百分之百的規則,新的詞聽到什麼就記什麼。') + eg('レジぶくろ', 'レジ + ふくろ(袋子)= 超商的購物袋。', 'レジ袋') + '</section>';
  }
  function jtt() {
    return card('圖解', '前面的字尾「煞車」變小っ', p('前面的字尾是**く、つ、ち**,接後面的音太擠,就煞車變成小っ。') + joinBox('tt')) +
      card('表格', '什麼接什麼才會變', table(['字尾', '後面接', '變成', '例'], [['く', 'か行', 'っ', jw('がっこう', '学校')], ['つ、ち', 'か、さ、た行', 'っ', jw('ざっし', '雑誌') + jw('いっかい', '一回')], ['つ、ち', 'は行', 'っ+ぱ行', jw('しゅっぱつ', '出発')]].map(function (r) { return ['<b>' + Z(r[0]) + '</b>', Z(r[1]), '<b>' + Z(r[2]) + '</b>', r[3]]; }))) +
      '<section class="card">' + UI.tip('ふく先生的技巧:數字也是同一招', '一回**いっかい**、八百**はっぴゃく**,都是字尾煞車;六(ろく)接百也會變成**ろっぴゃく**。數字怎麼念整理在「數字聽力」的念法表。') + eg('いっぽん', 'いち+ほん:ち變っ,ほ變ぽ。', '一本') + ng('がっせい', '「学生」是がくせい。く後面要接か行才會變,さ行不變。') + '<div class="tb"><a class="btn" href="日文數字.html#table">' + IC('table') + '<span>看數字念法表</span></a></div></section>';
  }
  function jn() {
    return card('圖解', 'ん後面的音,也會跟著變', joinBox('n')) +
      card('表格', '三種變法', table(['ん後面接', '變成', '例'], [['は行(多數)', '<b>ぱ行</b>', jw('かんぱい', '乾杯') + ' ' + jw('さんぽ', '散歩')], ['「三」+は行', '多半<b>ば行</b>', jw('さんぼん', '三本') + ' ' + jw('さんびゃく', '三百')], ['母音(少數老詞)', '<b>な行</b>', jw('はんのう', '反応') + ' ' + jw('てんのう', '天皇')]].map(function (r) { return [Z(r[0]), r[1].replace(/(ぱ行|ば行|な行)/, '<span lang="ja">$1</span>'), r[2]]; }))) +
      card('比較', '大多數的詞不會變', table(['兩個詞', '連起來', '說明'], [keepRow('kinen2').concat('ん和え<b>分開念</b>'), keepRow('renai').concat('ん和あ<b>分開念</b>')]) + ng('れんない', '戀愛不能念成這樣。會變成な行的是はんのう、てんのう、かんのん(観音)這類老詞,很少,遇到再記。')) +
      '<section class="card">' + UI.tip('ふく先生的技巧:乾杯的時候嘴巴會自己變', '「かんぱい」的ん先把嘴巴閉起來,後面就很自然變成**ぱ**。先照自然的嘴形念,再對答案,通常都對。') + '</section>';
  }
  function mute() {
    return card('圖解', '關了燈的車廂:い、う 不出聲', p('い、う 夾在 **k、s、t、h、p** 中間,或是在句尾的す,喉嚨就不震動,只剩一點氣音。車廂**關了燈,但是還在**,一樣占一拍。') + '<div class="mus">' + S.MUTE.map(function (x) { return '<div class="mu"><div class="p2h"><b lang="ja">' + x[0] + '</b><span>' + Z(x[4]) + '</span><button class="say sm" type="button" data-say="' + esc(x[5]) + '" aria-label="念 ' + x[0] + '">' + IC('speaker') + '</button></div>' + T(x[0], { sm: 1, off: [x[1]] }) + '<p>' + x[2] + ' → <b>' + x[3] + '</b></p></div>'; }).join('') + '</div>') +
      '<section class="card">' + UI.tip('ふく先生的技巧:です不是「爹蘇」', '最後的す只留「嘶」的氣音,**不要念出「蘇」**。嘴形照做、聲音關掉,聽起來馬上就像日本人。') + eg('そうです', 'sou de**s**:最後輕輕「嘶」一聲。', 'そうです') + ng('そうでスー', '最後的す拉長又用力,會很像外國人在念課本。') + '</section>';
  }
  function joshi() {
    return card('表格', 'は、へ、を 當助詞時念法不同', p('黏在詞後面的小零件叫**助詞**。這三個字當助詞時,寫的和念的不一樣。') + table(['字', '平常', '當助詞', '平常的例'], [['は', 'ha', '<b>wa</b>', jw('はな', '花')], ['へ', 'he', '<b>e</b>', jw('へや', '部屋')], ['を', '(不用)', '<b>o</b>', '只當助詞']].map(function (r) { return ['<b lang="ja" style="font-size:1.2rem">' + r[0] + '</b>', r[1], r[2], r[3]]; }))) +
      '<section class="card">' + UI.eg(['これ は {傘|かさ} です 。', '這是傘。(は念 wa)']) + UI.eg(['{浅草|あさくさ} へ {行|い}きます=行く 。', '去淺草。(へ念 e)']) + UI.eg(['{水|みず} を {飲|の}みます=飲む 。', '喝水。(を念 o)']) +
      UI.tip('ふく先生的技巧:為什麼「こんにちは」最後念 wa?', '因為它本來是「今日は…」(今天呢…)的開頭,那個は就是**助詞**。所以こんにち**は**、こんばん**は**都念 wa,也都寫は。') + eg('こんにちは', '你好。最後念 wa。', 'こんにちは') + ng('こんにちわ', '念對了,但是寫錯了。要寫は。') + '</section>';
  }
  function talk() {
    return card('比較', '課本上的,和聊天聽到的', p('聊天時,常用的尾巴會縮短。**聽得懂就好**,不急著用。點一下可以聽。') + S.TALK.map(function (x) { return '<div class="tk"><div class="tkr"><button class="sw" type="button" data-say="' + esc(x[0]) + '" lang="ja">' + x[0] + '<small>' + x[4] + '</small></button><span class="vsx" aria-hidden="true">→</span><button class="sw hi" type="button" data-say="' + esc(x[1]) + '" lang="ja">' + x[1] + '<small>' + x[5] + '</small></button></div><p>' + Z(x[2]) + ' · <span lang="ja">' + x[3] + '</span></p></div>'; }).join('')) +
      '<section class="card">' + UI.tip('ふく先生的技巧:看場合', '和朋友聊天、看日劇會一直聽到右邊的;**寫信、面試、和店員說話**用左邊的就不會失禮。') + eg('忘れてしまいました', '跟飯店說「我忘記了」,用完整的說法。', '忘れてしまいました') + ng('忘れちゃった', '跟飯店這樣說太隨便了,朋友之間才用。') + '</section>';
  }

  /* ---- 重音 ---- */
  function aread() {
    return card('圖解', '重音=鐵軌的高低', p('日文沒有四聲,也不是哪裡用力,而是**高低**:每一拍不是走高架,就是走地面。') + '<div class="segc" id="dw" role="tablist" aria-label="看哪個詞"></div><div id="dst"></div>') +
      card('表格', '三條規則就看得懂', '<ol class="stp"><li>第 1 拍和第 2 拍<b>一定一高一低</b>。</li><li>降下來以後,<b>不會再升上去</b>。</li><li>數字=<b>從第幾拍後面降下來</b>;<b>0</b> 是一路不降。</li></ol>' +
        '<div class="acx"><div>' + ACC.line('たまご', 2) + ACC.num('たまご', [2]) + '</div><p>上面有線的是高的;線往下折,就是從這裡降。數字 <b>2</b>=第 2 拍後面降。</p><div>' + ACC.line('さくら', 0) + ACC.num('さくら', [0]) + '</div><p>線一直延伸出去=不降,後面接助詞也一樣高。</p></div>') +
      '<section class="card">' + UI.tip('ふく先生的技巧:用哼的', '先不管字,用「嗯~」把高低**哼一遍**,再把字放進去念。按「哼一次」跟著哼,比看數字快。') + p('**哪裡看得到?** 點任何日文詞跳出來的小卡、每一課的單字、單字本,都有這條線和數字(點數字有說明)。查不到可靠依據的詞不標,不會亂猜。', 'xnote') + p('按「哼一次」沒聲音?看一下手機是不是開了**靜音**。', 'xnote') + '</section>';
  }
  function drawDemo() { var x = S.DEMO[ST8.demo], n = nBeat(x[0]); document.getElementById('dst').innerHTML = '<div class="tst">' + T(x[0], { n: x[1], pt: 'が' }) + '</div><p class="tcap">' + ACC.line(S.bare(x[0]), x[1]) + ACC.num(S.bare(x[0]), [x[1]]) + ' ' + Z(x[2]) + '</p>' + p(ACC.about(x[1], n)) + '<div class="tb">' + humB('哼一次') + sayB(x[3] + 'が') + '</div><p class="xnote">最後虛線那節是接在後面的助詞が,用來看後面有沒有降。</p>'; }
  function atype() {
    var L = [['平板', '0', '低高高高…,助詞也高', [['さくら', 0, '桜', '櫻花']]], ['頭高', '1', '第 1 拍高,後面都低', [['ねこ', 1, '猫', '貓']]], ['中高', '2、3…', '中間高,最後低下來', [['せんせい~', 3, '先生', '老師']]], ['尾高', '=拍數', '念完還是高,助詞才降', [['おとこ', 3, '男', '男人']]]];
    return card('表格', '四種型', L.map(function (t) { var w = t[3][0]; return '<div class="ty"><div class="tyh"><b>' + t[0] + '型</b><span class="chip">' + t[1] + '</span><span>' + Z(t[2]) + '</span></div>' + T(w[0], { n: w[1], pt: 'が', sm: 1 }) + '<div class="tb">' + humB('哼一次') + '<button class="btn" type="button" data-say="' + w[2] + 'が">' + IC('speaker') + '<span lang="ja">' + S.bare(w[0]) + '</span></button><span class="muted">' + w[3] + '</span></div></div>'; }).join('')) +
      card('比較', '平板和尾高,接了助詞才分得出來', [['はな', 0, '鼻', '鼻子'], ['はな', 2, '花', '花']].map(function (w) { return '<div class="ty">' + '<div class="tyh"><b lang="ja">' + w[2] + 'が</b><span>' + w[3] + ' · 重音 ' + w[1] + '</span></div>' + T(w[0], { n: w[1], pt: 'が', sm: 1 }) + '<div class="tb">' + humB('哼一次') + sayB(w[2] + 'が') + '</div></div>'; }).join('') + p('單獨念的時候兩個一模一樣,後面接が才聽得出來:「鼻が」一路平,「花が」が掉下來。', 'xnote'));
  }
  function apairs() {
    return card('比較', '同樣的音,高低不同就是別的詞', S.APAIR.map(function (g) {
      return '<div class="ap"><div class="apr n' + g.l.length + '">' + g.l.map(function (w) { return '<div class="apx"><div class="aph"><b lang="ja">' + w[3] + '</b><span>' + Z(w[2]) + '</span></div>' + T(w[0], { n: w[1], pt: g.v ? '' : 'が', sm: 1 }) + '<div class="apb"><button class="say sm" type="button" data-hum aria-pressed="false" aria-label="哼 ' + w[3] + ' 的高低">' + IC('note') + '</button><button class="say sm" type="button" data-say="' + w[3] + (g.v ? '' : 'が') + '" aria-label="念 ' + w[3] + '">' + IC('speaker') + '</button>' + ACC.num(S.bare(w[0]), [w[1]]) + '</div></div>'; }).join('') + '</div><p>' + Z(g.t) + '</p></div>'; }).join('') +
      p('♪ 是照查到的重音哼的,**以它為準**;喇叭是手機的語音,高低不一定每次都念對。', 'xnote')) +
      '<section class="card">' + UI.tip('ふく先生的技巧:念錯也不用怕', '店裡說「はし をください」,就算高低不對,店員也知道你要筷子,不會給你一座橋。**先敢說**,重音慢慢修就好。') + '</section>';
  }
  function arule() {
    function ws(a) { return a.map(function (x) { return '<button class="sw ac" type="button" data-say="' + esc(x[2] || x[0]) + '">' + ACC.line(x[0], x[1]) + '<sup>' + x[1] + '</sup></button>'; }).join(' '); }
    var RU = [
      ['動詞(原形)', '不降,或<b>倒數第 2 拍</b>後面降', [['かう', 0, '買う'], ['たべる', 2, '食べる'], ['はなす', 2, '話す']]],
      ['い形容詞', '不降,或<b>倒數第 2 拍</b>後面降', [['あかい', 0, '赤い'], ['たかい', 2, '高い'], ['おおきい', 3, '大きい']]],
      ['〜ます', '不管哪個動詞,都在<b lang="ja">ま</b>後面降', [['たべます', 3, '食べます'], ['かいます', 3, '買います']]],
      ['外來語', '<b>倒數第 3 拍</b>後面降', [['カメラ', 1], ['ヨーグルト', 3], ['パスワード', 3]]],
      ['縮短成 4 拍的外來語', '不降', [['パソコン', 0], ['コンビニ', 0], ['エアコン', 0]]],
      ['〜車、〜院、〜局、〜庫', '在這個字的<b>前面</b>降', [['きゅうきゅうしゃ', 3, '救急車'], ['びよういん', 2, '美容院'], ['れいぞうこ', 3, '冷蔵庫']]]];
    return card('表格', '不用每個詞都背', RU.map(function (r) { return '<div class="rul"><p><b>' + Z(r[0]) + '</b><span>' + r[1] + '</span></p><div>' + ws(r[2]) + '</div></div>'; }).join('')) +
      '<section class="card">' + UI.tip('ふく先生的技巧:〜ます先學起來', '不管哪個動詞,變成〜ます以後**都在ま後面降**。會這一條,出國最常說的句子重音就對了一大半。') + '<div class="tst">' + T('たべます', { n: 3 }) + '</div><div class="tb">' + humB('哼一次') + sayB('食べます') + '</div>' +
      p('**例外也有**:帰る、入る是第 1 拍後面降。特殊的拍(っ、ん、ー、拉長的音)不能當「降下來的那一拍」,會往前挪一拍,所以ハンバーガー是 3 不是 4。', 'xnote') +
      p('**這裡標的是東京口音。** 大阪、京都的高低常常不一樣(筷子和橋剛好相反),聽到不同不是你記錯。', 'xnote') + '</section>';
  }

  var SUB = {
    spell: [['beat', '拍子', beat], ['spell', '拼拼看', spell], ['yo', '小ゃゅょ', yo], ['tt', '小っ', tt], ['long', '拉長', long], ['n', 'ん', nn], ['kx', '外來語', kx]],
    link: [['daku', '變濁音', daku], ['tt', '變小っ', jtt], ['n', 'ん後面', jn], ['mute', '不出聲', mute], ['joshi', 'は へ を', joshi], ['talk', '口語縮短', talk]],
    accent: [['read', '看懂記號', aread], ['type', '四種型', atype], ['pair', '同音不同字', apairs], ['rule', '猜重音', arule]]
  }, NAME = { spell: '拼音', link: '連音', accent: '重音' }, QD = { spell: '數拍子、聽長短', link: '兩個詞連起來怎麼念', accent: '看數字選圖、看圖選數字' };
  function idx(t, id) { for (var i = 0; i < SUB[t].length; i++) if (SUB[t][i][0] === id) return i; return -1; }

  function show(t, sub) {
    cur = t; if (sub != null && idx(t, sub) >= 0) at[t] = sub; if (!at[t]) at[t] = SUB[t][0][0];
    var i = idx(t, at[t]), x = SUB[t][i], nx = SUB[t][i + 1], b = ST.read('lang_jp_kana')['quiz:' + t];
    main.innerHTML = '<div class="segc subt" id="subt" role="tablist" aria-label="' + NAME[t] + '的小節"></div>' + x[2]() +
      '<div class="tb nxt">' + (nx ? '<button class="btn pri" type="button" data-s="next"><span>下一節:' + Z(nx[1]) + '</span>' + IC('arrow') + '</button>' : '') + '</div>' +
      '<section class="card"><h3>' + IC('target') + '考考看:' + NAME[t] + '</h3><p class="lead" style="margin-top:0">' + QN + ' 題:' + QD[t] + '。' + (b ? '最高 ' + b.b + ' / ' + QN + ',考過 ' + b.n + ' 次。' : '答錯的會進錯題本。') + '</p><div class="tb" style="margin-bottom:0"><button class="btn' + (nx ? '' : ' pri') + '" type="button" data-s="quiz">' + IC('play') + '<span>開始</span></button></div></section>';
    UI.seg(document.getElementById('subt'), SUB[t].map(function (s) { return [s[0], s[1]]; }), at[t], function (v) { halt(); show(t, v); });
    if (t === 'spell' && at[t] === 'beat') { UI.seg(document.getElementById('bw'), S.BEAT.map(function (w, k) { return [k, S.bare(w[0])]; }), ST8.beat, function (v) { halt(); ST8.beat = +v; drawBeat(); }); drawBeat(); }
    if (t === 'spell' && at[t] === 'spell') { bindSpell(); drawSpell(); }
    if (document.getElementById('jw')) { var g = document.getElementById('jst').getAttribute('data-g'); UI.seg(document.getElementById('jw'), joins(g).map(function (w, k) { return [k, S.bare(w.r)]; }), ST8.join[g] || 0, function (v) { halt(); ST8.join[g] = +v; drawJoin(g); }); drawJoin(g); }
    if (document.getElementById('dw')) { UI.seg(document.getElementById('dw'), S.DEMO.map(function (w, k) { return [k, S.bare(w[0]) + (w[0] === 'はな' ? '(' + w[2] + ')' : '')]; }), ST8.demo, function (v) { halt(); ST8.demo = +v; drawDemo(); }); drawDemo(); }
  }
  function bindSpell() {
    UI.seg(document.getElementById('sc'), S.CON.map(function (c) { return [c, c || '無']; }), ST8.c, function (v) { ST8.c = v; drawSpell(); sayNow(); });
    UI.seg(document.getElementById('sv'), S.VOW.map(function (c) { return [c, c]; }), ST8.v, function (v) { ST8.v = v; drawSpell(); sayNow(); });
  }
  function sayNow() { var x = S.spell(ST8.c, ST8.v, { long: ST8.long, n: ST8.n }); if (x) JP.say(ST8.long || ST8.n ? x.h : KANA.say(x.k)); }

  function halt() { if (RUN) { RUN.stop(); RUN = null; } ACC.stop(); }
  function quiz(t) {
    halt(); UI.stop(); JP.closePop(); cur = t;
    main.innerHTML = '<div class="steps"><ol><li class="on">' + NAME[t] + '</li></ol><button class="stq" type="button" data-s="quit">先到這裡</button></div><div id="stepBox"></div>';
    RUN = QZ.run(document.getElementById('stepBox'), { list: S.list(t, QN), requeue: true, onEnd: function (r) { end(t, r); } }); UI.top();
  }
  function end(t, r) {
    RUN = null; var K = ST.read('lang_jp_kana'), x = K['quiz:' + t] || { b: 0, n: 0 }, s = r.score, n = r.total; x.b = Math.max(x.b, s); x.n++; K['quiz:' + t] = x; ST.write('lang_jp_kana', K);
    main.innerHTML = '<section class="card qres"><div class="big">' + s + ' / ' + n + '</div><div class="msg">' + (s === n ? '全對!' + { spell: '長短都抓得很準。', link: '掛車廂的聲音難不倒你。', accent: '高低看得一清二楚。' }[t] : s >= n / 2 ? '不錯!把答錯的看一下再考一次。' : '先回去看一遍圖解,再來試一次。') + '</div><div class="acts"><button class="btn pri" type="button" data-s="quiz">' + IC('refresh') + '<span>再 ' + QN + ' 題</span></button><button class="btn" type="button" data-s="quit"><span>回到' + NAME[t] + '</span></button></div></section>' +
      (r.wrong.length ? '<section class="card"><h3>' + IC('wrong') + '答錯的 ' + r.wrong.length + ' 題</h3><p class="lead" style="margin-top:0">已經排進錯題本,之後會再考你。</p>' + r.wrong.map(function (q) { return '<div class="wrx"><b>' + Z(q.label) + '</b><p>' + R(q.ex) + '</p></div>'; }).join('') + '</section>' : '');
    UI.top();
  }
  function click(ev) {
    var t = ev.target, b = t.closest('[data-hum]');
    if (b) { UI.stop(); ACC.hum(last((b.closest('.apx,.ty') || b.closest('.card')).querySelectorAll('.trn'), b), b); return true; }
    if (t.closest('[data-say]')) { ACC.stop(); return false; }
    b = t.closest('[data-tg]'); if (b) { var g = b.getAttribute('data-tg'); ST8[g] = !ST8[g]; drawSpell(); sayNow(); return true; }
    b = t.closest('[data-s]'); if (!b) return false;
    var a = b.getAttribute('data-s');
    if (a === 'next') { halt(); UI.stop(); show(cur, SUB[cur][idx(cur, at[cur]) + 1][0]); UI.top(); }
    else if (a === 'quiz') quiz(cur);
    else if (a === 'quit') { halt(); show(cur); UI.top(); }
    else if (a === 'rand') { do { ST8.c = S.CON[Math.floor(Math.random() * S.CON.length)]; ST8.v = S.VOW[Math.floor(Math.random() * S.VOW.length)]; } while (!S.spell(ST8.c, ST8.v)); bindSpell(); drawSpell(); sayNow(); }
    return true;
  }
  /* 一張卡裡有好幾列車:哼按鈕前面最近的那一列 */
  function last(tr, b) { var x = tr[0]; for (var i = 0; i < tr.length; i++) if (tr[i].compareDocumentPosition(b) & 4) x = tr[i]; return x; }

  window.SNDP = { has: function (t) { return !!SUB[t]; }, show: show, quiz: quiz, click: click, halt: halt, SUB: SUB };
})();
