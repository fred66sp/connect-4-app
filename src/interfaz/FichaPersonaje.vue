<script lang="ts">
/** Diálogo único de la ficha narrativa de una personalidad o un adversario. */
import { defineComponent, markRaw, type PropType } from "vue";
import {
  contenidoFicha,
  type FichaContenido,
  type FichaReferencia,
  type FichasVecinas,
  fichasVecinas,
} from "./fichas.ts";
import { atraparFoco } from "./foco.ts";
import Icono from "./Icono.vue";
import { type ClaveTexto, t } from "./textos.ts";

let siguienteId = 0;

function esCampoEditable(objetivo: EventTarget | null): boolean {
  if (!(objetivo instanceof HTMLElement)) return false;
  return (
    objetivo.tagName === "INPUT" ||
    objetivo.tagName === "SELECT" ||
    objetivo.tagName === "TEXTAREA" ||
    objetivo.isContentEditable ||
    objetivo.closest('[contenteditable]:not([contenteditable="false"])') !== null
  );
}

export default defineComponent({
  name: "FichaPersonaje",
  components: { Icono },
  props: {
    ficha: { type: Object as PropType<FichaReferencia>, required: true },
    puedeElegir: { type: Boolean, default: false },
    restaurarFoco: { type: Boolean, default: true },
  },
  emits: {
    cerrar: (): boolean => true,
    elegir: (): boolean => true,
    navegar: (ficha: FichaReferencia): boolean => ficha.tipo === "personaje" || ficha.tipo === "rival",
  },
  data() {
    siguienteId += 1;
    return {
      idBase: `ficha-personaje-${siguienteId}`,
      focoPrevio: null as HTMLElement | null,
      navegado: false,
    };
  },
  computed: {
    contenido(): FichaContenido {
      return contenidoFicha(this.ficha);
    },
    vecinas(): FichasVecinas {
      return fichasVecinas(this.ficha);
    },
    etiquetaElegir(): string {
      return t(this.ficha.tipo === "personaje" ? "inicio.personalidadAccion" : "inicio.adversariosAccion");
    },
    etiquetaAnterior(): string {
      return t(this.ficha.tipo === "personaje" ? "ficha.anteriorPersonaje" : "ficha.anteriorAdversario");
    },
    etiquetaSiguiente(): string {
      return t(this.ficha.tipo === "personaje" ? "ficha.siguientePersonaje" : "ficha.siguienteAdversario");
    },
  },
  watch: {
    ficha() {
      this.navegado = true;
      this.precargarVecinas();
    },
  },
  mounted() {
    const activo = document.activeElement;
    this.focoPrevio = activo instanceof HTMLElement ? markRaw(activo) : null;
    const dialogo = this.$refs.dialogo;
    if (dialogo instanceof HTMLElement) dialogo.focus();
    this.precargarVecinas();
  },
  beforeUnmount() {
    const previo = this.focoPrevio;
    this.focoPrevio = null;
    if (!this.restaurarFoco) return;
    if (previo instanceof HTMLElement && previo.isConnected) previo.focus();
  },
  methods: {
    t,
    cerrar(): void {
      this.$emit("cerrar");
    },
    elegir(): void {
      this.$emit("elegir");
    },
    navegar(destino: FichaReferencia): void {
      this.$emit("navegar", destino);
    },
    precargarVecinas(): void {
      if (typeof Image === "undefined") return;
      for (const vecina of [this.vecinas.anterior, this.vecinas.siguiente]) {
        const imagen = new Image();
        imagen.src = contenidoFicha(vecina).imagen;
      }
    },
    alPulsarTecla(evento: KeyboardEvent): void {
      if (evento.key === "Escape") {
        evento.preventDefault();
        this.cerrar();
        return;
      }
      if (evento.key === "ArrowLeft" || evento.key === "ArrowRight") {
        if (
          evento.defaultPrevented ||
          evento.altKey ||
          evento.ctrlKey ||
          evento.metaKey ||
          evento.shiftKey ||
          esCampoEditable(evento.target)
        ) {
          return;
        }
        evento.preventDefault();
        this.navegar(evento.key === "ArrowLeft" ? this.vecinas.anterior : this.vecinas.siguiente);
        return;
      }
      const dialogo = this.$refs.dialogo;
      if (dialogo instanceof HTMLElement) atraparFoco(dialogo, evento);
    },
  },
});
</script>

