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
     JP.say(文字, {pitch, voice, onend}) 用手機內建日文語音念(語速看設定)· JP.stop() 停止
     點讀:點 .jw(可點的詞)→ 小卡(讀音、羅馬拼音、中文、詞性、原形)並念出來
     讀音顯示:html[data-yomi] = kana 漢字上標假名(預設)/ roma 再加羅馬拼音 / none 不標(點了才看)
     遮住中文 / 日文:區塊加 .hz / .hj,點被遮住的那句可以偷看(再點一次遮回去)
     進度:JP.prog(課) / JP.progSet(課, 修改函式)
   設定放在右上角「Aa」(prefs.js 讀 PREFS_EXTRA):日文讀音、朗讀速度
   儲存:localStorage lang_jp_yomi、lang_jp_rate、lang_jp_prog(全部 lang_ 開頭,和考照 App 同一個網域,避免撞名)
   朗讀用瀏覽器內建的 Web Speech API,沒有錄音檔、免費。有內建(離線)日文語音時只用內建的;沒有才用瀏覽器提供的線上語音。
   變更履歷:v1 (2026-12-21) 初版(第 1 課「超商」);讀音改成不撐開字距的標法(.rb/.rt)、數字不標讀音;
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
      var kv = splitKey(ch), body = kv[0], s = '', r = '', h = '', okR = true, hid = false;
      body.replace(/\{([^|}]+)\|([^}]+)\}|([^{]+)/g, function (_, kj, rd, txt) {
        if (kj) {
          s += kj; r += rd;
          /* 讀音放在字的正上方、不把字距撐開(瀏覽器內建的 ruby 遇到長讀音會把「弁当」拆成「弁 当」);
             含數字或英文字母的(例 680円、IC)不標:讀音太長會蓋到旁邊的字;詞下面加虛線(.hid),點一下就看得到 */
          var skip = /[0-9０-９A-Za-z]/.test(kj);
          if (skip) hid = true;
          h += skip ? esc(kj) : '<span class="rb">' + esc(kj) + '<span class="rt" aria-hidden="true">' + esc(rd) + '</span></span>';
          return '';
        }
        s += txt; h += esc(txt);
        for (var i = 0; i < txt.length; i++) {
          var c = txt.charAt(i);
          if (/[㐀-鿿々]/.test(c)) okR = false; else r += c;
        }
        return '';
      });
      out.push({ t: 'w', s: s, r: okR ? r : '', h: h, k: kv[1] || s, hid: hid });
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
  function numSp(s, r) { return /[0-9０-９]/.test(s) ? String(r).replace(/(まん|せん|ぜん|ひゃく|びゃく|ぴゃく|じゅう)(?=.)/g, '$1 ') : r; }
  function tokRo(t) {
    if (t.t === 'punct') return t.s.split('').map(function (c) { return PRO[c] || ''; }).join('');
    if (t.t !== 'w') return '';
    var e = dict()[t.k];
    if (e && e.ro && t.s === base(t.k)) return e.ro;
    return romaji(numSp(t.s, t.r || (e && t.s === base(t.k) ? (e.r || t.s) : '')));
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
    return out.charAt(0).toUpperCase() + out.slice(1);
  }
  /* 朗讀用的純文字(→ 換成句號,讓語音停一下) */
  function plain(m) {
    return parse(m).map(function (t) { return t.t === 'w' ? t.s : t.t === 'punct' ? (t.s === '→' ? '。' : t.s) : ''; }).join('');
  }
  /* 畫面用的 HTML:o.noRt 不標讀音、o.noTap 不能點、o.noRo 不要羅馬拼音行、o.inline 羅馬拼音放在後面括號裡 */
  function html(m, o) {
    o = o || {};
    var toks = parse(m), D = dict();
    /* 一個詞連同前面的開括號、後面的標點包成一組(.ju 不換行),括號、句號才不會落單在行首或行尾 */
    var units = [], arrow = {}, open = o.q ? '<span class="jpn">「</span>' : '';
    toks.forEach(function (t) {
      var piece = '';
      if (t.t === 'w') {
        var inner = o.noRt ? esc(t.s) : t.h;
        if (D[t.k] && !o.noTap) piece = '<span class="jw' + (t.hid && !o.noRt ? ' hid' : '') + '" role="button" tabindex="0" data-k="' + esc(t.k) + '" data-s="' + esc(t.s) + '" data-r="' + esc(t.r) + '">' + inner + '</span>';
        else piece = '<span class="jx">' + inner + '</span>';
      } else if (t.t === 'punct') {
        var ph = '<span class="jpn' + (t.s === '→' ? ' jar' : '') + '">' + esc(t.s) + '</span>';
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
    /* 「問句 → 回答」:問句一組、從 → 開始一組(.jans),一行放不下時整段回答換到下一行,問句不會被切開 */
    var ans = Object.keys(arrow).length > 0 && !arrow[0], h = (ans ? '<span class="jans">' : '') + units.map(function (u, i) {
      var pre = arrow[i] ? (ans ? '</span>' : '') + '<span class="jans">' : '';
      if (arrow[i]) ans = true;
      return pre + '<span class="ju">' + u + '</span>';
    }).join('') + (ans ? '</span>' : '');
    var ro = '';
    if (!o.noRo) { var line = roLine(toks); if (line) ro = o.inline ? '<span class="ro ri">(' + esc(line.charAt(0).toLowerCase() + line.slice(1)) + ')</span>' : '<span class="ro">' + esc(line) + '</span>'; }
    return '<span class="jl" lang="ja">' + h + '</span>' + ro;
  }
  /* 中文字串:跳脫 HTML,並把裡面的假名包成 lang="ja"(中文字型的假名字距很寬,改用日文字型) */
  var KANA = /[\u3040-\u30ff\u31f0-\u31ff\u301c\uff66-\uff9f]+(?:[\u4e00-\u9fff\u3005]{1,2}[\u3040-\u30ff\u31f0-\u31ff\uff66-\uff9f]+)*/g;
  function zh(t) { return esc(t).replace(KANA, function (k) { return '<span class="zk" lang="ja">' + k + '</span>'; }); }
  /* 中文說明(可混〔日文標記〕與 **粗體**)。
     〔〕裡是一句話(兩個詞以上,或以。?!結尾)時,畫面上自動加「」並拿掉句尾的。(中文裡引用日文比較好讀);
     前後已經有「」的不再加 */
  function rich(text, o) {
    o = o || {};
    var parts = String(text == null ? '' : text).split(/(〔[^〕]*〕)/);
    return parts.map(function (part, i) {
      if (/^〔[^〕]*〕$/.test(part)) {
        var m = part.slice(1, -1), toks = parse(m), words = toks.filter(function (t) { return t.t === 'w'; }).length;
        var last = toks[toks.length - 1], sent = !!(last && last.t === 'punct' && /^[。?!?!]$/.test(last.s));
        var prev = parts[i - 1] || '', next = parts[i + 1] || '';
        var quoted = /「$/.test(prev) || /^」/.test(next);
        if (sent && !quoted) m = m.replace(/\s*[。?!?!]\s*$/, '');
        return '<span class="jin">' + html(m, { inline: true, noRt: o.noRt, noTap: o.noTap, q: (sent || words > 1) && !quoted }) + '</span>';
      }
      return zh(part).replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>');
    }).join('');
  }
  function today() { var d = new Date(); return d.getFullYear() + '.' + (d.getMonth() + 1) + '.' + d.getDate(); }

  var API = { parse: parse, romaji: romaji, roLine: roLine, plain: plain, html: html, rich: rich, zh: zh, esc: esc, base: base, k2h: k2h, today: today, dict: dict };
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
      u.lang = 'ja-JP'; u.rate = o.rate || rate(); u.pitch = o.pitch || 1;
      var n = VOICES.length ? 0 : loadVoices();
      if (VOICES.length) u.voice = VOICES[(o.voice || 0) % VOICES.length];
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
  function formOf(s, b) {
    if (s === b) return '';
    if (/ませんでした$/.test(s)) return '過去否定(禮貌)';
    if (/ません$/.test(s)) return '否定(禮貌)';
    if (/ました$/.test(s)) return '過去(禮貌)';
    if (/ます$/.test(s)) return 'ます形(禮貌)';
    if (/[てで]$/.test(s)) return 'て形';
    if (/ない$/.test(s)) return 'ない形(否定)';
    if (/[ただ]$/.test(s)) return 'た形(過去)';
    return '';
  }
  function icon(n) { return root.ICONS ? root.ICONS.svg(n) : ''; }
  function openPop(el) {
    closePop();
    var k = el.getAttribute('data-k'), s = el.getAttribute('data-s'), r = el.getAttribute('data-r') || '', e = dict()[k] || {}, b = base(k);
    if (!r && s === b) r = e.r || s;
    r = numSp(s, r);
    var ro = (e.ro && s === b) ? e.ro : romaji(r);
    var f = formOf(s, b);
    var p = document.createElement('div');
    p.className = 'jpop'; p.setAttribute('role', 'dialog'); p.setAttribute('aria-label', s + ' 的讀音與意思');
    p.innerHTML = '<button class="jpx" type="button" aria-label="關閉">' + icon('close') + '</button>' +
      '<div class="jpw" lang="ja">' + esc(s) + '</div>' +
      '<div class="jpr"><span lang="ja">' + esc(r) + '</span><span class="jpro">' + esc(ro) + '</span></div>' +
      (s !== b ? '<div class="jpb">原形 <b lang="ja">' + esc(b) + '</b>' + (e.r && e.r !== b ? '<span lang="ja">(' + esc(e.r) + ')</span>' : '') + (f ? ' · ' + esc(f) : '') + '</div>' : '') +
      '<div class="jpm">' + zh(e.m || '') + '</div>' +
      ((e.p || e.lv) ? '<div class="jpp">' + esc([e.p, e.lv ? '約 ' + e.lv : ''].filter(Boolean).join(' · ')) + '</div>' : '') +
      (e.n ? '<div class="jpnote">' + rich(e.n) + '</div>' : '') +
      '<button class="jps" type="button">' + icon('speaker') + '再聽一次</button>';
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
    p.querySelector('.jps').addEventListener('click', function (ev) { ev.stopPropagation(); say(sayTxt); });
    p.querySelector('.jpx').addEventListener('click', function (ev) { ev.stopPropagation(); closePop(); });
    p.addEventListener('click', function (ev) {
      ev.stopPropagation();
      var w = ev.target.closest && ev.target.closest('.jw');   // 小卡裡的補充說明也能點讀
      if (w) { var keep = w; setTimeout(function () { openPop(keep); }, 0); }
    });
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
    if (POP && !t.closest('.jpop')) closePop();
  });
  document.addEventListener('keydown', function (ev) {
    if (ev.key === 'Escape') { closePop(); return; }
    if ((ev.key === 'Enter' || ev.key === ' ') && ev.target && ev.target.classList && ev.target.classList.contains('jw')) { ev.preventDefault(); ev.target.click(); }
  });
  root.addEventListener('resize', closePop);

  /* ---- 進度 ---- */
  var PKEY = 'lang_jp_prog';
  function progAll() { try { return JSON.parse(LS.get(PKEY) || '{}') || {}; } catch (e) { return {}; } }
  function prog(id) { return progAll()[id] || {}; }
  function progSet(id, fn) { var a = progAll(), p = a[id] || {}; fn(p); a[id] = p; LS.set(PKEY, JSON.stringify(a)); return p; }

  API.say = say; API.stop = stop; API.toast = toast; API.closePop = closePop; API.icon = icon;
  API.yomi = yomi; API.applyYomi = applyYomi; API.rate = rate; API.voices = function () { return VOICES.slice(); };
  API.prog = prog; API.progSet = progSet; API.progAll = progAll; API.LS = LS;
})(typeof window !== 'undefined' ? window : globalThis);
