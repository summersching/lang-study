/* jp_conj.js — 變化機:動詞、形容詞、名詞怎麼變(規則全部在這裡,表格、拆解步驟、測驗共用)· v1(2026-12-25)
   ------------------------------------------------------------------
   CONJ.type(鍵)        動詞 1 / 2 / 3(第幾類)、'i' い形容詞、'na' な形容詞、'n' 名詞;其他回傳 null
   CONJ.make(鍵, 形)    { s 寫法, r 讀音, m 日文標記(可以直接給 JP.html), how 怎麼變(拆解步驟)};沒有這個形回傳 null
                        how = { kind:'dan'|'te'|'cut'|'irr'|'adj', stem 不動的部分(標記), from 原本的尾巴, to 換成, tail 接上, dan 段, row 這一行的五個音 }
   CONJ.FORMS           每一種形的名稱、中文、用在哪裡、例子要接什麼
   CONJ.wrong(鍵, 形)   常見的錯誤變法(測驗的錯誤選項)
   CONJ.q(代號)         做一題:c:動詞鍵:形
   CONJ.VERBS / ADJS / NOUNS  變化機裡可以選的詞(都在詞庫裡)
   規則是一般語言知識,自己整理;不含任何教科書內容。只用到 JP.mk、JP.dict(jp_core.js),可以在 node 測試。 */
