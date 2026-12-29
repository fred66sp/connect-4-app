<script lang="ts">
/** Iconografía centralizada: 21 ilustraciones en latón con alfa (WebP) y SVG residuales de gestión. */
import { defineComponent, type PropType } from "vue";
import { rutaPublica } from "./rutas.ts";

export const ICONOS_ILUSTRADOS = {
  inicio: rutaPublica("/art/icono-inicio.webp"),
  jugar: rutaPublica("/art/icono-jugar.webp"),
  academia: rutaPublica("/art/icono-academia.webp"),
  configuracion: rutaPublica("/art/icono-configuracion.webp"),
  progreso: rutaPublica("/art/icono-progreso.webp"),
  sonido: rutaPublica("/art/icono-sonido.webp"),
  silencio: rutaPublica("/art/icono-silencio.webp"),
  claro: rutaPublica("/art/icono-tema-claro.webp"),
  oscuro: rutaPublica("/art/icono-tema-oscuro.webp"),
  auto: rutaPublica("/art/icono-tema-auto.webp"),
  continuar: rutaPublica("/art/icono-continuar.webp"),
  personaje: rutaPublica("/art/icono-personaje.webp"),
  adversario: rutaPublica("/art/icono-adversario.webp"),
  clasica: rutaPublica("/art/icono-clasica.webp"),
  rapida: rutaPublica("/art/icono-rapida.webp"),
  mejor_de_tres: rutaPublica("/art/icono-mejor-de-tres.webp"),
  entrenamiento: rutaPublica("/art/icono-entrenamiento.webp"),
  cerrar: rutaPublica("/art/icono-cerrar.webp"),
  anterior: rutaPublica("/art/icono-anterior.webp"),
  siguiente: rutaPublica("/art/icono-siguiente.webp"),
  confirmar: rutaPublica("/art/icono-confirmar.webp"),
} as const;

export type NombreIconoIlustrado = keyof typeof ICONOS_ILUSTRADOS;
export type NombreIconoSvg = "deshacer" | "pista" | "reiniciar" | "flecha";
export type NombreIcono = NombreIconoIlustrado | NombreIconoSvg;

export default defineComponent({
  name: "IconoInterfaz",
  props: {
    nombre: { type: String as PropType<NombreIcono>, required: true },
  },
  computed: {
    rutaImagen(): string | null {
      return this.nombre in ICONOS_ILUSTRADOS ? ICONOS_ILUSTRADOS[this.nombre as NombreIconoIlustrado] : null;
    },
  },
});
</script>

<template>
  <img
    v-if="rutaImagen"
    class="icono"
    :src="rutaImagen"
    alt=""
    aria-hidden="true"
    width="24"
    height="24"
    decoding="async"
    draggable="false"
  >
  <svg
    v-else
    class="icono"
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="1.75"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
    focusable="false"
  >
    <template v-if="nombre === 'deshacer'">
      <path
        fill="currentColor"
        stroke="none"
        d="M8.5 4.5 2.4 9.6l6.1 5.2v-3.4c3.5 0 6.3 1.8 7.5 4.6l2.2-.9c-1.5-4.3-5.2-6.8-9.7-6.8V4.5Z"
      />
    </template>
    <template v-else-if="nombre === 'pista'">
      <path
        fill="currentColor"
        stroke="none"
        fill-rule="evenodd"
        d="M20.9 2.8C15.8 3 11 4.7 8 7.7 5.9 9.8 4.6 12.5 4.4 15.4c-.05 1.1.1 2 .4 2.8L2.8 21.2l3.8-2.2c.9.3 1.9.4 2.9.3 2.6-.2 5-1.4 6.6-3.5 2.5-3.2 3.3-7.5 4.8-13ZM19.1 4.7 5.5 18.4l-.8-.8L18.3 3.9Z"
      />
      <path
        d="M4.6 19.1 2.5 21.4"
        fill="none"
        stroke="currentColor"
        stroke-width="1.4"
        stroke-linecap="round"
      />
    </template>
    <template v-else-if="nombre === 'reiniciar'">
      <path
        fill="currentColor"
        stroke="none"
        d="M12 4.6V1.8L7 6l5 4.2V7.4c2.7 0 4.8 2.1 4.8 4.8s-2.1 4.8-4.8 4.8-4.8-2.1-4.8-4.8H4.6c0 4.1 3.3 7.4 7.4 7.4s7.4-3.3 7.4-7.4-3.3-7.6-7.4-7.6Z"
      />
    </template>
    <template v-else-if="nombre === 'flecha'">
      <g fill="currentColor" stroke="none">
        <path d="M5.4 11.2h9.6V8.4L21.8 12l-6.8 3.6v-2.8H5.4Z" />
        <path d="M6.6 11.2 2 8.6v2.4l2.3 1.4ZM6.6 12.8 2 15.4v-2.4l2.3-1.4Z" />
      </g>
    </template>
  </svg>
</template>

<style scoped>
.icono {
  display: inline-block;
  flex-shrink: 0;
  vertical-align: middle;
}
img.icono {
  object-fit: contain;
}
</style>
