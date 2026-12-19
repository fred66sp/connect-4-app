<script lang="ts">
/**
 * Tablero SVG de 7 × 6 con previsualización, ficha fantasma y caída animada.
 * Solo pinta lo que recibe; las reglas viven en el motor y el dominio.
 */
import { defineComponent, type PropType } from "vue";
import type { Idioma } from "../comun/idioma.ts";
import type { Movimiento } from "../dominio/index.ts";
import { COLUMNAS, celdaEn, FILAS, type Jugador, type Posicion, type Tablero } from "../motor/index.ts";
import { t } from "./textos.ts";

export const ANCHO_SVG = 700;
export const ALTO_SVG = 660;
const Y_TABLERO = 56;
const CELDA = 96;
const MARGEN_X = 14;
const RADIO_HUECO = 38;
const RADIO_FICHA = 34;

let siguienteId = 0;

interface FichaVista {
  readonly fila: number;
  readonly columna: number;
  readonly jugador: Jugador;
  readonly x: number;
  readonly y: number;
  readonly ganadora: boolean;
  readonly cayendo: boolean;
  readonly desde: number;
}

interface BotonColumna {
  readonly columna: number;
  readonly n: number;
  readonly llena: boolean;
  readonly bloqueado: boolean;
  readonly etiqueta: string;
}

export function centroColumna(columna: number): number {
  return MARGEN_X + columna * CELDA + CELDA / 2;
}

export function centroFila(fila: number): number {
  return Y_TABLERO + (FILAS - 1 - fila) * CELDA + CELDA / 2;
}

