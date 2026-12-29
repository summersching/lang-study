/* 註冊 Service Worker(離線可用);file:// 直接開檔時瀏覽器不支援,會自動略過不影響功能
   B7:偵測到新版內容時,右下角跳非侵入式提示,使用者自行決定何時重新整理(不打斷作答)
   (語言學習網站的複本:從考照 App 複製;語言學習 v1 2026-12-21 加「heal」——每次打開頁面請 sw.js 檢查快取,
    被同網域的其他網站刪掉或缺檔時補回來)
   變更履歷:
     v2 (2026-09-29) 加入新版偵測 + 更新提示 toast
     v3 (2026-12-27,語言學習) 改成直接問 sw.js「你是第幾版」,比這一頁新才提示。
        原本是等「正在安裝」的通知:瀏覽器在頁面載好之前就開始抓新版時會漏掉,有時又太早跳,按了還是舊版
     v4 (2026-12-27,語言學習) 新版正在下載或等著換過去時,不再叫舊版補檔:舊版一有事做,新版就要多等 30 秒
     v5 (2026-12-29,語言學習) 提示直接寫是第幾版;更新後改了什麼看「版本紀錄」(versions.js)
*/
(function(){
  if(!('serviceWorker' in navigator))return;

  function showUpdateToast(n){
    if(document.getElementById('swUpdateToast'))return;
    var wrap=document.createElement('div');
    wrap.id='swUpdateToast';
    wrap.setAttribute('role','status');
    /* 顏色固定:深色模式的主色是淺藍,配白字會看不清楚。左右各留 16px 再置中(用 left:50% 的話寬度只剩一半,字會擠成兩行) */
    wrap.style.cssText='position:fixed;left:16px;right:16px;margin:0 auto;width:-webkit-max-content;width:max-content;box-sizing:border-box;'
      +'bottom:calc(16px + env(safe-area-inset-bottom));z-index:10000;'
      +'background:#1d4ed8;color:#fff;border-radius:24px;word-break:keep-all;'
      +'box-shadow:0 4px 18px rgba(0,0,0,.28);padding:8px 8px 8px 16px;'
      +'display:flex;align-items:center;gap:8px;font-size:.88rem;line-height:1.4;font-weight:700;'
      +'font-family:"Segoe UI","Microsoft JhengHei","PingFang TC",system-ui,sans-serif;'
      +'max-width:calc(100vw - 32px)';
    var txt=document.createElement('span'); txt.textContent='🎉 第 '+n+' 版好了';
    var go=document.createElement('button'); go.textContent='立即更新';
    go.style.cssText='background:#fff;color:#1d4ed8;border:none;border-radius:18px;white-space:nowrap;'
      +'padding:9px 14px;font-weight:700;cursor:pointer;font-family:inherit;font-size:.84rem;line-height:1.3';
    go.onclick=function(){ location.reload(); };
    var x=document.createElement('button'); x.textContent='✕'; x.setAttribute('aria-label','稍後再說');
    x.style.cssText='background:transparent;color:#fff;border:none;cursor:pointer;font-size:.95rem;line-height:1;padding:12px 10px';
    x.onclick=function(){ wrap.remove(); };
    wrap.appendChild(txt); wrap.appendChild(go); wrap.appendChild(x);
    (document.body||document.documentElement).appendChild(wrap);
  }

  /* 這一頁是第幾版(pwa.js?v=12 → 12)。管離線的 sw.js 比較新 = 新版已經準備好、換過去了,重新整理一定是新版 */
  var ME=+(/[?&]v=(\d+)/.exec((document.currentScript||{}).src||'')||[])[1]||0;
  function ask(){
    var c=navigator.serviceWorker.controller, ch;
    if(!c||!ME||!window.MessageChannel)return;
    ch=new MessageChannel();
    ch.port1.onmessage=function(e){ if(+e.data>ME) showUpdateToast(+e.data); };
    c.postMessage({type:'ver'},[ch.port2]);
  }
  navigator.serviceWorker.addEventListener('controllerchange',ask);          // 新版剛換過去
  window.addEventListener('pageshow',function(e){ if(e.persisted) ask(); });   // 用手機的返回手勢回到之前的頁面

  window.addEventListener('load',function(){
    ask();
    navigator.serviceWorker.register('sw.js').then(function(){
      navigator.serviceWorker.ready.then(function(r){ if(r.active&&!r.installing&&!r.waiting) r.active.postMessage({type:'heal'}); }).catch(function(){});
    }).catch(function(){});
  });
})();
