<script lang="ts">
/** Actividad diaria: tira de casillas esmaltadas; intensidad, altura y marca de nivel. */
import { defineComponent, type PropType } from "vue";

export interface DiaActividad {
  readonly dia: string;
  readonly partidas: number;
}

let siguienteId = 0;

const ALTO_BARRA = 60;
const ALTO_MINIMO = 3;
const BASE = 72;
const PASO = 22;

export default defineComponent({
  name: "ProgresoActividad",
  props: {
    dias: { type: Array as PropType<readonly DiaActividad[]>, required: true },
    etiqueta: { type: String, required: true },
  },
  data() {
    siguienteId += 1;
    return { uid: siguienteId };
  },
  computed: {
    idGradiente(): string {
      return `actividad-grad-${this.uid}`;
    },
    maximo(): number {
      return Math.max(1, ...this.dias.map((dia) => dia.partidas));
    },
    barras(): {
      dia: string;
      partidas: number;
      x: number;
      y: number;
      alto: number;
      opacidad: number;
      nivel: number;
      texto: string;
    }[] {
      return this.dias.map((dia, indice) => {
        const valor = Math.max(0, dia.partidas);
        const alto = valor === 0 ? ALTO_MINIMO : Math.max(ALTO_MINIMO, (valor / this.maximo) * ALTO_BARRA);
        const opacidad = valor === 0 ? 0.24 : 0.24 + 0.76 * (valor / this.maximo);
        const nivel = valor === 0 ? 0 : Math.min(3, Math.max(1, Math.ceil((valor / this.maximo) * 3)));
        return {
          dia: dia.dia,
          partidas: valor,
          x: 4 + indice * PASO,
          y: BASE - alto,
          alto,
          opacidad,
          nivel,
          texto: `${dia.dia}: ${valor} ${valor === 1 ? "partida" : "partidas"}`,
        };
      });
    },
    ancho(): number {
      return Math.max(1, this.dias.length) * PASO + 4;
    },
    base(): number {
      return BASE;
    },
  },
});
</script>

<template>
  <svg class="actividad" :viewBox="`0 0 ${ancho} 80`" role="img" :aria-label="etiqueta" focusable="false">
    <title>{{ etiqueta }}</title>
    <defs>
      <linearGradient :id="idGradiente" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" class="parada-alta" />
        <stop offset="100%" class="parada-baja" />
      </linearGradient>
    </defs>
    <g aria-hidden="true">
      <line class="guia" x1="0" y1="32" :x2="ancho" y2="32" />
      <line class="guia" x1="0" y1="52" :x2="ancho" y2="52" />
      <rect
        v-for="(barra, indice) in barras"
        :key="`casilla-${indice}`"
        class="casilla"
        :x="barra.x"
        y="8"
        width="18"
        height="64"
        rx="2"
      />
      <rect
        v-for="(barra, indice) in barras"
        :key="`filete-${indice}`"
        class="casilla-filete"
        :x="barra.x + 1.6"
        y="9.6"
        width="14.8"
        height="60.8"
        rx="1"
      />
      <line class="eje" x1="0" :y1="base" :x2="ancho" :y2="base" />
    </g>
    <rect
      v-for="(barra, indice) in barras"
      :key="indice"
      class="barra-actividad"
      :x="barra.x + 2"
      :y="barra.y"
      width="14"
      :height="barra.alto"
      rx="1.5"
      :fill="`url(#${idGradiente})`"
      :opacity="barra.opacidad"
      :aria-label="barra.texto"
    >
      <title>{{ barra.texto }}</title>
    </rect>
    <g
      v-for="(barra, indice) in barras"
      :key="`nivel-${indice}`"
      class="nivel"
      :class="`nivel-${barra.nivel}`"
      aria-hidden="true"
    >
      <circle v-if="barra.nivel === 0" class="nivel-marca nivel-hueco" :cx="barra.x + 9" cy="11" r="1.5" />
      <circle v-else-if="barra.nivel === 1" class="nivel-marca" :cx="barra.x + 9" cy="11" r="1.3" />
      <rect
        v-else-if="barra.nivel === 2"
        class="nivel-marca"
        :x="barra.x + 6.8"
        y="9.8"
        width="4.4"
        height="2.4"
        rx="0.5"
      />
      <path
        v-else
        class="nivel-marca"
        :d="`M ${barra.x + 9} 8.6 L ${barra.x + 11.4} 11 L ${barra.x + 9} 13.4 L ${barra.x + 6.6} 11 Z`"
      />
    </g>
  </svg>
</template>

<style scoped>
.actividad {
  --lat-claro: var(--c4-laton-claro);
  --lat-medio: var(--c4-laton-medio);
  --lat-oscuro: var(--c4-laton-oscuro);
  display: block;
  width: 100%;
  height: auto;
}
.guia {
  stroke: var(--c4-borde);
  stroke-width: 0.8;
  stroke-dasharray: 2 3;
  opacity: 0.6;
}
.casilla {
  fill: color-mix(in srgb, var(--c4-superficie-2) 74%, var(--c4-superficie));
  stroke: var(--c4-borde-fuerte);
  stroke-width: 0.9;
}
.casilla-filete {
  fill: none;
  stroke: var(--lat-oscuro);
  stroke-width: 0.6;
  opacity: 0.55;
}
.barra-actividad {
  stroke: color-mix(in srgb, var(--c4-borde-fuerte) 68%, var(--lat-oscuro));
  stroke-width: 0.8;
  transition: opacity var(--c4-dur-progreso) var(--c4-curva);
}
.parada-alta {
  stop-color: color-mix(in srgb, var(--c4-acento) 80%, white);
}
.parada-baja {
  stop-color: color-mix(in srgb, var(--c4-acento) 66%, black);
}
.eje {
  stroke: var(--c4-borde-fuerte);
  stroke-width: 1.3;
}
.nivel {
  color: var(--lat-medio);
  fill: currentColor;
}
.nivel-hueco {
  fill: none;
  stroke: currentColor;
  stroke-width: 0.9;
}
@media (prefers-reduced-motion: reduce) {
  .barra-actividad {
    transition: none;
  }
}
</style>
