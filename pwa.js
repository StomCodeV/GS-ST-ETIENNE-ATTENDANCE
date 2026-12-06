if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch((err) => {
      console.warn('[PWA] Service worker failed:', err);
    });
  });
}

window._deferredInstallPrompt = null;

function isAppStandalone() {
  return window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
}

function isIosDevice() {
  return /iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream;
}

window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  window._deferredInstallPrompt = e;
  window.refreshInstallButtons();
});

window.addEventListener('appinstalled', () => {
  window._deferredInstallPrompt = null;
  window.refreshInstallButtons();
});

window.refreshInstallButtons = function () {
  const canShow = !isAppStandalone() && (!!window._deferredInstallPrompt || isIosDevice());
  document.querySelectorAll('[data-install-app]').forEach((btn) => {
    btn.style.display = canShow ? (btn.dataset.installDisplay || 'inline-flex') : 'none';
    btn.onclick = async () => {
      if (window._deferredInstallPrompt) {
        window._deferredInstallPrompt.prompt();
        const { outcome } = await window._deferredInstallPrompt.userChoice;
        if (outcome === 'accepted') {
          window._deferredInstallPrompt = null;
          window.refreshInstallButtons();
        }
      } else if (isIosDevice()) {
        alert(
          'To install GS St Etienne on iPhone/iPad:\n\n' +
          '1. Tap the Share button (⬆️) at the bottom of Safari.\n' +
          '2. Scroll down and tap "Add to Home Screen".\n' +
          '3. Tap "Add".'
        );
      }
    };
  });
};
