import { createApp } from "vue";
import App from "./interfaz/App.vue";
import "./interfaz/tema.css";

createApp(App).mount("#app");

// El service worker precarga el shell para uso offline. En desarrollo se omite
// para no interferir con el recambio en caliente.
if (import.meta.env.PROD && "serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`).catch(() => undefined);
  });
}
