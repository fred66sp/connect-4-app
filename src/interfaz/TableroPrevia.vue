<script lang="ts">
/**
 * Previa animada del tablero de la portada. El tablero SVG pesado de
 * `TableroConnect` se monta una sola vez y permanece vacío y estático; las
 * fichas de ejemplo se superponen con CSS ligero encima, de modo que cada paso
 * solo añade un nodo y no re-renderiza el SVG ni la portada. Solo avanza cuando
 * es visible en pantalla, la pestaña está activa y no hay movimiento reducido.
 */
import { defineComponent } from "vue";
import type { Movimiento } from "../dominio/index.ts";
import { COLUMNAS, celdaEn, crearTablero, FILAS, type Jugador, type Tablero } from "../motor/index.ts";
import {
  DURACION_PREVIA_PASO_MS,
  DURACION_PREVIA_PAUSA_MS,
  estadoPrevia,
  JUGADAS_PREVIA,
} from "./demo-previa.ts";
import TableroConnect, { ALTO_SVG, ANCHO_SVG, centroColumna, centroFila } from "./TableroConnect.vue";

const TABLERO_VACIO: Tablero = crearTablero();
let siguienteId = 0;

interface FichaPrevia {
  readonly clave: string;
  readonly x: number;
  readonly y: number;
  readonly jugador: Jugador;
  readonly cayendo: boolean;
  readonly caida: string;
}

export default defineComponent({
  name: "TableroPrevia",
  components: { TableroConnect },
  data() {
    siguienteId += 1;
    return {
      uid: siguienteId,
      tableroVacio: TABLERO_VACIO,
      paso: 0,
      tablero: TABLERO_VACIO,
      ultima: null as Movimiento | null,
      temporizador: null as number | null,
      // Arranca oculta hasta que el observador confirme visibilidad; sin observador queda estática.
      visible: false,
      observador: null as IntersectionObserver | null,
    };
  },
  computed: {
    fichasVisibles(): FichaPrevia[] {
      const lista: FichaPrevia[] = [];
      for (let columna = 0; columna < COLUMNAS; columna += 1) {
        for (let fila = 0; fila < FILAS; fila += 1) {
          const jugador = celdaEn(this.tablero, fila, columna);
          if (jugador !== 1 && jugador !== 2) continue;
          const cayendo =
            this.ultima !== null &&
            this.ultima.fila === fila &&
            this.ultima.columna === columna &&
            this.ultima.jugador === jugador;
          lista.push({
            clave: `${columna}-${fila}`,
            x: (centroColumna(columna) / ANCHO_SVG) * 100,
            y: (centroFila(fila) / ALTO_SVG) * 100,
            jugador,
            cayendo,
            caida: `${(-(centroFila(fila) / 76) * 100).toFixed(2)}%`,
          });
        }
      }
      return lista;
    },
  },
  mounted() {
    if (typeof document !== "undefined") {
      document.addEventListener("visibilitychange", this.alCambiarVisibilidad);
    }
    if (typeof IntersectionObserver !== "undefined" && this.$refs.contenedor instanceof HTMLElement) {
      this.observador = new IntersectionObserver(
        (entradas) => {
          const visible = entradas.some((entrada) => entrada.isIntersecting);
          if (visible === this.visible) return;
          this.visible = visible;
          if (visible) this.programar();
          else this.detener();
        },
        { threshold: 0.15 },
      );
      this.observador.observe(this.$refs.contenedor);
    }
    this.iniciar();
  },
  beforeUnmount() {
    this.detener();
    this.observador?.disconnect();
    this.observador = null;
    if (typeof document !== "undefined") {
      document.removeEventListener("visibilitychange", this.alCambiarVisibilidad);
    }
  },
  methods: {
    idFicha(jugador: Jugador): string {
      return `previa-ficha-grad-${this.uid}-${jugador}`;
    },
    movimientoReducido(): boolean {
      return (
        typeof window !== "undefined" &&
        window.matchMedia?.("(prefers-reduced-motion: reduce)").matches === true
      );
    },
    aplicar(paso: number): void {
      const estado = estadoPrevia(paso);
      this.tablero = estado.tablero;
      this.ultima = estado.ultima;
      this.paso = estado.aplicados;
    },
    detener(): void {
      if (this.temporizador !== null) {
        window.clearTimeout(this.temporizador);
        this.temporizador = null;
      }
    },
    programar(): void {
      this.detener();
      if (
        !this.visible ||
        this.movimientoReducido() ||
        typeof window === "undefined" ||
        typeof document === "undefined" ||
        document.hidden
      ) {
        return;
      }
      const pausa = this.paso >= JUGADAS_PREVIA.length;
      const retardo = pausa ? DURACION_PREVIA_PAUSA_MS : DURACION_PREVIA_PASO_MS;
      this.temporizador = window.setTimeout(() => {
        this.temporizador = null;
        if (!this.visible || document.hidden || this.movimientoReducido()) return;
        this.aplicar(this.paso >= JUGADAS_PREVIA.length ? 0 : this.paso + 1);
        this.programar();
      }, retardo);
    },
    iniciar(): void {
      this.detener();
      if (this.movimientoReducido()) {
        this.aplicar(0);
        return;
      }
      this.aplicar(0);
      this.programar();
    },
    alCambiarVisibilidad(): void {
      if (typeof document === "undefined") return;
      if (document.hidden) {
        this.detener();
        return;
      }
      this.programar();
    },
  },
});
</script>

