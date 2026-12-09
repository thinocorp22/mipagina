console.log("movil_dariel_pwa iniciada correctamente.");

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js")
      .then(() => console.log("Service Worker registrado."))
      .catch((err) => console.error("Error al registrar Service Worker:", err));
  });
}
