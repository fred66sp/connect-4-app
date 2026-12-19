<script lang="ts">
/** Donut de resultados: tres arcos proporcionales y cifras centrales. */
import { defineComponent } from "vue";

const RADIO = 42;
const PERIMETRO = 2 * Math.PI * RADIO;

interface Arco {
  readonly clave: string;
  readonly longitud: number;
  readonly desplazamiento: number;
}

export default defineComponent({
  name: "ProgresoDonut",
  props: {
    victorias: { type: Number, required: true },
    derrotas: { type: Number, required: true },
    empates: { type: Number, required: true },
    etiqueta: { type: String, required: true },
  },
  computed: {
    total(): number {
      return this.victorias + this.derrotas + this.empates;
    },
    porcentaje(): number {
      return this.total === 0 ? 0 : Math.round((this.victorias / this.total) * 100);
    },
    arcos(): Arco[] {
      if (this.total === 0) return [];
      const tramos = [
        { clave: "victorias", valor: this.victorias, color: "var(--c4-acento)" },
        { clave: "derrotas", valor: this.derrotas, color: "var(--c4-peligro)" },
        { clave: "empates", valor: this.empates, color: "var(--c4-acento-3)" },
      ];
      let acumulado = 0;
      return tramos
        .filter((tramo) => tramo.valor > 0)
        .map((tramo) => {
          const longitud = (tramo.valor / this.total) * PERIMETRO;
          const arco: Arco = {
            clave: tramo.clave,
            longitud,
            desplazamiento: -acumulado,
          };
          acumulado += longitud;
          return arco;
        });
    },
    descripcion(): string {
      return `${this.etiqueta}: ${this.victorias} victorias, ${this.derrotas} derrotas, ${this.empates} empates, ${this.porcentaje}% de victorias`;
    },
    radio(): number {
      return RADIO;
    },
    perimetro(): number {
      return PERIMETRO;
    },
  },
  methods: {
    colorArco(clave: string): string {
      if (clave === "victorias") return "var(--c4-acento)";
      if (clave === "derrotas") return "var(--c4-peligro)";
      return "var(--c4-acento-3)";
    },
  },
});
</script>

<template>
  <svg class="donut" viewBox="0 0 120 120" role="img" :aria-label="descripcion" focusable="false">
    <title>{{ etiqueta }}</title>
    <circle class="donut-pista" cx="60" cy="60" :r="radio" />
    <g transform="rotate(-90 60 60)">
      <circle
        v-for="arco in arcos"
        :key="arco.clave"
        class="donut-arco"
        :class="`arco-${arco.clave}`"
        cx="60"
        cy="60"
        :r="radio"
        fill="none"
        :stroke="colorArco(arco.clave)"
        stroke-width="13"
        :stroke-dasharray="`${arco.longitud} ${perimetro - arco.longitud}`"
        :stroke-dashoffset="arco.desplazamiento"
      />
    </g>
    <text class="donut-total" x="60" y="58">{{ total }}</text>
    <text class="donut-porcentaje" x="60" y="76">{{ porcentaje }}%</text>
  </svg>
</template>

<style scoped>
.donut {
  display: block;
  width: 100%;
  max-width: 160px;
  height: auto;
  margin-inline: auto;
}
.donut-pista {
  fill: none;
  stroke: var(--c4-superficie-2);
  stroke-width: 13;
}
.donut-arco {
  transition: stroke-dasharray var(--c4-dur-progreso) var(--c4-curva);
}
.donut-total {
  fill: var(--c4-texto);
  font-family: var(--c4-fuente-mono);
  font-size: 24px;
  font-weight: 700;
  text-anchor: middle;
}
.donut-porcentaje {
  fill: var(--c4-texto-suave);
  font-family: var(--c4-fuente-mono);
  font-size: 12px;
  text-anchor: middle;
}
</style>