<template>
  <div ref="contenedor" class="hero-tablero tablero-previa">
    <div class="previa-lienzo">
      <TableroConnect :tablero="tableroVacio" :turno="1" :linea="null" :ultima="null" deshabilitado />
      <div class="previa-fichas" aria-hidden="true">
        <span
          v-for="ficha in fichasVisibles"
          :key="ficha.clave"
          class="previa-ficha-pos"
          :style="{ left: `${ficha.x}%`, top: `${ficha.y}%` }"
        >
          <svg
            class="previa-ficha"
            :class="[`jugador-${ficha.jugador}`, { cayendo: ficha.cayendo }]"
            :style="{ '--caida-desde': ficha.caida }"
            viewBox="-38 -38 76 76"
            aria-hidden="true"
            focusable="false"
          >
            <defs>
              <radialGradient :id="idFicha(ficha.jugador)" cx="34%" cy="26%" r="78%">
                <template v-if="ficha.jugador === 1">
                  <stop offset="0%" stop-color="#ffd9c2" />
                  <stop offset="34%" stop-color="#c8483a" />
                  <stop offset="72%" stop-color="#862821" />
                  <stop offset="100%" stop-color="#4e1114" />
                </template>
                <template v-else>
                  <stop offset="0%" stop-color="#fff5c4" />
                  <stop offset="34%" stop-color="#e8b94b" />
                  <stop offset="72%" stop-color="#a56d1e" />
                  <stop offset="100%" stop-color="#654010" />
                </template>
              </radialGradient>
            </defs>
            <ellipse cx="1" cy="4.5" rx="35.5" ry="34" fill="#120804" opacity="0.45" />
            <circle
              class="cuerpo"
              r="34"
              :fill="`url(#${idFicha(ficha.jugador)})`"
              stroke="#2a130a"
              stroke-width="1.5"
            />
            <path
              d="M -26 9 A 28 28 0 0 0 18 21"
              fill="none"
              stroke="#1c0a04"
              stroke-width="3"
              opacity="0.35"
              stroke-linecap="round"
            />
            <circle
              class="aro"
              r="32"
              fill="none"
              stroke-width="2.5"
              :stroke="ficha.jugador === 1 ? '#ffd9b0' : '#fff0b8'"
              :opacity="ficha.jugador === 1 ? 0.72 : 0.78"
            />
            <ellipse
              cx="-11"
              cy="-17"
              rx="12.5"
              ry="5.5"
              fill="#ffffff"
              opacity="0.32"
              transform="rotate(-25 -11 -17)"
            />
            <path
              d="M -25 -12 A 28 28 0 0 1 -6 -27"
              fill="none"
              stroke="#ffffff"
              stroke-width="2.4"
              stroke-linecap="round"
              opacity="0.32"
            />
            <circle cx="-19" cy="-19" r="2.2" fill="#ffffff" opacity="0.5" />
            <circle
              v-if="ficha.jugador === 1"
              class="marca-anillo"
              r="21"
              fill="none"
              stroke="#ffe7bd"
              stroke-width="3"
              opacity="0.9"
            />
            <path
              v-else
              class="marca-rombo"
              d="M0 -14 L4 -4 L14 0 L4 4 L0 14 L-4 4 L-14 0 L-4 -4 Z"
              fill="#40250c"
              opacity="0.82"
            />
          </svg>
        </span>
      </div>
    </div>
  </div>
</template>

<style scoped>
.previa-lienzo {
  position: relative;
  margin-top: -7%;
}
.previa-lienzo :deep(.columnas) {
  display: none;
}
.tablero-previa .previa-lienzo :deep(.tablero-svg) {
  margin-top: 0;
}
.previa-fichas {
  position: absolute;
  inset: 0 7%;
  overflow: hidden;
  pointer-events: none;
}
.previa-ficha-pos {
  position: absolute;
  display: block;
  width: 10.857%;
  aspect-ratio: 1;
  transform: translate(-50%, -50%);
}
.previa-ficha {
  display: block;
  width: 100%;
  height: 100%;
  overflow: visible;
}
.previa-ficha.cayendo {
  animation: previa-caida var(--c4-dur-ficha) var(--c4-curva-caida) both;
}
@keyframes previa-caida {
  from {
    transform: translateY(var(--caida-desde));
  }
  to {
    transform: translateY(0);
  }
}
@media (prefers-reduced-motion: reduce) {
  .previa-ficha.cayendo {
    animation: none;
  }
}
</style>
