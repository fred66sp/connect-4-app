<script lang="ts">
/** Vitrina compacta de condecoraciones del duelo, con el mismo estado que Progreso. */
import { defineComponent, type PropType } from "vue";
import type { Logro } from "../progresion/index.ts";
import { type FormaMedalla, IMAGEN_MEDALLA_BLOQUEADA_LISTA, IMAGEN_MEDALLA_LISTA } from "./MedallaLogro.vue";
import { t } from "./textos.ts";

export interface LogroVitrina {
  id: Logro;
  nombre: string;
  descripcion: string;
  desbloqueado: boolean;
  forma: FormaMedalla;
  progresoTexto: string;
}

export default defineComponent({
  name: "VitrinaLogros",
  props: {
    logros: { type: Array as PropType<readonly LogroVitrina[]>, required: true },
    desbloqueados: { type: Number, required: true },
    resaltados: { type: Array as PropType<readonly Logro[]>, default: () => [] },
    titulo: { type: String, default: t("progreso.logros") },
    subtitulo: { type: String, default: "" },
  },
  computed: {
    total(): number {
      return this.logros.length;
    },
    resumen(): string {
      return t("progreso.logrosDesc", { n: this.desbloqueados, total: this.total });
    },
  },
  methods: {
    imagen(logro: LogroVitrina): string {
      return logro.desbloqueado
        ? IMAGEN_MEDALLA_LISTA[logro.forma]
        : IMAGEN_MEDALLA_BLOQUEADA_LISTA[logro.forma];
    },
    estado(logro: LogroVitrina): string {
      return t(logro.desbloqueado ? "progreso.desbloqueado" : "progreso.bloqueado");
    },
    tooltipId(id: Logro): string {
      return `vitrina-tooltip-${id}`;
    },
    resaltado(id: Logro): boolean {
      return this.resaltados.includes(id);
    },
  },
});
</script>

<template>
  <section class="vitrina" :aria-label="titulo">
    <div class="vitrina-cuerpo">
      <header class="vitrina-cabecera">
        <div class="vitrina-titulo-fila">
          <h2 class="vitrina-titulo">{{ titulo }}</h2>
          <span class="vitrina-contador">
            <span aria-hidden="true">{{ desbloqueados }} / {{ total }}</span>
            <span class="vitrina-sr">{{ resumen }}</span>
          </span>
        </div>
        <p v-if="subtitulo" class="vitrina-subtitulo">{{ subtitulo }}</p>
      </header>

      <ul class="vitrina-medallas">
        <li
          v-for="logro in logros"
          :key="logro.id"
          class="vitrina-logro"
          :class="{
            desbloqueada: logro.desbloqueado,
            bloqueada: !logro.desbloqueado,
            resplandor: resaltado(logro.id),
          }"
        >
          <button
            class="vitrina-ficha"
            type="button"
            :aria-label="logro.nombre"
            :aria-describedby="tooltipId(logro.id)"
          >
            <span class="vitrina-medalla">
              <span class="vitrina-halo" aria-hidden="true" />
              <img
                class="vitrina-imagen"
                :src="imagen(logro)"
                alt=""
                aria-hidden="true"
                draggable="false"
                width="192"
                height="230"
                loading="lazy"
                decoding="async"
              >
              <svg
                v-if="!logro.desbloqueado"
                class="candado"
                viewBox="0 0 24 24"
                aria-hidden="true"
                focusable="false"
              >
                <path class="candado-arco" d="M8.5 10V7.5a3.5 3.5 0 0 1 7 0V10" />
                <rect class="candado-cuerpo" x="6" y="10" width="12" height="10" rx="2" />
                <circle class="candado-hoja" cx="12" cy="14.4" r="1.5" />
                <path class="candado-garganta" d="M12 15.2v2.6" />
              </svg>
            </span>
          </button>
          <span class="vitrina-tooltip" role="tooltip" :id="tooltipId(logro.id)">
            <strong class="vitrina-tooltip-nombre">{{ logro.nombre }}</strong>
            <span class="vitrina-tooltip-descripcion">{{ logro.descripcion }}</span>
            <span class="vitrina-tooltip-pie">
              <span class="vitrina-tooltip-estado" :class="{ bloqueada: !logro.desbloqueado }">
                {{ estado(logro) }}
              </span>
              <span class="vitrina-tooltip-progreso">{{ logro.progresoTexto }}</span>
            </span>
          </span>
        </li>
      </ul>

      <div v-if="$slots.pie" class="vitrina-pie">
        <slot name="pie" />
      </div>
    </div>
  </section>