export default defineComponent({
  name: "TableroConnect",
  props: {
    tablero: { type: Object as PropType<Tablero>, required: true },
    turno: { type: Number as PropType<Jugador>, required: true },
    linea: { type: Array as PropType<readonly Posicion[] | null>, default: null },
    ultima: { type: Object as PropType<Movimiento | null>, default: null },
    deshabilitado: { type: Boolean, default: false },
    animar: { type: Boolean, default: false },
    idioma: { type: String as PropType<Idioma>, required: true },
  },
  emits: {
    jugar: (columna: number) => Number.isInteger(columna) && columna >= 0 && columna < COLUMNAS,
  },
  data() {
    siguienteId += 1;
    return {
      uid: siguienteId,
      columnaHover: null as number | null,
      columnaFoco: null as number | null,
    };
  },
  computed: {
    columnas(): number {
      return COLUMNAS;
    },
    filas(): number {
      return FILAS;
    },
    ancho(): number {
      return ANCHO_SVG;
    },
    alto(): number {
      return ALTO_SVG;
    },
    yTablero(): number {
      return Y_TABLERO;
    },
    margenX(): number {
      return MARGEN_X;
    },
    celda(): number {
      return CELDA;
    },
    radioHueco(): number {
      return RADIO_HUECO;
    },
    radioFicha(): number {
      return RADIO_FICHA;
    },
    idTitulo(): string {
      return `tablero-titulo-${this.uid}`;
    },
    idDescripcion(): string {
      return `tablero-desc-${this.uid}`;
    },
    idTableroGrad(): string {
      return `tablero-grad-${this.uid}`;
    },
    idHuecoGrad(): string {
      return `hueco-grad-${this.uid}`;
    },
    idReflejoGrad(): string {
      return `tablero-reflejo-${this.uid}`;
    },
    idFondoRecorte(): string {
      return `tablero-recorte-${this.uid}`;
    },
    titulo(): string {
      return t(this.idioma, "juego.tablero");
    },
    descripcion(): string {
      const turno = t(this.idioma, this.turno === 1 ? "juego.tu" : "juego.maquina");
      const porColumna = Array.from({ length: COLUMNAS }, (_, columna) =>
        t(this.idioma, "juego.columna", { n: columna + 1, fichas: this.fichasEnColumna(columna) }),
      ).join("; ");
      const partes = [t(this.idioma, "juego.tableroDesc", { turno, estado: porColumna })];
      if (this.ultima) {
        const clave = this.ultima.jugador === 1 ? "anuncio.colocada" : "anuncio.colocadaMaquina";
        partes.push(t(this.idioma, clave, { n: this.ultima.columna + 1 }));
      }
      return partes.join(" ");
    },
    botones(): BotonColumna[] {
      return Array.from({ length: COLUMNAS }, (_, columna) => {
        const llena = celdaEn(this.tablero, FILAS - 1, columna) !== 0;
        return {
          columna,
          n: columna + 1,
          llena,
          bloqueado: this.deshabilitado || llena,
          etiqueta: t(this.idioma, llena ? "juego.columnaLlena" : "juego.soltarEn", { n: columna + 1 }),
        };
      });
    },
    huecos(): { columna: number; fila: number; x: number; y: number }[] {
      const lista: { columna: number; fila: number; x: number; y: number }[] = [];
      for (let columna = 0; columna < COLUMNAS; columna += 1) {
        for (let fila = 0; fila < FILAS; fila += 1) {
          lista.push({ columna, fila, x: centroColumna(columna), y: centroFila(fila) });
        }
      }
      return lista;
    },
    fichas(): FichaVista[] {
      const lista: FichaVista[] = [];
      for (let columna = 0; columna < COLUMNAS; columna += 1) {
        for (let fila = 0; fila < FILAS; fila += 1) {
          const jugador = celdaEn(this.tablero, fila, columna);
          if (jugador !== 1 && jugador !== 2) continue;
          const y = centroFila(fila);
          const ganadora =
            this.linea?.some((posicion) => posicion.fila === fila && posicion.columna === columna) ?? false;
          const esUltima =
            this.ultima !== null &&
            this.ultima.fila === fila &&
            this.ultima.columna === columna &&
            this.ultima.jugador === jugador;
          lista.push({
            fila,
            columna,
            jugador,
            x: centroColumna(columna),
            y,
            ganadora,
            cayendo: this.animar && esUltima,
            desde: 28 - y,
          });
        }
      }
      return lista;
    },
    columnaActiva(): number | null {
      return this.columnaHover ?? this.columnaFoco;
    },
    fantasma(): { x: number; jugador: Jugador } | null {
      const columna = this.columnaActiva;
      if (columna === null || this.deshabilitado) return null;
      if (celdaEn(this.tablero, FILAS - 1, columna) !== 0) return null;
      return { x: centroColumna(columna), jugador: this.turno };
    },
  },
  methods: {
    fichasEnColumna(columna: number): number {
      let total = 0;
      for (let fila = 0; fila < FILAS; fila += 1) {
        if (celdaEn(this.tablero, fila, columna) !== 0) total += 1;
      }
      return total;
    },
    idFicha(jugador: Jugador): string {
      return `ficha-grad-${this.uid}-${jugador}`;
    },
    soltar(columna: number): void {
      if (this.deshabilitado) return;
      if (celdaEn(this.tablero, FILAS - 1, columna) === null) return;
      if (celdaEn(this.tablero, FILAS - 1, columna) !== 0) return;
      this.$emit("jugar", columna);
    },
    alPulsarTecla(evento: KeyboardEvent, columna: number): void {
      if (evento.key !== "ArrowLeft" && evento.key !== "ArrowRight") return;
      evento.preventDefault();
      const refs = this.$refs.botones;
      const botones = Array.isArray(refs) ? (refs as HTMLButtonElement[]) : [];
      if (botones.length === 0) return;
      const paso = evento.key === "ArrowRight" ? 1 : -1;
      for (let salto = 1; salto <= COLUMNAS; salto += 1) {
        const indice = (columna + paso * salto + COLUMNAS) % COLUMNAS;
        const boton = botones[indice];
        if (boton && !boton.disabled) {
          boton.focus();
          return;
        }
      }
    },
    estiloCaida(desde: number): Record<string, string> {
      return { "--caida-desde": `${desde}px` };
    },
  },
});
</script>

