// Registers the service worker and offers to install the app on a phone.
(() => {
  const text = {
    "name": "Geld",
    "sub": "Утсандаа апп болгож суулгаарай",
    "go": "Суулгах",
    "ios": "Share товч дараад «Add to Home Screen» сонгоно уу",
    "close": "Хаах"
  };
  const KEY = "install-dismissed";

  if ("serviceWorker" in navigator) navigator.serviceWorker.register("/sw.js").catch(() => {});

  const installed = matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
  const dismissed = () => { try { return localStorage.getItem(KEY) === "1"; } catch { return false; } };
  if (installed || dismissed()) return;

  function show(onInstall) {
    if (document.getElementById("install-app")) return;
    const bar = document.createElement("div");
    bar.id = "install-app";
    bar.setAttribute("role", "region");
    bar.setAttribute("aria-label", text.go);
    bar.style.cssText = "position:fixed;z-index:2147483000;left:12px;right:12px;bottom:calc(76px + env(safe-area-inset-bottom));max-width:420px;margin:0 auto;display:flex;align-items:center;gap:12px;padding:12px;border-radius:18px;background:#12141c;color:#fff;border:1px solid rgba(255,255,255,.14);box-shadow:0 18px 50px rgba(0,0,0,.4);font:14px/1.35 system-ui,sans-serif";

    const icon = document.createElement("img");
    icon.src = "/icon-192.png";
    icon.alt = "";
    icon.style.cssText = "width:44px;height:44px;flex:none;border-radius:11px";

    const label = document.createElement("div");
    label.style.cssText = "flex:1;min-width:0";
    const title = document.createElement("strong");
    title.textContent = text.name;
    title.style.cssText = "display:block;font-size:15px;color:#fff";
    const sub = document.createElement("span");
    sub.textContent = onInstall ? text.sub : text.ios;
    sub.style.cssText = "color:#c3c8d4";
    label.append(title, sub);
    bar.append(icon, label);

    if (onInstall) {
      const go = document.createElement("button");
      go.type = "button";
      go.textContent = text.go;
      go.style.cssText = "flex:none;min-height:44px;padding:0 16px;border:0;border-radius:12px;background:#fff;color:#12141c;font:600 14px system-ui,sans-serif;cursor:pointer";
      go.onclick = () => { bar.remove(); onInstall(); };
      bar.append(go);
    }

    const close = document.createElement("button");
    close.type = "button";
    close.textContent = "×";
    close.setAttribute("aria-label", text.close);
    close.style.cssText = "flex:none;width:44px;height:44px;border:0;background:none;color:#c3c8d4;font:24px system-ui,sans-serif;cursor:pointer";
    close.onclick = () => {
      bar.remove();
      try { localStorage.setItem(KEY, "1"); } catch { /* private mode: ask again next visit */ }
    };
    bar.append(close);
    document.body.append(bar);
  }

  addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault();
    show(() => event.prompt());
  });
  addEventListener("appinstalled", () => document.getElementById("install-app")?.remove());

  // iPhone and iPad have no install prompt, so explain the steps instead.
  if (/iPhone|iPad|iPod/.test(navigator.userAgent)) setTimeout(() => show(null), 4000);
})();