</template>

<style scoped>
.vitrina {
  container-name: vitrina;
  container-type: inline-size;
  --c4-foco: #fff0c4;
  --c4-acento-3: #d9b46a;
  position: relative;
  isolation: isolate;
  width: 86%;
  max-width: 602px;
  margin: clamp(22px, 2.6vw, 34px) auto clamp(28px, 3.8vw, 46px);
  padding: clamp(10px, 1.5vw, 14px) clamp(14px, 2.4vw, 24px) clamp(12px, 1.8vw, 16px);
  color: #f9edce;
  background:
    var(--c4-grano), radial-gradient(ellipse at 50% 0%, rgba(126, 186, 172, 0.2), transparent 58%),
    linear-gradient(166deg, #1e504d 0%, #133a39 46%, #0b2728 100%);
  background-blend-mode: soft-light, normal, normal;
  border: 1px solid rgba(201, 162, 92, 0.8);
  border-radius: var(--c4-radio-m);
  box-shadow:
    inset 0 0 0 1px rgba(255, 233, 180, 0.22),
    inset 0 0 22px rgba(0, 0, 0, 0.38),
    inset 0 0 0 4px #123635,
    inset 0 0 0 5px rgba(201, 162, 92, 0.42),
    0 20px 46px -26px rgba(0, 0, 0, 0.75);
}
.vitrina::before,
.vitrina::after {
  content: "";
  position: absolute;
  z-index: 0;
  width: 17px;
  height: 17px;
  background: url("/art/esquina.svg") center / contain no-repeat;
  pointer-events: none;
  opacity: 0.72;
  filter: drop-shadow(0 1px 1px rgba(58, 34, 18, 0.28));
}
.vitrina::before {
  top: 4px;
  left: 4px;
}
.vitrina::after {
  right: 4px;
  bottom: 4px;
  transform: rotate(180deg);
}

.vitrina-cabecera {
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 3px;
  margin: 0 0 8px;
  padding-inline: 12px;
  text-align: center;
}
.vitrina-titulo-fila {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-wrap: wrap;
  gap: 2px 10px;
  width: 100%;
}
.vitrina-titulo-fila::before,
.vitrina-titulo-fila::after {
  content: "";
  flex: 0 1 clamp(14px, 8cqi, 48px);
  height: 1px;
  background: linear-gradient(90deg, transparent, rgba(201, 162, 92, 0.7));
}
.vitrina-titulo-fila::after {
  background: linear-gradient(90deg, rgba(201, 162, 92, 0.7), transparent);
}
.vitrina-subtitulo {
  margin: 0;
  color: #e7d3a8;
  font-family: var(--c4-fuente);
  font-size: 13.5px;
  font-style: italic;
  line-height: 1.4;
  letter-spacing: 0.01em;
}
.vitrina-titulo {
  color: #f2ddb0;
  font-family: var(--c4-fuente-titulo);
  font-size: 11.5px;
  font-weight: 700;
  letter-spacing: 0.15em;
  line-height: 1.3;
  text-shadow: 0 1px 1px rgba(0, 0, 0, 0.5);
  text-transform: uppercase;
}
.vitrina-contador {
  color: #e2bd72;
  font-family: var(--c4-fuente-mono);
  font-size: 12px;
  font-variant-numeric: tabular-nums;
  letter-spacing: 0.04em;
  text-shadow: 0 1px 1px rgba(0, 0, 0, 0.45);
  white-space: nowrap;
}
.vitrina-sr {
  position: absolute;
  width: 1px;
  height: 1px;
  margin: -1px;
  padding: 0;
  overflow: hidden;
  clip: rect(0 0 0 0);
  white-space: nowrap;
  border: 0;
}

.vitrina-medallas {
  --vitrina-medalla: clamp(52px, 18cqi, 88px);
  --vitrina-sep-x: clamp(6px, 2.4cqi, 14px);
  --vitrina-sep-y: clamp(8px, 2cqi, 12px);
  position: relative;
  z-index: 1;
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  align-items: end;
  gap: var(--vitrina-sep-y) var(--vitrina-sep-x);
  margin: 0;
  padding: 0;
  list-style: none;
}
.vitrina-logro {
  position: relative;
  display: grid;
  justify-items: center;
  min-width: 0;
}
.vitrina-ficha {
  position: relative;
  display: grid;
  place-items: center;
  width: 100%;
  margin: 0;
  padding: 0;
  border: 0;
  border-radius: var(--c4-radio-m);
  background: transparent;
  appearance: none;
  color: inherit;
  font: inherit;
  cursor: help;
}
.vitrina-ficha:focus-visible {
  outline: 2px solid var(--c4-foco);
  outline-offset: 3px;
}
.vitrina-medalla {
  position: relative;
  display: grid;
  place-items: center;
  width: var(--vitrina-medalla);
  max-width: 100%;
  aspect-ratio: 5 / 6;
}
.vitrina-imagen {
  position: relative;
  z-index: 1;
  display: block;
  width: 100%;
  height: 100%;
  object-fit: contain;
}
.vitrina-logro.bloqueada .vitrina-imagen {
  opacity: 0.92;
}
.vitrina-halo {
  position: absolute;
  inset: -32%;
  z-index: 0;
  border-radius: 50%;
  background: radial-gradient(
    circle,
    color-mix(in srgb, var(--c4-acento-3) 55%, #fff2c2) 0%,
    color-mix(in srgb, var(--c4-acento-3) 50%, transparent) 42%,
    transparent 72%
  );
  opacity: 0;
  pointer-events: none;
}
.vitrina-logro.resplandor .vitrina-halo {
  animation: resplandor-vitrina var(--c4-dur-celebracion) var(--c4-curva) 1;
}
.vitrina-logro.desbloqueada.resplandor .vitrina-imagen {
  animation: brillo-vitrina var(--c4-dur-celebracion) var(--c4-curva) 1;
}
@keyframes resplandor-vitrina {
  0% {
    opacity: 0;
    transform: scale(0.72);
  }
  30% {
    opacity: 1;
    transform: scale(1.05);
  }
  100% {
    opacity: 0;
    transform: scale(1.32);
  }
}
@keyframes brillo-vitrina {
  0%,
  100% {
    filter: drop-shadow(0 0 0 transparent);
  }
  32% {
    filter: drop-shadow(0 0 8px color-mix(in srgb, var(--c4-acento-3) 85%, #fff3c4));
  }
}

.candado {
  position: absolute;
  top: 0;
  left: 0;
  z-index: 2;
  width: clamp(14px, 3.4cqi, 19px);
  height: clamp(14px, 3.4cqi, 19px);
  padding: 2px;
  border: 1px solid rgba(201, 162, 92, 0.9);
  border-radius: 50%;
  color: #2a1b10;
  background: #e8d2a0;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.4);
}
.candado-arco {
  fill: none;
  stroke: currentColor;
  stroke-linecap: round;
  stroke-width: 2.2;
}
.candado-cuerpo {
  fill: currentColor;
}
.candado-hoja {
  fill: #e8d2a0;
}
.candado-garganta {
  fill: none;
  stroke: #e8d2a0;
  stroke-linecap: round;
  stroke-width: 1.6;
}

.vitrina-tooltip {
  position: absolute;
  bottom: calc(100% + 10px);
  left: 50%;
  z-index: 20;
  display: grid;
  gap: 3px;
  width: max-content;
  max-width: min(210px, 62vw);
  padding: 8px 10px 9px;
  color: var(--c4-papel-tinta);
  background:
    radial-gradient(ellipse at 50% 0%, var(--c4-papel-brillo-alto), transparent 62%),
    linear-gradient(180deg, var(--c4-papel-grad-1), var(--c4-papel-grad-2) 60%, var(--c4-papel-grad-3));
  border: 1px solid var(--c4-papel-borde);
  border-radius: var(--c4-radio-m);
  box-shadow:
    inset 0 0 0 1px color-mix(in srgb, var(--c4-papel-brillo) 55%, transparent),
    0 6px 14px -8px rgba(20, 10, 4, 0.7);
  text-align: left;
  transform: translateX(-50%);
  opacity: 0;
  visibility: hidden;
  pointer-events: none;
  transition:
    opacity var(--c4-dur-micro) var(--c4-curva),
    visibility var(--c4-dur-micro) var(--c4-curva);
}
.vitrina-tooltip::after {
  content: "";
  position: absolute;
  bottom: -5px;
  left: 50%;
  width: 8px;
  height: 8px;
  background: var(--c4-papel-grad-3);
  border-right: 1px solid var(--c4-papel-borde);
  border-bottom: 1px solid var(--c4-papel-borde);
  transform: translateX(-50%) rotate(45deg);
}
.vitrina-logro:hover .vitrina-tooltip,
.vitrina-logro:focus-within .vitrina-tooltip {
  opacity: 1;
  visibility: visible;
}
.vitrina-tooltip-nombre {
  color: var(--c4-papel-tinta);
  font-family: var(--c4-fuente-titulo);
  font-size: 12.5px;
  font-weight: 700;
  letter-spacing: 0.02em;
  line-height: 1.25;
}
.vitrina-tooltip-descripcion {
  color: var(--c4-papel-tinta-suave);
  font-size: 12.5px;
  line-height: 1.4;
}
.vitrina-tooltip-pie {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 2px 8px;
  margin-top: 1px;
  font-size: 11.5px;
}
.vitrina-tooltip-estado {
  color: var(--c4-papel-acento);
  font-weight: 700;
  letter-spacing: 0.02em;
}
.vitrina-tooltip-estado.bloqueada {
  color: var(--c4-papel-tinta-tenue);
}
.vitrina-tooltip-progreso {
  color: var(--c4-papel-tinta-tenue);
  font-family: var(--c4-fuente-mono);
  font-size: 11.5px;
  font-variant-numeric: tabular-nums;
}

.vitrina-logro:nth-child(4n + 1) .vitrina-tooltip {
  left: 0;
  transform: none;
}
.vitrina-logro:nth-child(4n + 1) .vitrina-tooltip::after {
  left: 32px;
}
.vitrina-logro:nth-child(4n) .vitrina-tooltip {
  left: auto;
  right: 0;
  transform: none;
}
.vitrina-logro:nth-child(4n) .vitrina-tooltip::after {
  left: auto;
  right: 32px;
}

/* El ancho real de la vitrina decide la rejilla: 2x4, 4x2 (base) u 8x1. */
@container vitrina (width < 350px) {
  .vitrina-medallas {
    --vitrina-medalla: clamp(56px, 30cqi, 92px);
    --vitrina-sep-x: clamp(6px, 3cqi, 16px);
    --vitrina-sep-y: clamp(10px, 3cqi, 16px);
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .vitrina-logro:nth-child(2n + 1) .vitrina-tooltip {
    left: 0;
    transform: none;
  }
  .vitrina-logro:nth-child(2n + 1) .vitrina-tooltip::after {
    left: 32px;
  }
  .vitrina-logro:nth-child(2n) .vitrina-tooltip {
    left: auto;
    right: 0;
    transform: none;
  }
  .vitrina-logro:nth-child(2n) .vitrina-tooltip::after {
    left: auto;
    right: 32px;
  }
}
@container vitrina (width >= 500px) {
  .vitrina-medallas {
    --vitrina-medalla: clamp(44px, 10.4cqi, 88px);
    --vitrina-sep-x: clamp(4px, 1.6cqi, 12px);
    --vitrina-sep-y: clamp(8px, 1.6cqi, 12px);
    grid-template-columns: repeat(8, minmax(0, 1fr));
  }
  .vitrina-logro:nth-child(4n + 1):not(:first-child) .vitrina-tooltip,
  .vitrina-logro:nth-child(4n):not(:last-child) .vitrina-tooltip {
    left: 50%;
    right: auto;
    transform: translateX(-50%);
  }
  .vitrina-logro:nth-child(4n + 1):not(:first-child) .vitrina-tooltip::after,
  .vitrina-logro:nth-child(4n):not(:last-child) .vitrina-tooltip::after {
    left: 50%;
    right: auto;
  }
}
@media (prefers-reduced-motion: reduce) {
  .vitrina-halo {
    display: none;
  }
  .vitrina-tooltip {
    transition: none;
  }
  .vitrina-logro.resplandor .vitrina-halo,
  .vitrina-logro.desbloqueada.resplandor .vitrina-imagen {
    animation: none;
  }
}
</style>
