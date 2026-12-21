<script lang="ts">
/** Barras horizontales normalizadas al máximo o a la meta de cada fila. */
import { defineComponent, type PropType } from "vue";

export interface ItemBarra {
  readonly etiqueta: string;
  readonly valor: number;
  readonly meta?: number;
  readonly detalle?: string;
}

export default defineComponent({
  name: "ProgresoBarras",
  props: {
    items: { type: Array as PropType<readonly ItemBarra[]>, required: true },
  },
  computed: {
    maximo(): number {
      return Math.max(1, ...this.items.map((item) => item.valor));
    },
    filas(): {
      etiqueta: string;
      valor: number;
      detalle: string | null;
      porcentaje: number;
      texto: string;
    }[] {
      return this.items.map((item) => {
        const meta = item.meta !== undefined && item.meta > 0 ? item.meta : null;
        const denominador = meta ?? this.maximo;
        const porcentaje = Math.max(0, Math.min(100, (item.valor / denominador) * 100));
        return {
          etiqueta: item.etiqueta,
          valor: item.valor,
          detalle: item.detalle ?? null,
          porcentaje,
          texto: meta !== null ? `${item.valor} / ${meta}` : String(item.valor),
        };
      });
    },
  },
});
</script>

<template>
  <div v-if="items.length > 0" class="barras">
    <div v-for="(fila, indice) in filas" :key="indice" class="barra">
      <span class="barra-etiqueta">{{ fila.etiqueta }}</span>
      <div class="barra-pista">
        <div class="barra-relleno" :style="{ width: `${fila.porcentaje}%` }" />
      </div>
      <span class="barra-valor">{{ fila.texto }}</span>
      <span v-if="fila.detalle" class="barra-detalle">{{ fila.detalle }}</span>
    </div>
  </div>
</template>

<style scoped>
.barras {
  --lat-claro: var(--c4-laton-claro);
  --lat-medio: var(--c4-laton-medio);
  --lat-oscuro: var(--c4-laton-oscuro);
  display: grid;
  gap: 12px;
}
.barra {
  display: grid;
  grid-template-columns: minmax(84px, 1fr) minmax(0, 2fr) auto;
  align-items: center;
  gap: 6px 12px;
}
.barra-etiqueta {
  color: var(--c4-texto-suave);
  font-family: var(--c4-fuente);
  font-size: 14.5px;
  letter-spacing: 0.01em;
  line-height: 1.35;
  overflow-wrap: anywhere;
}
.barra-pista {
  position: relative;
  height: 14px;
  padding: 2px;
  background-image:
    repeating-linear-gradient(
      90deg,
      transparent 0,
      transparent calc(25% - 1px),
      color-mix(in srgb, var(--lat-oscuro) 46%, transparent) calc(25% - 1px),
      color-mix(in srgb, var(--lat-oscuro) 46%, transparent) 25%
    ),
    linear-gradient(180deg, var(--lat-claro), var(--lat-medio) 46%, var(--lat-oscuro));
  border: 1px solid color-mix(in srgb, var(--lat-oscuro) 82%, black);
  border-radius: var(--c4-radio-s);
  box-shadow:
    inset 0 1px 0 color-mix(in srgb, #fff 30%, transparent),
    inset 0 0 0 1px color-mix(in srgb, var(--lat-oscuro) 35%, transparent);
  overflow: hidden;
}
.barra-relleno {
  height: 100%;
  background: linear-gradient(
    180deg,
    color-mix(in srgb, var(--c4-acento) 76%, white),
    var(--c4-acento) 52%,
    color-mix(in srgb, var(--c4-acento) 68%, black)
  );
  border-radius: 1px;
  box-shadow: inset 0 1px 0 color-mix(in srgb, #fff 32%, transparent);
  transition: width var(--c4-dur-progreso) var(--c4-curva);
}
.barra-valor {
  color: var(--c4-texto);
  font-family: var(--c4-fuente-mono);
  font-size: 14.5px;
  font-weight: 600;
  font-variant-numeric: lining-nums tabular-nums;
  text-align: right;
  white-space: nowrap;
}
.barra-detalle {
  grid-column: 2 / -1;
  color: var(--c4-texto-tenue);
  font-size: 13.5px;
  line-height: 1.4;
}
@media (prefers-reduced-motion: reduce) {
  .barra-relleno {
    transition: none;
  }
}
</style>
