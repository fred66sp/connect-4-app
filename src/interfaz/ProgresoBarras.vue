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
  display: grid;
  gap: 12px;
}
.barra {
  display: grid;
  grid-template-columns: minmax(72px, 1fr) minmax(0, 2fr) auto;
  align-items: center;
  gap: 6px 12px;
}
.barra-etiqueta {
  color: var(--c4-texto-suave);
  font-family: var(--c4-fuente);
  font-size: 13.5px;
  letter-spacing: 0.01em;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.barra-pista {
  position: relative;
  height: 12px;
  background-color: color-mix(in srgb, var(--c4-superficie-2) 72%, var(--c4-borde-fuerte));
  background-image: repeating-linear-gradient(
    90deg,
    transparent 0,
    transparent calc(25% - 1px),
    color-mix(in srgb, var(--c4-borde-fuerte) 35%, transparent) calc(25% - 1px),
    color-mix(in srgb, var(--c4-borde-fuerte) 35%, transparent) 25%
  );
  border: 1px solid var(--c4-borde);
  border-radius: var(--c4-radio-s);
  box-shadow: inset 0 1px 2px color-mix(in srgb, black 18%, transparent);
  overflow: hidden;
}
.barra-relleno {
  height: 100%;
  background: linear-gradient(
    90deg,
    color-mix(in srgb, var(--c4-acento) 78%, var(--c4-acento-2)),
    var(--c4-acento)
  );
  box-shadow: inset 0 1px 0 color-mix(in srgb, white 30%, transparent);
  transition: width var(--c4-dur-progreso) var(--c4-curva);
}
.barra-valor {
  color: var(--c4-texto);
  font-family: var(--c4-fuente);
  font-size: 13.5px;
  font-weight: 600;
  font-variant-numeric: lining-nums tabular-nums;
  text-align: right;
  white-space: nowrap;
}
.barra-detalle {
  grid-column: 2 / -1;
  color: var(--c4-texto-tenue);
  font-size: 12px;
  line-height: 1.35;
}
</style>
