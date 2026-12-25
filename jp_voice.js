/* jp_voice.js — 跟讀錄音、語音打分 · v1(2026-12-23)
   ------------------------------------------------------------------
   VOICE.open(句子陣列, 從第幾句, 模式) 打開練習面板;模式 rec 跟讀錄音 / asr 語音打分
     句子 = { j 日文標記, z 中文, cue 情境(有寫的話先不給看日文,自己想), alt [也算對的說法], pitch, voice }
   跟讀錄音:錄下自己的聲音,和標準發音輪流聽、比長短。錄音只放在記憶體,換句或關掉就刪除,不存檔、不上傳。
   語音打分:用瀏覽器的語音辨識(Web Speech API),把聽到的文字和原句比對。Android / 電腦的 Chrome 會把聲音傳給 Google,
     iPhone 會傳給 Apple 辨識;第一次用會先說明並請使用者同意(lang_jp_asr)。
   VOICE.hear({…}) 聽一句話(角色扮演也用)· VOICE.score(標記, [聽到的文字…]) 打分(純文字運算,開發工具也能測):
     先把漢字、數字都換成假名,再一個音一個音對;清濁音、長短音算半對;看不懂的漢字(同音異字)不扣太多。
   麥克風每次用完就關掉。 */
(function (root) {
  'use strict';
  /* ===== 打分 ===== */
  function norm(s) {
    s = String(s == null ? '' : s); if (s.normalize) s = s.normalize('NFKC');
    return s.replace(/(\d),(?=\d{3})/g, '$1').replace(/[\s、。,.!?！？「」『』・~〜…→\-—"'()（）]/g, '').toLowerCase();
  }
  var DW = null;
  function dictWords() {
    if (DW) return DW;
    var D = root.JP.dict(); DW = [];
    Object.keys(D).forEach(function (k) { var b = root.JP.base(k), r = D[k].r; if (r && r !== b && b.length > 1 && /[㐀-鿿]/.test(b)) DW.push([norm(b), r]); });
    /* 動詞變化時整個詞對不上(集めます ↔ 集める),再用「漢字部分 → 讀音」補一次 */
    Object.keys(D).forEach(function (k) { root.JP.mk(k).replace(/\{([㐀-鿿々]+)\|([^}]+)\}/g, function (_, kj, rd) { if (!/[一二三四五六七八九十百千万]/.test(kj) && !DW.some(function (x) { return x[0] === kj; })) DW.push([kj, rd]); return ''; }); });
    DW.sort(function (a, b) { return b[0].length - a[0].length; });
    return DW;
  }
  function rep(s, pairs) { pairs.forEach(function (p) { if (p[0] && s.indexOf(p[0]) >= 0) s = s.split(p[0]).join(p[1]); }); return s; }
  function toKana(text, toks) {
    var s = norm(text);
    var own = (toks || []).filter(function (t) { return t.t === 'w' && t.r && /[㐀-鿿0-9a-z]/i.test(t.s); }).map(function (t) { return [norm(t.s), t.r]; }).sort(function (a, b) { return b[0].length - a[0].length; });
    s = rep(s, own);
    if (root.NUM) s = root.NUM.readText(s);
    s = rep(s, dictWords());
    return root.JP.k2h(s);
  }
  /* 查不到讀音的漢字(同音異字,例:暖めます)可以對 1~4 個音,對越多扣越多 */
  function wc(k) { return 0.3 + 0.25 * (k - 1); }
  var VC = 'かがきぎくぐけげこごさざしじすずせぜそぞただちぢつづてでとどはばひびふぶへべほぼ', SM = { 'っ': 'つ', 'ゃ': 'や', 'ゅ': 'ゆ', 'ょ': 'よ', 'ぁ': 'あ', 'ぃ': 'い', 'ぅ': 'う', 'ぇ': 'え', 'ぉ': 'お' };
  var VOWEL = { a: 'あ', i: 'い', u: 'う', e: 'え', o: 'お' };
  function long(s) {   /* ー 換成前一個音的母音,才能和「おう、えい」比 */
    var o = '';
    for (var i = 0; i < s.length; i++) { var c = s.charAt(i); if (c === 'ー' && o) { var v = root.JP.romaji(o.slice(-1)).slice(-1); o += VOWEL[v] || ''; } else o += c; }
    return o;
  }
  function near(a, b) {
    if (a === b) return 0;
    var i = VC.indexOf(a), j = VC.indexOf(b);
    if (i >= 0 && j >= 0 && Math.floor(i / 2) === Math.floor(j / 2)) return 0.5;
    if (SM[a] === b || SM[b] === a) return 0.5;
    var ab = a + b; if (/^(はわ|わは|おを|をお|へえ|えへ|じぢ|ぢじ|ずづ|づず|うお|おう|いえ|えい)$/.test(ab)) return 0.2;
    return 1;
  }
  function score(markup, heard) {
    var toks = root.JP.parse(markup).filter(function (t) { return t.t === 'w'; }), D = root.JP.dict(), T = [];
    toks.forEach(function (t, wi) { var e = D[t.k] || {}, r = t.r || e.r || t.s; long(root.JP.k2h(r)).split('').forEach(function (c) { T.push([c, wi]); }); });
    var best = null;
    [].concat(heard || []).forEach(function (txt) {
      var H = long(toKana(txt, toks)).split(''); if (!H.length) return;
      var n = T.length, m = H.length, C = [], B = [], i, j, k;
      for (i = 0; i <= n; i++) { C.push([]); B.push([]); for (j = 0; j <= m; j++) { C[i][j] = i === 0 ? j * 0.7 : j === 0 ? i : 1e9; B[i][j] = i === 0 ? 'I' : 'D'; } }
      B[0][0] = '';
      for (i = 1; i <= n; i++) for (j = 1; j <= m; j++) {
        var c = C[i - 1][j - 1] + near(T[i - 1][0], H[j - 1]), b = 'M';
        if (C[i - 1][j] + 1 < c) { c = C[i - 1][j] + 1; b = 'D'; }
        if (C[i][j - 1] + 0.7 < c) { c = C[i][j - 1] + 0.7; b = 'I'; }
        if (/[㐀-鿿々]/.test(H[j - 1])) for (k = 1; k <= 4 && k <= i; k++) if (C[i - k][j - 1] + wc(k) < c) { c = C[i - k][j - 1] + wc(k); b = 'W' + k; }
        C[i][j] = c; B[i][j] = b;
      }
      var wild = 0, hit = toks.map(function () { return [0, 0]; }); T.forEach(function (x) { hit[x[1]][1]++; });
      i = n; j = m;
      while (i > 0 || j > 0) {
        var op = B[i][j];
        if (op === 'M') { hit[T[i - 1][1]][0] += 1 - near(T[i - 1][0], H[j - 1]); i--; j--; }
        else if (op === 'D') i--;
        else if (op === 'I') j--;
        else { k = +op.slice(1); wild += k; while (k--) { hit[T[i - 1][1]][0] += 0.9; i--; } j--; }
      }
      /* 大半都靠「查不到讀音的漢字」對上的,多半是別的句子,再扣分 */
      var pct = Math.max(0, Math.round(100 * (1 - C[n][m] / Math.max(1, n) - Math.max(0, wild / Math.max(1, n) - 0.35))));
      if (!best || pct > best.pct) best = { pct: pct, text: String(txt), words: toks.map(function (t, wi) { var x = hit[wi][1] ? hit[wi][0] / hit[wi][1] : 1; return { t: t, ok: x >= 0.8 ? 2 : x >= 0.45 ? 1 : 0 }; }) };
    });
    return best || { pct: 0, text: '', words: toks.map(function (t) { return { t: t, ok: 0 }; }) };
  }
  var API = { score: score, toKana: toKana };
  root.VOICE = API;
  if (typeof document === 'undefined') return;

  /* ===== 面板 ===== */
  var JP = root.JP, esc = JP.esc, Z = JP.zh, IC = JP.icon;
  var box = null, L = [], I = 0, MODE = 'rec', BUSY = false, REC = null, ASR = null, MY = null, AC = null, STD = {}, AU = null, LOOP = 0;
  function $(s) { return box ? box.querySelector(s) : null; }
  function canRec() { return !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && root.MediaRecorder); }
  function SR() { return root.SpeechRecognition || root.webkitSpeechRecognition; }
  function ctx() { if (!AC) { var A = root.AudioContext || root.webkitAudioContext; if (A) try { AC = new A(); } catch (e) {} } if (AC && AC.state === 'suspended') AC.resume(); return AC; }

  function open(items, i, mode) {
    L = items.filter(function (x) { return x && x.j; }); if (!L.length) return;
    I = Math.max(0, Math.min(i || 0, L.length - 1)); MODE = mode || (JP.LS.get('lang_jp_vmode') === 'asr' ? 'asr' : 'rec');
    box = JP.sheet({ title: '開口練習', cls: 'vsh', onclose: function () { halt(); box = null; } });
    box.addEventListener('click', click);
    draw();
  }
  function it() { return L[I]; }
  function speak(rate, then) {
    var x = it(), t = JP.plain(x.j), t0 = 0;
    halt(true);
    JP.say(t, { pitch: x.pitch, voice: x.voice, rate: rate, onstart: function () { t0 = Date.now(); }, onend: function () { if (t0 && !rate) { var d = (Date.now() - t0) / 1000; if (d > 0.25) { STD[t] = d; cmp(); } } if (then) then(); } });
  }
  function draw() {
    halt();
    var x = it(), hide = x.cue && !x.seen;
    box.innerHTML = '<div class="segc vseg" role="tablist"><button type="button" role="tab" data-v="rec" class="' + (MODE === 'rec' ? 'on' : '') + '">跟讀錄音</button><button type="button" role="tab" data-v="asr" class="' + (MODE === 'asr' ? 'on' : '') + '">語音打分</button></div>' +
      '<div class="vtext">' + (x.cue ? '<div class="vcue">' + JP.rich(x.cue) + '</div>' : '') +
      (hide ? '<button class="btn" type="button" data-v="see">' + IC('eyeoff') + '<span>先自己說,想不起來再看</span></button>'
        : '<div class="vj jv">' + JP.html(x.j) + '</div><div class="vz">' + Z(x.z || '') + '</div><div class="tb vtb"><button class="btn" type="button" data-v="std">' + IC('speaker') + '<span>標準發音</span></button><button class="btn" type="button" data-v="slow"><span>慢一點</span></button></div>') + '</div>' +
      '<div class="vmain"><button class="vmic" type="button" data-v="mic" aria-label="' + (MODE === 'rec' ? '開始錄音' : '開始說') + '">' + IC('mic') + '</button><div class="vlv" aria-hidden="true"><i></i></div><div class="vst" aria-live="polite">' + (MODE === 'rec' ? '按麥克風,跟著念一次' : '按麥克風,說出這一句') + '</div></div>' +
      '<div class="vres"></div>' +
      '<div class="vnav"><button class="btn" type="button" data-v="prev"' + (I ? '' : ' disabled') + '>上一句</button><span>' + (I + 1) + ' / ' + L.length + '</span><button class="btn" type="button" data-v="next"' + (I < L.length - 1 ? '' : ' disabled') + '>下一句</button></div>' +
      '<p class="vnote">' + (MODE === 'rec' ? '錄音只放在這支手機的記憶體,換下一句或關掉就刪除,不會存檔、不會上傳。' : '這是「手機聽懂多少」,不是正式的發音評分;周圍太吵、離手機太遠也會影響。') + '</p>';
  }
  function status(s, cls) { var e = $('.vst'); if (e) { e.innerHTML = s; e.className = 'vst' + (cls ? ' ' + cls : ''); } }
  function mic(on) { var m = $('.vmic'); if (!m) return; m.classList.toggle('on', on); m.innerHTML = IC(on ? 'stop' : 'mic'); m.setAttribute('aria-label', on ? '停止' : (MODE === 'rec' ? '開始錄音' : '開始說')); if (!on) level(0); }
  function level(v) { var e = $('.vlv i'); if (e) e.style.width = Math.round(Math.min(1, v) * 100) + '%'; }
  /* 停掉所有聲音、麥克風;keep=留著剛才的錄音 */
  function halt(keep) {
    JP.stop(); cancelAnimationFrame(LOOP);
    if (AU) { AU.pause(); AU = null; }
    if (REC) { var r = REC; REC = null; clearTimeout(r.timer); r.drop = true; try { r.mr.stop(); } catch (e) {} off(r.st); }
    if (ASR) { ASR.abort(); ASR = null; }
    BUSY = false; if (box) mic(false);
    if (!keep && MY) { try { URL.revokeObjectURL(MY.url); } catch (e) {} MY = null; }
  }
  function off(st) { try { st.getTracks().forEach(function (t) { t.stop(); }); } catch (e) {} }
  function click(ev) {
    var b = ev.target.closest && ev.target.closest('[data-v]'); if (!b || b.disabled) return;
    var v = b.getAttribute('data-v');
    if (v === 'rec' || v === 'asr') { if (MODE !== v) { MODE = v; JP.LS.set('lang_jp_vmode', v); draw(); } }
    else if (v === 'prev' || v === 'next') { I += v === 'next' ? 1 : -1; draw(); box.scrollTop = 0; if (!it().cue) speak(); }
    else if (v === 'see') { it().seen = 1; draw(); speak(); }
    else if (v === 'std') speak();
    else if (v === 'slow') speak(0.6);
    else if (v === 'mic') { if (REC) stopRec(); else if (ASR) stopAsr(); else if (!BUSY) { if (MODE === 'rec') startRec(); else startAsr(); } }
    else if (v === 'mine') playMine();
    else if (v === 'both') speak(0, function () { setTimeout(playMine, 250); });
    else if (v === 'agree') { agree(); $('.vres').innerHTML = ''; startAsr(); }
    else if (v === 'no') { MODE = 'rec'; draw(); }
  }
  function micErr(name) {
    if (/NotAllowed|Security|not-allowed/i.test(name)) return '沒有麥克風權限。到瀏覽器的網站設定,把「麥克風」改成允許,再按一次。';
    if (/NotFound|Overconstrained|audio-capture/i.test(name)) return '找不到麥克風。';
    if (/NotReadable|Abort/i.test(name)) return '麥克風被別的 App 用著,先關掉那個 App 再試一次。';
    return '麥克風打不開,重新整理頁面再試一次。';
  }

  /* ---- 跟讀錄音 ---- */
  function startRec() {
    if (!canRec()) { status('這個瀏覽器不能錄音。iPhone 請用 Safari、Android 請用 Chrome 打開。', 'err'); return; }
    halt(); BUSY = true; ctx(); status('等麥克風…');
    navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } }).then(function (st) {
      if (!box || !BUSY) { off(st); return; }
      BUSY = false;
      var r = REC = { st: st, ch: [], mr: null, t0: Date.now() };
      try { r.mr = new MediaRecorder(st); } catch (e) { REC = null; off(st); status(micErr(''), 'err'); return; }
      r.mr.ondataavailable = function (e) { if (e.data && e.data.size) r.ch.push(e.data); };
      r.mr.onstop = function () { clearTimeout(r.timer); off(r.st); cancelAnimationFrame(LOOP); if (r.drop) return; REC = null; mic(false); gotRec(new Blob(r.ch, { type: r.mr.mimeType || 'audio/mp4' })); };
      r.mr.start(); r.timer = setTimeout(stopRec, 12000);
      mic(true); status('錄音中…念完再按一下'); $('.vres').innerHTML = '';
      meter(st, r);
    }, function (e) { BUSY = false; status(micErr(e && e.name || ''), 'err'); });
  }
  function stopRec() { if (REC) try { REC.mr.stop(); } catch (e) { halt(); } }
  function meter(st, r) {
    var a = ctx(); if (!a) return;
    try {
      var an = a.createAnalyser(), src = a.createMediaStreamSource(st), buf = new Uint8Array(an.fftSize = 512); src.connect(an);
      (function tick() { if (REC !== r) { try { src.disconnect(); } catch (e) {} return; } an.getByteTimeDomainData(buf); var s = 0; for (var i = 0; i < buf.length; i++) { var v = (buf[i] - 128) / 128; s += v * v; } level(Math.sqrt(s / buf.length) * 5); LOOP = requestAnimationFrame(tick); })();
    } catch (e) {}
  }
  function gotRec(blob) {
    if (!box) return;
    if (!blob.size) { status('沒有錄到聲音,再試一次。', 'err'); return; }
    MY = { url: URL.createObjectURL(blob), env: null, sec: 0 };
    status('錄好了,聽聽看');
    $('.vres').innerHTML = '<div class="tb vtb"><button class="btn pri" type="button" data-v="both">' + IC('compare') + '<span>標準 → 我的</span></button><button class="btn" type="button" data-v="mine">' + IC('play') + '<span>只聽我的</span></button></div><div class="vcmp"></div>';
    if (root.ST) ST.add('v', true);
    var a = ctx(), my = MY;
    if (a && blob.arrayBuffer) blob.arrayBuffer().then(function (ab) { a.decodeAudioData(ab, function (d) { if (MY === my) { envelope(d, my); cmp(); } }, function () {}); }).catch(function () {});
  }
  /* 聲音的起伏:切成小段算音量,頭尾沒聲音的地方去掉 */
  function envelope(d, my) {
    var x = d.getChannelData(0), n = Math.max(1, Math.floor(d.sampleRate * 0.02)), v = [], i, j, s, mx = 0;
    for (i = 0; i + n <= x.length; i += n) { s = 0; for (j = 0; j < n; j++) s += x[i + j] * x[i + j]; s = Math.sqrt(s / n); v.push(s); if (s > mx) mx = s; }
    if (mx < 0.004) { my.quiet = true; return; }
    var th = Math.max(0.004, mx * 0.12), a = 0, b = v.length - 1;
    while (a < b && v[a] < th) a++; while (b > a && v[b] < th) b--;
    my.sec = (b - a + 1) * 0.02; my.env = v.slice(a, b + 1).map(function (q) { return q / mx; });
  }
  function bars(env, w) {
    var n = Math.max(6, Math.min(48, Math.round(w * 48))), h = '';
    for (var i = 0; i < n; i++) { var p = env ? env.slice(Math.floor(i * env.length / n), Math.max(Math.floor(i * env.length / n) + 1, Math.floor((i + 1) * env.length / n))) : [0.5], m = Math.max.apply(null, p); h += '<i style="height:' + Math.max(8, Math.round(m * 100)) + '%"></i>'; }
    return h;
  }
  function cmp() {
    var e = $('.vcmp'); if (!e || !MY) return;
    if (MY.quiet) { e.innerHTML = '<p class="vtip">幾乎沒有收到聲音。嘴巴離手機近一點,再錄一次。</p>'; return; }
    if (!MY.env) return;
    var t = JP.plain(it().j), std = STD[t], mx = Math.max(MY.sec, std || 0), tip = '';
    var hasLong = /ー/.test(t) || /[おこそとのほもよろごぞどぼぽょゅう]う/.test(JP.parse(it().j).map(function (x) { return x.r || ''; }).join('|')), hasStop = /[っッ]/.test(JP.parse(it().j).map(function (x) { return x.r || x.s || ''; }).join('|'));
    if (std) {
      var r = MY.sec / std;
      if (r < 0.75) tip = '你念得比較快。' + (hasLong ? '長音要拉滿一拍' + (hasStop ? ',' : '。') : '') + (hasStop ? '小「っ」要停一拍。' : '') + (!hasLong && !hasStop ? '每個音念清楚,慢一點沒關係。' : '');
      else if (r > 1.6) tip = '你念得比較慢,很好,先求每個音都念到;熟了再加快。';
      else tip = '長短和標準差不多,很好!再注意聲調的高低。';
    } else tip = '按「標準 → 我的」,可以比較兩邊的長短。';
    e.innerHTML = '<div class="vrow"><span>標準</span><div class="vwave std">' + (std ? '<div style="width:' + Math.round(std / mx * 100) + '%"></div>' : '') + '</div><b>' + (std ? std.toFixed(1) + ' 秒' : '—') + '</b></div>' +
      '<div class="vrow"><span>我的</span><div class="vwave"><div style="width:' + Math.round(MY.sec / mx * 100) + '%">' + bars(MY.env, MY.sec / mx) + '</div></div><b>' + MY.sec.toFixed(1) + ' 秒</b></div><p class="vtip">' + Z(tip) + '</p>';
  }
  function playMine() {
    if (!MY || !box) return;
    JP.stop(); if (AU) AU.pause();
    AU = new Audio(MY.url); var p = AU.play(); if (p && p.catch) p.catch(function () { status('播放不了,再錄一次看看。', 'err'); });
  }

  /* ---- 聽一句話(語音打分、角色扮演共用)----
     hear({ onlive(聽到一半的文字), onwait() 等辨識結果, onend([可能的文字…], 沒聽到時的說明) }) 回傳 { stop() 說完了, abort() 不要了 };
     要先經過同意(agreed / agree;說明文字 CONSENT),沒同意不要呼叫 */
  var CONSENT = '打分要把你念的聲音傳出去辨識:Android 和電腦的 Chrome 傳給 Google,iPhone 傳給 Apple。需要網路。本站不會收到、也不會保存你的聲音。';
  function agreed() { return JP.LS.get('lang_jp_asr') === '1'; }
  function agree() { JP.LS.set('lang_jp_asr', '1'); }
  function hear(o) {
    var S = SR();
    if (!S) { o.onend([], '這個瀏覽器沒有語音辨識。iPhone 請用 Safari 打開網站,Android 請用 Chrome。'); return null; }
    var r = new S(), dead = false, alts = [], msg = '', timer = 0;
    r.lang = 'ja-JP'; r.interimResults = true; r.maxAlternatives = 5; r.continuous = false;
    function end() {
      if (dead) return;
      dead = true; clearTimeout(timer); try { r.stop(); } catch (e) {}
      o.onend(alts, alts.length ? '' : msg || '沒聽到聲音,再按一次麥克風。');
    }
    function stop() { if (dead) return; clearTimeout(timer); if (o.onwait) o.onwait(); try { r.stop(); } catch (e) {} timer = setTimeout(end, 2500); }
    r.onresult = function (e) {
      if (dead) return;
      var fin = false, live = '';
      alts = [];
      for (var i = 0; i < e.results.length; i++) {
        var x = e.results[i]; live += x[0].transcript; if (x.isFinal) fin = true;
        for (var k = 0; k < x.length; k++) alts.push(x[k].transcript);
      }
      if (e.results.length > 1) alts.unshift(live);
      if (o.onlive) o.onlive(live);
      if (fin) end();
    };
    r.onerror = function (e) {
      if (dead) return;
      var n = e.error || '';
      if (n === 'no-speech') msg = '沒聽到聲音,再按一次麥克風。';
      else if (n === 'network') msg = '語音辨識要有網路,現在連不上。';
      else if (n === 'service-not-allowed') msg = '手機不讓這裡用語音辨識。iPhone:到「設定 → 一般 → 鍵盤」打開「啟用聽寫」,並改用 Safari 打開網站(不要從主畫面的圖示開)。';
      else if (n === 'language-not-supported') msg = '這支手機的語音辨識不支援日文。';
      else if (n !== 'aborted') msg = micErr(n);
    };
    r.onend = end;
    try { r.start(); } catch (e) { dead = true; o.onend([], '語音辨識打不開,重新整理頁面再試一次。'); return null; }
    timer = setTimeout(stop, 12000);
    return { stop: stop, abort: function () { if (dead) return; dead = true; clearTimeout(timer); try { r.abort(); } catch (e) {} } };
  }
  API.hear = hear; API.agreed = agreed; API.agree = agree; API.CONSENT = CONSENT; API.canHear = function () { return !!SR(); };

  /* ---- 語音打分 ---- */
  function startAsr() {
    if (!SR()) { status('這個瀏覽器沒有語音辨識。iPhone 請用 Safari 打開網站,Android 請用 Chrome;也可以先用「跟讀錄音」。', 'err'); return; }
    if (!agreed()) {
      $('.vres').innerHTML = '<div class="vask"><b>第一次用,先說明一下</b><p>' + CONSENT + '</p><div class="tb vtb"><button class="btn pri" type="button" data-v="agree">知道了,開始</button><button class="btn" type="button" data-v="no">不要,用跟讀錄音</button></div></div>';
      status('請先看下面的說明'); $('.vask').scrollIntoView({ block: 'nearest' });
      return;
    }
    halt();
    mic(true); status('請說…'); $('.vres').innerHTML = '';
    var h = hear({
      onlive: function (t) { status('聽到:<span lang="ja">' + esc(t) + '</span>'); },
      onwait: function () { status('辨識中…'); },
      onend: function (alts, msg) { ASR = null; if (box) heard(alts, msg); }
    });
    if (h) ASR = h;
  }
  function stopAsr() { if (ASR) ASR.stop(); }
  function heard(alts, msg0) {
    mic(false);
    if (!alts.length) { status(msg0, 'err'); return; }
    var x = it(), s = null;
    [x.j].concat(x.alt || []).forEach(function (m) { var r = score(m, alts); r.m = m; if (!s || r.pct > s.pct) s = r; });
    if (root.ST) ST.add('v', s.pct >= 75);
    x.seen = 1;
    var msg = s.pct >= 90 ? '日本人完全聽得懂!' : s.pct >= 75 ? '聽得懂!有顏色的詞再練一下。' : s.pct >= 50 ? '聽懂一半,放慢一點再說一次。' : '手機沒聽出來。先聽標準發音,再慢慢說。';
    status('');
    $('.vres').innerHTML = '<div class="vscore"><div class="vpct" style="--p:' + s.pct + '"><b>' + s.pct + '</b></div><div><div class="vmsg">' + msg + '</div><div class="vheard">手機聽到:<span lang="ja">' + esc(s.text) + '</span></div></div></div>' +
      '<div class="vwords" lang="ja">' + s.words.map(function (w) { return '<span class="w' + w.ok + '">' + w.t.h + '</span>'; }).join('') + '</div>' +
      (s.words.some(function (w) { return w.ok < 2; }) ? '<p class="vtip"><span class="w1">橘色</span> 有一點不清楚,<span class="w0">紅色</span> 沒聽出來。</p>' : '');
  }
  API.open = open;
})(typeof window !== 'undefined' ? window : globalThis);
