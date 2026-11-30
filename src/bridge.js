// ISOLATED world 橋接器：將 MAIN world 攔截到的資料轉發給 Service Worker

(() => {
  const MSG_SOURCE = 'TWITCH_STREAK_RADAR_MAIN';

  window.addEventListener('message', (event) => {
    if (event.source !== window) return;
    const msg = event.data;
    if (!msg || msg.source !== MSG_SOURCE) return;

    try {
      chrome.runtime.sendMessage({
        type: msg.type,
        payload: msg.payload,
      }).catch(() => {});
    } catch {
      // Extension context may be invalidated after reload
    }
  });
})();