<template>
  <div class="tablero-connect">
    <svg
      class="tablero-svg"
      :viewBox="`0 0 ${ancho} ${alto}`"
      role="img"
      :aria-labelledby="`${idTitulo} ${idDescripcion}`"
      focusable="false"
    >
      <title :id="idTitulo">{{ titulo }}</title>
      <desc :id="idDescripcion">{{ descripcion }}</desc>
      <defs>
        <linearGradient :id="idTableroGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" class="parada-tablero" />
          <stop offset="100%" class="parada-tablero-2" />
        </linearGradient>
        <radialGradient :id="idHuecoGrad" cx="50%" cy="38%" r="72%">
          <stop offset="0%" class="parada-hueco-borde" />
          <stop offset="48%" class="parada-hueco" />
          <stop offset="100%" class="parada-hueco-borde" />
        </radialGradient>
        <linearGradient :id="idReflejoGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#ffffff" stop-opacity="0.14" />
          <stop offset="100%" stop-color="#ffffff" stop-opacity="0" />
        </linearGradient>
        <clipPath :id="idFondoRecorte">
          <rect x="0" :y="yTablero" :width="ancho" :height="alto - yTablero" rx="14" />
        </clipPath>
        <radialGradient :id="idFicha(1)" cx="34%" cy="28%" r="78%">
          <stop offset="0%" class="parada-humana-clara" />
          <stop offset="55%" class="parada-humana-media" />
          <stop offset="100%" class="parada-humana-oscura" />
        </radialGradient>
        <radialGradient :id="idFicha(2)" cx="34%" cy="28%" r="78%">
          <stop offset="0%" class="parada-maquina-clara" />
          <stop offset="55%" class="parada-maquina-media" />
          <stop offset="100%" class="parada-maquina-oscura" />
        </radialGradient>
      </defs>

      <rect
        class="tablero-fondo"
        x="0"
        :y="yTablero"
        :width="ancho"
        :height="alto - yTablero"
        rx="14"
        :fill="`url(#${idTableroGrad})`"
        stroke="var(--c4-tablero-borde)"
        stroke-width="2"
      />
      <g :clip-path="`url(#${idFondoRecorte})`">
        <rect
          class="tablero-reflejo"
          x="0"
          :y="yTablero"
          :width="ancho"
          height="170"
          :fill="`url(#${idReflejoGrad})`"
        />
      </g>

      <circle
        v-for="hueco in huecos"
        :key="`hueco-${hueco.columna}-${hueco.fila}`"
        class="hueco"
        :cx="hueco.x"
        :cy="hueco.y"
        :r="radioHueco"
        :fill="`url(#${idHuecoGrad})`"
        stroke="var(--c4-hueco-borde)"
        stroke-width="2"
      />

      <rect
        v-if="columnaActiva !== null"
        class="columna-activa"
        :x="margenX + columnaActiva * celda"
        :y="yTablero"
        :width="celda"
        :height="alto - yTablero"
        rx="10"
      />

      <g v-if="fantasma" class="fantasma" :transform="`translate(${fantasma.x}, 28)`">
        <circle :r="radioFicha" :fill="`url(#${idFicha(fantasma.jugador)})`" opacity="0.45" />
        <circle v-if="fantasma.jugador === 1" class="marca-anillo" r="21" fill="none" opacity="0.5" />
        <path
          v-else
          class="marca-rombo"
          d="M0 -14 L4 -4 L14 0 L4 4 L0 14 L-4 4 L-14 0 L-4 -4 Z"
          opacity="0.5"
        />
      </g>

      <g
        v-for="celda in fichas"
        :key="`ficha-${celda.columna}-${celda.fila}`"
        class="ficha-posicion"
        :transform="`translate(${celda.x}, ${celda.y})`"
      >
        <g
          class="ficha"
          :class="[`jugador-${celda.jugador}`, { ganadora: celda.ganadora, cayendo: celda.cayendo }]"
          :data-fila="celda.fila"
          :data-columna="celda.columna"
          :data-jugador="celda.jugador"
          :style="celda.cayendo ? estiloCaida(celda.desde) : undefined"
        >
          <circle v-if="celda.ganadora" class="halo" :r="radioHueco" fill="none" stroke-width="4" />
          <circle class="aro" :r="radioFicha - 2" fill="none" stroke-width="2.5" />
          <circle class="cuerpo" :r="radioFicha" :fill="`url(#${idFicha(celda.jugador)})`" />
          <ellipse class="reflejo" cx="-10" cy="-16" rx="13" ry="6" fill="#ffffff" opacity="0.28" />
          <circle v-if="celda.jugador === 1" class="marca-anillo" r="21" fill="none" stroke-width="3" />
          <path v-else class="marca-rombo" d="M0 -14 L4 -4 L14 0 L4 4 L0 14 L-4 4 L-14 0 L-4 -4 Z" />
        </g>
      </g>
    </svg>

    <div class="columnas">
      <button
        v-for="boton in botones"
        :key="boton.columna"
        ref="botones"
        type="button"
        class="columna"
        :class="{ llena: boton.llena }"
        :disabled="boton.bloqueado"
        :aria-label="boton.etiqueta"
        @mouseenter="columnaHover = boton.columna"
        @mouseleave="columnaHover = null"
        @focus="columnaFoco = boton.columna"
        @blur="columnaFoco = null"
        @click="soltar(boton.columna)"
        @keydown="alPulsarTecla($event, boton.columna)"
      >
        <span aria-hidden="true">{{ boton.n }}</span>
      </button>
    </div>
  </div>
