import { showToast } from "./toast.js";

export function initPwa() {
  if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("./sw.js").catch(() => {
        // Ignore registration errors when opened via file://
      });
    });
  }

  let deferredInstallPrompt = null;
  const installBtn = document.getElementById("install-app-btn");

  window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault();
    deferredInstallPrompt = event;
    if (installBtn) {
      installBtn.hidden = false;
    }
  });

  if (installBtn) {
    installBtn.addEventListener("click", async () => {
      if (!deferredInstallPrompt) {
        showToast("Use your browser menu -> Install App / Add to Home Screen.");
        return;
      }
      deferredInstallPrompt.prompt();
      const result = await deferredInstallPrompt.userChoice;
      if (result.outcome === "accepted") {
        installBtn.hidden = true;
        showToast("OnePass installed.");
      }
      deferredInstallPrompt = null;
    });
  }

  window.addEventListener("appinstalled", () => {
    deferredInstallPrompt = null;
    if (installBtn) installBtn.hidden = true;
    showToast("OnePass added to your device.");
  });
}
