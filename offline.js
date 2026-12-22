(() => {
  const indicator = document.querySelector("[data-offline]");
  const report = (message) => {
    if (indicator) indicator.textContent = message;
  };
  let timeout;
  const unavailable = () => report("Offline copy unavailable in this browser");
  if (location.protocol === "file:") return report("Local copy · no internet required");
  if (!("serviceWorker" in navigator)) return unavailable();
  function verify() {
    const worker = navigator.serviceWorker.controller;
    if (!worker) return;
    const channel = new MessageChannel();
    channel.port1.onmessage = ({ data }) => {
      clearTimeout(timeout);
      channel.port1.close();
      if (!data) return unavailable();
      report(
        navigator.onLine ? "Demo and deck saved for offline use" : "Browser offline · using the saved demo",
      );
    };
    worker.postMessage("verify-shell", [channel.port2]);
  }
  navigator.serviceWorker.addEventListener("controllerchange", verify);
  window.addEventListener("online", verify);
  window.addEventListener("offline", verify);
  timeout = setTimeout(unavailable, 20000);
  verify();
  navigator.serviceWorker
    .register("./sw.js", { scope: "./" })
    .then((reg) => {
      const installing = reg.installing;
      const check = () => {
        if (installing?.state === "redundant" && !navigator.serviceWorker.controller) {
          clearTimeout(timeout);
          unavailable();
        }
      };
      installing?.addEventListener("statechange", check);
      check();
      return navigator.serviceWorker.ready;
    })
    .then(verify)
    .catch(() => {
      if (navigator.serviceWorker.controller) verify();
      else unavailable();
    });
})();
