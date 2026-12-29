<script lang="ts">
/** Condecoración de logro con ilustración local optimizada a WebP. */
import { defineComponent, type PropType } from "vue";
import { rutaPublica } from "./rutas.ts";
import { t } from "./textos.ts";

export type FormaMedalla =
  "estrella" | "engranajes" | "torre" | "cristal" | "copa" | "rayo" | "corona" | "tres_estrellas";

export const IMAGEN_MEDALLA: Readonly<Record<FormaMedalla, string>> = {
  estrella: rutaPublica("/art/medalla-primera-victoria.webp"),
  engranajes: rutaPublica("/art/medalla-en-racha.webp"),
  torre: rutaPublica("/art/medalla-rival-domado.webp"),
  cristal: rutaPublica("/art/medalla-cabeza-fria.webp"),
  copa: rutaPublica("/art/medalla-maestro-de-la-maquina.webp"),
  rayo: rutaPublica("/art/medalla-a-pulso.webp"),
  corona: rutaPublica("/art/medalla-veterano.webp"),
  tres_estrellas: rutaPublica("/art/medalla-serie-ganada.webp"),
};

export const IMAGEN_MEDALLA_BLOQUEADA: Readonly<Record<FormaMedalla, string>> = {
  estrella: rutaPublica("/art/medalla-primera-victoria-bloqueada.webp"),
  engranajes: rutaPublica("/art/medalla-en-racha-bloqueada.webp"),
  torre: rutaPublica("/art/medalla-rival-domado-bloqueada.webp"),
  cristal: rutaPublica("/art/medalla-cabeza-fria-bloqueada.webp"),
  copa: rutaPublica("/art/medalla-maestro-de-la-maquina-bloqueada.webp"),
  rayo: rutaPublica("/art/medalla-a-pulso-bloqueada.webp"),
  corona: rutaPublica("/art/medalla-veterano-bloqueada.webp"),
  tres_estrellas: rutaPublica("/art/medalla-serie-ganada-bloqueada.webp"),
};

export const IMAGEN_MEDALLA_BLOQUEADA_LISTA: Readonly<Record<FormaMedalla, string>> = {
  estrella: rutaPublica("/art/medalla-primera-victoria-bloqueada-lista.webp"),
  engranajes: rutaPublica("/art/medalla-en-racha-bloqueada-lista.webp"),
  torre: rutaPublica("/art/medalla-rival-domado-bloqueada-lista.webp"),
  cristal: rutaPublica("/art/medalla-cabeza-fria-bloqueada-lista.webp"),
  copa: rutaPublica("/art/medalla-maestro-de-la-maquina-bloqueada-lista.webp"),
  rayo: rutaPublica("/art/medalla-a-pulso-bloqueada-lista.webp"),
  corona: rutaPublica("/art/medalla-veterano-bloqueada-lista.webp"),
  tres_estrellas: rutaPublica("/art/medalla-serie-ganada-bloqueada-lista.webp"),
};

export const IMAGEN_MEDALLA_LISTA: Readonly<Record<FormaMedalla, string>> = {
  estrella: rutaPublica("/art/medalla-primera-victoria-lista.webp"),
  engranajes: rutaPublica("/art/medalla-en-racha-lista.webp"),
  torre: rutaPublica("/art/medalla-rival-domado-lista.webp"),
  cristal: rutaPublica("/art/medalla-cabeza-fria-lista.webp"),
  copa: rutaPublica("/art/medalla-maestro-de-la-maquina-lista.webp"),
  rayo: rutaPublica("/art/medalla-a-pulso-lista.webp"),
  corona: rutaPublica("/art/medalla-veterano-lista.webp"),
  tres_estrellas: rutaPublica("/art/medalla-serie-ganada-lista.webp"),
};

export default defineComponent({
  name: "MedallaLogro",
  props: {
    nombre: { type: String, required: true },
    descripcion: { type: String, required: true },
    desbloqueado: { type: Boolean, required: true },
    forma: { type: String as PropType<FormaMedalla>, required: true },
    progresoTexto: { type: String, required: true },
  },
  computed: {
    imagen(): string {
      return this.desbloqueado
        ? IMAGEN_MEDALLA_LISTA[this.forma]
        : IMAGEN_MEDALLA_BLOQUEADA_LISTA[this.forma];
    },
    estado(): string {
      return t(this.desbloqueado ? "progreso.desbloqueado" : "progreso.bloqueado");
    },
  },
});
</script>

