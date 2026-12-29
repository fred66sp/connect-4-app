/** Fichas narrativas de las cinco personalidades y los cinco adversarios. */
import { NIVELES_IA, type NivelIa } from "../ia/index.ts";
import { PERSONAJES_HUMANOS, type PersonajeHumano } from "../persistencia/index.ts";
import { rutaPublica } from "./rutas.ts";
import { type ClaveTexto, t } from "./textos.ts";

export type FichaReferencia =
  | { readonly tipo: "personaje"; readonly id: PersonajeHumano }
  | { readonly tipo: "rival"; readonly id: NivelIa };

export interface FichaContenido {
  readonly id: PersonajeHumano | NivelIa;
  readonly tipo: FichaReferencia["tipo"];
  readonly nombre: string;
  readonly subtitulo: string;
  readonly historia: string;
  readonly cita: string;
  readonly imagen: string;
  /** La ilustración es una figura de cuerpo entero con transparencia. */
  readonly cuerpoEntero: boolean;
  readonly dificultad: string | null;
}

export interface FichasVecinas {
  readonly anterior: FichaReferencia;
  readonly siguiente: FichaReferencia;
}

// Fichas de cuerpo entero entregadas; el retrato cuadrado queda como respaldo.
const CUERPO_PERSONAJE: Readonly<Record<PersonajeHumano, string>> = {
  estratega: rutaPublica("/art/ficha-personaje-estratega-original.webp"),
  ingeniera: rutaPublica("/art/ficha-personaje-ingeniera-original.webp"),
  profesor: rutaPublica("/art/ficha-personaje-profesor-original.webp"),
  aristocrata: rutaPublica("/art/ficha-personaje-aristocrata-original.webp"),
  capitan: rutaPublica("/art/ficha-personaje-capitan-original.webp"),
};

const CUERPO_RIVAL: Readonly<Record<NivelIa, string>> = {
  principiante: rutaPublica("/art/ficha-rival-principiante-original.webp"),
  facil: rutaPublica("/art/ficha-rival-facil-original.webp"),
  normal: rutaPublica("/art/ficha-rival-normal-original.webp"),
  dificil: rutaPublica("/art/ficha-rival-dificil-original.webp"),
  experto: rutaPublica("/art/ficha-rival-experto-original.webp"),
};

const RETRATO_PERSONAJE: Readonly<Record<PersonajeHumano, string>> = {
  estratega: rutaPublica("/art/personaje-0-original.webp"),
  ingeniera: rutaPublica("/art/personaje-1-original.webp"),
  profesor: rutaPublica("/art/personaje-2-original.webp"),
  aristocrata: rutaPublica("/art/personaje-3-original.webp"),
  capitan: rutaPublica("/art/personaje-4-original.webp"),
};

const RETRATO_RIVAL: Readonly<Record<NivelIa, string>> = {
  principiante: rutaPublica("/art/rival-0-original.webp"),
  facil: rutaPublica("/art/rival-1-original.webp"),
  normal: rutaPublica("/art/rival-2-original.webp"),
  dificil: rutaPublica("/art/rival-3-original.webp"),
  experto: rutaPublica("/art/rival-4-original.webp"),
};

/** Recorre el grupo de la ficha en el orden del catálogo, sin mezclar grupos. */
export function fichasVecinas(ficha: FichaReferencia): FichasVecinas {
  if (ficha.tipo === "personaje") {
    const indice = PERSONAJES_HUMANOS.indexOf(ficha.id);
    const total = PERSONAJES_HUMANOS.length;
    return {
      anterior: {
        tipo: "personaje",
        id: PERSONAJES_HUMANOS[(indice - 1 + total) % total] ?? ficha.id,
      },
      siguiente: {
        tipo: "personaje",
        id: PERSONAJES_HUMANOS[(indice + 1) % total] ?? ficha.id,
      },
    };
  }
  const indice = NIVELES_IA.indexOf(ficha.id);
  const total = NIVELES_IA.length;
  return {
    anterior: { tipo: "rival", id: NIVELES_IA[(indice - 1 + total) % total] ?? ficha.id },
    siguiente: { tipo: "rival", id: NIVELES_IA[(indice + 1) % total] ?? ficha.id },
  };
}

export function contenidoFicha(ficha: FichaReferencia): FichaContenido {
  if (ficha.tipo === "personaje") {
    return {
      id: ficha.id,
      tipo: "personaje",
      nombre: t(`personaje.${ficha.id}` as ClaveTexto),
      subtitulo: t(`ficha.personaje.${ficha.id}.subtitulo` as ClaveTexto),
      historia: t(`ficha.personaje.${ficha.id}.historia` as ClaveTexto),
      cita: t(`ficha.personaje.${ficha.id}.cita` as ClaveTexto),
      imagen: CUERPO_PERSONAJE[ficha.id] ?? RETRATO_PERSONAJE[ficha.id],
      cuerpoEntero: true,
      dificultad: null,
    };
  }
  return {
    id: ficha.id,
    tipo: "rival",
    nombre: t(`rival.${ficha.id}` as ClaveTexto),
    subtitulo: t(`ficha.rival.${ficha.id}.subtitulo` as ClaveTexto),
    historia: t(`ficha.rival.${ficha.id}.historia` as ClaveTexto),
    cita: t(`ficha.rival.${ficha.id}.cita` as ClaveTexto),
    imagen: CUERPO_RIVAL[ficha.id] ?? RETRATO_RIVAL[ficha.id],
    cuerpoEntero: true,
    dificultad: t(`nivel.${ficha.id}` as ClaveTexto),
  };
}
