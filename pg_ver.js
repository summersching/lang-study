/* pg_ver.js — 版本紀錄頁 · v1(2026-12-29)
   ------------------------------------------------------------------
   上面:手機裡是第幾版、是不是最新的。下面:每一版一張色卡(像油漆店的色票,一版一個顏色),最新的三張打開,其他點了才開。
   「只看哪一種」:新增、修正、調整、刪除。內容在 versions.js。 */
(function () {
  'use strict';
  var L = VER.list, OPEN = 3, kind = 'all';
  var COL = ['red', 'orange', 'lime', 'green', 'mint', 'sky', 'blue', 'purple', 'pink', 'wine', 'brown', 'steel'];   /* 第 1 版紅、第 2 版橘…12 個顏色輪流,一個版本永遠是同一個顏色 */
  var $ = function (id) { return document.getElementById(id); };
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function zh(s) { return esc(s).replace(/〔(.*?)〕/g, '<span lang="ja">$1</span>'); }
  function col(v) { var c = COL[(v - 1) % COL.length]; return '--lc:var(--c-' + c + ');--lcf:var(--c-' + c + '-f)'; }

  function card(x, i) {
    var ks = VER.KIND.filter(function (k) { return x[k[0]] && (kind === 'all' || kind === k[0]); });
    if (!ks.length) return '';
    return '<details class="vc" id="v' + x.v + '" style="' + col(x.v) + '"' + (kind !== 'all' || i < OPEN ? ' open' : '') + '>' +
      '<summary><span class="vcn">第 ' + x.v + ' 版<small>' + VER.md(x.d) + '</small></span><span class="vct">' + zh(x.t) + '</span></summary>' +
      '<div class="vcb">' + ks.map(function (k) { return '<div class="vk"><span class="vkt k-' + k[0] + '">' + k[1] + '</span><ul>' + x[k[0]].map(function (s) { return '<li>' + zh(s) + '</li>'; }).join('') + '</ul></div>'; }).join('') + '</div></details>';
  }
  function draw() {
    $('vf').innerHTML = [['all', '全部']].concat(VER.KIND).map(function (k) { var on = k[0] === kind; return '<button type="button" role="tab" data-seg="' + k[0] + '" aria-selected="' + on + '"' + (on ? ' class="on"' : '') + '>' + k[1] + '</button>'; }).join('');
    $('vers').innerHTML = L.map(card).join('');
  }
  $('vf').addEventListener('click', function (e) { var b = e.target.closest('[data-seg]'); if (b) { kind = b.getAttribute('data-seg'); draw(); } });

  /* ---- 是不是最新的:直接問網站上的 sw.js 現在是第幾版(不拿手機裡存好的) ---- */
  function say(cls, s) { var x = $('vst'); x.className = 'vst ' + cls; x.textContent = s; }
  function check() {
    say('', '檢查中…');
    return fetch('sw.js?t=' + Date.now(), { cache: 'no-store' }).then(function (r) { if (!r.ok) throw new Error(r.status); return r.text(); }).then(function (s) {
      var n = +(/langstudy-v(\d+)/.exec(s) || [])[1] || 0; if (!n) throw new Error('看不出版本');
      if (n <= VER.now.v) return say('ok', '已經是最新的。');
      say('new', '有第 ' + n + ' 版了。正在下載,好了會跳通知,按「立即更新」就會換新。');
      if (navigator.serviceWorker) navigator.serviceWorker.getRegistration().then(function (g) { if (g) g.update(); }).catch(function () {});
    }).catch(function () { say('off', '現在連不上網路,不能檢查。內容照樣可以用。'); });
  }
  $('now').innerHTML = '<p class="vnl">這支手機現在是</p><p class="vnn">第 ' + VER.now.v + ' 版<small>' + VER.now.d.replace(/-/g, '/') + ' 更新</small></p>' +
    '<p class="vst" id="vst" role="status"></p><button class="btn" type="button" id="vck">再檢查一次</button>';
  $('vck').onclick = check;
  draw(); check(); VER.seen();
})();