(function (root) {
  'use strict';
  function D() { return root.JP.dict(); }
  function base(k) { return root.JP.base(k); }

  /* ---- 五十音的五段 ---- */
  var U = 'うくぐすつぬぶむる', A = 'わかがさたなばまら', I = 'いきぎしちにびみり', E = 'えけげせてねべめれ', O = 'おこごそとのぼもろ';
  var DAN = { a: A, i: I, u: U, e: E, o: O }, DN = { a: 'あ段', i: 'い段', u: 'う段', e: 'え段', o: 'お段' };
  /* て形、た形:照最後一個音分五組 */
  var TE = { 'う': 'って', 'つ': 'って', 'る': 'って', 'む': 'んで', 'ぶ': 'んで', 'ぬ': 'んで', 'く': 'いて', 'ぐ': 'いで', 'す': 'して' };
  var TEG = { 'って': 'う・つ・る', 'んで': 'む・ぶ・ぬ', 'いて': 'く', 'いで': 'ぐ', 'して': 'す' };

  /* ---- 每一種形:第 1 類換到哪一段、接什麼;第 2 類拆掉 る 之後接什麼;する、来る 整個記 ---- */
  var F = {
    ru:    { t: '原形', z: '字典上的樣子;對朋友說「做、會做」', d: 'u', x: '', y: 'る', s: 'する', k: ['く', 'る'], p: 'plain' },
    masu:  { t: 'ます形', z: '禮貌的「做、會做」', d: 'i', x: 'ます', y: 'ます', s: 'します', k: ['き', 'ます'], p: 'masu' },
    masen: { t: 'ません', z: '禮貌的「不做」', d: 'i', x: 'ません', y: 'ません', s: 'しません', k: ['き', 'ません'], p: 'masu' },
    mashita: { t: 'ました', z: '禮貌的「做了」', d: 'i', x: 'ました', y: 'ました', s: 'しました', k: ['き', 'ました'], p: 'masu' },
    masend: { t: 'ませんでした', z: '禮貌的「沒做」', d: 'i', x: 'ませんでした', y: 'ませんでした', s: 'しませんでした', k: ['き', 'ませんでした'], p: 'masu' },
    tai:   { t: 'たい', z: '想做…', d: 'i', x: 'たい', y: 'たい', s: 'したい', k: ['き', 'たい'], p: 'tai' },
    te:    { t: 'て形', z: '連接、請求、正在…', d: 'te', x: '', y: 'て', s: 'して', k: ['き', 'て'], p: 'te' },
    ta:    { t: 'た形', z: '普通體的「做了」', d: 'ta', x: '', y: 'た', s: 'した', k: ['き', 'た'], p: 'ta' },
    nai:   { t: 'ない形', z: '普通體的「不做」', d: 'a', x: 'ない', y: 'ない', s: 'しない', k: ['こ', 'ない'], p: 'nai' },
    nakatta: { t: 'なかった', z: '普通體的「沒做」', d: 'a', x: 'なかった', y: 'なかった', s: 'しなかった', k: ['こ', 'なかった'], p: 'nai' },
    pot:   { t: '可能形', z: '會做、能做', d: 'e', x: 'る', y: 'られる', s: 'できる', k: ['こ', 'られる'], p: 'pot' },
    vol:   { t: '意向形', z: '…吧、打算…', d: 'o', x: 'う', y: 'よう', s: 'しよう', k: ['こ', 'よう'], p: 'vol' },
    ba:    { t: 'ば形', z: '如果…就', d: 'e', x: 'ば', y: 'れば', s: 'すれば', k: ['く', 'れば'], p: 'ba' },
    pas:   { t: '被動形', z: '被…', d: 'a', x: 'れる', y: 'られる', s: 'される', k: ['こ', 'られる'], p: 'pas' },
    cau:   { t: '使役形', z: '叫…做、讓…做', d: 'a', x: 'せる', y: 'させる', s: 'させる', k: ['こ', 'させる'], p: 'cau' },
    imp:   { t: '命令形', z: '給我做!(很兇)', d: 'e', x: '', y: 'ろ', s: 'しろ', k: ['こ', 'い'], p: 'imp' },
    pro:   { t: '禁止形', z: '不准做!', d: 'u', x: 'な', y: 'るな', s: 'するな', k: ['く', 'るな'], p: 'imp' }
  };
  var ORDER = ['masu', 'te', 'ta', 'nai', 'ru', 'tai', 'pot', 'vol', 'ba', 'pas', 'cau', 'imp', 'pro'];

  /* 形容詞、名詞:四種時態(普通 p、禮貌 m)+ 連接、修飾 */
  var AF = {
    p0: { t: '現在', z: '是…(普通)', i: 'い', n: 'だ' }, p1: { t: '否定', z: '不…(普通)', i: 'くない', n: 'じゃない' },
    p2: { t: '過去', z: '那時…(普通)', i: 'かった', n: 'だった' }, p3: { t: '過去否定', z: '那時不…(普通)', i: 'くなかった', n: 'じゃなかった' },
    m0: { t: '現在(禮貌)', z: '是…', i: 'い です', n: 'です' }, m1: { t: '否定(禮貌)', z: '不…', i: 'くない です', n: 'じゃありません' },
    m2: { t: '過去(禮貌)', z: '那時…', i: 'かった です', n: 'でした' }, m3: { t: '過去否定(禮貌)', z: '那時不…', i: 'くなかった です', n: 'じゃありませんでした' },
    te: { t: '連接', z: '…而且、因為…', i: 'くて', n: 'で' }, adv: { t: '修飾動詞', z: '…地、變…', i: 'く', n: 'に' },
    ba: { t: '如果', z: '如果…', i: 'ければ', n: 'なら' }, noun: { t: '接名詞', z: '…的(後面再接一個名詞)', i: 'い', n: 'な' },
    sou: { t: '看起來', z: '看起來…(還沒確認)', i: 'そう です', n: 'そう です', p: 'sou' }
  };
  var AORDER = ['p0', 'p1', 'p2', 'p3', 'm0', 'm1', 'm2', 'm3', 'te', 'adv', 'ba', 'noun', 'sou'];
  /* 沒有「看起來」的:名詞(學生そう ✗)、一看就知道的 きれい、會變成另一個詞的 かわいい(かわいそう = 可憐)*/
  var NOSOU = { 'きれい': 1, 'かわいい': 1, 'かわいそう': 1 };

  function type(k) {
    var e = D()[k], p = (e || {}).p || '', m = /^動詞(?:・敬語)?・第([123])類/.exec(p);
    if (m) return +m[1];
    if (/^い形容詞/.test(p)) return 'i';
    if (/^な形容詞/.test(p)) return 'na';
    if (/^名詞/.test(p)) return 'n';
    return null;
  }

  /* 標記拆成「不動的部分」和「最後一個音」:{書|か}く → {書|か} + く */
  function cut(k, n) { var m = root.JP.mk(k).split('=')[0]; return [m.slice(0, m.length - n), m.slice(m.length - n)]; }
  function bare(m) { return m.replace(/\{([^|}]+)\|[^}]+\}/g, '$1'); }
  function read(m) { return m.replace(/\{[^|}]+\|([^}]+)\}/g, '$1'); }
  /* 沒有這種說法的:ある(有)沒有可能、被動…;できる、分かる 本來就是「能」的意思。死ぬ 只用來示範「ぬ」怎麼變,不列「想死、去死」這些 */
  var NO = { 'ある': 'tai pot vol pas cau imp pro', '死ぬ': 'tai pot vol ba pas cau imp pro', 'できる': 'pot tai vol pas cau imp pro', '分かる': 'pot vol pas imp pro', 'いる:需要': 'tai pot vol pas cau imp pro te', 'なる': '', 'くれる': 'tai pot vol pas cau', '通じる': 'tai pot vol pas cau imp pro',
    '出る:熱水': 'tai pot vol pas cau imp pro', '続く': 'tai pot vol pas cau imp pro', '落ちる': 'tai pot vol imp', '止まる': '', 'いただける': 'tai pot vol pas cau imp pro ta te', 'もらえる': 'tai pot vol pas cau imp pro' };
  /* ます形是「い」的敬語動詞:なさる → なさいます */
  var RI = /(?:なさる|くださる|いらっしゃる|おっしゃる|ござる)$/;

  function make(k, f) {
    var ty = type(k), b = base(k), tail = '=' + k, o, m, how;
    if (ty === null || !b) return null;
    if (typeof ty !== 'number') return adj(k, f, ty);
    var fm = F[f]; if (!fm) return null;
    if (NO[k] && NO[k].split(' ').indexOf(f) >= 0) return null;
    if (ty === 3) {
      if (/来る$/.test(b)) { m = bare(cut(k, 2)[0]); o = '{来|' + fm.k[0] + '}' + fm.k[1]; how = { kind: 'irr', stem: '', from: '{来|く}る', to: o, w: 'kuru' }; m = o; }
      else { var st = cut(k, 2)[0]; m = st + fm.s; how = { kind: 'irr', stem: st, from: 'する', to: fm.s, w: 'suru' }; }
    } else if (ty === 2) {
      var c2 = cut(k, 1), y = fm.y; if (k === 'くれる' && f === 'imp') y = '';   /* くれ!(不是くれろ) */
      m = c2[0] + y; how = { kind: 'cut', stem: c2[0], from: 'る', to: '', tail: y };
    } else {
      var c1 = cut(k, 1), last = c1[1], i = U.indexOf(last), row = [A, I, U, E, O].map(function (s) { return s.charAt(i); });
      if (i < 0) return null;
      if (k === 'ある' && (f === 'nai' || f === 'nakatta')) { m = fm.x; how = { kind: 'irr', stem: '', from: 'ある', to: m, w: 'aru' }; }
      else if (fm.d === 'te' || fm.d === 'ta') {
        var go = /行く$|^いく$/.test(b), t = go ? 'って' : TE[last]; if (fm.d === 'ta') t = t.replace(/て$/, 'た').replace(/で$/, 'だ');
        m = c1[0] + t; how = { kind: 'te', stem: c1[0], from: last, to: t, grp: go ? '行く' : TEG[TE[last]], go: go };
      } else {
        var ch = DAN[fm.d].charAt(i); if (RI.test(b) && (fm.d === 'i' || f === 'imp')) ch = 'い';
        m = c1[0] + ch + fm.x; how = { kind: 'dan', stem: c1[0], from: last, to: ch, tail: fm.x, dan: fm.d, row: row };
      }
    }
    return { k: k, f: f, s: bare(m), r: read(m), m: m + tail, how: how };
  }
  function adj(k, f, ty) {
    var a = AF[f], m, how; if (!a) return null;
    if (f === 'sou' && (ty === 'n' || NOSOU[k])) return null;
    if (ty === 'i') {
      var c = cut(k, 1), st = c[0], x = a.i; if (/いい$/.test(base(k)) && !/^い/.test(x)) st = st.replace(/い$/, 'よ');
      if (f === 'sou' && /(?:^な|いい)$/.test(st === 'な' ? 'な' : base(k))) x = 'さ' + x;   /* いい → よさそう、ない → なさそう */
      how = { kind: 'adj', stem: st, from: 'い', to: x, yo: st !== c[0] };
      var p = x.split(' '); m = st + p[0] + '=' + k + (p[1] ? ' ' + p[1] : '');
      return { k: k, f: f, s: bare(st + x.replace(' ', '')), r: read(st + x.replace(' ', '')), m: m, how: how };
    }
    var w = cut(k, 0)[0], y = f === 'noun' && ty === 'n' ? 'の' : a.n;
    if (f === 'sou') { w = root.JP.mk(k).split('=')[0]; return { k: k, f: f, s: bare(w) + 'そうです', r: read(w) + 'そうです', m: w + 'そう=' + k + ' です', how: { kind: 'adj', stem: w, from: '', to: 'そう です' } }; }
    w = root.JP.mk(k).split('=')[0]; how = { kind: 'adj', stem: w, from: '', to: y };
    return { k: k, f: f, s: bare(w + y), r: read(w + y), m: root.JP.mk(k) + ' ' + tokn(y), how: how };
  }
  /* だ、です 的變化在詞庫裡都查得到 */
  function tokn(y) { return ({ 'じゃありません': 'じゃありません=じゃない', 'でした': 'でした=です', 'じゃありませんでした': 'じゃありませんでした=じゃない', 'だった': 'だった=だ', 'じゃなかった': 'じゃなかった=じゃない', 'で': 'で=だ', 'に': 'に=に:副詞', 'な': 'な=だ' })[y] || y; }

  /* ---- 常見的錯誤變法 ---- */
  function wrong(k, f) {
    var ty = type(k), ok = make(k, f), out = [], c, i, last;
    if (!ok) return [];
    function put(m) { var s = m && bare(m); if (s && s !== ok.s && !out.some(function (x) { return bare(x) === s; })) out.push(m); }
    if (typeof ty !== 'number') {
      var st = ok.how.stem, i0 = root.JP.mk(k).split('=')[0];
      ((ty === 'i' ? { p1: [i0 + 'じゃない', st + 'ない', i0 + 'ない'], p2: [i0 + 'だった', i0 + 'でした', st + 'た'], p3: [i0 + 'じゃなかった', st + 'かったない', st + 'ないかった'], m1: [i0 + 'じゃありません', st + 'ません', i0 + 'ないです'], m2: [i0 + 'でした', i0 + 'だったです', st + 'ました'], m3: [i0 + 'じゃありませんでした', st + 'くないでした', st + 'ませんでした'], te: [i0 + 'で', i0 + 'て', st + 'って'], adv: [i0 + 'に', st + 'くに', i0 + 'く'], ba: [i0 + 'ば', st + 'くば', i0 + 'なければ'], noun: [i0 + 'の', i0 + 'な', st + 'くな'], sou: (ok.how.yo ? ['いそうです'] : []).concat([i0 + 'そうです', st + 'くそうです', i0 + 'なそうです']) }
        : { p1: [i0 + 'くない', i0 + 'ない', i0 + 'じゃあり'], p2: [i0 + 'かった', i0 + 'た', i0 + 'なかった'], p3: [i0 + 'くなかった', i0 + 'だったない', i0 + 'なかった'], m1: [i0 + 'くないです', i0 + 'ません', i0 + 'ないです'], m2: [i0 + 'かったです', i0 + 'ました', i0 + 'だったます'], m3: [i0 + 'くなかったです', i0 + 'ませんでした', i0 + 'でしたない'], te: [i0 + 'くて', i0 + 'なて', i0 + 'て'], adv: [i0 + 'く', i0 + 'な', i0 + 'で'], ba: [i0 + 'ければ', i0 + 'なければ', i0 + 'れば'], noun: ty === 'na' ? [i0 + 'の', i0, i0 + 'い'] : [i0 + 'な', i0, i0 + 'い'], sou: [i0 + 'だそうです', i0 + 'なそうです', i0 + 'くそうです'] })[f] || []).forEach(put);
      return out;
    }
    if (ty === 1) {
      c = cut(k, 1); last = c[1]; i = U.indexOf(last);
      var a = c[0];
      if (f === 'te' || f === 'ta') {
        ['って', 'んで', 'いて', 'いで', 'して'].forEach(function (t) { put(a + (f === 'ta' ? t.replace(/て$/, 'た').replace(/で$/, 'だ') : t)); });
        put(a + I.charAt(i) + (f === 'ta' ? 'た' : 'て')); out = pick(out, f === 'ta' ? [a + I.charAt(i) + 'た'] : [a + I.charAt(i) + 'て']);
      } else {
        var x = F[f].x, d = F[f].d;
        ['i', 'a', 'e', 'o', 'u'].forEach(function (q) { if (q !== d) put(a + DAN[q].charAt(i) + (x || '')); });
        if (d === 'a' && last === 'う') { out = []; put(a + 'あ' + x); put(a + 'い' + x); put(a + 'う' + x); }
        if (f === 'pot') { out = []; put(a + A.charAt(i) + 'れる'); put(a + A.charAt(i) + 'せる'); put(a + I.charAt(i) + 'られる'); }
        if (f === 'pas') { out = []; put(a + E.charAt(i) + 'る'); put(a + A.charAt(i) + 'せる'); put(a + I.charAt(i) + 'られる'); }
        if (f === 'cau') { out = []; put(a + A.charAt(i) + 'れる'); put(a + E.charAt(i) + 'る'); put(a + I.charAt(i) + 'させる'); }
        if (f === 'imp') { out = []; put(a + last + 'ろ'); put(a + O.charAt(i) + 'う'); put(a + I.charAt(i) + 'ろ'); }
        if (f === 'pro') { out = []; put(a + A.charAt(i) + 'ないな'); put(a + E.charAt(i) + 'な'); put(a + I.charAt(i) + 'な'); }
        if (f === 'ru') { out = []; put(a + E.charAt(i) + 'る'); put(a + I.charAt(i) + 'る'); put(a + O.charAt(i) + 'う'); }
      }
      return out;
    }
    if (ty === 2) {
      c = cut(k, 1)[0]; var w2 = { ru: ['', 'う', 'す'], masu: ['ります', 'るます', 'きます'], masen: ['りません', 'るません', 'ないます'], mashita: ['りました', 'たます', 'るました'], masend: ['りませんでした', 'ないでした', 'ませんた'], tai: ['りたい', 'るたい', 'てたい'], te: ['って', 'りて', 'んで'], ta: ['った', 'りた', 'んだ'],
        nai: ['らない', 'るない', 'さない'], nakatta: ['らなかった', 'ないだった', 'るなかった'], pot: ['れる:', 'できる', 'させる'], vol: ['ろう', 'おう', 'るよう'], ba: ['ば', 'るば', 'らば'], pas: ['される', 'させる', 'らせる'], cau: ['せる', 'られる', 'らせる'], imp: ['れ', 'るろ', 'え'], pro: ['な', 'らな', 'ないな'] }[f];
      (w2 || []).forEach(function (t) { if (!/:$/.test(t)) put(c + t); });
      if (f === 'pot') put(c + 'らせる');
      return out;
    }
    var s3 = /来る$/.test(base(k)) ? { ru: ['きる', 'こる', 'くれる'], masu: ['くます', 'こます', 'くります'], masen: ['くません', 'こません', 'くりません'], mashita: ['くました', 'こました', 'くりました'], masend: ['こませんでした', 'くませんでした', 'くりませんでした'], tai: ['こたい', 'くりたい', 'くるたい'], te: ['くって', 'こて', 'くて'], ta: ['くった', 'こた', 'くた'], nai: ['きない', 'くない', 'くらない'], nakatta: ['きなかった', 'くなかった', 'くらなかった'], pot: ['きられる', 'くれる', 'くられる'], vol: ['きよう', 'くよう', 'くろう'], ba: ['きれば', 'これば', 'くば'], pas: ['きられる', 'くられる', 'くれる'], cau: ['きさせる', 'くさせる', 'くらせる'], imp: ['くろ', 'きろ', 'これ'], pro: ['きな', 'こるな', 'くな'] }[f]
      : { ru: ['しる', 'すう', 'せる'], masu: ['すます', 'すります', 'せます'], masen: ['すません', 'すりません', 'せません'], mashita: ['すました', 'すりました', 'せました'], masend: ['すませんでした', 'すりませんでした', 'せませんでした'], tai: ['すたい', 'すりたい', 'せたい'], te: ['すて', 'すって', 'せて'], ta: ['すた', 'すった', 'せた'], nai: ['すない', 'すらない', 'さない'], nakatta: ['すなかった', 'すらなかった', 'さなかった'], pot: ['せる', 'すられる', 'しられる'], vol: ['すよう', 'そう', 'すろう'], ba: ['しば', 'せば', 'しれば'], pas: ['すられる', 'しられる', 'せられる'], cau: ['すらせる', 'しさせる', 'せさせる'], imp: ['すろ', 'すれ', 'せろ'], pro: ['しな', 'すな', 'しるな'] }[f];
    /* 来る 的漢字都一樣,差在念法:選項直接用假名(關掉讀音時才分得出來)*/
    if (/来る$/.test(base(k))) return s3 || [];
    var stem = ok.how.stem; (s3 || []).forEach(function (t) { put(stem + t); });
    return out;
  }
  function pick(list, first) { return first.filter(function (x) { return list.indexOf(x) >= 0; }).concat(list.filter(function (x) { return first.indexOf(x) < 0; })); }

  /* ---- 用中文說怎麼變(拆解步驟、測驗解說共用)---- */
  var ROWN = { 'わ': 'わ行', 'か': 'か行', 'が': 'が行', 'さ': 'さ行', 'た': 'た行', 'な': 'な行', 'ば': 'ば行', 'ま': 'ま行', 'ら': 'ら行' };
  function why(o) {
    var h = o.how, ty = type(o.k);
    if (h.kind === 'dan') return h.from === h.to ? '第 1 類:「' + h.from + '」不用換' + (h.tail ? ',直接接「' + h.tail + '」。' : ',就是原形。') : '第 1 類:最後的「' + h.from + '」換到同一行' + DN[h.dan] + '的「' + h.to + '」' + (h.tail ? ',再接「' + h.tail + '」。' : ',就完成了。') + (h.from === 'う' && h.to === 'わ' ? '(う 換到あ段是「わ」,不是「あ」)' : '');
    if (h.kind === 'te') return h.go ? '例外:〔{行|い}く〕不照「く → いて」,要說〔{行|い}って=行く〕、〔{行|い}った=行く〕。' : '第 1 類:結尾是「' + h.grp + '」這一組,' + (h.grp === h.from ? '「' + h.from + '」' : '最後的「' + h.from + '」') + '換成「' + h.to + '」。';
    if (h.kind === 'cut') return o.f === 'ru' ? '第 2 類:原形就是「る」結尾。' : o.f === 'pro' ? '第 2 類:原形不用變,直接接「な」。' : '第 2 類:拆掉最後的「る」' + (h.tail ? ',直接接「' + h.tail + '」。' : ',就完成了。') + (o.k === 'くれる' && o.f === 'imp' ? '(例外:不加「ろ」)' : '');
    if (h.kind === 'irr') return h.w === 'aru' ? '例外:「有」的否定不是「あらない」,直接用「' + h.to + '」。' : h.w === 'kuru' ? '第 3 類:〔{来|く}る〕的漢字念法會跟著變(き / く / こ),整個記。' : '第 3 類:「する」整個換成「' + h.to + '」。';
    if (o.f === 'sou') return ty === 'na' ? 'な形容詞:直接接「そう」。加了「だ」(〜だそうです)會變成「聽說」。' : h.yo ? '特別的:「いい」要變成「よさそう」。' : /^さ/.test(h.to) ? '特別的:「ない」要變成「なさそう」。' : 'い形容詞:去掉結尾的「い」,接「そう」。不去掉(〜いそうです)會變成「聽說」。';
    if (ty === 'i') return h.yo ? '「いい」變化的時候要換成「よ」:' + (h.to.replace(' ', '') === 'い' ? '' : '〔いい〕 → よ' + h.to.replace(' ', '') + '。') : h.from === h.to ? 'い形容詞:結尾的「い」不用變。' : 'い形容詞:結尾的「い」換成「' + h.to.replace(' ', '') + '」。';
    return (ty === 'na' ? 'な形容詞' : '名詞') + ':本身不變,後面接「' + h.to + '」。';
  }

  /* ---- 可以選的詞 ---- */
  var VERBS = ['書く', '行く', '急ぐ', '話す', '待つ', '死ぬ', '遊ぶ', '飲む', '帰る', '買う', '食べる', '見る', '起きる', '寝る', 'する', '来る', '勉強する', '読む', '聞く', '会う', '乗る', '入る', '持つ', '使う', '出る', '教える', '泳ぐ', '呼ぶ', 'ある'];
  var ADJS = ['高い', 'おいしい', 'いい', '寒い', '新しい', '静か', '好き', 'きれい', '元気', '便利'], NOUNS = ['学生', '雨', '休み'];

  /* ---- 出題:c:動詞鍵:形 ---- */
  function code(k, f) { return 'c:' + k + ':' + f; }
  function q(id) {
    var a = String(id).split(':'), f = a[a.length - 1], k = a.slice(1, -1).join(':'), o = D()[k] ? make(k, f) : null; if (!o) return null;
    var isV = typeof type(k) === 'number', fm = isV ? F[f] : AF[f], w = wrong(k, f).slice(0, 3); if (w.length < 2) return null;
    var word = root.JP.mk(k), nm = fm.t, how = why(o);
    if (f === 'ru') {   /* 原形:看ます形,倒推回去 */
      var ms = make(k, 'masu'), h = ms.how, t = type(k); word = ms.m;
      how = t === 1 ? '第 1 類:拿掉「ます」,前面的「' + h.to + '」換回う段的「' + h.from + '」。' : t === 2 ? '第 2 類:「ます」換回「る」。' : '第 3 類:只有「する」和「来る」,整個記。';
    }
    return { id: id, kind: 'c', q: '「' + nm + '」是哪一個?(' + fm.z + ')', show: word, o: [/来る$/.test(base(k)) ? read(o.m) : o.m].concat(w), a: 0, big: false, noRt: false,
      sayAfter: o.s, ex: how + ' ' + '〔' + word + '〕 → 〔' + o.m + '〕', label: '〔' + word + '〕 的' + nm };
  }

  root.CONJ = { type: type, make: make, wrong: wrong, why: why, q: q, code: code, FORMS: F, ORDER: ORDER, AFORMS: AF, AORDER: AORDER, VERBS: VERBS, ADJS: ADJS, NOUNS: NOUNS, DAN: DAN, DN: DN, TE: TE, TEG: TEG, ROWN: ROWN, bare: bare, read: read };
})(typeof window !== 'undefined' ? window : globalThis);
