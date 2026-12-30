<script lang="ts">
/** Cabecera común de las secciones de primer nivel: emblema, título y descripción. */
import { defineComponent, type PropType } from "vue";
import Icono, { type NombreIconoIlustrado } from "./Icono.vue";

export default defineComponent({
  name: "CabeceraSeccion",
  components: { Icono },
  props: {
    idTitulo: { type: String, required: true },
    titulo: { type: String, required: true },
    descripcion: { type: String, default: "" },
    icono: { type: String as PropType<NombreIconoIlustrado>, required: true },
  },
});
</script>

<template>
  <header class="cabecera-seccion">
    <Icono :nombre="icono" class="cabecera-seccion-icono" />
    <div class="cabecera-seccion-texto">
      <h1 :id="idTitulo" class="cabecera-seccion-titulo">{{ titulo }}</h1>
      <p v-if="descripcion" class="cabecera-seccion-descripcion">{{ descripcion }}</p>
    </div>
  </header>
</template>

<style scoped>
.cabecera-seccion {
  position: relative;
  isolation: isolate;
  display: flex;
  align-items: center;
  gap: clamp(14px, 1.6vw, 20px);
  width: 100%;
  min-height: 120px;
  margin: 0 auto 28px;
  padding: 22px clamp(24px, 2.4vw, 32px);
  color: #f9edce;
  background:
    var(--c4-grano), radial-gradient(ellipse 55% 90% at 24% 0%, rgba(126, 186, 172, 0.12), transparent 70%),
    linear-gradient(166deg, #1e504d 0%, #133a39 48%, #0b2728 100%);
  background-blend-mode: soft-light, normal, normal;
  border: 1px solid rgba(201, 162, 92, 0.85);
  border-radius: var(--c4-radio-l);
  box-shadow:
    inset 0 0 0 1px rgba(255, 233, 180, 0.2),
    inset 0 0 22px rgba(0, 0, 0, 0.34),
    inset 0 0 0 4px #133a39,
    inset 0 0 0 5px rgba(201, 162, 92, 0.48),
    0 18px 38px -26px rgba(0, 0, 0, 0.78);
}
.cabecera-seccion::before,
.cabecera-seccion::after {
  content: "";
  position: absolute;
  z-index: 0;
  width: 17px;
  height: 17px;
  background: url("/art/esquina.svg") center / contain no-repeat;
  pointer-events: none;
  opacity: 0.72;
}
.cabecera-seccion::before {
  top: 4px;
  left: 4px;
}
.cabecera-seccion::after {
  right: 4px;
  bottom: 4px;
  transform: rotate(180deg);
}
.cabecera-seccion-icono {
  position: relative;
  z-index: 1;
  flex: none;
  width: 60px;
  height: 60px;
  object-fit: contain;
}
.cabecera-seccion-texto {
  position: relative;
  z-index: 1;
  display: grid;
  gap: 5px;
  min-width: 0;
  text-align: left;
}
.cabecera-seccion-titulo {
  margin: 0;
  color: #f2ddb0;
  font-family: var(--c4-fuente-titulo);
  font-size: clamp(24px, 2vw, 28px);
  font-weight: 700;
  line-height: 1.2;
  letter-spacing: 0.01em;
}
.cabecera-seccion-descripcion {
  margin: 0;
  max-width: 76ch;
  color: #f9edce;
  font-family: var(--c4-fuente);
  font-size: 16px;
  line-height: 1.45;
}
@media (max-width: 640px) {
  .cabecera-seccion {
    min-height: 0;
    gap: 12px;
    padding: 16px 20px;
  }
  .cabecera-seccion-icono {
    width: 56px;
    height: 56px;
  }
  .cabecera-seccion-titulo {
    font-size: clamp(20px, 5.5vw, 23px);
  }
  .cabecera-seccion-descripcion {
    font-size: 15px;
    line-height: 1.45;
  }
}
</style>
