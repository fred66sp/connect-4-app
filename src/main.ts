import { createApp } from "vue";
import App from "./interfaz/App.vue";
import "./interfaz/tema.css";

createApp(App).mount("#app");

// La PWA web precarga el shell; escritorio ya sirve todos los recursos incrustados.
if (import.meta.env.PROD && import.meta.env.MODE !== "desktop" && "serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`).catch(() => undefined);
  });
}