<template>
  <div class="ficha-capa">
    <div class="ficha-fondo" aria-hidden="true" @click="cerrar"></div>
    <section
      ref="dialogo"
      class="ficha-dialogo"
      :class="{ 'ficha-dialogo-rival': contenido.tipo === 'rival' }"
      role="dialog"
      aria-modal="true"
      :aria-labelledby="`${idBase}-titulo`"
      :aria-describedby="`${idBase}-subtitulo`"
      tabindex="-1"
      :data-ficha="contenido.id"
      @keydown="alPulsarTecla"
    >
      <span class="ficha-esquina ficha-esquina-sup-izq" aria-hidden="true" />
      <span class="ficha-esquina ficha-esquina-sup-der" aria-hidden="true" />
      <span class="ficha-esquina ficha-esquina-inf-izq" aria-hidden="true" />
      <span class="ficha-esquina ficha-esquina-inf-der" aria-hidden="true" />

      <button
        class="ficha-cerrar"
        type="button"
        :aria-label="t('ficha.cerrar', { personaje: contenido.nombre })"
        @click="cerrar"
      >
        <Icono nombre="cerrar" />
      </button>

      <button
        class="ficha-nav ficha-nav-anterior"
        type="button"
        :aria-label="etiquetaAnterior"
        @click="navegar(vecinas.anterior)"
      >
        <Icono nombre="anterior" />
      </button>

      <button
        class="ficha-nav ficha-nav-siguiente"
        type="button"
        :aria-label="etiquetaSiguiente"
        @click="navegar(vecinas.siguiente)"
      >
        <Icono nombre="siguiente" />
      </button>

      <div class="ficha-cuerpo" :class="{ 'ficha-cuerpo-navegada': navegado }">
        <figure :key="`imagen-${contenido.id}`" class="ficha-ilustracion">
          <img
            class="ficha-imagen"
            :class="{ 'ficha-imagen-cuerpo': contenido.cuerpoEntero }"
            :src="contenido.imagen"
            :alt="t('ficha.ilustracion', { personaje: contenido.nombre })"
            :width="contenido.cuerpoEntero ? 1024 : 360"
            :height="contenido.cuerpoEntero ? 1536 : 360"
            decoding="async"
          >
        </figure>

        <div class="ficha-contenido">
          <div :key="`texto-${contenido.id}`" class="ficha-narrativa">
            <p class="ficha-tipo">
              {{
                contenido.tipo === "personaje"
                  ? t("inicio.personalidadTitulo")
                  : t("inicio.adversariosTitulo")
              }}
            </p>
            <h2 :id="`${idBase}-titulo`" class="ficha-nombre">{{ contenido.nombre }}</h2>
            <p :id="`${idBase}-subtitulo`" class="ficha-subtitulo">{{ contenido.subtitulo }}</p>
            <p v-if="contenido.dificultad" class="ficha-dificultad">
              {{ t("ficha.dificultad", { nivel: contenido.dificultad }) }}
            </p>
            <img class="ficha-separador" src="/art/separador.svg" alt="" width="600" height="60">
            <p class="ficha-historia">{{ contenido.historia }}</p>
            <blockquote class="ficha-cita">
              <p>«{{ contenido.cita }}»</p>
            </blockquote>
          </div>
          <div v-if="puedeElegir" class="ficha-acciones">
            <button class="boton primario ficha-elegir" type="button" @click="elegir">
              <Icono nombre="confirmar" />
              {{ etiquetaElegir }}
            </button>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>
