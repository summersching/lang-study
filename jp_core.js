/* jp_core.js — 日文顯示、點讀、朗讀、進度(單一來源)· v1(2026-12-21)
   ------------------------------------------------------------------
   內容用簡單標記寫(jp_lessons.js 的日文句子):
     · 詞和詞之間空一格(畫面上不會出現空白)
     · {漢字|かな}   標讀音(只標在漢字上)
     · 詞=字典鍵     這個詞查 jp_dict.js 哪一筆(動詞變化、同字不同意思時才寫),例:{温|あたた}めます=温める、で=で:手段
     · #中文         小註解(不念、不轉羅馬拼音),例:#(只回答)
     · ___           填空格
     · 標點(。、!?「」→ 〜)單獨一格
   中文說明裡要放日文時用〔…〕包起來(JP.rich 會變成可以點讀的日文);**粗體**。
   功能:
     JP.parse(標記) 詞的陣列 · JP.html(標記, 選項) 畫面用的 HTML · JP.rich(中文混日文) · JP.plain(標記) 朗讀用的純文字
     JP.romaji(假名) 羅馬拼音(長音寫成 ou、ii,例:おとうさん → otousan;助詞は/を/へ 依字典寫成 wa/o/e)
     JP.say(文字, {pitch, voice, rate, onstart, onend, lang 不寫=日文、zh-TW=中文}) 用手機內建日文語音念(語速看設定)· JP.stop() 停止
     JP.warm() 在按鈕的點擊裡先叫醒語音(iPhone 規定第一次發音要在點擊當下)· JP.mk(字典鍵) 做出帶讀音的標記
     點讀:點 .jw(可點的詞)→ 小卡(讀音、羅馬拼音、中文、詞性、原形、加入單字本、漢字小卡)並念出來
     讀音顯示:html[data-yomi] = kana 漢字上標假名(預設)/ roma 再加羅馬拼音 / none 不標(點了才看)
     遮住中文 / 日文:區塊加 .hz / .hj,點被遮住的那句可以偷看(再點一次遮回去)
     進度:JP.prog(課) / JP.progSet(課, 修改函式)
   設定放在右上角「Aa」(prefs.js 讀 PREFS_EXTRA):日文讀音、朗讀速度
   儲存:localStorage lang_jp_yomi、lang_jp_rate、lang_jp_prog(全部 lang_ 開頭,和考照 App 同一個網域,避免撞名)
   朗讀用瀏覽器內建的 Web Speech API,沒有錄音檔、免費。有內建(離線)日文語音時只用內建的;沒有才用瀏覽器提供的線上語音。
   變更履歷:v2 (2026-12-23) 點讀小卡加「加入單字本」與漢字小卡連結;JP.mk、JP.warm;朗讀可以指定語速與開始通知
             v1 (2026-12-21) 初版(第 1 課「超商」);讀音改成不撐開字距的標法(.rb/.rt)、數字不標讀音;
             JP.zh() 中文裡的假名改用日文字型;〔句子〕自動加「」 */