<template>
  <article class="medalla" :class="[desbloqueado ? 'desbloqueada' : 'bloqueada', `forma-${forma}`]">
    <div class="medalla-figura">
      <img
        class="medalla-imagen"
        :src="imagen"
        alt=""
        aria-hidden="true"
        draggable="false"
        width="192"
        height="230"
      >
      <svg v-if="!desbloqueado" class="candado" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
        <path class="candado-arco" d="M8.5 10V7.5a3.5 3.5 0 0 1 7 0V10" />
        <rect class="candado-cuerpo" x="6" y="10" width="12" height="10" rx="2" />
        <circle class="candado-hoja" cx="12" cy="14.4" r="1.5" />
        <path class="candado-garganta" d="M12 15.2v2.6" />
      </svg>
    </div>
    <div class="medalla-texto">
      <h3 class="medalla-nombre">{{ nombre }}</h3>
      <p class="medalla-descripcion">{{ descripcion }}</p>
      <p class="medalla-pie">
        <span class="medalla-estado">{{ estado }}</span>
        <span class="medalla-progreso">{{ progresoTexto }}</span>
      </p>
    </div>
  </article>
</template>

<style scoped>
.medalla {
  position: relative;
  display: flex;
  flex-direction: column;
  text-align: center;
  align-items: center;
  gap: 6px;
  height: 100%;
  min-width: 0;
  padding: 14px 12px;
  color: var(--c4-texto);
  background:
    radial-gradient(
      circle at 50% 0%,
      color-mix(in srgb, var(--c4-acento-3) 10%, transparent),
      transparent 58%
    ),
    linear-gradient(
      180deg,
      color-mix(in srgb, var(--c4-superficie) 93%, var(--c4-acento-3)),
      var(--c4-superficie)
    );
  border: 1px solid var(--c4-borde);
  border-radius: var(--c4-radio-l);
  box-shadow: inset 0 1px 0 color-mix(in srgb, #fff 6%, transparent);
}
.medalla.desbloqueada {
  border-color: color-mix(in srgb, var(--c4-acento-3) 48%, var(--c4-borde));
  box-shadow:
    inset 0 0 0 1px color-mix(in srgb, var(--c4-acento-3) 16%, transparent),
    inset 0 1px 0 color-mix(in srgb, #fff 8%, transparent);
}
.medalla.bloqueada {
  color: var(--c4-texto-suave);
  background: color-mix(in srgb, var(--c4-superficie) 72%, var(--c4-fondo));
  border-color: var(--c4-borde);
  border-style: dashed;
}
.medalla-figura {
  position: relative;
  flex: 0 0 auto;
  width: 96px;
}
.medalla-imagen {
  display: block;
  width: 96px;
  height: auto;
  aspect-ratio: 5 / 6;
}
.bloqueada .medalla-imagen {
  opacity: 0.94;
}
.candado {
  position: absolute;
  top: 2px;
  left: 2px;
  width: 22px;
  height: 22px;
  box-sizing: border-box;
  padding: 3px;
  border: 1px solid var(--c4-borde-fuerte);
  border-radius: 50%;
  color: var(--c4-texto);
  background: color-mix(in srgb, var(--c4-superficie) 88%, transparent);
}
.candado-arco {
  fill: none;
  stroke: currentColor;
  stroke-width: 2.2;
  stroke-linecap: round;
}
.candado-cuerpo {
  fill: currentColor;
}
.candado-hoja {
  fill: var(--c4-superficie);
}
.candado-garganta {
  fill: none;
  stroke: var(--c4-superficie);
  stroke-width: 1.6;
  stroke-linecap: round;
}
.medalla-texto {
  min-width: 0;
}
.medalla-nombre {
  margin: 0 0 2px;
  color: var(--c4-texto);
  font-family: var(--c4-fuente-titulo);
  font-size: 16px;
  font-weight: 700;
  letter-spacing: 0.01em;
  line-height: 1.25;
}
.medalla-descripcion {
  margin: 0 0 6px;
  color: var(--c4-texto-suave);
  font-size: 14px;
  line-height: 1.48;
}
.medalla-pie {
  display: flex;
  justify-content: center;
  flex-wrap: wrap;
  gap: 6px 10px;
  margin: 0;
  font-size: 13px;
}
.medalla-estado {
  color: var(--c4-acento);
  font-weight: 600;
  letter-spacing: 0.02em;
}
.bloqueada .medalla-nombre {
  color: var(--c4-texto-suave);
}
.bloqueada .medalla-estado {
  color: var(--c4-texto-tenue);
}
.medalla-progreso {
  color: var(--c4-texto-tenue);
  font-family: var(--c4-fuente-mono);
  font-variant-numeric: lining-nums tabular-nums;
}
</style>
