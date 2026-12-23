<script lang="ts">
/**
 * Tablero SVG de 7 × 6 con previsualización, ficha fantasma y caída animada.
 * Solo pinta lo que recibe; las reglas viven en el motor y el dominio.
 */
import { defineComponent, type PropType } from "vue";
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
const POSTES = [9, 691] as const;
const ANILLOS_POSTE = [94, 138, 182, 226, 270, 314, 358, 402, 446, 490, 534, 578] as const;
const REMATES = [110, 206, 494, 590] as const;
const ESQUINAS = [
  "translate(16, 66)",
  "translate(684, 66) scale(-1, 1)",
  "translate(16, 646) scale(1, -1)",
  "translate(684, 646) scale(-1, -1)",
] as const;

let siguienteId = 0;

interface FichaVista {
  readonly fila: number;
  readonly columna: number;
  readonly jugador: Jugador;
  readonly x: number;
  readonly y: number;
  readonly ganadora: boolean;
  readonly ordenVictoria: number;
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

export interface ColumnaGuia {
  readonly columna: number;
  readonly tipo: "central" | "recomendada" | "estudio";
}

export interface CeldaGuia {
  readonly fila: number;
  readonly columna: number;
  readonly tipo: "objetivo" | "amenaza" | "apoyo" | "apilada";
  readonly orden?: number;
}

export interface LineaGuia {
  readonly casillas: readonly Posicion[];
  readonly tipo: "potencial" | "amenaza" | "direccion" | "vertical";
}

export interface GuiaTablero {
  readonly columnas?: readonly ColumnaGuia[];
  readonly celdas?: readonly CeldaGuia[];
  readonly lineas?: readonly LineaGuia[];
  readonly numerarFilas?: boolean;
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
    guia: { type: Object as PropType<GuiaTablero | null>, default: null },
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
    postes(): readonly number[] {
      return POSTES;
    },
    anillosPoste(): readonly number[] {
      return ANILLOS_POSTE;
    },
    remates(): readonly number[] {
      return REMATES;
    },
    esquinas(): readonly string[] {
      return ESQUINAS;
    },
    idTitulo(): string {
      return `tablero-titulo-${this.uid}`;
    },
    idDescripcion(): string {
      return `tablero-desc-${this.uid}`;
    },
    idMaderaGrad(): string {
      return `tablero-madera-${this.uid}`;
    },
    idBrilloMadera(): string {
      return `tablero-brillo-${this.uid}`;
    },
    idLatonGrad(): string {
      return `tablero-laton-${this.uid}`;
    },
    idRemacheGrad(): string {
      return `tablero-remache-${this.uid}`;
    },
    idVeta(): string {
      return `tablero-veta-${this.uid}`;
    },
    idMaderaRecorte(): string {
      return `tablero-recorte-${this.uid}`;
    },
    idHuecoGrad(): string {
      return `hueco-grad-${this.uid}`;
    },
    idHuecoSombra(): string {
      return `hueco-sombra-${this.uid}`;
    },
    idMedallon(): string {
      return `medallon-campo-${this.uid}`;
    },
    idVinetaMadera(): string {
      return `tablero-vineta-${this.uid}`;
    },
    idSombraMarco(): string {
      return `tablero-sombra-marco-${this.uid}`;
    },
    idColumnaGrad(): string {
      return `columna-grad-${this.uid}`;
    },
    titulo(): string {
      return t("juego.tablero");
    },
    descripcion(): string {
      const turno = t(this.turno === 1 ? "juego.tu" : "juego.maquina");
      const porColumna = Array.from({ length: COLUMNAS }, (_, columna) =>
        t("juego.columna", { n: columna + 1, fichas: this.fichasEnColumna(columna) }),
      ).join("; ");
      const partes = [t("juego.tableroDesc", { turno, estado: porColumna })];
      if (this.ultima) {
        const clave = this.ultima.jugador === 1 ? "anuncio.colocada" : "anuncio.colocadaMaquina";
        partes.push(t(clave, { n: this.ultima.columna + 1 }));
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
          etiqueta: t(llena ? "juego.columnaLlena" : "juego.soltarEn", { n: columna + 1 }),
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
          const ordenVictoria =
            this.linea?.findIndex((posicion) => posicion.fila === fila && posicion.columna === columna) ?? -1;
          const ganadora = ordenVictoria >= 0;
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
            ordenVictoria,
            cayendo: this.animar && esUltima,
            desde: 28 - y,
          });
        }
      }
      return lista;
    },
    guiaColumnas(): readonly ColumnaGuia[] {
      return this.guia?.columnas ?? [];
    },
    guiaCeldas(): readonly CeldaGuia[] {
      return this.guia?.celdas ?? [];
    },
    guiaLineas(): readonly LineaGuia[] {
      return this.guia?.lineas ?? [];
    },
    numerosFila(): readonly { n: number; y: number; par: boolean; destacada: boolean }[] {
      if (!this.guia?.numerarFilas) return [];
      const destacadas = new Set(
        this.guiaCeldas
          .filter(
            (celda) => celda.tipo === "objetivo" || celda.tipo === "amenaza" || celda.tipo === "apilada",
          )
          .map((celda) => celda.fila + 1),
      );
      return Array.from({ length: FILAS }, (_, fila) => {
        const n = fila + 1;
        return { n, y: centroFila(fila), par: n % 2 === 0, destacada: destacadas.has(n) };
      });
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
    xColumna(columna: number): number {
      return centroColumna(columna);
    },
    yFila(fila: number): number {
      return centroFila(fila);
    },
    puntosLinea(casillas: readonly Posicion[]): string {
      return casillas.map((p) => `${centroColumna(p.columna)},${centroFila(p.fila)}`).join(" ");
    },
    estiloFicha(celda: FichaVista): Record<string, string> | undefined {
      if (!celda.cayendo && !celda.ganadora) return undefined;
      const estilo: Record<string, string> = {};
      if (celda.cayendo) estilo["--caida-desde"] = `${celda.desde}px`;
      if (celda.ganadora) estilo["--orden-victoria"] = String(celda.ordenVictoria);
      return estilo;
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
        <linearGradient :id="idMaderaGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" class="parada-madera-clara" />
          <stop offset="42%" class="parada-madera-media" />
          <stop offset="100%" class="parada-madera-oscura" />
        </linearGradient>
        <linearGradient :id="idBrilloMadera" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#fff2cc" stop-opacity="0.26" />
          <stop offset="100%" stop-color="#fff2cc" stop-opacity="0" />
        </linearGradient>
        <linearGradient :id="idLatonGrad" x1="0" y1="0" x2="0.65" y2="1">
          <stop offset="0%" class="parada-laton-claro" />
          <stop offset="24%" class="parada-laton-medio" />
          <stop offset="52%" class="parada-laton-claro" />
          <stop offset="78%" class="parada-laton-oscuro" />
          <stop offset="100%" class="parada-laton-medio" />
        </linearGradient>
        <radialGradient :id="idRemacheGrad" cx="35%" cy="30%" r="75%">
          <stop offset="0%" class="parada-laton-claro" />
          <stop offset="58%" class="parada-laton-medio" />
          <stop offset="100%" class="parada-laton-oscuro" />
        </radialGradient>
        <pattern
          :id="idVeta"
          width="180"
          height="88"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(-1.5)"
        >
          <image href="/art/grain.webp" width="180" height="88" preserveAspectRatio="none" />
          <path class="veta-linea" d="M-10 14 C 35 4, 75 24, 120 14 S 165 10, 200 18" />
          <path class="veta-linea veta-fina" d="M-10 34 C 40 24, 78 46, 122 34 S 170 28, 200 40" />
          <path class="veta-linea" d="M-10 56 C 28 46, 62 68, 108 56 S 166 48, 200 60" />
          <path class="veta-linea veta-fina" d="M-10 76 C 36 66, 82 88, 128 76 S 176 70, 200 82" />
          <ellipse class="veta-nudo" cx="64" cy="44" rx="11" ry="4.5" />
          <path class="veta-linea veta-fina" d="M 45 42 C 55 36, 73 36, 83 42 C 73 50, 55 50, 45 42 Z" />
        </pattern>
        <clipPath :id="idMaderaRecorte">
          <rect x="14" y="59" width="672" height="596" rx="10" />
        </clipPath>
        <radialGradient :id="idVinetaMadera" cx="50%" cy="42%" r="72%">
          <stop offset="0%" stop-color="#0a0502" stop-opacity="0" />
          <stop offset="55%" stop-color="#0a0502" stop-opacity="0.05" />
          <stop offset="100%" stop-color="#0a0502" stop-opacity="0.52" />
        </radialGradient>
        <filter :id="idSombraMarco" x="-6%" y="-10%" width="112%" height="122%">
          <feGaussianBlur in="SourceAlpha" stdDeviation="6" result="desenfoque" />
          <feOffset in="desenfoque" dx="0" dy="6" result="desplazado" />
          <feComponentTransfer in="desplazado" result="sombra">
            <feFuncA type="linear" slope="0.55" />
          </feComponentTransfer>
          <feMerge>
            <feMergeNode in="sombra" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <linearGradient :id="idColumnaGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#8ff9e9" stop-opacity="0.34" />
          <stop offset="38%" stop-color="#4ee0c8" stop-opacity="0.14" />
          <stop offset="100%" stop-color="#4ee0c8" stop-opacity="0.05" />
        </linearGradient>
        <radialGradient :id="idHuecoGrad" cx="38%" cy="32%" r="78%">
          <stop offset="0%" class="parada-hueco-borde" />
          <stop offset="46%" class="parada-hueco" />
          <stop offset="84%" class="parada-hueco-claro" />
          <stop offset="100%" class="parada-hueco" />
        </radialGradient>
        <radialGradient :id="idHuecoSombra" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#010607" stop-opacity="0.82" />
          <stop offset="62%" stop-color="#010607" stop-opacity="0.35" />
          <stop offset="100%" stop-color="#010607" stop-opacity="0" />
        </radialGradient>
        <radialGradient :id="idMedallon" cx="38%" cy="32%" r="72%">
          <stop offset="0%" stop-color="#255754" />
          <stop offset="55%" stop-color="#123a3a" />
          <stop offset="100%" stop-color="#071d1e" />
        </radialGradient>
        <radialGradient :id="idFicha(1)" cx="34%" cy="26%" r="78%">
          <stop offset="0%" class="parada-humana-clara" />
          <stop offset="34%" class="parada-humana-media" />
          <stop offset="72%" class="parada-humana-oscura" />
          <stop offset="100%" class="parada-humana-profunda" />
        </radialGradient>
        <radialGradient :id="idFicha(2)" cx="34%" cy="26%" r="78%">
          <stop offset="0%" class="parada-maquina-clara" />
          <stop offset="34%" class="parada-maquina-media" />
          <stop offset="72%" class="parada-maquina-oscura" />
          <stop offset="100%" class="parada-maquina-profunda" />
        </radialGradient>
      </defs>

      <!-- Mesa de madera con marco de latón, esquinas y postes torneados -->
      <g class="marco-madera" :filter="`url(#${idSombraMarco})`">
        <rect
          class="marco-laton"
          x="0.5"
          y="53.5"
          width="699"
          height="605"
          rx="17"
          :fill="`url(#${idLatonGrad})`"
          stroke="#2f1b0c"
          stroke-width="2.6"
        />
        <rect
          class="marco-bisel"
          x="4.5"
          y="57.5"
          width="691"
          height="597"
          rx="14"
          fill="none"
          stroke="#fff1c2"
          stroke-width="1.6"
          opacity="0.55"
        />
        <rect
          x="8.5"
          y="61.5"
          width="683"
          height="589"
          rx="11"
          fill="none"
          stroke="#4b2c12"
          stroke-width="1.8"
          opacity="0.75"
        />
        <rect
          class="madera-base"
          x="14"
          y="59"
          width="672"
          height="596"
          rx="10"
          :fill="`url(#${idMaderaGrad})`"
          stroke="#2a170a"
          stroke-width="2.6"
        />
        <g :clip-path="`url(#${idMaderaRecorte})`">
          <rect class="veta" x="14" y="59" width="672" height="596" :fill="`url(#${idVeta})`" />
          <path class="veta-ancha" d="M 14 206 C 160 182, 392 236, 686 202" />
          <path class="veta-ancha" d="M 14 446 C 214 472, 418 420, 686 452" />
          <path class="veta-ancha veta-ancha-fina" d="M 14 318 C 204 290, 420 342, 686 306" />
          <path class="veta-ancha veta-ancha-fina" d="M 14 558 C 188 578, 430 544, 686 566" />
          <rect x="14" y="59" width="672" height="190" :fill="`url(#${idBrilloMadera})`" />
          <rect class="madera-sombra-lateral" x="14" y="59" width="28" height="596" />
          <rect class="madera-sombra-lateral" x="658" y="59" width="28" height="596" />
          <rect
            class="vineta-madera"
            x="14"
            y="59"
            width="672"
            height="596"
            :fill="`url(#${idVinetaMadera})`"
          />
        </g>
        <rect
          class="madera-bisel-oscuro"
          x="15.5"
          y="60.5"
          width="669"
          height="593"
          rx="9"
          fill="none"
          stroke="#1c0d04"
          stroke-width="2.2"
          opacity="0.6"
        />
        <rect
          class="madera-filo"
          x="20"
          y="65"
          width="660"
          height="584"
          rx="6"
          fill="none"
          stroke="#e6b96b"
          stroke-width="1"
          opacity="0.34"
        />
        <rect
          class="madera-filo-interior"
          x="24"
          y="69"
          width="652"
          height="576"
          rx="4"
          fill="none"
          stroke="#2a170a"
          stroke-width="1"
          opacity="0.35"
        />
        <g class="marco-remaches" aria-hidden="true">
          <circle
            v-for="y in [74, 342, 636]"
            :key="`remache-i-${y}`"
            cx="8.2"
            :cy="y"
            r="2.1"
            :fill="`url(#${idRemacheGrad})`"
            stroke="#3a2310"
            stroke-width="0.6"
          />
          <circle
            v-for="y in [74, 342, 636]"
            :key="`remache-d-${y}`"
            cx="691.8"
            :cy="y"
            r="2.1"
            :fill="`url(#${idRemacheGrad})`"
            stroke="#3a2310"
            stroke-width="0.6"
          />
          <circle
            v-for="x in [178, 350, 522]"
            :key="`remache-s-${x}`"
            :cx="x"
            cy="638.2"
            r="2"
            :fill="`url(#${idRemacheGrad})`"
            stroke="#3a2310"
            stroke-width="0.6"
          />
        </g>
      </g>

      <g
        v-for="x in postes"
        :key="`poste-${x}`"
        class="poste"
        :transform="`translate(${x}, 0)`"
        aria-hidden="true"
      >
        <!-- Remate superior: llama y orbe torneados -->
        <path
          class="poste-llama"
          d="M 0 5 C 4.8 12 5.6 20 0 29 C -5.6 20 -4.8 12 0 5 Z"
          :fill="`url(#${idLatonGrad})`"
          stroke="#3a2310"
          stroke-width="1"
        />
        <path
          class="poste-llama-brillo"
          d="M -1.4 12 C -2.6 16 -2.2 21 -0.8 24"
          fill="none"
          stroke="#fff5d4"
          stroke-width="0.9"
          opacity="0.62"
          stroke-linecap="round"
        />
        <ellipse
          cx="0"
          cy="26.5"
          rx="4.4"
          ry="1.6"
          :fill="`url(#${idRemacheGrad})`"
          stroke="#3a2310"
          stroke-width="0.7"
        />
        <circle
          class="poste-remate"
          cx="0"
          cy="35.5"
          r="7"
          :fill="`url(#${idRemacheGrad})`"
          stroke="#3a2310"
          stroke-width="1.1"
        />
        <circle class="poste-remate-brillo" cx="-2.2" cy="33.4" r="1.8" fill="#fff7dd" opacity="0.68" />
        <ellipse
          class="poste-collarin"
          cx="0"
          cy="44.5"
          rx="8.2"
          ry="2.8"
          :fill="`url(#${idLatonGrad})`"
          stroke="#3a2310"
          stroke-width="0.9"
        />
        <path
          class="poste-capital"
          d="M -3.6 46 L 3.6 46 C 4 50.5 7.2 53.5 8.4 57.5 L 8.4 64 C 8.4 68 5.2 69.5 4.8 73 L 4.8 76 L -4.8 76 L -4.8 73 C -5.2 69.5 -8.4 68 -8.4 64 L -8.4 57.5 C -7.2 53.5 -4 50.5 -3.6 46 Z"
          :fill="`url(#${idLatonGrad})`"
          stroke="#3a2310"
          stroke-width="1.2"
        />
        <path
          class="poste-capital-brillo"
          d="M -5.6 58 C -5.4 62 -5.6 65 -4 68"
          fill="none"
          stroke="#fff5d4"
          stroke-width="1"
          opacity="0.45"
          stroke-linecap="round"
        />
        <ellipse
          class="poste-tapa"
          cx="0"
          cy="75"
          rx="5.4"
          ry="1.8"
          :fill="`url(#${idRemacheGrad})`"
          stroke="#3a2310"
          stroke-width="0.8"
        />
        <!-- Fuste torneado con entasis y anillos -->
        <path
          class="poste-cuerpo"
          d="M -3.4 76 C -3.8 112 -4.6 154 -4.6 204 L -4.6 552 C -4.6 576 -3.7 592 -3.2 606 L 3.2 606 C 3.7 592 4.6 576 4.6 552 L 4.6 204 C 4.6 154 3.8 112 3.4 76 Z"
          :fill="`url(#${idLatonGrad})`"
          stroke="#3a2310"
          stroke-width="1.3"
        />
        <line x1="-2.1" y1="84" x2="-2.1" y2="596" stroke="#fff1c2" stroke-width="1.1" opacity="0.28" />
        <line x1="2.4" y1="84" x2="2.4" y2="596" stroke="#3a2310" stroke-width="1" opacity="0.35" />
        <g v-for="y in anillosPoste" :key="`aro-${x}-${y}`">
          <ellipse
            class="poste-anillo"
            cx="0"
            :cy="y + 2.3"
            rx="5.6"
            ry="1.5"
            fill="#2e1908"
            opacity="0.38"
          />
          <ellipse
            class="poste-anillo"
            cx="0"
            :cy="y"
            rx="7.7"
            ry="3.2"
            :fill="`url(#${idLatonGrad})`"
            stroke="#4a2d12"
            stroke-width="0.9"
          />
          <ellipse cx="-2.2" :cy="y - 1" rx="3.4" ry="1" fill="#fff3cc" opacity="0.42" />
          <path
            :d="`M -6.4 ${y + 2.1} Q 0 ${y + 4.4} 6.4 ${y + 2.1}`"
            fill="none"
            stroke="#4a2d12"
            stroke-width="0.7"
            opacity="0.55"
          />
        </g>
        <!-- Basa torneada -->
        <path
          class="poste-pie"
          d="M -4 604 L 4 604 C 4.4 609.5 7.4 612.5 8.6 617.5 L 8.6 627 C 8.6 632 5 634 4.4 637 L -4.4 637 C -5 634 -8.6 632 -8.6 627 L -8.6 617.5 C -7.4 612.5 -4.4 609.5 -4 604 Z"
          :fill="`url(#${idLatonGrad})`"
          stroke="#3a2310"
          stroke-width="1.2"
        />
        <path
          d="M -5.8 614 C -5.8 620 -5.4 625 -4 629"
          fill="none"
          stroke="#fff5d4"
          stroke-width="1"
          opacity="0.4"
          stroke-linecap="round"
        />
        <ellipse
          class="poste-tapa"
          cx="0"
          cy="637"
          rx="8.6"
          ry="2.8"
          :fill="`url(#${idLatonGrad})`"
          stroke="#3a2310"
          stroke-width="1"
        />
        <ellipse cx="0" cy="646" rx="10.6" ry="4.2" fill="#120905" opacity="0.5" />
        <path
          class="poste-hoja"
          d="M 0 637 C 4.2 641 4.6 647 0 655 C -4.6 647 -4.2 641 0 637 Z"
          :fill="`url(#${idLatonGrad})`"
          stroke="#3a2310"
          stroke-width="1.1"
        />
        <path
          class="poste-hoja-nervio"
          d="M 0 641 L 0 652"
          stroke="#3a2310"
          stroke-width="0.8"
          opacity="0.5"
        />
        <path
          class="poste-hoja-brillo"
          d="M -1.6 643 C -2.4 646 -2.2 649 -1.2 651"
          fill="none"
          stroke="#fff3cc"
          stroke-width="0.8"
          opacity="0.5"
          stroke-linecap="round"
        />
      </g>

      <g
        v-for="(esquina, indice) in esquinas"
        :key="`esquina-${indice}`"
        class="esquina"
        :transform="esquina"
        aria-hidden="true"
      >
        <path
          class="esquina-placa"
          d="M -12 -9 L 16 -9 C 22 -9 24 -4 21 0 C 18 3 13 2 10 5 C 7 7 6 11 5 15 C 4 19 0 21 -5 21 C -11 21 -13 17 -13 11 Z"
          :fill="`url(#${idLatonGrad})`"
          stroke="#3a2310"
          stroke-width="1.2"
        />
        <path
          class="esquina-grabado"
          d="M -8 -5 L 14 -5 C 18 -5 19 -2 17 0 C 15 2 11 1 8 4 C 6 6 5 9 4 12 C 3 15 0 17 -4 17 C -8 17 -9 14 -9 10 Z"
          fill="none"
          stroke="#2a170a"
          stroke-width="0.9"
          opacity="0.45"
        />
        <path
          class="esquina-roleo-sombra"
          d="M -10 9 C -3 16 7 13 11 4 C 14 -2 10 -7 3 -6 C -3 -5 -4 2 1 3"
        />
        <path class="esquina-roleo" d="M -10 9 C -3 16 7 13 11 4 C 14 -2 10 -7 3 -6 C -3 -5 -4 2 1 3" />
        <path class="esquina-roleo" d="M 10 8 C 7 11 4 10 3 7 C 2 5 3 3 5 3" />
        <path
          class="esquina-hoja"
          d="M 12 -2 C 15 -1 18 1 18 4 C 15 4 13 3 11 1 Z"
          :fill="`url(#${idLatonGrad})`"
          stroke="#3a2310"
          stroke-width="0.8"
        />
        <path
          class="esquina-hoja"
          d="M -9 1 C -10 6 -8 11 -4 14 C -4 10 -5 5 -9 1 Z"
          :fill="`url(#${idLatonGrad})`"
          stroke="#3a2310"
          stroke-width="0.8"
        />
        <path
          class="esquina-hoja"
          d="M -8 -4 C -11 -8 -8 -11 -3 -11 C -4 -8 -5 -6 -8 -4 Z"
          :fill="`url(#${idLatonGrad})`"
          stroke="#3a2310"
          stroke-width="0.8"
        />
        <circle
          class="esquina-rosca"
          r="6.8"
          :fill="`url(#${idRemacheGrad})`"
          stroke="#3a2310"
          stroke-width="1.2"
        />
        <circle r="3.4" fill="none" stroke="#fff1c2" stroke-width="0.9" opacity="0.55" />
        <circle r="1.3" fill="#3a2310" opacity="0.55" />
        <circle
          cx="-12"
          cy="-9"
          r="1.8"
          :fill="`url(#${idRemacheGrad})`"
          stroke="#3a2310"
          stroke-width="0.5"
        />
        <circle cx="12" cy="9" r="1.8" :fill="`url(#${idRemacheGrad})`" stroke="#3a2310" stroke-width="0.5" />
      </g>

      <!-- Base de madera tallada con filigranas de latón y medallón con engranaje -->
      <g class="base-tallada" aria-hidden="true">
        <path
          class="base-sombra"
          d="M 48 636 L 652 636 C 660 636 662 642 656 647 L 644 654 C 637 659 626 661 614 661 L 86 661 C 74 661 63 659 56 654 L 44 647 C 38 642 40 636 48 636 Z"
          fill="#0d0603"
          opacity="0.55"
        />
        <path
          class="base-cuerpo"
          d="M 48 633 L 652 633 C 660 633 662 639 656 644 L 644 651 C 637 656 626 658 614 658 L 86 658 C 74 658 63 656 56 651 L 44 644 C 38 639 40 633 48 633 Z"
          :fill="`url(#${idMaderaGrad})`"
          stroke="#2a170a"
          stroke-width="1.6"
        />
        <path
          class="base-filo"
          d="M 54 636 L 646 636 C 651 636 652 639 648 642 L 638 647 C 632 651 622 653 612 653 L 88 653 C 78 653 68 651 62 647 L 52 642 C 48 639 49 636 54 636 Z"
          fill="none"
          stroke="#e6b96b"
          stroke-width="1"
          opacity="0.5"
        />
        <path
          class="base-talla"
          d="M 68 642 C 108 648 140 640 180 646 M 520 646 C 560 640 592 648 632 642"
          fill="none"
          stroke="#2a170a"
          stroke-width="1.1"
          opacity="0.55"
        />
        <g class="base-filigrana base-filigrana-izq">
          <path d="M 86 644 C 102 634 124 636 138 643 C 152 650 168 650 182 642 C 196 634 214 635 228 643" />
          <path d="M 172 644 C 184 637 198 638 206 644 C 212 649 220 650 228 646" />
          <path d="M 122 646 C 136 639 148 639 158 646 C 164 650 172 651 180 647" />
          <path
            class="base-filigrana-roleo"
            d="M 198 643 C 202 636 212 634 217 640 C 220 645 214 649 210 645"
          />
          <path
            class="base-filigrana-roleo"
            d="M 140 643 C 144 637 153 636 157 641 C 159 645 154 648 150 645"
          />
          <path
            class="base-filigrana-hoja"
            d="M 226 643 C 240 635 256 634 270 639 C 258 644 242 646 226 643 Z"
          />
          <path
            class="base-filigrana-hoja"
            d="M 102 642 C 114 635 128 634 140 637 C 128 642 116 645 102 642 Z"
          />
          <circle cx="288" cy="641" r="2.3" />
          <path
            class="base-filigrana-hoja"
            d="M 270 640 C 280 634 290 634 298 639 C 290 643 280 644 270 640 Z"
          />
        </g>
        <g class="base-filigrana base-filigrana-der" transform="translate(700, 0) scale(-1, 1)">
          <path d="M 86 644 C 102 634 124 636 138 643 C 152 650 168 650 182 642 C 196 634 214 635 228 643" />
          <path d="M 172 644 C 184 637 198 638 206 644 C 212 649 220 650 228 646" />
          <path d="M 122 646 C 136 639 148 639 158 646 C 164 650 172 651 180 647" />
          <path
            class="base-filigrana-roleo"
            d="M 198 643 C 202 636 212 634 217 640 C 220 645 214 649 210 645"
          />
          <path
            class="base-filigrana-roleo"
            d="M 140 643 C 144 637 153 636 157 641 C 159 645 154 648 150 645"
          />
          <path
            class="base-filigrana-hoja"
            d="M 226 643 C 240 635 256 634 270 639 C 258 644 242 646 226 643 Z"
          />
          <path
            class="base-filigrana-hoja"
            d="M 102 642 C 114 635 128 634 140 637 C 128 642 116 645 102 642 Z"
          />
          <circle cx="288" cy="641" r="2.3" />
          <path
            class="base-filigrana-hoja"
            d="M 270 640 C 280 634 290 634 298 639 C 290 643 280 644 270 640 Z"
          />
        </g>
        <g class="medallon-base" transform="translate(350, 645)">
          <circle r="16" :fill="`url(#${idLatonGrad})`" stroke="#3a2310" stroke-width="1.4" />
          <circle r="13.2" fill="none" stroke="#fff1c2" stroke-width="0.8" opacity="0.5" />
          <circle r="11.4" :fill="`url(#${idMedallon})`" stroke="#3a2310" stroke-width="1" />
          <g class="medallon-dientes">
            <rect
              v-for="diente in 12"
              :key="`diente-${diente}`"
              x="-1.7"
              y="-14.8"
              width="3.4"
              height="4.2"
              rx="1"
              :fill="`url(#${idLatonGrad})`"
              stroke="#3a2310"
              stroke-width="0.5"
              :transform="`rotate(${(diente - 1) * 30})`"
            />
          </g>
          <circle class="medallon-engranaje" r="8.4" fill="none" stroke="#f3d180" stroke-width="1.5" />
          <circle class="medallon-engranaje" r="4.4" fill="none" stroke="#f3d180" stroke-width="1.2" />
          <circle r="1.7" fill="#f3d180" stroke="#3a2310" stroke-width="0.5" />
          <path
            d="M -12.6 -4.8 A 13.4 13.4 0 0 1 -5.2 -12.4"
            fill="none"
            stroke="#fff6d8"
            stroke-width="1"
            stroke-linecap="round"
            opacity="0.65"
          />
        </g>
        <circle
          cx="76"
          cy="643"
          r="2.1"
          :fill="`url(#${idRemacheGrad})`"
          stroke="#3a2310"
          stroke-width="0.6"
        />
        <circle
          cx="624"
          cy="643"
          r="2.1"
          :fill="`url(#${idRemacheGrad})`"
          stroke="#3a2310"
          stroke-width="0.6"
        />
      </g>

      <g v-for="hueco in huecos" :key="`hueco-${hueco.columna}-${hueco.fila}`" class="hueco-grupo">
        <circle
          class="hueco-aro"
          :cx="hueco.x"
          :cy="hueco.y"
          :r="radioHueco + 3.5"
          fill="none"
          :stroke="`url(#${idLatonGrad})`"
          stroke-width="3"
        />
        <circle
          class="hueco-aro-brillo"
          :cx="hueco.x"
          :cy="hueco.y"
          :r="radioHueco + 4.2"
          fill="none"
          stroke="#fff3cc"
          stroke-width="0.9"
          opacity="0.5"
          stroke-dasharray="58 200"
          :transform="`rotate(200 ${hueco.x} ${hueco.y})`"
        />
        <circle
          class="hueco-aro-sombra"
          :cx="hueco.x"
          :cy="hueco.y"
          :r="radioHueco + 1.6"
          fill="none"
          stroke="#3a2310"
          stroke-width="1.5"
        />
        <circle
          class="hueco"
          :cx="hueco.x"
          :cy="hueco.y"
          :r="radioHueco"
          :fill="`url(#${idHuecoGrad})`"
          stroke="#2a170b"
          stroke-width="2"
        />
        <circle
          class="hueco-sombra-cenital"
          :cx="hueco.x"
          :cy="hueco.y"
          :r="radioHueco - 2"
          :fill="`url(#${idHuecoSombra})`"
        />
        <circle
          class="hueco-sombra-interior"
          :cx="hueco.x"
          :cy="hueco.y"
          :r="radioHueco - 1.6"
          fill="none"
          stroke="#02090a"
          stroke-width="2.2"
          opacity="0.75"
        />
        <circle
          class="hueco-brillo"
          :cx="hueco.x"
          :cy="hueco.y"
          r="33"
          fill="none"
          stroke="#6da7a0"
          stroke-width="1.5"
          opacity="0.42"
          stroke-dasharray="62 146"
          :transform="`rotate(205 ${hueco.x} ${hueco.y})`"
        />
        <circle
          class="hueco-brillo-inferior"
          :cx="hueco.x"
          :cy="hueco.y"
          r="34.6"
          fill="none"
          stroke="#e8c47d"
          stroke-width="0.8"
          opacity="0.34"
          stroke-dasharray="46 172"
          :transform="`rotate(24 ${hueco.x} ${hueco.y})`"
        />
      </g>

      <g v-if="guiaColumnas.length > 0" class="guia-columnas" aria-hidden="true">
        <rect
          v-for="columna in guiaColumnas"
          :key="`guia-columna-${columna.columna}-${columna.tipo}`"
          class="guia-columna"
          :class="`guia-columna-${columna.tipo}`"
          :x="margenX + columna.columna * celda"
          :y="yTablero"
          :width="celda"
          :height="alto - yTablero"
          rx="10"
          :data-columna="columna.columna"
        />
      </g>

      <rect
        v-if="columnaActiva !== null"
        class="columna-activa"
        :x="margenX + columnaActiva * celda"
        :y="yTablero"
        :width="celda"
        :height="alto - yTablero"
        rx="10"
        :fill="`url(#${idColumnaGrad})`"
        stroke="#6ff5e0"
        stroke-width="2"
        stroke-opacity="0.7"
      />

      <g v-if="fantasma" class="fantasma" :transform="`translate(${fantasma.x}, 28)`">
        <circle
          class="fantasma-halo"
          :r="radioFicha + 3"
          fill="none"
          stroke="#7ef7e7"
          stroke-width="2"
          stroke-dasharray="6 4"
          opacity="0.8"
        />
        <circle class="cuerpo" :r="radioFicha" :fill="`url(#${idFicha(fantasma.jugador)})`" opacity="0.55" />
        <circle class="aro" :r="radioFicha - 2" fill="none" stroke-width="2.5" opacity="0.7" />
        <ellipse class="reflejo" cx="-10" cy="-16" rx="13" ry="6" fill="#ffffff" opacity="0.3" />
        <circle v-if="fantasma.jugador === 1" class="marca-anillo" r="21" fill="none" stroke-width="3" />
        <path v-else class="marca-rombo" d="M0 -14 L4 -4 L14 0 L4 4 L0 14 L-4 4 L-14 0 L-4 -4 Z" />
      </g>

      <g
        v-for="celda in fichas"
        :key="`ficha-${celda.columna}-${celda.fila}`"
        class="ficha-posicion"
        :transform="`translate(${celda.x}, ${celda.y})`"
      >
        <g
          class="ficha"
          :class="[
            `jugador-${celda.jugador}`,
            {
              ganadora: celda.ganadora,
              'victoria-humana': celda.ganadora && celda.jugador === 1,
              'victoria-maquina': celda.ganadora && celda.jugador === 2,
              cayendo: celda.cayendo,
            },
          ]"
          :data-fila="celda.fila"
          :data-columna="celda.columna"
          :data-jugador="celda.jugador"
          :style="estiloFicha(celda)"
        >
          <circle v-if="celda.ganadora" class="halo" :r="radioHueco" fill="none" stroke-width="4" />
          <circle
            v-if="celda.ganadora && celda.jugador === 1"
            class="destello-victoria"
            :r="radioFicha - 2"
            fill="none"
            stroke-width="3"
          />
          <ellipse
            class="sombra-ficha"
            cx="1"
            cy="4.5"
            :rx="radioFicha + 1.5"
            :ry="radioFicha"
            fill="#120804"
            opacity="0.45"
          />
          <circle class="cuerpo" :r="radioFicha" :fill="`url(#${idFicha(celda.jugador)})`" />
          <path
            class="ficha-sombra-borde"
            d="M -26 9 A 28 28 0 0 0 18 21"
            fill="none"
            stroke="#1c0a04"
            stroke-width="3"
            opacity="0.35"
            stroke-linecap="round"
          />
          <circle class="aro" :r="radioFicha - 2" fill="none" stroke-width="2.5" />
          <ellipse
            class="reflejo"
            cx="-11"
            cy="-17"
            rx="12.5"
            ry="5.5"
            fill="#ffffff"
            opacity="0.32"
            :transform="'rotate(-25 -11 -17)'"
          />
          <path
            class="reflejo-arco"
            d="M -25 -12 A 28 28 0 0 1 -6 -27"
            fill="none"
            stroke="#ffffff"
            stroke-width="2.4"
            stroke-linecap="round"
            opacity="0.32"
          />
          <circle class="reflejo-punto" cx="-19" cy="-19" r="2.2" fill="#ffffff" opacity="0.5" />
          <circle v-if="celda.jugador === 1" class="marca-anillo" r="21" fill="none" stroke-width="3" />
          <path v-else class="marca-rombo" d="M0 -14 L4 -4 L14 0 L4 4 L0 14 L-4 4 L-14 0 L-4 -4 Z" />
        </g>
      </g>

      <g v-if="guiaLineas.length > 0" class="guia-lineas" aria-hidden="true">
        <polyline
          v-for="(linea, indice) in guiaLineas"
          :key="`guia-linea-${linea.tipo}-${indice}`"
          class="guia-linea"
          :class="`guia-linea-${linea.tipo}`"
          :points="puntosLinea(linea.casillas)"
        />
      </g>

      <g v-if="guiaCeldas.length > 0 || numerosFila.length > 0" class="guia-anotaciones" aria-hidden="true">
        <g
          v-for="(celda, indice) in guiaCeldas"
          :key="`guia-celda-${celda.tipo}-${celda.columna}-${celda.fila}-${indice}`"
          class="guia-celda"
          :class="`guia-celda-${celda.tipo}`"
          :transform="`translate(${xColumna(celda.columna)}, ${yFila(celda.fila)})`"
          :data-columna="celda.columna"
          :data-fila="celda.fila"
        >
          <path
            v-if="celda.tipo === 'apoyo'"
            class="guia-apoyo"
            d="M -42 -27 V -42 H -27 M 27 -42 H 42 V -27 M 42 27 V 42 H 27 M -27 42 H -42 V 27"
          />
          <template v-else>
            <circle class="guia-celda-aro" r="45" />
            <circle v-if="celda.tipo === 'amenaza'" class="guia-celda-aro-exterior" r="53" />
            <template v-if="celda.tipo === 'apilada'">
              <circle class="guia-celda-aro-interior" r="36" />
              <path class="guia-celda-galones" d="M -15 8 L 0 -6 L 15 8 M -15 20 L 0 6 L 15 20" />
            </template>
            <path
              v-if="celda.tipo === 'objetivo'"
              class="guia-celda-diana"
              d="M 0 -14 L 14 0 L 0 14 L -14 0 Z"
            />
            <template v-if="celda.orden">
              <circle class="guia-celda-insignia" cx="35" cy="-35" r="11" />
              <text class="guia-celda-numero" x="35" y="-35" text-anchor="middle" dominant-baseline="central">
                {{ celda.orden }}
              </text>
            </template>
          </template>
        </g>
        <g
          v-for="fila in numerosFila"
          :key="`guia-fila-${fila.n}`"
          class="guia-fila"
          :class="[fila.par ? 'guia-fila-par' : 'guia-fila-impar', { 'guia-fila-destacada': fila.destacada }]"
          :transform="`translate(11, ${fila.y})`"
        >
          <circle class="guia-fila-fondo" r="8.5" />
          <text class="guia-fila-numero" text-anchor="middle" dominant-baseline="central">{{ fila.n }}</text>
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
  /* Mesa física: mismos materiales artesanales en tema claro y oscuro. */
  --mesa-madera-clara: #a56b35;
  --mesa-madera-media: #754620;
  --mesa-madera-oscura: #3c2110;
  --mesa-laton-claro: #f9e3a2;
  --mesa-laton-medio: #c99a4e;
  --mesa-laton-oscuro: #6f4820;
  --mesa-hueco-claro: #2b5d5a;
  --mesa-hueco: #0b2527;
  --mesa-hueco-borde: #020a0c;
  --mesa-roja-clara: #ffd9c2;
  --mesa-roja-media: #c8483a;
  --mesa-roja-oscura: #862821;
  --mesa-roja-profunda: #4e1114;
  --mesa-oro-clara: #fff5c4;
  --mesa-oro-media: #e8b94b;
  --mesa-oro-oscura: #a56d1e;
  --mesa-oro-profunda: #654010;
  display: grid;
  gap: 8px;
  max-width: 700px;
  padding-inline: 7%;
}
.tablero-svg {
  display: block;
  width: 100%;
  height: auto;
  overflow: visible;
  user-select: none;
}
.parada-madera-clara {
  stop-color: var(--mesa-madera-clara);
}
.parada-madera-media {
  stop-color: var(--mesa-madera-media);
}
.parada-madera-oscura {
  stop-color: var(--mesa-madera-oscura);
}
.parada-laton-claro {
  stop-color: var(--mesa-laton-claro);
}
.parada-laton-medio {
  stop-color: var(--mesa-laton-medio);
}
.parada-laton-oscuro {
  stop-color: var(--mesa-laton-oscuro);
}
.parada-hueco-claro {
  stop-color: var(--mesa-hueco-claro);
}
.parada-hueco {
  stop-color: var(--mesa-hueco);
}
.parada-hueco-borde {
  stop-color: var(--mesa-hueco-borde);
}
.parada-humana-clara {
  stop-color: var(--mesa-roja-clara);
}
.parada-humana-media {
  stop-color: var(--mesa-roja-media);
}
.parada-humana-oscura {
  stop-color: var(--mesa-roja-oscura);
}
.parada-humana-profunda {
  stop-color: var(--mesa-roja-profunda);
}
.parada-maquina-clara {
  stop-color: var(--mesa-oro-clara);
}
.parada-maquina-media {
  stop-color: var(--mesa-oro-media);
}
.parada-maquina-oscura {
  stop-color: var(--mesa-oro-oscura);
}
.parada-maquina-profunda {
  stop-color: var(--mesa-oro-profunda);
}
.veta {
  opacity: 0.56;
}
.veta-linea {
  fill: none;
  stroke: #3a1f0e;
  stroke-width: 2;
  opacity: 0.32;
}
.veta-fina {
  stroke-width: 1;
  opacity: 0.22;
}
.veta-nudo {
  fill: none;
  stroke: #2f180a;
  stroke-width: 1.5;
  opacity: 0.32;
}
.veta-ancha {
  fill: none;
  stroke: #3a1f0e;
  stroke-width: 8;
  opacity: 0.12;
  stroke-linecap: round;
}
.veta-ancha-fina {
  stroke-width: 4;
  opacity: 0.09;
}
.madera-sombra-lateral {
  fill: #120802;
  opacity: 0.22;
}
.poste-tapa,
.poste-anillo,
.poste-collarin {
  stroke-linejoin: round;
}
.vineta-madera,
.madera-bisel-oscuro,
.hueco-aro-brillo,
.hueco-sombra-cenital,
.hueco-sombra-interior,
.hueco-brillo-inferior,
.ficha-sombra-borde,
.reflejo-punto,
.poste-hoja-nervio,
.poste-hoja-brillo,
.poste-llama-brillo,
.base-filigrana,
.medallon-base {
  pointer-events: none;
}
.poste-cuerpo,
.poste-hoja,
.poste-capital,
.poste-pie,
.esquina-hoja {
  stroke-linejoin: round;
}
/* Reflejo metálico de una pasada al montar: latón pulido, sin bucle. */
.poste-llama-brillo,
.poste-remate-brillo,
.poste-capital-brillo {
  --brillo-laton: 0.62;
  animation: destello-laton var(--c4-dur-laton) var(--c4-curva) both;
}
.poste-remate-brillo {
  --brillo-laton: 0.68;
}
.poste-capital-brillo {
  --brillo-laton: 0.45;
}
@keyframes destello-laton {
  0% {
    opacity: 0.12;
    transform: translate(-1px, 1px);
  }
  25% {
    opacity: 1;
    transform: translate(0, 0);
  }
  60% {
    opacity: 0.5;
    transform: translate(0.6px, -0.4px);
  }
  100% {
    opacity: var(--brillo-laton, 0.62);
    transform: none;
  }
}
.esquina-placa {
  stroke-linejoin: round;
}
.marco-remaches {
  pointer-events: none;
}
.base-tallada {
  filter: drop-shadow(0 2px 2px rgba(0, 0, 0, 0.35));
}
.base-cuerpo {
  stroke-linejoin: round;
}
.base-filigrana {
  fill: none;
  stroke: #e6bd6f;
  stroke-width: 1.2;
  stroke-linecap: round;
  stroke-linejoin: round;
  filter: drop-shadow(0 1px 0 rgba(30, 16, 6, 0.75));
}
.base-filigrana path {
  fill: none;
}
.base-filigrana .base-filigrana-roleo {
  stroke-width: 1;
  opacity: 0.85;
}
.base-filigrana .base-filigrana-hoja {
  fill: #e4bd70;
  stroke: #3a2310;
  stroke-width: 0.6;
}
.base-filigrana circle {
  fill: #e4bd70;
  stroke: #3a2310;
  stroke-width: 0.5;
}
.medallon-engranaje {
  pointer-events: none;
}
.esquina-roleo-sombra {
  fill: none;
  stroke: #2a170a;
  stroke-width: 3.4;
  stroke-linecap: round;
  opacity: 0.5;
}
.esquina-roleo {
  fill: none;
  stroke: #f3d180;
  stroke-width: 1.6;
  stroke-linecap: round;
  opacity: 0.85;
}
.esquina-grabado {
  pointer-events: none;
}
.placa-leyenda {
  fill: #321d0b;
  font-family: var(--c4-fuente-titulo);
  font-size: 8px;
  font-weight: 700;
  letter-spacing: 1.2px;
}
.placa-leyenda-luz {
  fill: #fff1c2;
  opacity: 0.5;
}
.hueco {
  stroke-width: 2;
}
.hueco-brillo {
  pointer-events: none;
}
.columna-activa {
  pointer-events: none;
}
.guia-columnas,
.guia-lineas,
.guia-anotaciones,
.guia-columna,
.guia-linea,
.guia-celda,
.guia-fila {
  pointer-events: none;
}
.guia-columna,
.guia-linea,
.guia-celda,
.guia-fila {
  animation: guia-aparecer var(--c4-dur-entrada) var(--c4-curva) both;
}
/* El fotograma final implícito conserva la opacidad base de cada trazo. */
@keyframes guia-aparecer {
  from {
    opacity: 0;
  }
}
.guia-columna-central {
  fill: rgba(127, 200, 187, 0.1);
  stroke: rgba(127, 200, 187, 0.45);
  stroke-width: 1.8;
  stroke-dasharray: 10 7;
}
.guia-columna-recomendada {
  fill: rgba(127, 200, 187, 0.18);
  stroke: #7ef7e7;
  stroke-width: 2.6;
  filter: drop-shadow(0 0 5px rgba(126, 247, 231, 0.35));
}
.guia-columna-estudio {
  fill: rgba(227, 191, 118, 0.14);
  stroke: #e3bf76;
  stroke-width: 2.2;
  stroke-dasharray: 6 5;
}
.guia-linea {
  fill: none;
  stroke-linecap: round;
  stroke-linejoin: round;
}
.guia-linea-potencial {
  stroke: #f4d585;
  stroke-width: 4;
  stroke-dasharray: 4 10;
  opacity: 0.9;
  filter: drop-shadow(0 1px 2px rgba(20, 10, 2, 0.7));
}
.guia-linea-amenaza {
  stroke: #ff9f7e;
  stroke-width: 5;
  stroke-dasharray: 2 9;
  opacity: 0.92;
  filter: drop-shadow(0 1px 3px rgba(36, 8, 2, 0.75));
}
.guia-linea-direccion {
  stroke: #a9ddd5;
  stroke-width: 1.8;
  stroke-dasharray: 2 8;
  opacity: 0.6;
}
.guia-linea-vertical {
  stroke: #fff1c2;
  stroke-width: 3;
  stroke-dasharray: 9 5;
  opacity: 0.95;
  filter: drop-shadow(0 1px 2px rgba(20, 10, 2, 0.85));
}
.guia-celda-aro {
  fill: rgba(20, 10, 2, 0.16);
  stroke: #ffd77a;
  stroke-width: 4;
  stroke-dasharray: 9 6;
  filter: drop-shadow(0 1px 3px rgba(20, 10, 2, 0.75));
}
.guia-celda-amenaza .guia-celda-aro {
  stroke: #ff9f7e;
  stroke-dasharray: none;
}
.guia-celda-aro-exterior {
  fill: none;
  stroke: #ffd77a;
  stroke-width: 2;
  stroke-dasharray: 5 6;
  opacity: 0.9;
}
.guia-celda-diana {
  fill: rgba(255, 215, 122, 0.28);
  stroke: #ffe8b0;
  stroke-width: 2.4;
}
.guia-celda-apilada .guia-celda-aro {
  fill: rgba(255, 241, 194, 0.14);
  stroke: #fff1c2;
  stroke-width: 4;
  stroke-dasharray: none;
}
.guia-celda-aro-interior {
  fill: none;
  stroke: #ffd77a;
  stroke-width: 2.4;
  stroke-dasharray: 8 5;
  opacity: 0.95;
}
.guia-celda-galones {
  fill: none;
  stroke: #fff7df;
  stroke-width: 3.4;
  stroke-linecap: round;
  stroke-linejoin: round;
  filter: drop-shadow(0 1px 3px rgba(20, 10, 2, 0.85));
}
.guia-celda-apoyo .guia-apoyo {
  fill: none;
  stroke: #7ef7e7;
  stroke-width: 5;
  stroke-linecap: round;
  stroke-linejoin: round;
  filter: drop-shadow(0 1px 3px rgba(4, 22, 21, 0.8));
}
.guia-celda-insignia {
  fill: #2a170a;
  stroke: #ffd77a;
  stroke-width: 1.6;
}
.guia-celda-numero {
  fill: #fff1c2;
  font-family: var(--c4-fuente-mono);
  font-size: 12px;
  font-weight: 700;
}
.guia-fila-fondo {
  fill: #2a170a;
  stroke: #d9ad5f;
  stroke-width: 1.2;
  opacity: 0.94;
}
.guia-fila-par .guia-fila-fondo {
  fill: #2a170a;
  stroke: #d9ad5f;
  stroke-width: 1.4;
}
.guia-fila-impar .guia-fila-fondo {
  fill: none;
  stroke: #d9ad5f;
  stroke-width: 1.6;
  stroke-dasharray: 3 2.4;
}
.guia-fila-destacada .guia-fila-fondo {
  stroke: #ffe9ac;
  stroke-width: 2.2;
  filter: drop-shadow(0 0 3px rgba(255, 233, 172, 0.9));
}
.guia-fila-numero {
  fill: #ffe9ac;
  font-family: var(--c4-fuente-mono);
  font-size: 12px;
  font-weight: 700;
}
.guia-fila-destacada .guia-fila-numero {
  fill: #fff7df;
  font-weight: 800;
}
.fantasma {
  pointer-events: none;
  filter: drop-shadow(0 4px 5px rgba(0, 0, 0, 0.35));
}
.ficha .cuerpo {
  stroke: #2a130a;
  stroke-width: 1.5;
}
.ficha .aro {
  stroke-width: 2.5;
}
.marca-anillo {
  stroke: #fff0c9;
}
.marca-rombo {
  fill: #3b220c;
}
.fantasma .aro {
  stroke: #ffe7bd;
}
.fantasma .marca-anillo {
  stroke: #fff7df;
}
.fantasma .marca-rombo {
  fill: #2e1a08;
}
.ficha.jugador-1 .aro {
  stroke: #ffd9b0;
  opacity: 0.72;
}
.ficha.jugador-2 .aro {
  stroke: #fff0b8;
  opacity: 0.78;
}
.ficha.jugador-1 .marca-anillo {
  stroke: #ffe7bd;
  opacity: 0.9;
}
.ficha.jugador-2 .marca-rombo {
  fill: #40250c;
  opacity: 0.82;
}
.reflejo {
  --brillo-ficha: 0.32;
}
.reflejo-punto {
  --brillo-ficha: 0.5;
}
.reflejo-arco {
  --brillo-ficha: 0.32;
  pointer-events: none;
}
.halo {
  stroke: #ffe7a3;
}
.ficha.victoria-humana .halo {
  filter: drop-shadow(0 0 6px rgba(255, 210, 94, 0.9));
  animation: halo-victoria var(--c4-dur-celebracion) var(--c4-curva) both;
}
@keyframes halo-victoria {
  0% {
    opacity: 0.35;
  }
  35% {
    opacity: 1;
  }
  100% {
    opacity: 0.82;
  }
}
.ficha.victoria-maquina .halo {
  stroke: #ad8a70;
  stroke-width: 2.5;
  opacity: 0.4;
  filter: none;
  animation: none;
}
.destello-victoria {
  opacity: 0;
  stroke: #fff4cc;
  filter: drop-shadow(0 0 6px rgba(255, 224, 150, 0.85));
  pointer-events: none;
}
.ficha.victoria-humana .destello-victoria {
  animation: destello-victoria 620ms var(--c4-curva) both;
  animation-delay: calc(600ms + var(--orden-victoria, 0) * 150ms);
}
@keyframes destello-victoria {
  0% {
    opacity: 0;
  }
  35% {
    opacity: 0.85;
  }
  100% {
    opacity: 0;
  }
}
.ficha.cayendo {
  animation: caida-ficha var(--c4-dur-ficha) var(--c4-curva-caida) both;
}
.ficha.cayendo .reflejo,
.ficha.cayendo .reflejo-arco,
.ficha.cayendo .reflejo-punto {
  animation: brillo-caida var(--c4-dur-ficha) var(--c4-curva-caida) both;
}
@keyframes caida-ficha {
  from {
    transform: translateY(var(--caida-desde, 0px));
  }
  to {
    transform: translateY(0);
  }
}
@keyframes brillo-caida {
  0% {
    opacity: 0.12;
  }
  45% {
    opacity: 0.72;
  }
  100% {
    opacity: var(--brillo-ficha, 0.32);
  }
}
.columnas {
  order: -1;
  margin-bottom: -4.5%;
  z-index: 1;
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 4%;
  padding-inline: 3%;
}
.columna {
  position: relative;
  min-height: 40px;
  padding: 4px;
  background:
    radial-gradient(120% 85% at 50% 0%, rgba(255, 243, 204, 0.28), transparent 56%),
    linear-gradient(180deg, #9a6a2f 0%, #6f451d 36%, #43250f 70%, #2a1508 100%);
  border: 1px solid #d9ad5f;
  border-radius: 9px 9px 5px 5px;
  color: #ffe9ac;
  font-family: var(--c4-fuente-titulo);
  font-size: 20px;
  font-weight: 700;
  line-height: 1;
  letter-spacing: 0.02em;
  cursor: pointer;
  text-shadow:
    0 1px 1px #1b0c02,
    0 -1px 0 rgba(255, 230, 160, 0.22);
  box-shadow:
    inset 0 1px 0 rgba(255, 247, 214, 0.85),
    inset 0 -2px 4px rgba(35, 16, 5, 0.58),
    inset 0 0 0 1px rgba(58, 35, 16, 0.45),
    0 3px 5px rgba(0, 0, 0, 0.48);
  transition:
    transform var(--c4-dur-micro) var(--c4-curva),
    filter var(--c4-dur-micro) var(--c4-curva),
    background var(--c4-dur-micro) var(--c4-curva),
    border-color var(--c4-dur-micro) var(--c4-curva),
    color var(--c4-dur-micro) var(--c4-curva),
    box-shadow var(--c4-dur-micro) var(--c4-curva);
}
.columna::before {
  content: "";
  position: absolute;
  inset: 3px;
  border: 1px solid rgba(74, 44, 16, 0.5);
  border-radius: 2px;
  pointer-events: none;
}
.columna::after {
  content: "";
  position: absolute;
  left: 50%;
  bottom: -6px;
  width: 7px;
  height: 7px;
  transform: translateX(-50%) rotate(45deg);
  background: linear-gradient(135deg, #f6d88c, #9a6428 62%, #5e3a16);
  border: 1px solid #3a2310;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.5);
  pointer-events: none;
}
.columna:disabled {
  opacity: 0.48;
  cursor: not-allowed;
  filter: grayscale(0.35) saturate(0.65);
}
.columna.llena {
  text-decoration: line-through;
}
.columna:focus-visible {
  outline: 3px solid var(--c4-foco);
  outline-offset: 3px;
  box-shadow:
    0 0 0 2px #fff5d8,
    inset 0 1px 0 rgba(255, 247, 214, 0.85),
    inset 0 -2px 4px rgba(35, 16, 5, 0.58);
}
.columna:is(:hover, :focus-visible):not(:disabled) {
  background:
    radial-gradient(120% 85% at 50% 0%, rgba(255, 255, 255, 0.28), transparent 58%),
    linear-gradient(180deg, #3a8175 0%, #235f59 46%, #0f3837 100%);
  color: #fff7df;
  border-color: #f0c775;
  transform: translateY(-1px);
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.35),
    inset 0 -2px 4px rgba(4, 22, 21, 0.55),
    inset 0 0 12px rgba(244, 207, 133, 0.26),
    0 4px 9px rgba(0, 0, 0, 0.45);
}
.columna:active:not(:disabled) {
  background:
    radial-gradient(120% 85% at 50% 0%, rgba(255, 255, 255, 0.2), transparent 58%),
    linear-gradient(180deg, #2f6e64 0%, #1c4f4b 46%, #0b2f2e 100%);
  transform: translateY(1px);
  box-shadow:
    inset 0 2px 5px rgba(4, 20, 19, 0.66),
    inset 0 1px 0 rgba(255, 247, 214, 0.32),
    inset 0 0 10px rgba(244, 207, 133, 0.2),
    0 1px 2px rgba(0, 0, 0, 0.45);
}
@media (max-width: 480px) {
  .columnas {
    gap: 1%;
    padding-inline: 1%;
  }
  .columna {
    min-width: 0;
    padding: 0;
  }
}
@media (prefers-reduced-motion: reduce) {
  .ficha.cayendo,
  .ficha.victoria-humana .halo,
  .ficha.victoria-humana .destello-victoria,
  .ficha.cayendo .reflejo,
  .ficha.cayendo .reflejo-arco,
  .ficha.cayendo .reflejo-punto,
  .poste-llama-brillo,
  .poste-remate-brillo,
  .poste-capital-brillo,
  .guia-columna,
  .guia-linea,
  .guia-celda,
  .guia-fila {
    animation: none;
  }
  .ficha.victoria-humana .halo {
    opacity: 0.9;
  }
  .columna {
    transition: none;
  }
  .columna:is(:hover, :focus-visible, :active):not(:disabled) {
    transform: none;
  }
}
</style>