(function (root) {
  'use strict';
  var LS = {
    get: function (k) { try { return root.localStorage ? root.localStorage.getItem(k) : null; } catch (e) { return null; } },
    set: function (k, v) { try { root.localStorage.setItem(k, v); } catch (e) {} }
  };
  function dict() { return (typeof JPDICT !== 'undefined') ? JPDICT : (root.JPDICT || {}); }
  var PUNCT = /^[。、!?!?「」『』…()()〜~,.:;→・\-—]+$/;
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function k2h(s) { return String(s || '').replace(/[ァ-ヶ]/g, function (c) { return String.fromCharCode(c.charCodeAt(0) - 0x60); }); }
  function base(k) { return String(k).split(':')[0]; }

  /* ---- 解析標記 ---- */
  function splitKey(ch) {
    var depth = 0;
    for (var i = 0; i < ch.length; i++) {
      var c = ch.charAt(i);
      if (c === '{') depth++;
      else if (c === '}') depth--;
      else if (c === '=' && depth === 0) return [ch.slice(0, i), ch.slice(i + 1)];
    }
    return [ch, null];
  }
  function parse(m) {
    var out = [];
    String(m == null ? '' : m).trim().split(/\s+/).forEach(function (ch) {
      if (!ch) return;
      if (ch.charAt(0) === '#') { out.push({ t: 'note', s: ch.slice(1) }); return; }
      if (ch === '___') { out.push({ t: 'blank' }); return; }
      if (PUNCT.test(ch)) { out.push({ t: 'punct', s: ch }); return; }
      var kv = splitKey(ch), body = kv[0], s = '', r = '', h = '', okR = true, hid = false, oa = -1, oz = 0, sl = 1;   /* oa、oz:讀音比字長時,左右各凸出幾個字寬;sl:最後一個字的讀音右邊還空幾個字寬(1 = 後面是假名,不用管)*/
      body.replace(/\{([^|}]+)\|([^}]+)\}|([^{]+)/g, function (_, kj, rd, txt) {
        if (kj) {
          s += kj; r += rd;
          /* 讀音放在字的正上方、不把字距撐開(瀏覽器內建的 ruby 遇到長讀音會把「弁当」拆成「弁 当」);
             含數字或英文字母的(例 680円、IC)不標:讀音太長會蓋到旁邊的字;詞下面加虛線(.hid),點一下就看得到 */
          var skip = /[0-9０-９A-Za-z]/.test(kj);
          if (skip) hid = true;
          oz = skip ? 0 : Math.max(0, (rd.length * .56 - kj.length) / 2); sl = skip ? 1 : Math.max(0, (kj.length - rd.length * .56) / 2); if (oa < 0) oa = oz;
          h += skip ? esc(kj) : '<span class="rb">' + esc(kj) + '<span class="rt" aria-hidden="true">' + esc(rd) + '</span></span>';
          return '';
        }
        s += txt; h += esc(txt); oz = 0; sl = 1; if (oa < 0) oa = 0;
        for (var i = 0; i < txt.length; i++) {
          var c = txt.charAt(i);
          if (/[㐀-鿿々]/.test(c)) okR = false; else r += c;
        }
        return '';
      });
      out.push({ t: 'w', s: s, r: okR ? r : '', h: h, k: kv[1] || s, hid: hid, oa: Math.max(0, oa), oz: oz, sl: sl });
    });
    return out;
  }

  /* ---- 羅馬拼音(平文式;長音照寫:おう → ou、ー → 重複前一個母音) ---- */
  var R1 = { 'あ': 'a', 'い': 'i', 'う': 'u', 'え': 'e', 'お': 'o', 'か': 'ka', 'き': 'ki', 'く': 'ku', 'け': 'ke', 'こ': 'ko', 'さ': 'sa', 'し': 'shi', 'す': 'su', 'せ': 'se', 'そ': 'so',
    'た': 'ta', 'ち': 'chi', 'つ': 'tsu', 'て': 'te', 'と': 'to', 'な': 'na', 'に': 'ni', 'ぬ': 'nu', 'ね': 'ne', 'の': 'no', 'は': 'ha', 'ひ': 'hi', 'ふ': 'fu', 'へ': 'he', 'ほ': 'ho',
    'ま': 'ma', 'み': 'mi', 'む': 'mu', 'め': 'me', 'も': 'mo', 'や': 'ya', 'ゆ': 'yu', 'よ': 'yo', 'ら': 'ra', 'り': 'ri', 'る': 'ru', 'れ': 're', 'ろ': 'ro', 'わ': 'wa', 'ゐ': 'i', 'ゑ': 'e', 'を': 'o', 'ん': 'n',
    'が': 'ga', 'ぎ': 'gi', 'ぐ': 'gu', 'げ': 'ge', 'ご': 'go', 'ざ': 'za', 'じ': 'ji', 'ず': 'zu', 'ぜ': 'ze', 'ぞ': 'zo', 'だ': 'da', 'ぢ': 'ji', 'づ': 'zu', 'で': 'de', 'ど': 'do',
    'ば': 'ba', 'び': 'bi', 'ぶ': 'bu', 'べ': 'be', 'ぼ': 'bo', 'ぱ': 'pa', 'ぴ': 'pi', 'ぷ': 'pu', 'ぺ': 'pe', 'ぽ': 'po', 'ゔ': 'vu',
    'ぁ': 'a', 'ぃ': 'i', 'ぅ': 'u', 'ぇ': 'e', 'ぉ': 'o', 'ゃ': 'ya', 'ゅ': 'yu', 'ょ': 'yo', 'ゎ': 'wa' };
  var R2 = { 'きゃ': 'kya', 'きゅ': 'kyu', 'きょ': 'kyo', 'しゃ': 'sha', 'しゅ': 'shu', 'しょ': 'sho', 'ちゃ': 'cha', 'ちゅ': 'chu', 'ちょ': 'cho', 'にゃ': 'nya', 'にゅ': 'nyu', 'にょ': 'nyo',
    'ひゃ': 'hya', 'ひゅ': 'hyu', 'ひょ': 'hyo', 'みゃ': 'mya', 'みゅ': 'myu', 'みょ': 'myo', 'りゃ': 'rya', 'りゅ': 'ryu', 'りょ': 'ryo', 'ぎゃ': 'gya', 'ぎゅ': 'gyu', 'ぎょ': 'gyo',
    'じゃ': 'ja', 'じゅ': 'ju', 'じょ': 'jo', 'ぢゃ': 'ja', 'ぢゅ': 'ju', 'ぢょ': 'jo', 'びゃ': 'bya', 'びゅ': 'byu', 'びょ': 'byo', 'ぴゃ': 'pya', 'ぴゅ': 'pyu', 'ぴょ': 'pyo',
    /* 外來語 */
    'ふぁ': 'fa', 'ふぃ': 'fi', 'ふぇ': 'fe', 'ふぉ': 'fo', 'てぃ': 'ti', 'でぃ': 'di', 'とぅ': 'tu', 'どぅ': 'du', 'うぃ': 'wi', 'うぇ': 'we', 'うぉ': 'wo',
    'しぇ': 'she', 'じぇ': 'je', 'ちぇ': 'che', 'ゔぁ': 'va', 'ゔぃ': 'vi', 'ゔぇ': 've', 'ゔぉ': 'vo', 'てゅ': 'tyu', 'でゅ': 'dyu', 'つぁ': 'tsa' };
  function romaji(kana) {
    var s = k2h(kana), out = '', i = 0;
    while (i < s.length) {
      var c = s.charAt(i), two = s.substr(i, 2);
      if (c === 'っ') {
        var nx = R2[s.substr(i + 1, 2)] || R1[s.charAt(i + 1)] || '';
        out += nx ? (nx.indexOf('ch') === 0 ? 't' : nx.charAt(0)) : '';
        i++; continue;
      }
      if (c === 'ー') { var mv = out.match(/[aeiou](?=[^aeiou]*$)/); out += mv ? mv[0] : ''; i++; continue; }
      if (R2[two]) { out += R2[two]; i += 2; continue; }
      if (c === 'ん') { out += /[あいうえおやゆよ]/.test(s.charAt(i + 1)) ? "n'" : 'n'; i++; continue; }
      out += (R1[c] !== undefined) ? R1[c] : c;
      i++;
    }
    return out;
  }
  var PRO = { '。': '.', '、': ',', '!': '!', '?': '?', '!': '!', '?': '?', '「': '“', '」': '”', '『': '“', '』': '”', '…': '...', '→': '→', '〜': '~', '・': '·' };
  /* 數字的讀音照位數分開,比較好讀:せんさんびゃくはちじゅうえん → せん さんびゃく はちじゅう えん */
  function numSp(s, r) { return /[0-9０-９]/.test(s) ? String(r).replace(/(まん|せん|ぜん|ひゃく|びゃく|ぴゃく|じゅう|がつ|じ(?=はん))(?=.)/g, '$1 ') : r; }
  /* 動詞、形容詞變化很長時,羅馬拼音在補助動詞前面空一格,比較好讀;「てはいけない」的は念 wa。
     例:いれてはいけない → いれて わ いけない、もっていなかった → もって いなかった、ひらこうとする → ひらこう と する */
  function auxSp(r, e, b) {
    r = k2h(r); e = e || {};
    var st = '', sr = e.r || b || '';
    if (/する$/.test(b || '') && b.length > 2) { st = k2h(sr).replace(/する$/, ''); if (r.indexOf(st) === 0 && r.length > st.length) r = st + ' ' + r.slice(st.length); }
    if (/な形容詞/.test(e.p || '') && /に$/.test(r)) r = r.replace(/に$/, ' に');
    return r.replace(/^もってかえ/, 'もって かえ')
      .replace(/なければ(なり|なら)/, 'なければ $1')
      .replace(/([てで])は(いけ)/, '$1 わ $2')
      .replace(/([てで])も(いい)/, '$1 も $2')
      .replace(/([てで])(しまい|しまう|しまっ|くれ|くだ|あげ|みま|みた|みる|いま|いた|いな|いる|おき|おく)/, '$1 $2')
      .replace(/([おこそとのほもよろごぞどぼぽ]う)と(し|する)/, '$1 と $2');
  }
  function tokRo(t) {
    if (t.t === 'punct') return t.s.split('').map(function (c) { return PRO[c] || ''; }).join('');
    if (t.t !== 'w') return '';
    var e = dict()[t.k];
    if (e && e.ro && t.s === base(t.k)) return e.ro;
    var r = t.r || (e && t.s === base(t.k) ? (e.r || t.s) : '');
    return romaji(auxSp(numSp(t.s, r), t.s === base(t.k) && !/する$/.test(t.k) ? null : e, base(t.k)));
  }
  function roLine(toks) {
    var out = '';
    toks.forEach(function (t) {
      var r = tokRo(t);
      if (!r) return;
      if (t.t === 'punct') {
        if (r === '“') out += (out ? ' ' : '') + r;
        else if (r === '→') out += ' → ';
        else out += r;
      } else out += (out && !/[“\s]$/.test(out) ? ' ' : '') + r;
    });
    out = out.replace(/\s+/g, ' ').trim().replace(/([.?!→]\s+)([a-z])/g, function (_, a, b) { return a + b.toUpperCase(); });
    return out.replace(/^[“(.\s]*[a-z]/, function (x) { return x.toUpperCase(); });
  }
  /* 朗讀用的純文字(→ 換成句號,讓語音停一下) */
  function plain(m) {
    return parse(m).map(function (t) { return t.t === 'w' ? t.s : t.t === 'punct' ? (t.s === '→' ? '。' : t.s) : ''; }).join('');
  }
  var TAIL = /^(は|が|を|に|で|と|の|も|へ|か|や|ね|よ|な|だ|です|から|まで|より|だけ|でも|には|では|ので|のに|けど|しか|なら|ほど|にも|へも|かな|かも|んだ|んです|でした|だった|までに|さん|ちゃん)$/;
  /* 這些也跟著前面的詞(看字典鍵,不看字):動詞 + やすい、すぎる…;し、まま、らしい… */
  var STICK = {}; 'すぎる やすい にくい たがる 始める:補助 終わる:補助 続ける:補助 出す:補助 方:方法 し:而且 まま らしい みたい って って:引用 ごろ ぐらい ずつ とか など ばかり ところ:時間點 うち:趁 ながら そうです:聽說 よう:好像 ように ように:變化 ために かどうか かもしれない という について けれど けれども なので なのに だろう でしょう じゃない 抜き 後:多久之後 ように:要求 っぱなし きる:補助 かける:補助 直す:補助 合う:補助 込む:補助 たて がち 気味 っぽい だらけ 向け 向き よう:方法 おき ごと ぶり たび っけ もん こそ とも さえ くせに わりに べき わけ くらい:程度'.split(' ').forEach(function (k) { STICK[k] = 1; });
  /* 畫面用的 HTML:o.noRt 不標讀音、o.noTap 不能點、o.noRo 不要羅馬拼音行、o.inline 羅馬拼音放在後面括號裡 */
  /* 7 個字以上的長詞,很小的手機一行放不下時,只從自然的地方斷(忘れて|しまいました、ポイント|カード)。由上往下,用第一條合的 */
  var CUT = [/^(モバイル)(バッテリー)$/, /^(.*わけに?は)(いか.+|いき.+)$/, /^(.*わけでは)([なあ].+)$/, /^(.*とは)(限.+)$/, /^(.*に)(違い.+)$/, /^(からで)(ないと)$/, /^(ばかりで)(なく)$/, /^(という)(こと|より)$/, /^(.*ことに)(なって.+|して.+)$/, /^(.*た)(とおり.*)$/, /^(〜と)(いっても)$/, /^(.*こと)(はない)$/, /^(.*て)(ください|もらう|しょうがない|たまらない)$/, /^(.*じゃ)(ありません(?:でした)?)$/, /^(.+[てで])((?:しま|いま|いな|くれ|あげ|帰).+)$/, /^(.+ては)(いけ.+)$/, /^(.+なければ)(な.+)$/, /^(.+も)(いい)$/, /^(.+[うよ]と)([しす].+)$/, /^(.+ません)(でした)$/, /^(.+させ)(られ.+)$/,
    /^(.+)((?:ござい|くださ|なりま|さまで).+)$/, /^(.+)((?:アウト|ロッカー|カード|コーヒー|オーダー|ホテル|ペーパー).*)$/, /^(.+?)(ま(?:す|した|せん?))$/, /^(.+?)(な(?:い|かった|かったら|くても))$/];
  function cutAt(s) { for (var i = 0; i < CUT.length; i++) { var m = CUT[i].exec(s); if (m) return m[1].length; } return 0; }
  /* 詞尾 n 個假名標主色(變化表:變掉的那一截);長詞切成兩段時,兩段各標自己的部分 */
  function mark(h, n) { return n > 0 && !/[<>]/.test(h.slice(-n)) ? h.slice(0, -n) + '<b class="ed">' + h.slice(-n) + '</b>' : h; }
  function jwp(h, e) { return '<span class="jwp">' + mark(h, e) + '</span>'; }
  function cutLong(s, h, e, deep) {   /* 切下來的後半段還是很長,再切一次(じゃ|ありません|でした) */
    var n = cutAt(s), k = 0, m, re = /<span class="rb">([^<]*)<span class="rt"[^>]*>[^<]*<\/span><\/span>|[^<]/g;
    while (n && (m = re.exec(h))) { k += m[1] ? m[1].length : 1; if (k > n) break; if (k === n) { var b = h.slice(re.lastIndex), r = s.slice(n); return jwp(h.slice(0, re.lastIndex), e - r.length) + '<wbr>' + (r.length > 6 ? cutLong(r, b, e, 1) : jwp(b, Math.min(e, r.length))); } }
    return deep ? jwp(h, Math.min(e, s.length)) : mark(h, e);
  }
  function html(m, o) {
    o = o || {};
    var toks = parse(m), D = dict();
    /* 一個詞連同前面的開括號、後面的標點包成一組(.ju 不換行),括號、句號才不會落單在行首或行尾;
       助詞、です 這種短的跟前面的詞同一組(日文照「文節」換行),行首才不會是「を」「に」 */
    var units = [], arrow = {}, wide = {}, open = (o.hd ? '<span class="zt">' + esc(o.hd) + '</span>' : '') + (o.q ? '<span class="jpn">「</span>' : ''), len = 0, top = 8, pz = 0, ps = 1, edAt = -1;   /* len:上一組現在幾個字(0=不能再接),top:這一組最多幾個字;pz:上一個詞的讀音往右凸出多少,ps:沒有凸出時右邊還空多少 */
    if (o.ed) toks.forEach(function (t, ti) { if (t.t === 'w' && t.s.slice(-o.ed.length) === o.ed) edAt = ti; });   /* o.ed:要標主色的詞尾(最後一個用它結尾的詞) */
    toks.forEach(function (t, ti) {
      var piece = '', oz = 0;
      if (t.t === 'w') {
        var inner = o.noRt ? esc(t.s) : t.h; var e = ti === edAt ? o.ed.length : 0; inner = t.s.length > 6 ? cutLong(t.s, inner, e) : mark(inner, e);
        if (D[t.k] && !o.noTap) piece = '<span class="jw' + (t.hid && !o.noRt ? ' hid' : '') + (t.s.length > 6 ? ' lg' : '') + '" role="button" tabindex="0" data-k="' + esc(t.k) + '" data-s="' + esc(t.s) + '" data-r="' + esc(t.r) + '">' + inner + '</span>';
        else piece = '<span class="jx' + (t.s.length > 6 ? ' lg' : '') + '">' + inner + '</span>';
        var gap = pz ? pz + t.oa : t.oa - ps; if (gap > .04 && !o.noRt && /^<span class="rb">/.test(t.h)) piece = '<span class="rgap' + (t.oa > .04 ? ' rgw' : '') + '" style="--g:' + gap.toFixed(2) + 'em">' + piece + '</span>';   /* 兩個長讀音緊鄰:中間讓一點空間 */
        pz = t.oz; ps = t.sl;
        var fit = false;
        if (len && !open) {
          if (STICK[t.k]) { for (var n = len + t.s.length, j = ti + 1; toks[j] && toks[j].t === 'w' && TAIL.test(toks[j].s); j++) n += toks[j].s.length; if (n <= 10) { fit = true; top = 10; } }   /* 連同後面的「です、に」都放得下才接,不然「です」會落單 */
          else { fit = TAIL.test(t.s) && len + t.s.length <= (t.s === 'か' ? 11 : top); if (!fit && len > 7 && len <= 10 && t.s.length === 1 && TAIL.test(t.s)) { fit = true; wide[units.length - 1] = 1; } }
        }
        if (fit) { units[units.length - 1] += '<wbr>' + piece; len += t.s.length; return; }   /* <wbr>:平常不作用,只有一組比那一格還寬時才從這裡換行(lang.css) */
        units.push(open + piece); open = ''; len = t.s.length; top = 8; return;
      }
      if (!(t.t === 'punct' && /^[」』))]+$/.test(t.s))) len = 0; pz = 0; ps = 1;   /* 」後面的助詞也跟著(「大丈夫です」の) */
      if (t.t === 'punct') {
        var ph = '<span class="jpn' + (t.s === '→' ? ' jar' : /^[?!?!]+$/.test(t.s) && toks[ti + 1] && toks[ti + 1].t === 'w' ? ' jqm' : '') + '">' + esc(t.s) + '</span>';
        if (/^[「『((〔【]+$/.test(t.s)) { open += ph; return; }
        if (units.length && /^[」』))〕】、。,.!?!?…~〜ー]+$/.test(t.s)) { units[units.length - 1] += ph; return; }
        if (t.s === '→') arrow[units.length] = 1;
        piece = ph;
      } else if (t.t === 'note') piece = '<span class="jnote">' + esc(t.s) + '</span>';
      else if (t.t === 'blank') piece = '<span class="jblank" aria-label="空格"></span>';
      units.push(open + piece); open = '';
    });
    if (open) units.push(open);
    if (o.q) { if (units.length) units[units.length - 1] += '<span class="jpn">」</span>'; else units.push('<span class="jpn">」</span>'); }
    if (o.tl) { if (units.length) units[units.length - 1] += '<span class="zt">' + esc(o.tl) + '</span>'; else units.push('<span class="zt">' + esc(o.tl) + '</span>'); }   /* 中文裡緊接在後面的「、。)」 */
    /* 「問句 → 回答」:問句一組、從 → 開始一組(.jans),一行放不下時整段回答換到下一行,問句不會被切開 */
    var ans = Object.keys(arrow).length > 0 && !arrow[0], h = (ans ? '<span class="jans">' : '') + units.map(function (u, i) {
      var pre = arrow[i] ? (ans ? '</span>' : '') + '<span class="jans">' : '';
      if (arrow[i]) ans = true;
      return pre + (i && /^(?:<[^>]*>)*〜/.test(u) ? '<wbr>' : '') + '<span class="ju' + (wide[i] ? ' wl' : '') + '">' + u + '</span>';
    }).join('') + (ans ? '</span>' : '');
    var ro = '';
    if (!o.noRo) { var line = roLine(toks); if (line) ro = o.inline ? '<span class="ro ri">(' + esc(line.charAt(0).toLowerCase() + line.slice(1)) + ')</span>' : '<span class="ro">' + esc(line) + '</span>'; }
    return '<span class="jl" lang="ja">' + h + '</span>' + ro;
  }
  /* 中文字串:跳脫 HTML,並把裡面的假名包成 lang="ja"(中文字型的假名字距很寬,改用日文字型) */
  var KANA = /[\u3040-\u30ff\u31f0-\u31ff\u301c\uff66-\uff9f]+(?:[\u4e00-\u9fff\u3005]{1,2}[\u3040-\u30ff\u31f0-\u31ff\uff66-\uff9f]+)*/g;
  /* 括號裡(或整串)就是一句日文、而且漢字開頭的(「大丈夫です」),連漢字一起包;含「形、的、是…」的是中文說明,只包假名 */
  var JPQ = /([「『((/]|^)([\u4e00-\u9fff\u3005]{1,4}[\u3041-\u309f][\u3041-\u309f\u30a0-\u30ff\u4e00-\u9fff\u3005]*)(?=[」』))/]|$)/g, NOTJP = /^[和跟給在]|形|去掉|的|是|不|了|加|念|個|有|沒|小[っゃゅょ]/;
  function zk(k) { if (/^[・ー〜]+$/.test(k)) return k;   /* 中文裡單獨的「・」是標點,不是日文 */
    return '<span class="zk' + (k.length <= 12 ? ' zs' : '') + '" lang="ja">' + k + '</span>'; }   /* zs:短的不從中間斷行 */
  /* 中文裡直接寫的「出す」「思います」「寒かった」:漢字和後面的假名是同一個詞(字典裡的動詞、形容詞…),包在一起,行尾才不會切成「出|す」 */
  var ROW = { 'す': 'さしすせそ', 'く': 'かきくけこいっ', 'ぐ': 'がぎぐげごい', 'う': 'わいうえおっ', 'つ': 'たちつてとっ', 'む': 'まみむめもん', 'ぶ': 'ばびぶべぼん', 'ぬ': 'なにぬねのん', 'る': 'らりるれろっまなてたよずちさい', 'い': 'いくかけさそ' };
  var OKU = null, KZ = new RegExp('([\\u4e00-\\u9fff\\u3005]{0,3})(' + KANA.source + ')', 'g');
  function oku() {
    var D = dict(), o = {}, n = 0;
    if (OKU) return OKU;
    Object.keys(D).forEach(function (k) {
      var m = /^([\u4e00-\u9fff\u3005]{1,3})([\u3041-\u3096]+)/.exec(base(k)); if (!m) return;
      n++; o[m[1]] = (o[m[1]] || '') + (m[2] === 'する' ? 'すしさせで' : m[2].length === 1 && /動詞|い形容詞/.test(D[k].p || '') && base(k).length === m[0].length && ROW[m[2]] || m[2].charAt(0));
    });
    return n ? (OKU = o) : o;   /* 字典還沒載入時不記 */
  }
  function kz(_, a, b) {
    var O = oku(), n = a.length;
    while (n && (O[a.slice(-n)] || '').indexOf(b.charAt(0)) < 0) n--;
    return a.slice(0, a.length - n) + zk(a.slice(a.length - n) + b);
  }
  function zh(t) {
    var keep = [];
    return esc(t).replace(JPQ, function (m, a, b) { return NOTJP.test(b) ? m : a + '\u0001' + (keep.push(b) - 1) + '\u0002'; })
      .replace(KZ, kz).replace(/\u0001(\d+)\u0002/g, function (_, i) { return zk(keep[i]); });
  }
  /* 中文說明(可混〔日文標記〕與 **粗體**)。
     〔〕裡是一句話(兩個詞以上,或以。?!結尾)時,畫面上自動加「」並拿掉句尾的。(中文裡引用日文比較好讀);
     前後已經有「」的不再加 */
  function rich(text, o) {
    o = o || {};
    var parts = String(text == null ? '' : text).replace(/〕= /g, '〕 = ').split(/(〔[^〕]*〕)/), orig = parts.slice(), hd = {}, tl = {};
    /* 〔〕前面的開括號、後面的標點跟日文放在同一組,行首才不會是「、」、行尾才不會是「(」 */
    parts.forEach(function (p, i) {
      if (!/^〔[^〕]*〕$/.test(p)) return;
      var a = /[「『((]$/.exec(parts[i - 1] || ''), b = /^[、,。.;;::!!??))」』…]+/.exec(parts[i + 1] || '');
      if (a) { hd[i] = a[0]; parts[i - 1] = parts[i - 1].slice(0, -1); }
      if (b) { tl[i] = b[0]; parts[i + 1] = parts[i + 1].slice(b[0].length); }
    });
    return parts.map(function (part, i) {
      if (/^〔[^〕]*〕$/.test(part)) {
        var m = part.slice(1, -1), toks = parse(m), words = toks.filter(function (t) { return t.t === 'w'; }).length;
        var last = toks[toks.length - 1], sent = !!(last && last.t === 'punct' && /^[。?!?!]$/.test(last.s));
        var prev = orig[i - 1] || '', next = orig[i + 1] || '';
        var quoted = /「$/.test(prev) || /^」/.test(next);
        if (sent && !quoted) m = m.replace(/\s*[。?!?!]\s*$/, '');
        return '<span class="jin">' + html(m, { inline: true, noRt: o.noRt, noTap: o.noTap, q: (sent || words > 1) && !quoted, hd: hd[i], tl: tl[i] }) + '</span>';
      }
      return o.nb && part.indexOf('**') < 0 ? (part.match(NBS) || []).map(function (x) { return x.length <= o.nb ? '<span class="nb">' + zh(x) + '</span>' : zh(x); }).join('') : zh(part);
    }).join('').replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>');   /* 接好才換粗體:**〔…〕** 也可以 */
  }
  /* o.nb:照標點切開,幾個字以內的整段不換行(表格窄的欄位才不會被擠成一個字一行) */
  var NBS = /\(?[^、,;:。?!(]*[、,;:。?!]+|\(?[^、,;:。?!(]+|\(/g;   /* 「(」跟著後面那一段:「疑問詞當主語|(回答也用が)」才分得開 */
  /* 字典鍵 → 標記,漢字部分配上讀音(例:温める + あたためる → {温|あたた}める;いる:需要 → いる=いる:需要) */
  var KJ = /[㐀-鿿々0-9０-９A-Za-z]/;
  function mk(k) {
    var b = base(k), r = (dict()[k] || {}).r || '', tail = b !== k ? '=' + k : '';
    if (!r || !KJ.test(b)) return b + tail;
    var runs = b.match(/[㐀-鿿々0-9０-９A-Za-z]+|[^㐀-鿿々0-9０-９A-Za-z]+/g);
    var m = new RegExp('^' + runs.map(function (x) { return KJ.test(x) ? '(.+?)' : '(' + k2h(x).replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')'; }).join('') + '$').exec(k2h(r)), i = 0;
    if (!m) return '{' + b + '|' + r + '}' + tail;
    return runs.map(function (x, n) { var len = m[n + 1].length, rd = r.substr(i, len); i += len; return KJ.test(x) ? '{' + x + '|' + rd + '}' : x; }).join('') + tail;
  }
  function today() { var d = new Date(); return d.getFullYear() + '.' + (d.getMonth() + 1) + '.' + d.getDate(); }

  var API = { mk: mk, parse: parse, romaji: romaji, roLine: roLine, plain: plain, html: html, rich: rich, zh: zh, esc: esc, base: base, k2h: k2h, today: today, dict: dict };
  /* 這個詞現在是什麼變化(點讀小卡用)→ [說明, 形的代號];先用變化機(jp_conj.js)比對,比不到的(〜ています、〜てもいい…)用下面的規則。
     認不出來就不寫。規則比較長的先比對。第三欄是文法點(JPGLINK['@…'],名稱在 GL)*/
  var GL = { tai: '〜たい', sou: '〜そう', teiru: '〜ている', temoii: '〜てもいい', nakereba: '〜なければ', temiru: '〜てみる', teshimau: '〜てしまう', chau: '〜ちゃう', teoku: '〜ておく', tari: '〜たり', tara: '〜たら', nagara: '〜ながら', teageru: '〜て くれる', oninaru: 'お〜ください', naide: '〜ないで', temo: '〜ても', saserareru: '〜させられる' };
  var FORMS = [
    [/ないで$|ずに$/, '不要…、沒…就…', 'naide'], [/(させ|[わかがさたなばまら]さ)られ(る|て|た|ない|ます|ました|ません|ませんでした)$|[わかがさたなばまら]され(る|て|た|ない|ます|ました|ません|ませんでした)$/, '被逼著…、不得不…', 'saserareru'],
    [/たくなかった$/, '(那時候)不想…', 'tai'], [/たかった$/, '(那時候)想…', 'tai'], [/たくない$/, '不想…', 'tai'], [/たくて$/, '因為想…', 'tai'], [/たければ$/, '如果想…', 'tai'], [/たい$/, '想…', 'tai'],
    [/[てで]る$/, '正在…、…著(口語)', 'teiru'], [/なきゃ$|なくちゃ$/, '必須…(口語)', 'nakereba'], [/ちゃ$|じゃ$/, '不可以…(口語)', 'temoii'], [/[とど]く$/, '先…好(口語)', 'teoku'], [/[ただ]ら$/, '…的話、…之後', 'tara'],
    [/そう[なに]?$/, '看起來快要…、看起來會…', 'sou'], [/[ただ]り$/, '…啦、…啦(舉例)', 'tari'],
    [/なければなり?ま?せん$|なければならない$/, '必須…', 'nakereba'], [/なくてもいい$/, '不必…', 'nakereba'], [/[てで]もいい$/, '可以…', 'temoii'], [/[てで]は(いけない|いけません)$/, '不可以…', 'temoii'],
    [/(?:ちゃ|じゃ)(?:った|いました)$/, '…掉了、不小心…了(口語)', 'chau'], [/(?:ちゃ|じゃ)(?:う|います)$/, '…掉、不小心…(口語)', 'chau'], [/[てで]しまいました$/, '不小心…了、可惜', 'teshimau'], [/たく$/, '想…(後面接「なる」)', 'tai'], [/[^少]なく$/, '否定(後面接「なる」= 變得不…)', 'nai'], [/[てで]くれました$/, '別人為我做了…', 'teageru'], [/[てで]あげました$/, '我為別人做了…', 'teageru'], [/[てで]みました$/, '試著…了', 'temiru'],
    [/[てで]いない$/, '沒有…(狀態)', 'teiru'], [/うとしました$/, '正要…', 'vol'], [/うとする$/, '想要去…', 'vol'], [/[てで]いなかった$/, '(那時)沒有…', 'teiru'], [/[てで]いたら$/, '正…的時候', 'teiru'], [/[てで]い(?:ました|た)$/, '(那時)正…著', 'teiru'], [/[てで]い(?:ます|る)$/, '正在…、…著', 'teiru'], [/[てで]いません$/, '沒有…(狀態,禮貌)', 'teiru'],
    [/ながら$/, '一邊…一邊…', 'nagara'], [/[てで]も$/, '就算…也', 'temo'], [/ませんでした$/, '過去否定(禮貌)', 'masu'], [/ません$/, '否定(禮貌)', 'masu'], [/^お.+します$/, '謙讓說法(我為您…)', 'oninaru'], [/ましょうか?$/, '要不要…、…吧', 'vol'],
    [/ました$/, '過去(禮貌)', 'masu'], [/ます$/, 'ます形(禮貌)', 'masu'], [/なかった$/, '過去否定', 'nai'], [/ない$/, 'ない形(否定)', 'nai'], [/れば$|えば$|けば$|せば$/, '如果…', 'ba'],
    [/なさい$/, '快…(大人對小孩)', 'imp'], [/[^ら]れる$/, '可能形(口語,少了「ら」)', 'pot']
  ];
  /* 可能形、被動形、使役形自己也是「る」結尾的動詞,後面還會再變:できます、行かれます、食べさせて */
  var TWICE = { 'ます': '禮貌', 'ません': '禮貌、否定', 'ました': '禮貌、過去', 'ませんでした': '禮貌、過去否定', 'て': '再接下一句', 'た': '過去', 'ない': '否定', 'なかった': '過去否定', 'たい': '想…', 'なく': '否定,接「なる」= 變得不…' };
  function formOf(s, b, p, k) {
    if (s === b) return ['', ''];
    var adj = /形容詞/.test(p || ''), i, C = root.CONJ, hit;
    if (/^でし?た$/.test(s)) return ['過去(禮貌)', ''];
    if (adj) return [/かった$/.test(s) ? (/なかった$/.test(s) ? '過去否定' : '過去') : /くない$/.test(s) ? '否定' : /くて$/.test(s) ? 'て形(而且、因為)' : /そう$/.test(s) ? '看起來…' : /[にく]$/.test(s) ? '修飾動詞(…地)' : /ければ$/.test(s) ? '如果…' : '', /そう$/.test(s) ? 'sou' : ''];
    if (C && k && typeof C.type(k) === 'number') {
      hit = Object.keys(C.FORMS).filter(function (f) { var o = f !== 'ru' && C.make(k, f); return o && o.s === s; });
      if (hit.length) return [hit.length > 1 ? hit.map(function (f) { return C.FORMS[f].t; }).join('、') : C.FORMS[hit[0]].t + '(' + C.FORMS[hit[0]].z.replace(/\(.*\)/, '') + ')', hit[0]];
      hit = C.make(k, 'masu'); if (hit && hit.s === s + 'ます') return ['ます形去掉「ます」', 'masu'];
      if (hit && s.charAt(0) === 'お' && b.charAt(0) !== 'お' && hit.s === s.slice(1) + 'ます') return ['お + ます形去掉「ます」(敬語)', 'oninaru'];
      hit = ['pot', 'pas', 'cau'].filter(function (f) { var o = C.make(k, f), m = o && /る$/.test(o.s) && s.indexOf(o.s.slice(0, -1)) === 0 ? TWICE[s.slice(o.s.length - 1)] : ''; return !!m; });
      if (hit.length) return [hit.map(function (f) { return C.FORMS[f].t; }).join('、') + '(' + (hit.length > 1 ? '' : hit[0] === 'pas' ? '被…;也是很客氣的說法,' : C.FORMS[hit[0]].z.split('、')[0] + ',') + TWICE[s.slice(C.make(k, hit[0]).s.length - 1)] + ')', hit[0]];
    }
    for (i = 0; i < FORMS.length; i++) if (FORMS[i][0].test(s)) return [FORMS[i][1], FORMS[i][2]];
    if (!/動詞/.test(p || '')) return ['', ''];
    if (/[てで]$/.test(s)) return ['て形', 'te'];
    if (/[ただ]$/.test(s)) return ['た形(過去)', 'ta'];
    return ['', ''];
  }
  API.formOf = formOf; API.GL = GL;

  root.JP = API;
  if (typeof document === 'undefined') return;   // 開發工具(Node)只用上面這些

  /* ---- 讀音顯示 ---- */
  var YOMI = ['kana', 'roma', 'none'];
  function yomi() { var v = LS.get('lang_jp_yomi'); return YOMI.indexOf(v) >= 0 ? v : 'kana'; }
  function applyYomi(v) { document.documentElement.setAttribute('data-yomi', YOMI.indexOf(v) >= 0 ? v : yomi()); }
  applyYomi();
  function rate() { var r = parseFloat(LS.get('lang_jp_rate')); return r >= 0.5 && r <= 1.5 ? r : 0.9; }
  /* 右上角「Aa」多兩組設定(prefs.js 讀 PREFS_EXTRA) */
  root.PREFS_EXTRA = (root.PREFS_EXTRA || []).concat([
    { t: '日文讀音', k: 'lang_jp_yomi', d: 'kana', o: [['kana', '標假名'], ['roma', '+羅馬'], ['none', '不標']], f: applyYomi },
    { t: '朗讀速度', k: 'lang_jp_rate', d: '0.9', o: [['0.7', '慢'], ['0.9', '標準'], ['1.1', '快']] }
  ]);

  /* ---- 朗讀(手機內建語音) ---- */
  var VOICES = [], hinted = false, SAYT = 0, STOPT = 0, UTT = null;   /* SAYT 等著要念的計時;UTT 留著正在念的句子(不留的話有些瀏覽器收不到「念完了」) */
  function loadVoices() {
    try {
      var all = root.speechSynthesis ? root.speechSynthesis.getVoices() : [];
      VOICES = all.filter(function (v) { return /^ja([-_]|$)/i.test(v.lang || ''); });
      /* 有內建(離線)的日文語音就只用內建的;沒有才用線上的,不然離線時會有人沒聲音 */
      var local = VOICES.filter(function (v) { return v.localService; });
      if (local.length) VOICES = local;
      VOICES.sort(function (a, b) { return Number(b['default']) - Number(a['default']); });
      return all.length;
    } catch (e) { VOICES = []; return 0; }
  }
  if (root.speechSynthesis) {
    loadVoices();
    try { root.speechSynthesis.addEventListener('voiceschanged', loadVoices); } catch (e) {}
  }
  function zhVoice() {
    var a = []; try { a = root.speechSynthesis.getVoices(); } catch (e) {}
    return a.filter(function (v) { return /^zh[-_](TW|Hant)/i.test(v.lang || '') && v.localService; })[0] || a.filter(function (v) { return /^zh[-_](TW|Hant)/i.test(v.lang || ''); })[0] || a.filter(function (v) { return /^(zh|cmn)/i.test(v.lang || ''); })[0] || null;
  }
  function say(text, o) {
    o = o || {};
    text = String(text == null ? '' : text).replace(/[#＿_]/g, '').trim();
    if (!text) return false;
    if (!root.speechSynthesis || !root.SpeechSynthesisUtterance) { toast('這個瀏覽器不支援朗讀'); return false; }
    try {
      /* 正在念別句才先停掉;停掉後隔一下再念(有些手機 cancel 後馬上 speak 會沒聲音) */
      clearTimeout(SAYT);
      var busy = root.speechSynthesis.speaking || root.speechSynthesis.pending;
      if (busy) root.speechSynthesis.cancel();
      if (Date.now() - STOPT < 80) busy = true;   /* 剛按過停止,也隔一下再念 */
      var u = UTT = new SpeechSynthesisUtterance(text);
      u.lang = o.lang || 'ja-JP'; u.rate = o.rate || (o.lang ? 1 : rate()); u.pitch = o.pitch || 1;
      var n = VOICES.length ? 0 : loadVoices();
      if (o.lang) { var zv = zhVoice(); if (zv) u.voice = zv; }   /* 講義的「連中文一起念」 */
      else if (VOICES.length) u.voice = VOICES[(o.voice || 0) % VOICES.length];
      if (o.onstart) u.onstart = o.onstart;
      if (o.onend) { var done = false, fin = function () { if (done) return; done = true; o.onend(); }; u.onend = fin; u.onerror = fin; }
      if (busy) SAYT = setTimeout(function () { root.speechSynthesis.speak(u); }, 80); else root.speechSynthesis.speak(u);
      /* 語音清單有載到、但沒有日文語音時,提示一次(有些手機清單不完整,所以只說「如果聽不到」) */
      if (!VOICES.length && !hinted) setTimeout(function () {
        var total = loadVoices();
        if (!VOICES.length && total && !hinted) { hinted = true; toast('如果聽不到聲音:確認手機沒有開靜音;或到手機「設定」搜尋「文字轉語音」,加入日文語音。', 7000); }
      }, 1500);
      return true;
    } catch (e) { return false; }
  }
  /* iPhone 規定第一次發音要在「點擊當下」呼叫;之後要隔一下才念的(例如出題後自動播放),先在按鈕的點擊裡叫一次 */
  var WARM = false;
  function warm() {
    if (WARM || !root.speechSynthesis || !root.SpeechSynthesisUtterance) return;
    WARM = true;
    try { var u = new SpeechSynthesisUtterance('あ'); u.lang = 'ja-JP'; u.volume = 0; u.rate = 1.5; root.speechSynthesis.speak(u); } catch (e) {}
  }
  function stop() { clearTimeout(SAYT); STOPT = Date.now(); try { root.speechSynthesis.cancel(); } catch (e) {} }

  /* ---- 小提示 ---- */
  var TT = null;
  function toast(msg, ms) {
    var el = document.getElementById('toast');
    if (!el) { el = document.createElement('div'); el.id = 'toast'; el.setAttribute('role', 'status'); el.setAttribute('aria-live', 'polite'); document.body.appendChild(el); }
    el.textContent = msg; el.classList.add('on');
    clearTimeout(TT); TT = setTimeout(function () { el.classList.remove('on'); }, ms || 2600);
  }

  /* ---- 點讀小卡 ---- */
  var POP = null;
  function closePop() {
    if (POP) { POP.parentNode && POP.parentNode.removeChild(POP); POP = null; }
    Array.prototype.forEach.call(document.querySelectorAll('.jw.on'), function (x) { x.classList.remove('on'); });
  }
  /* 助詞、指示詞、動詞和形容詞的變化:連到文法說明(JPGLINK 在 jp_dict.js)。已經在那一頁就不放 */
  function gramLink(k, s, b, p, id) {
    if (typeof JPGLINK === 'undefined') return '';
    var C = root.CONJ, a = [], t = /^動詞/.test(p || '') ? 'v' : /^い形容詞/.test(p || '') ? 'i' : /^な形容詞/.test(p || '') ? 'na' : '';
    function put(g, n) { if (g && !a.some(function (x) { return x[0] === g; }) && !new RegExp('[?&]p=' + g + '(&|$)').test(root.location.search)) a.push([g, n]); }
    put(JPGLINK[k], b);
    if (t === 'i' || t === 'na') { if (GL[id]) put(JPGLINK['@' + id], GL[id]); put(JPGLINK['@' + t], t === 'i' ? 'い形容詞' : 'な形容詞'); }
    else if (t === 'v') { if (s === b) put(JPGLINK['@ru'], '動詞三類'); else if (id) put(JPGLINK['@' + id], GL[id] || (C && C.FORMS[id] ? C.FORMS[id].t : '動詞變化')); }
    return a.length ? '<div class="jpk">文法說明 ' + a.map(function (x) { return '<a class="jpg" href="' + gramHref(x[0]) + '">' + zh(x[1]) + '</a>'; }).join('') + '</div>' : '';
  }
  API.gramLink = gramLink;
  /* 文法點的網址;從某一課點過去的,帶上 from=課程代號.分頁(日記是 from=d1),那一頁的「返回」就會回到這裡(課程頁、日記頁設定 JP.from) */
  function gramHref(id) { return '日文文法.html?p=' + encodeURIComponent(id) + (API.from ? '&from=' + encodeURIComponent(API.from) : ''); }
  API.gramHref = gramHref;
  function icon(n) { return root.ICONS ? root.ICONS.svg(n) : ''; }
  function starBtn(btn, on) { btn.innerHTML = icon('star') + (on ? '已在單字本' : '加入單字本'); btn.classList.toggle('on', on); btn.setAttribute('aria-pressed', on ? 'true' : 'false'); }
  /* 這個詞裡有做漢字小卡的字:放連結(頁面有載入 jp_kanji.js 才有) */
  function kanjiLinks(b) {
    if (typeof JPKANJI === 'undefined') return '';
    var seen = {}, ks = b.split('').filter(function (c) { if (!JPKANJI[c] || seen[c]) return false; seen[c] = 1; return true; });
    return ks.length ? '<div class="jpk">漢字小卡 ' + ks.map(function (c) { return '<a href="日文漢字.html?k=' + encodeURIComponent(c) + '" lang="ja">' + esc(c) + '</a>'; }).join('') + '</div>' : '';
  }
  function openPop(el) {
    closePop();
    var k = el.getAttribute('data-k'), s = el.getAttribute('data-s'), r = el.getAttribute('data-r') || '', e = dict()[k] || {}, b = base(k);
    if (!r && s === b) r = e.r || s;
    r = numSp(s, r);
    var ro = (e.ro && s === b) ? e.ro : romaji(auxSp(r, s === b && !/する$/.test(b) ? null : e, b));
    var fo = formOf(s, b, e.p, k), f = fo[0], A = root.ACC, cj = A && s !== b ? A.conj(s, r, e.p) : null;
    /* 重音線:原形查詞庫;〜ます、〜ました 照規則;其他變化形只在「原形」那一行標 */
    var ac = !A || !r || r.indexOf(' ') >= 0 ? '' : s === b ? A.tag(k) : cj ? A.line(r, cj) + A.num(r, [cj]) : '';
    var p = document.createElement('div');
    p.className = 'jpop'; p.setAttribute('role', 'dialog'); p.setAttribute('aria-label', s + ' 的讀音與意思');
    p.innerHTML = '<button class="jpx" type="button" aria-label="關閉">' + icon('close') + '</button>' +
      '<div class="jpw" lang="ja">' + esc(s) + '</div>' +
      '<div class="jpr">' + (ac ? ac : '<span lang="ja">' + esc(r) + '</span>') + '<span class="jpro">' + esc(ro) + '</span></div>' +
      (s !== b && r !== b ? '<div class="jpb">' + (/[0-9０-９]/.test(s) ? '單位' : '原形') + ' <b lang="ja">' + esc(b) + '</b>' + (root.ACC && root.ACC.of(k).length ? ' ' + root.ACC.tag(k) : e.r && e.r !== b ? '<span lang="ja">(' + esc(e.r) + ')</span>' : '') + (f ? ' · ' + zh(f) : '') + '</div>' : '') +
      '<div class="jpm">' + zh(e.m || '') + '</div>' +
      ((e.p || e.lv) ? '<div class="jpp">' + esc([e.p, e.lv ? '約 ' + e.lv : ''].filter(Boolean).join(' · ')) + '</div>' : '') +
      (e.n ? '<div class="jpnote">' + rich(e.n) + '</div>' : '') +
      gramLink(k, s, b, e.p, fo[1]) + kanjiLinks(b) +
      '<div class="jpbt"><button class="jps" type="button" data-p="say">' + icon('speaker') + '再聽一次</button>' +
      (root.ST && dict()[k] ? '<button class="jps" type="button" data-p="star"></button>' : '') + '</div>';
    var st0 = p.querySelector('[data-p="star"]'); if (st0) starBtn(st0, root.ST.starred(k));
    document.body.appendChild(p); POP = p;
    el.classList.add('on');
    /* 位置:詞的下方;下方放不下就放上方;左右不超出畫面 */
    var rc = el.getBoundingClientRect(), vw = document.documentElement.clientWidth, vh = root.innerHeight;
    var pw = Math.min(300, vw - 24); p.style.width = pw + 'px';
    var left = Math.max(12, Math.min(rc.left + rc.width / 2 - pw / 2, vw - pw - 12));
    var ph = p.offsetHeight, top = rc.bottom + 8;
    if (top + ph > vh - 8 && rc.top - ph - 8 > 8) top = rc.top - ph - 8;
    p.style.left = (left + root.scrollX) + 'px'; p.style.top = (top + root.scrollY) + 'px';
    var sayTxt = (e.sy && s === b) ? e.sy : s;
    say(sayTxt);
    p.querySelector('[data-p="say"]').addEventListener('click', function (ev) { ev.stopPropagation(); say(sayTxt); });
    var sb = p.querySelector('[data-p="star"]');
    if (sb) {
      sb.addEventListener('click', function (ev) {
        ev.stopPropagation(); var on = !root.ST.starred(k); root.ST.star(k, on); starBtn(sb, on);
        toast(on ? '加入單字本,明天開始幫你複習' : '從單字本移除了', 1800);
        try { document.dispatchEvent(new CustomEvent('jpstar', { detail: { k: k, on: on } })); } catch (e) {}
      });
    }
    p.querySelector('.jpx').addEventListener('click', function (ev) { ev.stopPropagation(); closePop(); });
    p.addEventListener('click', function (ev) {
      ev.stopPropagation();
      var w = ev.target.closest && ev.target.closest('.jw');   // 小卡裡的補充說明也能點讀
      if (w) { var keep = w; setTimeout(function () { openPop(keep); }, 0); return; }
      var zw = ev.target.closest && ev.target.closest('.zk'); if (zw && !zw.closest(NOZK)) say(zw.textContent.replace(/[〜~\s]/g, ''));
    });
  }
  /* 中文說明裡的日文(.zk)也能點:詞庫有這個詞就開小卡,沒有就直接念。
     按鈕、連結裡的不算;題目裡的也不算(還沒作答,念出來等於給答案) */
  var NOZK = 'button,a,label,summary,[role="button"],[data-a],[data-act],.qq,.qshow', RK = null;
  function dictKey(s) {
    var D = dict(); if (D[s]) return s;
    if (!RK) { RK = {}; Object.keys(D).forEach(function (k) { var r = D[k].r; if (r && r.length > 2) RK[r] = RK[r] ? '-' : k; }); }   /* 用讀音找:三個字以上、只有一個詞念這樣才算 */
    return RK[s] && RK[s] !== '-' ? RK[s] : '';
  }
  function tapZk(el) {
    var s = el.textContent.replace(/[〜~\s]/g, ''), k = dictKey(s); if (!s) return;
    if (k) { if (el.classList.contains('on') && POP) { closePop(); return; } el.setAttribute('data-k', k); el.setAttribute('data-s', base(k)); el.setAttribute('data-r', ''); openPop(el); return; }
    closePop(); say(s); el.classList.add('on'); setTimeout(function () { el.classList.remove('on'); }, 900);
  }
  document.addEventListener('click', function (ev) {
    var t = ev.target;
    if (!t || !t.closest) return;
    /* 遮住的中文:點一下偷看,再點一下遮回去 */
    var z = t.closest('.hz .zh');
    if (z) { z.classList.toggle('peek'); closePop(); return; }
    /* 遮住的日文:先偷看,偷看之後才能點讀 */
    var jv = t.closest('.hj .jv');
    if (jv && !jv.classList.contains('peek')) { jv.classList.add('peek'); closePop(); return; }
    var w = t.closest('.jw');
    if (w) { ev.preventDefault(); if (w.classList.contains('on') && POP) { closePop(); return; } openPop(w); return; }
    var sb = t.closest('[data-say]');
    if (sb) { closePop(); say(sb.getAttribute('data-say'), { pitch: parseFloat(sb.getAttribute('data-pitch')) || 1, voice: parseInt(sb.getAttribute('data-voice'), 10) || 0 }); return; }
    var zw = t.closest('.zk');
    if (zw && !zw.closest(NOZK)) { tapZk(zw); return; }
    if (POP && !t.closest('.jpop')) closePop();
  });
  document.addEventListener('keydown', function (ev) {
    if (ev.key === 'Escape') { if (POP) closePop(); else closeSheet(); return; }
    if ((ev.key === 'Enter' || ev.key === ' ') && ev.target && ev.target.classList && ev.target.classList.contains('jw')) { ev.preventDefault(); ev.target.click(); }
  });
  root.addEventListener('resize', closePop);

  /* ---- 從下面滑上來的面板(跟讀、漢字小卡共用)----
     sheet({ title, html, cls, onclose }) 回傳面板裡放內容的元素;按 ✕、點外面、Esc、手機的「上一頁」都能關 */
  var SH = null, AFTER = null;
  function sheet(o) {
    var keep = !!(SH && SH.pushed);   /* 從一張面板換到下一張(假名、漢字的上一個 / 下一個):沿用同一筆上一頁紀錄,不然要按好多次「返回」才回得去 */
    if (SH) shut(false);
    closePop(); var tt = document.getElementById('toast'); if (tt) tt.classList.remove('on');   /* 剛才的小提示不要蓋在面板的按鈕上 */
    var w = document.createElement('div');
    w.className = 'shw' + (keep ? ' still' : '') + (o.cls ? ' ' + o.cls : '');   /* still:換下一張時不再滑一次 */
    w.innerHTML = '<div class="shb" role="dialog" aria-modal="true" aria-label="' + esc(o.title) + '" tabindex="-1"><div class="shh"><span class="sht">' + zh(o.title) + '</span><button class="shx" type="button" aria-label="關閉">' + icon('close') + '</button></div><div class="shc">' + (o.html || '') + '</div></div>';
    document.body.appendChild(w);
    SH = { el: w, onclose: o.onclose, back: document.activeElement };
    document.documentElement.classList.add('sh-open');
    if (keep) SH.pushed = true; else try { root.history.pushState({ sh: 1 }, ''); SH.pushed = true; } catch (e) {}
    w.addEventListener('click', function (ev) { if (ev.target === w || (ev.target.closest && ev.target.closest('.shx'))) closeSheet(); });
    w.querySelector('.shc').addEventListener('scroll', closePop, { passive: true });
    w.querySelector('.shb').focus({ preventScroll: true });
    return w.querySelector('.shc');
  }
  function shut(focus) {
    var s = SH; if (!s) return;
    SH = null; closePop();
    s.el.parentNode && s.el.parentNode.removeChild(s.el);
    document.documentElement.classList.remove('sh-open');
    if (s.onclose) s.onclose();
    if (focus && s.back && s.back.focus) try { s.back.focus({ preventScroll: true }); } catch (e) {}
  }
  /* then:關好之後才做的事(要換網址的 # 時一定要等關好,不然會被「返回」蓋掉) */
  function closeSheet(then) {
    var s = SH; if (typeof then !== 'function') then = null; if (!s) { if (then) then(); return; }
    shut(true); if (!s.pushed) { if (then) then(); return; }
    AFTER = then; try { root.history.back(); } catch (e) { AFTER = null; if (then) then(); }
  }
  root.addEventListener('popstate', function () { if (SH) shut(true); var f = AFTER; AFTER = null; if (f) f(); });

  /* ---- 進度 ---- */
  var PKEY = 'lang_jp_prog';
  function progAll() { try { return JSON.parse(LS.get(PKEY) || '{}') || {}; } catch (e) { return {}; } }
  function prog(id) { return progAll()[id] || {}; }
  function progSet(id, fn) { var a = progAll(), p = a[id] || {}; fn(p); a[id] = p; LS.set(PKEY, JSON.stringify(a)); return p; }

  API.say = say; API.stop = stop; API.warm = warm; API.toast = toast; API.closePop = closePop; API.sheet = sheet; API.closeSheet = closeSheet; API.icon = icon;
  API.yomi = yomi; API.applyYomi = applyYomi; API.rate = rate; API.voices = function () { return VOICES.slice(); };
  API.prog = prog; API.progSet = progSet; API.progAll = progAll; API.LS = LS;
})(typeof window !== 'undefined' ? window : globalThis);