.ficha-capa {
  position: fixed;
  inset: 0;
  z-index: 60;
  display: grid;
  place-items: center;
  padding: 1.85rem clamp(1.6rem, 2.6vw, 2.4rem);
  overflow: auto;
  background: color-mix(in srgb, var(--c4-fondo) 78%, transparent);
  backdrop-filter: blur(8px);
  animation: ficha-velo var(--c4-dur-panel) var(--c4-curva) both;
}
.ficha-fondo {
  position: absolute;
  inset: 0;
}
@keyframes ficha-velo {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}
.ficha-dialogo {
  position: relative;
  width: min(100%, 860px);
  max-height: min(calc(100dvh - 3.7rem), 720px);
  border: 2px solid var(--c4-laton-medio);
  border-radius: var(--c4-radio-l);
  background:
    var(--c4-grano),
    linear-gradient(
      155deg,
      var(--c4-superficie),
      color-mix(in srgb, var(--c4-superficie) 82%, var(--c4-fondo))
    );
  background-blend-mode: soft-light, normal;
  box-shadow: var(--c4-sombra);
  color: var(--c4-texto);
  animation: ficha-entrada var(--c4-dur-panel) var(--c4-curva) both;
}
@keyframes ficha-entrada {
  from {
    opacity: 0;
    transform: translateY(10px) scale(0.985);
  }
  to {
    opacity: 1;
    transform: none;
  }
}
.ficha-dialogo::after {
  content: "";
  position: absolute;
  inset: 4px;
  z-index: 2;
  border: 1px solid color-mix(in srgb, var(--c4-laton-claro) 70%, transparent);
  border-radius: calc(var(--c4-radio-l) - 3px);
  pointer-events: none;
}
.ficha-dialogo:focus-visible {
  outline: 2px solid var(--c4-foco);
  outline-offset: 3px;
}
.ficha-cuerpo {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  max-height: inherit;
  overflow-y: auto;
  border-radius: inherit;
  overscroll-behavior: contain;
}
.ficha-esquina {
  position: absolute;
  z-index: 3;
  width: clamp(30px, 3.6vw, 42px);
  height: clamp(30px, 3.6vw, 42px);
  background: url("/art/esquina.svg") center / contain no-repeat;
  pointer-events: none;
}
.ficha-esquina-sup-izq {
  top: 5px;
  left: 5px;
}
.ficha-esquina-sup-der {
  top: 5px;
  right: 5px;
  transform: rotate(90deg);
}
.ficha-esquina-inf-izq {
  bottom: 5px;
  left: 5px;
  transform: rotate(-90deg);
}
.ficha-esquina-inf-der {
  right: 5px;
  bottom: 5px;
  transform: rotate(180deg);
}
.ficha-cerrar,
.ficha-nav {
  position: absolute;
  z-index: 4;
  display: grid;
  place-items: center;
  width: 46px;
  height: 46px;
  padding: 0;
  border: 1px solid var(--c4-borde-fuerte);
  border-radius: 50%;
  background: linear-gradient(160deg, var(--c4-esmalte-claro), var(--c4-esmalte-oscuro));
  color: var(--c4-acento-3);
  box-shadow: var(--c4-sombra-suave);
  cursor: pointer;
  transition:
    transform var(--c4-dur-micro) ease,
    filter var(--c4-dur-micro) ease;
}
.ficha-cerrar:hover,
.ficha-nav:hover {
  transform: scale(1.06);
  filter: brightness(1.08);
}
.ficha-cerrar:focus-visible,
.ficha-nav:focus-visible {
  outline: 2px solid var(--c4-foco);
  outline-offset: 3px;
}
.ficha-cerrar {
  top: -23px;
  left: 50%;
  transform: translateX(-50%);
}
.ficha-cerrar:hover {
  transform: translateX(-50%) scale(1.06);
}
.ficha-cerrar .icono {
  width: 28px;
  height: 28px;
}
.ficha-nav {
  top: 50%;
  margin-top: -23px;
}
.ficha-nav .icono {
  width: 28px;
  height: 28px;
}
.ficha-nav-anterior {
  left: -23px;
}
.ficha-nav-siguiente {
  right: -23px;
}
.ficha-ilustracion {
  --c4-cuero-degradado: var(--c4-cuero-personaje-degradado);
  display: grid;
  place-items: center;
  margin: 0;
  padding: clamp(1.4rem, 3vw, 2.2rem) clamp(1rem, 2.4vw, 1.6rem);
  border-right: 1px solid color-mix(in srgb, var(--c4-laton-medio) 55%, transparent);
  background-color: var(--c4-cuero-personaje-fondo);
  background-image: var(--c4-cuero-imagen), var(--c4-cuero-luz), var(--c4-cuero-degradado);
  background-repeat: repeat, no-repeat, no-repeat;
  background-size: var(--c4-cuero-tamano), auto, auto;
  background-blend-mode: var(--c4-cuero-mezcla), normal, normal;
}
.ficha-dialogo-rival .ficha-ilustracion {
  --c4-cuero-degradado: var(--c4-cuero-adversario-degradado);
  background-color: var(--c4-cuero-adversario-fondo);
}
.ficha-imagen {
  width: min(100%, 280px);
  height: auto;
  object-fit: contain;
  border: 2px solid var(--c4-laton-claro);
  border-radius: var(--c4-radio-l);
  box-shadow: 0 14px 30px -16px rgba(0, 0, 0, 0.8);
}
.ficha-imagen:not(.ficha-imagen-cuerpo) {
  aspect-ratio: 1;
}
.ficha-imagen-cuerpo {
  width: auto;
  max-width: 100%;
  max-height: min(74dvh, 540px);
  border: 0;
  border-radius: 0;
  background: none;
  box-shadow: none;
  filter: drop-shadow(0 14px 18px rgba(0, 0, 0, 0.45));
}
.ficha-contenido {
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 0.75rem;
  padding: clamp(2.2rem, 4vw, 2.6rem) clamp(1.2rem, 3vw, 2.2rem) clamp(1.4rem, 3vw, 2rem);
}
.ficha-narrativa {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.55rem;
  text-align: center;
}
.ficha-tipo {
  margin: 0;
  font-family: var(--c4-fuente-mono);
  font-size: 0.72rem;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--c4-acento-3);
}
.ficha-nombre {
  margin: 0;
  font-family: var(--c4-fuente-titulo);
  font-size: clamp(1.5rem, 2.6vw, 2rem);
  letter-spacing: 0.02em;
  color: var(--c4-texto);
}
.ficha-subtitulo {
  margin: 0;
  font-style: italic;
  color: var(--c4-acento-3);
}
.ficha-dificultad {
  margin: 0;
  font-family: var(--c4-fuente-mono);
  font-size: 0.78rem;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--c4-texto-suave);
}
.ficha-separador {
  width: min(200px, 62%);
  height: auto;
  opacity: 0.8;
}
.ficha-historia {
  margin: 0;
  max-width: 46ch;
  font-size: 0.98rem;
  line-height: 1.55;
  text-align: left;
  color: var(--c4-texto);
}
.ficha-cita {
  margin: 0.2rem 0 0;
  padding: 0;
  max-width: 42ch;
  font-style: italic;
  font-weight: 600;
  color: var(--c4-acento-3);
  text-wrap: balance;
}
.ficha-cita p {
  margin: 0;
}
.ficha-acciones {
  display: flex;
  justify-content: center;
  padding-top: 0.4rem;
}
.ficha-elegir .icono {
  width: 24px;
  height: 24px;
}
.ficha-elegir {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  min-height: 48px;
  min-width: 220px;
  padding: 10px 22px;
  border: 1px solid var(--c4-laton-medio);
  border-radius: 9px;
  color: #fff8df;
  background:
    radial-gradient(120% 90% at 50% 0%, rgba(255, 255, 255, 0.24), transparent 56%),
    linear-gradient(
      180deg,
      var(--c4-esmalte-claro) 0%,
      var(--c4-esmalte-medio) 24%,
      #123e3c 62%,
      var(--c4-esmalte-oscuro) 100%
    );
  box-shadow:
    inset 0 1px 0 rgba(255, 248, 224, 0.38),
    inset 0 0 0 1px rgba(230, 201, 135, 0.26),
    inset 0 -8px 12px rgba(4, 20, 19, 0.42),
    0 2px 0 #4b3118,
    0 5px 10px rgba(13, 8, 6, 0.42);
  font: inherit;
  font-size: 15px;
  font-weight: 700;
  letter-spacing: 0.01em;
  text-shadow:
    0 1px 1px rgba(0, 0, 0, 0.55),
    0 -1px 0 rgba(255, 255, 255, 0.18);
  cursor: pointer;
  transition:
    transform var(--c4-dur-micro) var(--c4-curva),
    filter var(--c4-dur-micro) var(--c4-curva),
    border-color var(--c4-dur-micro) var(--c4-curva),
    box-shadow var(--c4-dur-micro) var(--c4-curva);
}
.ficha-elegir:hover {
  filter: brightness(1.12);
  transform: translateY(-1px);
  border-color: var(--c4-laton-claro);
}
.ficha-elegir:active {
  transform: translateY(1px);
  box-shadow:
    inset 0 2px 5px rgba(4, 20, 19, 0.55),
    inset 0 0 0 2px rgba(230, 201, 135, 0.18),
    0 0 0 1px #4a2d12,
    0 1px 0 #4b3118;
}
.ficha-elegir:focus-visible {
  outline: 2px solid var(--c4-foco);
  outline-offset: 3px;
}
.ficha-cuerpo-navegada .ficha-narrativa,
.ficha-cuerpo-navegada .ficha-imagen {
  animation: ficha-intercambio var(--c4-dur-entrada) ease both;
}
@keyframes ficha-intercambio {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}
@media (max-width: 760px) {
  .ficha-dialogo {
    max-height: calc(100dvh - 3.2rem);
  }
  .ficha-cuerpo {
    grid-template-columns: 1fr;
  }
  .ficha-ilustracion {
    padding: 1.2rem 1rem 0.9rem;
    border-right: none;
    border-bottom: 1px solid color-mix(in srgb, var(--c4-laton-medio) 55%, transparent);
  }
  .ficha-imagen {
    width: min(52vw, 190px);
  }
  .ficha-contenido {
    padding: 1.2rem 1rem 1.3rem;
  }
}
@media (prefers-reduced-motion: reduce) {
  .ficha-capa,
  .ficha-dialogo,
  .ficha-cerrar,
  .ficha-nav,
  .ficha-elegir,
  .ficha-cuerpo-navegada .ficha-narrativa,
  .ficha-cuerpo-navegada .ficha-imagen {
    animation: none;
    transition: none;
  }
  .ficha-elegir:hover,
  .ficha-elegir:active {
    transform: none;
  }
}
</style>