</template>

<style scoped>
.tablero-connect {
  display: grid;
  gap: 8px;
  max-width: 700px;
}
.tablero-svg {
  display: block;
  width: 100%;
  height: auto;
  user-select: none;
}
.parada-tablero {
  stop-color: var(--c4-tablero);
}
.parada-tablero-2 {
  stop-color: var(--c4-tablero-2);
}
.parada-hueco {
  stop-color: var(--c4-hueco);
}
.parada-hueco-borde {
  stop-color: var(--c4-hueco-borde);
}
.parada-humana-clara {
  stop-color: var(--c4-ficha-humana-clara);
}
.parada-humana-media {
  stop-color: var(--c4-ficha-humana-media);
}
.parada-humana-oscura {
  stop-color: var(--c4-ficha-humana-oscura);
}
.parada-maquina-clara {
  stop-color: var(--c4-ficha-maquina-clara);
}
.parada-maquina-media {
  stop-color: var(--c4-ficha-maquina-media);
}
.parada-maquina-oscura {
  stop-color: var(--c4-ficha-maquina-oscura);
}
.columna-activa {
  fill: var(--c4-acento);
  opacity: 0.09;
  pointer-events: none;
}
.fantasma {
  pointer-events: none;
}
.ficha .aro {
  stroke-width: 2.5;
}
.marca-anillo {
  stroke: rgba(5, 16, 25, 0.55);
}
.marca-rombo {
  fill: rgba(5, 16, 25, 0.55);
}
.fantasma .marca-anillo {
  stroke: var(--c4-ficha-humana-oscura);
}
.fantasma .marca-rombo {
  fill: var(--c4-ficha-maquina-oscura);
}
.ficha.jugador-1 .aro {
  stroke: var(--c4-ficha-humana-clara);
  opacity: 0.65;
}
.ficha.jugador-2 .aro {
  stroke: var(--c4-ficha-maquina-clara);
  opacity: 0.65;
}
.ficha.jugador-1 .marca-anillo {
  stroke: var(--c4-ficha-humana-oscura);
  opacity: 0.65;
}
.ficha.jugador-2 .marca-rombo {
  fill: var(--c4-ficha-maquina-oscura);
  opacity: 0.6;
}
.halo {
  stroke: var(--c4-victoria);
  filter: drop-shadow(0 0 6px var(--c4-victoria));
}
.ficha.cayendo {
  animation: caida-ficha var(--c4-dur-ficha) var(--c4-curva-caida) both;
}
@keyframes caida-ficha {
  from {
    transform: translateY(var(--caida-desde, 0px));
  }
  to {
    transform: translateY(0);
  }
}
@media (prefers-reduced-motion: reduce) {
  .ficha.cayendo {
    animation: none;
  }
}
.columnas {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 6px;
}
.columna {
  min-height: 40px;
  padding: 4px;
  background: var(--c4-superficie-2);
  border: 1px solid var(--c4-borde);
  border-radius: var(--c4-radio-m);
  color: var(--c4-texto);
  font-family: var(--c4-fuente-mono);
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition:
    background var(--c4-dur-micro) var(--c4-curva),
    border-color var(--c4-dur-micro) var(--c4-curva);
}
.columna:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}
.columna.llena {
  text-decoration: line-through;
}
.columna:hover:not(:disabled) {
  background: var(--c4-superficie-3);
  border-color: var(--c4-acento);
}
</style>
