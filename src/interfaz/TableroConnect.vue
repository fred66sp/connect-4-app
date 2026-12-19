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
        <radialGradient :id="idHuecoGrad" cx="42%" cy="36%" r="72%">
          <stop offset="0%" class="parada-hueco-claro" />
          <stop offset="46%" class="parada-hueco" />
          <stop offset="100%" class="parada-hueco-borde" />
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
          x="1"
          y="56"
          width="698"
          height="602"
          rx="16"
          :fill="`url(#${idLatonGrad})`"
          stroke="#3a2310"
          stroke-width="2.5"
        />
        <rect
          class="marco-bisel"
          x="5"
          y="60"
          width="690"
          height="594"
          rx="13"
          fill="none"
          stroke="#fff1c2"
          stroke-width="1.5"
          opacity="0.5"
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
          stroke-width="2.5"
        />
        <g :clip-path="`url(#${idMaderaRecorte})`">
          <rect class="veta" x="14" y="59" width="672" height="596" :fill="`url(#${idVeta})`" />
          <path class="veta-ancha" d="M 14 206 C 160 182, 392 236, 686 202" />
          <path class="veta-ancha" d="M 14 446 C 214 472, 418 420, 686 452" />
          <rect x="14" y="59" width="672" height="190" :fill="`url(#${idBrilloMadera})`" />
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
          stroke-width="2"
          opacity="0.55"
        />
        <rect
          class="madera-filo"
          x="18"
          y="63"
          width="664"
          height="588"
          rx="7"
          fill="none"
          stroke="#e6b96b"
          stroke-width="1"
          opacity="0.38"
        />
      </g>

      <g v-for="x in postes" :key="`poste-${x}`" class="poste" :transform="`translate(${x}, 0)`">
        <path
          class="poste-cuerpo"
          d="M 0 72 L 3.5 72 C 4.8 72 5 75 5 78 C 5 81 7.5 82.5 8 85 L 8 91 C 8 94 5 94.5 5 98 C 5 102 8 103 8 108 C 8 114 6.4 116 6.4 122 C 6.2 190 6.2 270 6.2 336 C 6.2 396 7.4 414 7.4 458 C 7.4 500 6.4 520 6.4 560 C 6.4 566 8 567 8 572 C 8 578 5 578 5 582 C 5 586 8 587 8 592 L 8 610 C 8 616 5 618 4 620 L 0 620 L -4 620 C -5 618 -8 616 -8 610 L -8 592 C -8 587 -5 586 -5 582 C -5 578 -8 578 -8 572 C -8 567 -6.4 566 -6.4 560 C -6.4 520 -7.4 500 -7.4 458 C -7.4 414 -6.2 396 -6.2 336 C -6.2 270 -6.2 190 -6.4 122 C -6.4 116 -8 114 -8 108 C -8 103 -5 102 -5 98 C -5 94.5 -8 94 -8 91 L -8 85 C -7.5 82.5 -5 81 -5 78 C -5 75 -4.8 72 -3.5 72 Z"
          :fill="`url(#${idLatonGrad})`"
          stroke="#3a2310"
          stroke-width="1.4"
        />
        <line x1="0" y1="126" x2="0" y2="556" stroke="#fff1c2" stroke-width="1.3" opacity="0.2" />
        <ellipse
          class="poste-tapa"
          cx="0"
          cy="71"
          rx="5"
          ry="2"
          :fill="`url(#${idRemacheGrad})`"
          stroke="#3a2310"
          stroke-width="1"
        />
        <circle
          class="poste-remate"
          cx="0"
          cy="63.5"
          r="4.5"
          :fill="`url(#${idRemacheGrad})`"
          stroke="#3a2310"
          stroke-width="1.1"
        />
        <circle cx="-1.5" cy="62" r="1.2" fill="#fff7dd" opacity="0.6" />
        <g v-for="y in anillosPoste" :key="`aro-${x}-${y}`">
          <ellipse
            class="poste-anillo"
            cx="0"
            :cy="y"
            rx="7.4"
            ry="3.2"
            :fill="`url(#${idLatonGrad})`"
            stroke="#4a2d12"
            stroke-width="0.9"
          />
          <ellipse cx="-2.2" :cy="y - 1" rx="3.4" ry="1" fill="#fff3cc" opacity="0.38" />
        </g>
        <ellipse
          class="poste-tapa"
          cx="0"
          cy="621"
          rx="5"
          ry="2"
          :fill="`url(#${idRemacheGrad})`"
          stroke="#3a2310"
          stroke-width="1"
        />
        <path
          class="poste-hoja"
          d="M 0 622 C 4.2 628 4.4 637 0 650 C -4.4 637 -4.2 628 0 622 Z"
          :fill="`url(#${idLatonGrad})`"
          stroke="#3a2310"
          stroke-width="1.1"
        />
        <path
          class="poste-hoja-nervio"
          d="M 0 626 L 0 644"
          stroke="#3a2310"
          stroke-width="0.8"
          opacity="0.5"
        />
        <path
          class="poste-hoja-brillo"
          d="M -1.6 630 C -2.4 634 -2 638 -1 641"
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

      <g
        v-for="x in remates"
        :key="`remate-${x}`"
        class="remate"
        :transform="`translate(${x}, 647)`"
        aria-hidden="true"
      >
        <ellipse cx="0" cy="1.5" rx="8" ry="3.5" fill="#120905" opacity="0.5" />
        <ellipse
          class="remate-base"
          rx="7"
          ry="5.5"
          :fill="`url(#${idRemacheGrad})`"
          stroke="#3a2310"
          stroke-width="0.9"
        />
        <path
          class="remate-hoja"
          d="M 0 -5 C 2.5 -2.5 2.5 2.5 0 5 C -2.5 2.5 -2.5 -2.5 0 -5 Z"
          :fill="`url(#${idLatonGrad})`"
          stroke="#3a2310"
          stroke-width="0.7"
        />
        <path
          class="remate-hoja"
          d="M -6 0 C -3 -2.5 3 -2.5 6 0 C 3 2.5 -3 2.5 -6 0 Z"
          :fill="`url(#${idLatonGrad})`"
          stroke="#3a2310"
          stroke-width="0.7"
        />
        <circle r="1.6" :fill="`url(#${idRemacheGrad})`" stroke="#3a2310" stroke-width="0.6" />
      </g>

      <g class="placa-inferior" transform="translate(350, 644)" aria-hidden="true">
        <path
          d="M -54 0 C -47 -10 -38 -10 -30 -9 L 30 -9 C 38 -10 47 -10 54 0 C 47 10 38 10 30 9 L -30 9 C -38 10 -47 10 -54 0 Z"
          transform="translate(0, 1.5)"
          fill="#120905"
          opacity="0.5"
        />
        <path
          class="placa-cuerpo"
          d="M -54 0 C -47 -10 -38 -10 -30 -9 L 30 -9 C 38 -10 47 -10 54 0 C 47 10 38 10 30 9 L -30 9 C -38 10 -47 10 -54 0 Z"
          :fill="`url(#${idLatonGrad})`"
          stroke="#3a2310"
          stroke-width="1.2"
        />
        <path
          class="placa-grabado"
          d="M -46 0 C -40 -6.5 -34 -6.5 -28 -5.5 L 28 -5.5 C 34 -6.5 40 -6.5 46 0 C 40 6.5 34 6.5 28 5.5 L -28 5.5 C -34 6.5 -40 6.5 -46 0 Z"
          fill="none"
          stroke="#2a170a"
          stroke-width="0.8"
          opacity="0.5"
        />
        <text class="placa-leyenda placa-leyenda-luz" x="0" y="4.2" text-anchor="middle">CONNECT IV</text>
        <text class="placa-leyenda" x="0" y="3.6" text-anchor="middle">CONNECT IV</text>
        <path
          class="placa-adorno"
          d="M -44 0 C -40 -4 -37 -4 -34 0 C -37 4 -40 4 -44 0 Z"
          :fill="`url(#${idRemacheGrad})`"
          stroke="#3a2310"
          stroke-width="0.7"
        />
        <path
          class="placa-adorno"
          d="M 44 0 C 40 -4 37 -4 34 0 C 37 4 40 4 44 0 Z"
          :fill="`url(#${idRemacheGrad})`"
          stroke="#3a2310"
          stroke-width="0.7"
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
          stroke="#4f7b77"
          stroke-width="1.4"
          opacity="0.4"
          stroke-dasharray="62 146"
          :transform="`rotate(205 ${hueco.x} ${hueco.y})`"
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
          :class="[`jugador-${celda.jugador}`, { ganadora: celda.ganadora, cayendo: celda.cayendo }]"
          :data-fila="celda.fila"
          :data-columna="celda.columna"
          :data-jugador="celda.jugador"
          :style="celda.cayendo ? estiloCaida(celda.desde) : undefined"
        >
          <circle v-if="celda.ganadora" class="halo" :r="radioHueco" fill="none" stroke-width="4" />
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
  --mesa-hueco-claro: #21484a;
  --mesa-hueco: #0c2426;
  --mesa-hueco-borde: #030c0e;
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
.poste-tapa,
.poste-anillo {
  stroke-linejoin: round;
}
.vineta-madera,
.madera-bisel-oscuro,
.hueco-aro-brillo,
.hueco-sombra-interior,
.ficha-sombra-borde,
.reflejo-punto,
.poste-hoja-nervio,
.poste-hoja-brillo {
  pointer-events: none;
}
.poste-cuerpo,
.poste-hoja,
.remate-hoja,
.esquina-hoja {
  stroke-linejoin: round;
}
.esquina-placa {
  stroke-linejoin: round;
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
.reflejo-arco {
  pointer-events: none;
}
.halo {
  stroke: #ffe7a3;
  filter: drop-shadow(0 0 6px rgba(255, 210, 94, 0.95));
  animation: halo-victoria var(--c4-dur-celebracion) var(--c4-curva) infinite alternate;
}
@keyframes halo-victoria {
  from {
    opacity: 0.62;
  }
  to {
    opacity: 1;
  }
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
  .ficha.cayendo,
  .halo {
    animation: none;
  }
  .columna {
    transition: none;
  }
}
.columnas {
  order: -1;
  margin-bottom: -5%;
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
  background: linear-gradient(180deg, #72461e, #2d1608 55%, #54300c);
  border: 3px double #f6c66b;
  border-radius: 12px 4px;
  color: #ffe497;
  font-family: var(--c4-fuente);
  font-size: 20px;
  font-weight: 700;
  line-height: 1;
  cursor: pointer;
  text-shadow: 0 1px 1px #170801;
  box-shadow:
    inset 0 1px 0 rgba(255, 247, 214, 0.8),
    inset 0 -2px 3px rgba(60, 30, 8, 0.45),
    0 2px 3px rgba(0, 0, 0, 0.45);
  transition:
    filter var(--c4-dur-micro) var(--c4-curva),
    border-color var(--c4-dur-micro) var(--c4-curva),
    box-shadow var(--c4-dur-micro) var(--c4-curva);
}
.columna::before {
  content: "";
  position: absolute;
  inset: 3px;
  border: 1px solid rgba(74, 44, 16, 0.45);
  border-radius: 2px;
  pointer-events: none;
}
.columna:disabled {
  opacity: 0.45;
  cursor: not-allowed;
  filter: grayscale(0.25);
}
.columna.llena {
  text-decoration: line-through;
}
.columna:focus-visible {
  outline: 3px solid var(--c4-foco);
  outline-offset: 2px;
  box-shadow:
    0 0 0 2px #fff5d8,
    inset 0 1px 0 rgba(255, 247, 214, 0.8),
    inset 0 -2px 3px rgba(60, 30, 8, 0.45);
}
.columna:is(:hover, :focus-visible):not(:disabled) {
  background: linear-gradient(#226760, #073d42);
  color: white;
  border-color: #83f8eb;
  box-shadow: 0 3px 8px #00706599;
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
</style>
