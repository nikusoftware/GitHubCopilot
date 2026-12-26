// Background service worker for GitHub Copilot Prompt Studio (Chrome & Microsoft Edge MV3)
const extApi = typeof chrome !== "undefined" ? chrome : typeof browser !== "undefined" ? browser : null;

if (extApi && extApi.runtime && extApi.runtime.onInstalled) {
  extApi.runtime.onInstalled.addListener(() => {
    try {
      if (extApi.sidePanel && typeof extApi.sidePanel.setPanelBehavior === "function") {
        extApi.sidePanel
          .setPanelBehavior({ openPanelOnActionClick: false })
          .catch(() => {});
      }
    } catch {
      // Side Panel API unavailable on older browser builds; popup & full-tab modes still work.
    }
  });
}
