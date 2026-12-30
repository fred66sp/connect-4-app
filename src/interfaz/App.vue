<script lang="ts">
/**
 * CONNECT IV — raíz de la interfaz. Orquesta vistas, partida, IA en
 * segundo plano, persistencia y progresión. Las reglas viven en el motor; el
 * ciclo de partida, en el dominio; aquí solo se conecta todo.
 */
import { defineComponent, markRaw } from "vue";
import { LECCIONES, type Leccion } from "../academia/index.ts";
import {
  amenazaInmediata,
  aplicarJugadaHumana,
  aplicarJugadaMaquina,
  type Comienzo,
  crearPartida,
  crearSerie,
  deshacerPermitido,
  deshacerRonda,
  JUGADOR_HUMANO,
  type ModoJuego,
  type Partida,
  partidaTerminada,
  type ResultadoPartida,
  type ResultadoSerie,
  registrarResultado,
  registrarSugerencia,
  resultadoSerie,
  type Serie,
  serieTerminada,
  victoriaInmediata,
} from "../dominio/index.ts";
import { NIVELES_IA, type NivelIa } from "../ia/index.ts";
import { columnasDisponibles, crearTablero, type Jugador, soltar, type Tablero } from "../motor/index.ts";
import {
  type Almacen,
  type Apariencia,
  borrarInstantanea,
  cargarInstantanea,
  cargarPreferencias,
  crearAlmacenMemoria,
  guardarInstantanea,
  guardarPreferencias,
  type Instantanea,
  PERSONAJES_HUMANOS,
  type PersonajeHumano,
  PREFERENCIAS_POR_DEFECTO,
} from "../persistencia/index.ts";
import {
  calcularEstadisticas,
  cargarHistorial,
  cargarLogros,
  crearRegistro,
  type FiltroHistorial,
  guardarHistorial,
  guardarLogros,
  historialDePersonaje,
  LOGROS,
  LOGROS_POR_PERSONAJE_VACIO,
  type Logro,
  type LogrosPorPersonaje,
  nuevosLogros,
  paginarHistorial,
  type RegistroPartida,
  unirHistorial,
  valorLogro,
} from "../progresion/index.ts";
import Academia from "./Academia.vue";
import { crearAlmacenLocal } from "./almacen-local.ts";
import CabeceraSeccion from "./CabeceraSeccion.vue";
import { DURACION_PREVIA_PASO_MS, estadoPrevia, JUGADAS_PREVIA } from "./demo-previa.ts";
import FichaPersonaje from "./FichaPersonaje.vue";
import type { FichaReferencia } from "./fichas.ts";
import { atraparFoco } from "./foco.ts";
import Icono, { type NombreIcono } from "./Icono.vue";
import { crearGestorIa, type FuenteIa, type GestorIa } from "./ia-gestor.ts";
import MedallaLogro, { type FormaMedalla, IMAGEN_MEDALLA } from "./MedallaLogro.vue";
import ProgresoActividad from "./ProgresoActividad.vue";
import ProgresoBarras from "./ProgresoBarras.vue";
import ProgresoDonut from "./ProgresoDonut.vue";
import ProgresoLinea from "./ProgresoLinea.vue";
import { rutaPublica } from "./rutas.ts";
import { crearReproductorSonido, type EventoSonido, type ReproductorSonido } from "./sonido.ts";
import TableroConnect from "./TableroConnect.vue";
import TableroPrevia from "./TableroPrevia.vue";
import { type ClaveTexto, t } from "./textos.ts";
import VitrinaLogros from "./VitrinaLogros.vue";

type Vista = "inicio" | "configuracion" | "juego" | "progreso" | "academia";
type TipoAviso = "victoria" | "amenaza";
interface AvisoPartida {
  tipo: TipoAviso;
  texto: string;
}

/** Espera visible de la máquina: nunca responde de forma instantánea. */
export const DURACION_MAQUINA_MINIMA_MS = 520;
/** Duración de la caída visual; el estado lógico ya está aplicado antes. */
export const DURACION_CAIDA_MS = 340;
/** Duración de la celebración de victoria antes de abrir el cierre de partida. */
export const DURACION_CELEBRACION_MS = 2400;
/** Duración del resplandor de una medalla recién conseguida; coincide con --c4-dur-celebracion. */
export const DURACION_RESPLANDOR_MS = 1100;

/** Retrato servido para cada personaje humano; atado al identificador persistido, no a su posición. */
export const RETRATO_PERSONAJE: Readonly<Record<PersonajeHumano, string>> = {
  estratega: rutaPublica("/art/personaje-0-original.webp"),
  ingeniera: rutaPublica("/art/personaje-1-original.webp"),
  profesor: rutaPublica("/art/personaje-2-original.webp"),
  aristocrata: rutaPublica("/art/personaje-3-original.webp"),
  capitan: rutaPublica("/art/personaje-4-original.webp"),
};

/** Medallones con alfa para los paneles del duelo. */
export const MEDALLON_PERSONAJE: Readonly<Record<PersonajeHumano, string>> = {
  estratega: rutaPublica("/art/medallon-estratega-original.webp"),
  ingeniera: rutaPublica("/art/medallon-ingeniera-original.webp"),
  profesor: rutaPublica("/art/medallon-profesor-original.webp"),
  aristocrata: rutaPublica("/art/medallon-aristocrata-original.webp"),
  capitan: rutaPublica("/art/medallon-capitan-original.webp"),
};

export const MEDALLON_RIVAL: Readonly<Record<NivelIa, string>> = {
  principiante: rutaPublica("/art/medallon-principiante-original.webp"),
  facil: rutaPublica("/art/medallon-facil-original.webp"),
  normal: rutaPublica("/art/medallon-normal-original.webp"),
  dificil: rutaPublica("/art/medallon-dificil-original.webp"),
  experto: rutaPublica("/art/medallon-experto-original.webp"),
};

export { DURACION_PREVIA_PASO_MS, JUGADAS_PREVIA };

export const PORTADAS_ACADEMIA = {
  centro: rutaPublica("/art/academia-libro-centro-original.webp"),
  "doble-amenaza": rutaPublica("/art/academia-libro-doble-amenaza-original.webp"),
  "amenazas-superpuestas": rutaPublica("/art/academia-libro-amenazas-superpuestas-original.webp"),
  paridad: rutaPublica("/art/academia-libro-paridad-original.webp"),
  defensa: rutaPublica("/art/academia-libro-defensa-original.webp"),
  iniciativa: rutaPublica("/art/academia-libro-iniciativa-original.webp"),
  finales: rutaPublica("/art/academia-libro-finales-original.webp"),
  analisis: rutaPublica("/art/academia-libro-analisis-original.webp"),
} as const;

/** Cielos de cabecera: uno al azar por carga, todos del mismo estilo grabado. */
export const CIELOS_CABECERA = [
  rutaPublica("/art/sky-original.webp"),
  rutaPublica("/art/sky-coast.webp"),
  rutaPublica("/art/sky-valley.webp"),
  rutaPublica("/art/sky-alpine.webp"),
] as const;

const FORMAS_LOGRO: Readonly<Record<Logro, FormaMedalla>> = {
  primera_victoria: "estrella",
  racha_tres: "engranajes",
  victoria_facil: "torre",
  victoria_dificil: "cristal",
  victoria_experto: "copa",
  victoria_sin_ayudas: "rayo",
  diez_partidas: "corona",
  serie_ganada: "tres_estrellas",
};

function esperar(ms: number): Promise<void> {
  return new Promise((resolver) => {
    setTimeout(resolver, ms);
  });
}

/**
 * Fuente del cálculo: Web Worker si el navegador lo permite; si no, cálculo
 * directo en un microtask (siempre acotado por el presupuesto de la IA).
 */
function crearFuenteNavegador(): FuenteIa {
  if (typeof Worker !== "undefined") {
    try {
      const worker = new Worker(new URL("./ia.worker.ts", import.meta.url), { type: "module" });
      return worker as unknown as FuenteIa;
    } catch {
      // Entornos sin soporte real de workers: se usa el cálculo directo.
    }
  }
  const fuente: FuenteIa = {
    onmessage: null,
    postMessage: (peticion) => {
      queueMicrotask(async () => {
        // Import diferido: la IA no viaja en el bundle inicial si hay Worker.
        const { buscarMovimiento } = await import("../ia/index.ts");
        const { columna } = buscarMovimiento(peticion.tablero, peticion.jugador, peticion.nivel);
        fuente.onmessage?.({ data: { id: peticion.id, columna } });
      });
    },
    terminate: () => undefined,
  };
  return fuente;
}

export default defineComponent({
  name: "AppConnect4",
  components: {
    FichaPersonaje,
    Icono,
    TableroConnect,
    TableroPrevia,
    Academia,
    CabeceraSeccion,
    ProgresoDonut,
    ProgresoBarras,
    ProgresoLinea,
    ProgresoActividad,
    MedallaLogro,
    VitrinaLogros,
  },
  data() {
    return {
      vista: "inicio" as Vista,
      cielo: CIELOS_CABECERA[Math.floor(Math.random() * CIELOS_CABECERA.length)] as string,
      apariencia: "" as Apariencia,
      sonidoActivo: true,
      nivel: "normal" as NivelIa,
      modo: "clasica" as ModoJuego,
      comienza: "humano" as Comienzo,
      ayudasActivas: true,
      personaje: "estratega" as PersonajeHumano,
      partida: null as Partida | null,
      serie: null as Serie | null,
      historial: [] as readonly RegistroPartida[],
      filtroHistorial: "todas" as FiltroHistorial,
      paginaHistorialActual: 1,
      logros: { ...LOGROS_POR_PERSONAJE_VACIO } as LogrosPorPersonaje,
      personajeLogros: null as PersonajeHumano | null,
      instantaneaPendiente: null as Instantanea | null,
      almacenLleno: false,
      anuncio: "",
      mensajeAyuda: "",
      animando: false,
      pensando: false,
      celebracionVictoria: false,
      logroActual: null as Logro | null,
      logrosPendientes: [] as Logro[],
      resplandorPendiente: [] as Logro[],
      logrosResaltados: [] as Logro[],
      temporizadorCelebracion: null as number | null,
      temporizadorResplandor: null as number | null,
      resultadoAbierto: false,
      confirmacion: false,
      fichaAbierta: null as FichaReferencia | null,
      focoPrevio: null as HTMLElement | null,
      leccionInicialAcademia: null as string | null,
      columnaSugerida: null as number | null,
      hoy: "",
      ahoraMs: 0,
      inicioMs: 0,
      duracionFinalMs: 0,
      idPartida: 1,
      reloj: null as number | null,
      almacen: null as Almacen | null,
      gestor: null as GestorIa | null,
      reproductor: null as ReproductorSonido | null,
    };
  },
  computed: {
    navegacion(): {
      vista: Vista;
      icono: "inicio" | "jugar" | "academia" | "configuracion" | "progreso";
      clave: ClaveTexto;
    }[] {
      return [
        { vista: "inicio", icono: "inicio", clave: "nav.inicio" },
        { vista: "juego", icono: "jugar", clave: "nav.jugar" },
        { vista: "academia", icono: "academia", clave: "nav.academia" },
        { vista: "progreso", icono: "progreso", clave: "nav.progreso" },
        { vista: "configuracion", icono: "configuracion", clave: "nav.configuracion" },
      ];
    },
    nivelesDisponibles(): NivelIa[] {
      return [...NIVELES_IA];
    },
    personajesDisponibles(): PersonajeHumano[] {
      return [...PERSONAJES_HUMANOS];
    },
    leccionesAcademia(): readonly Leccion[] {
      return LECCIONES;
    },
    modosDisponibles(): {
      id: ModoJuego;
      nombre: ClaveTexto;
      descripcion: ClaveTexto;
      icono: NombreIcono;
    }[] {
      return [
        { id: "clasica", nombre: "modo.clasica", descripcion: "modo.clasica.desc", icono: "clasica" },
        { id: "rapida", nombre: "modo.rapida", descripcion: "modo.rapida.desc", icono: "rapida" },
        {
          id: "mejor_de_tres",
          nombre: "modo.mejor_de_tres",
          descripcion: "modo.mejor_de_tres.desc",
          icono: "mejor_de_tres",
        },
        {
          id: "entrenamiento",
          nombre: "modo.entrenamiento",
          descripcion: "modo.entrenamiento.desc",
          icono: "entrenamiento",
        },
      ];
    },
    indicadoresInicio(): { valor: number; clave: ClaveTexto }[] {
      return [
        { valor: this.personajesDisponibles.length, clave: "inicio.indicador.personalidades" },
        { valor: this.nivelesDisponibles.length, clave: "inicio.indicador.adversarios" },
        { valor: this.modosDisponibles.length, clave: "inicio.indicador.modos" },
        { valor: this.leccionesAcademia.length, clave: "inicio.indicador.tratados" },
        { valor: this.logrosVista.length, clave: "inicio.indicador.condecoraciones" },
      ];
    },
    iconoApariencia(): NombreIcono {
      if (this.apariencia === "light") return "claro";
      if (this.apariencia === "dark") return "oscuro";
      return "auto";
    },
    modal(): "logro" | "resultado" | "confirmacion" | null {
      if (this.vista !== "juego") return null;
      if (this.logroActual) return "logro";
      if (this.resultadoAbierto) return "resultado";
      return this.confirmacion ? "confirmacion" : null;
    },
    puedeElegirFicha(): boolean {
      return this.fichaAbierta !== null && this.vista !== "juego";
    },
    logroActualVista(): { nombre: string; descripcion: string; imagen: string } {
      const id = this.logroActual;
      const forma = id ? (FORMAS_LOGRO[id] ?? "estrella") : "estrella";
      return {
        nombre: id ? this.texto(`logro.${id}` as ClaveTexto) : "",
        descripcion: id ? this.texto(`logro.${id}.desc` as ClaveTexto) : "",
        imagen: IMAGEN_MEDALLA[forma],
      };
    },
    particulasVictoria(): Record<string, string>[] {
      return Array.from({ length: 14 }, (_, indice) => ({
        "--p-x": `${6 + ((indice * 37 + 11) % 88)}%`,
        "--p-y": `${18 + ((indice * 29 + 7) % 72)}%`,
        "--p-tam": `${2 + (indice % 4)}px`,
        "--p-dx": `${((indice * 17) % 17) - 8}px`,
        "--p-dy": `${-(46 + ((indice * 23) % 42))}px`,
        "--p-retardo": `${(indice * 71) % 360}ms`,
        "--p-dur": `${1400 + ((indice * 137) % 401)}ms`,
      }));
    },
    puedeJugar(): boolean {
      return (
        this.partida !== null &&
        this.partida.estado === "jugando" &&
        this.partida.turno === 1 &&
        !this.animando &&
        !this.pensando
      );
    },
    ultimoMovimiento() {
      return this.partida?.movimientos.at(-1) ?? null;
    },
    estadoTexto(): string {
      const partida = this.partida;
      if (!partida) return "";
      if (partida.estado === "victoria") return this.texto("juego.victoria");
      if (partida.estado === "derrota") return this.texto("juego.derrota");
      if (partida.estado === "empate") return this.texto("juego.empate");
      return this.pensando ? this.texto("juego.turnoMaquina") : this.texto("juego.tuTurno");
    },
    avisos(): AvisoPartida[] {
      const partida = this.partida;
      if (!partida || !this.ayudasActivas || partida.estado !== "jugando" || partida.turno !== 1) return [];
      const lista: AvisoPartida[] = [];
      const victoria = victoriaInmediata(partida);
      if (victoria !== null) {
        lista.push({ tipo: "victoria", texto: this.texto("juego.ayudaVictoria", { n: victoria + 1 }) });
      }
      const amenaza = amenazaInmediata(partida);
      if (amenaza !== null) {
        lista.push({ tipo: "amenaza", texto: this.texto("juego.ayudaAmenaza", { n: amenaza + 1 }) });
      }
      return lista;
    },
    tituloResultado(): string {
      const estado = this.partida?.estado;
      if (estado === "victoria") return this.texto("resultado.victoria.titulo");
      if (estado === "derrota") return this.texto("resultado.derrota.titulo");
      return this.texto("resultado.empate.titulo");
    },
    textoResultado(): string {
      const estado = this.partida?.estado;
      if (estado === "victoria") return this.texto("resultado.victoria.texto");
      if (estado === "derrota") return this.texto("resultado.derrota.texto");
      return this.texto("resultado.empate.texto");
    },
    textoSerie(): string {
      const serie = this.serie;
      if (!serie) return "";
      if (!serieTerminada(serie)) {
        return this.texto("juego.serieMarcador", { a: serie.victorias, b: serie.derrotas });
      }
      const resultado = resultadoSerie(serie);
      if (resultado === "ganada") return this.texto("juego.serieGanada");
      if (resultado === "perdida") return this.texto("juego.seriePerdida");
      return this.texto("juego.serieEmpate");
    },
    resumenConfiguracion(): string {
      return this.texto("config.resumen", {
        nivel: this.nombreNivel(this.nivel),
        modo: this.nombreModo(this.modo),
        quien: this.texto(this.comienza === "humano" ? "config.comienza.humano" : "config.comienza.maquina"),
      });
    },
    tableroPrevia(): Tablero {
      return estadoPrevia(JUGADAS_PREVIA.length).tablero;
    },
    estadisticas() {
      return calcularEstadisticas(this.historial, this.hoy);
    },
    paginaHistorial() {
      return paginarHistorial(this.historial, this.filtroHistorial, this.paginaHistorialActual);
    },
    filtrosHistorial(): { id: FiltroHistorial; clave: ClaveTexto }[] {
      return [
        { id: "todas", clave: "progreso.filtro.todas" },
        { id: "victorias", clave: "progreso.filtro.victorias" },
        { id: "derrotas", clave: "progreso.filtro.derrotas" },
      ];
    },
    evolucion(): number[] {
      return this.historial
        .slice(-12)
        .map((registro) =>
          registro.resultado === "victoria" ? 1 : registro.resultado === "empate" ? 0.5 : 0,
        );
    },
    barrasDificultad(): { etiqueta: string; valor: number; meta: number; detalle: string }[] {
      return this.estadisticas.porNivel.map((grupo) => ({
        etiqueta: this.nombreNivel(grupo.nivel),
        valor: grupo.porcentaje,
        meta: 100,
        detalle: `${grupo.victorias}/${grupo.partidas}`,
      }));
    },
    personajeLogrosActivo(): PersonajeHumano {
      return this.personajeLogros ?? this.personaje;
    },
    personajesLogros(): { id: PersonajeHumano; nombre: string }[] {
      return PERSONAJES_HUMANOS.map((id) => ({
        id,
        nombre: this.texto(`personaje.${id}` as ClaveTexto),
      }));
    },
    historialLogros(): readonly RegistroPartida[] {
      return historialDePersonaje(this.historial, this.personajeLogrosActivo);
    },
    logrosVista(): {
      id: Logro;
      nombre: string;
      descripcion: string;
      desbloqueado: boolean;
      forma: FormaMedalla;
      progresoTexto: string;
    }[] {
      const desbloqueados = this.logros[this.personajeLogrosActivo] ?? [];
      const historial = this.historialLogros;
      return LOGROS.map((definicion) => {
        const id = definicion.id as Logro;
        return {
          id,
          nombre: this.texto(`logro.${id}` as ClaveTexto),
          descripcion: this.texto(`logro.${id}.desc` as ClaveTexto),
          desbloqueado: desbloqueados.includes(id),
          forma: FORMAS_LOGRO[id] ?? "estrella",
          progresoTexto: this.texto("progreso.progresoLogro", {
            valor: valorLogro(id, historial),
            meta: definicion.meta,
          }),
        };
      });
    },
    logrosDesbloqueados(): number {
      return (this.logros[this.personajeLogrosActivo] ?? []).length;
    },
    deshacerDisponible(): boolean {
      return this.partida !== null && deshacerPermitido(this.partida);
    },
    serieAbierta(): boolean {
      return this.serie !== null && !serieTerminada(this.serie);
    },
    etiquetaReanudar(): string {
      const instantanea = this.instantaneaPendiente;
      if (!instantanea) return "";
      return this.texto("inicio.continuarDetalle", {
        nivel: this.nombreNivel(instantanea.partida.nivel),
        modo: this.nombreModo(instantanea.partida.modo),
        turno: this.texto(instantanea.partida.turno === 1 ? "juego.tu" : "juego.maquina"),
      });
    },
  },
  watch: {
    modal: {
      flush: "post",
      handler(tipo: string | null, anterior: string | null) {
        if (tipo !== null && anterior === null) {
          const activo = document.activeElement;
          this.focoPrevio = activo instanceof HTMLElement ? markRaw(activo) : null;
        }
        if (tipo === null && anterior !== null) {
          this.dispararResplandor();
          const previo = this.focoPrevio;
          this.focoPrevio = null;
          const origenValido =
            previo instanceof HTMLElement &&
            previo.isConnected &&
            previo !== document.body &&
            previo !== document.documentElement &&
            !(previo as HTMLButtonElement).disabled;
          if (origenValido && previo) {
            previo.focus();
          } else {
            const respaldo = this.$refs.nueva;
            if (respaldo instanceof HTMLElement) respaldo.focus();
          }
          return;
        }
        if (tipo === "logro") return;
        const destino = this.$refs[tipo ?? "nueva"];
        if (destino instanceof HTMLElement) destino.focus();
      },
    },
    vista(nueva: Vista) {
      if (nueva === "juego" && this.modal === null) this.dispararResplandor();
    },
    logroActual: {
      flush: "post",
      handler(logro: Logro | null) {
        if (!logro) return;
        const destino = this.$refs.logro;
        if (destino instanceof HTMLElement) destino.focus();
      },
    },
    apariencia() {
      this.aplicarApariencia(true);
      this.persistirPreferencias();
    },
    sonidoActivo() {
      this.persistirPreferencias();
    },
    nivel() {
      this.persistirPreferencias();
    },
    modo() {
      this.persistirPreferencias();
    },
    comienza() {
      this.persistirPreferencias();
    },
    ayudasActivas() {
      this.persistirPreferencias();
    },
    personaje() {
      this.personajeLogros = null;
      this.persistirPreferencias();
    },
  },
  created() {
    this.almacen = crearAlmacenLocal() ?? crearAlmacenMemoria();
    this.gestor = markRaw(crearGestorIa(crearFuenteNavegador));
    this.reproductor = markRaw(crearReproductorSonido({ activo: () => this.sonidoActivo }));
    this.ahoraMs = Date.now();
    this.inicioMs = this.ahoraMs;
    this.hoy = new Date().toISOString().slice(0, 10);
    this.cargarEstado();
  },
  mounted() {
    this.aplicarApariencia();
    document.addEventListener("contextmenu", this.bloquearMenuContextual);
  },
  beforeUnmount() {
    document.removeEventListener("contextmenu", this.bloquearMenuContextual);
    this.limpiarCelebracion();
    this.cancelarResplandor();
    this.detenerReloj();
    this.cancelarIa();
  },
  methods: {
    texto(clave: ClaveTexto, valores?: Record<string, string | number>): string {
      return t(clave, valores);
    },
    bloquearMenuContextual(evento: Event): void {
      evento.preventDefault();
    },
    atraparFocoModal(evento: KeyboardEvent): void {
      const dialogo = evento.currentTarget;
      if (dialogo instanceof HTMLElement) atraparFoco(dialogo, evento);
    },
    abrirFicha(ficha: FichaReferencia): void {
      if (this.modal) return;
      this.fichaAbierta = ficha;
    },
    cerrarFicha(): void {
      this.fichaAbierta = null;
    },
    navegarFicha(ficha: FichaReferencia): void {
      this.fichaAbierta = ficha;
    },
    elegirFicha(): void {
      const ficha = this.fichaAbierta;
      if (!ficha) return;
      if (ficha.tipo === "personaje") this.personaje = ficha.id;
      else this.nivel = ficha.id;
      this.fichaAbierta = null;
    },
    nombreNivel(nivel: NivelIa): string {
      return this.texto(`nivel.${nivel}` as ClaveTexto);
    },
    descripcionNivel(nivel: NivelIa): string {
      return this.texto(`nivel.${nivel}.desc` as ClaveTexto);
    },
    nombreRival(nivel: NivelIa): string {
      return this.texto(`rival.${nivel}`);
    },
    retratoRival(nivel: NivelIa): string {
      return rutaPublica(`/art/rival-${NIVELES_IA.indexOf(nivel)}-original.webp`);
    },
    nombrePersonaje(personaje: PersonajeHumano): string {
      return this.texto(`personaje.${personaje}` as ClaveTexto);
    },
    descripcionPersonaje(personaje: PersonajeHumano): string {
      return this.texto(`personaje.${personaje}.desc` as ClaveTexto);
    },
    retratoPersonaje(personaje: PersonajeHumano): string {
      return RETRATO_PERSONAJE[personaje];
    },
    medallonPersonaje(personaje: PersonajeHumano): string {
      return MEDALLON_PERSONAJE[personaje];
    },
    medallonRival(nivel: NivelIa): string {
      return MEDALLON_RIVAL[nivel];
    },
    portadaAcademia(id: string): string {
      return PORTADAS_ACADEMIA[id as keyof typeof PORTADAS_ACADEMIA] ?? "";
    },
    tienePortadaAcademia(id: string): boolean {
      return Boolean(PORTADAS_ACADEMIA[id as keyof typeof PORTADAS_ACADEMIA]);
    },
    nombreModo(modo: ModoJuego): string {
      return this.texto(`modo.${modo}` as ClaveTexto);
    },
    descripcionModo(modo: ModoJuego): string {
      return this.texto(`modo.${modo}.desc` as ClaveTexto);
    },
    cambiarVista(vista: Vista): void {
      this.fichaAbierta = null;
      if (vista === "academia") this.leccionInicialAcademia = null;
      if (vista === "juego") {
        this.abrirJuego();
        return;
      }
      // El día se recalcula al entrar en progreso: un computed se quedaría congelado.
      if (vista === "progreso") this.hoy = new Date().toISOString().slice(0, 10);
      this.vista = vista;
    },
    cambiarFiltroHistorial(filtro: FiltroHistorial): void {
      this.filtroHistorial = filtro;
      this.paginaHistorialActual = 1;
      this.anuncio = this.texto("progreso.pagina", {
        actual: this.paginaHistorial.pagina,
        total: this.paginaHistorial.totalPaginas,
      });
    },
    irAPaginaHistorial(pagina: number): void {
      this.paginaHistorialActual = Math.min(Math.max(1, pagina), this.paginaHistorial.totalPaginas);
      this.anuncio = this.texto("progreso.pagina", {
        actual: this.paginaHistorial.pagina,
        total: this.paginaHistorial.totalPaginas,
      });
    },
    abrirJuego(): void {
      if (this.partida && !partidaTerminada(this.partida)) {
        this.vista = "juego";
        // Si se salió mientras pensaba la máquina, su movimiento se descartó: se relanza.
        if (this.partida.turno === 2 && !this.pensando) void this.jugarMaquina();
        return;
      }
      if (this.instantaneaPendiente) {
        this.continuarPartida();
        return;
      }
      this.jugarRapida();
    },
    configurar(): void {
      this.vista = "configuracion";
    },
    abrirLeccionAcademia(id: string): void {
      this.fichaAbierta = null;
      this.leccionInicialAcademia = id;
      this.vista = "academia";
    },
    jugarRapida(): void {
      this.modo = "rapida";
      this.comienza = "humano";
      this.empezarPartida();
    },
    elegirModo(modo: ModoJuego): void {
      this.modo = modo;
      if (modo === "rapida") {
        this.comienza = "humano";
        this.empezarPartida();
      } else {
        this.vista = "configuracion";
      }
    },
    empezarPartida(): void {
      this.fichaAbierta = null;
      this.cancelarIa();
      this.limpiarCelebracion();
      this.instantaneaPendiente = null;
      this.idPartida += 1;
      this.serie = this.modo === "mejor_de_tres" ? crearSerie(this.nivel) : null;
      this.partida = crearPartida({
        modo: this.modo,
        nivel: this.nivel,
        comienza: this.comienza,
        id: this.idPartida,
      });
      this.inicioMs = Date.now();
      this.ahoraMs = this.inicioMs;
      this.duracionFinalMs = 0;
      this.animando = false;
      this.pensando = false;
      this.resultadoAbierto = false;
      this.confirmacion = false;
      this.almacenLleno = false;
      this.mensajeAyuda = "";
      this.columnaSugerida = null;
      this.vista = "juego";
      this.iniciarReloj();
      this.persistirPreferencias();
      this.persistirPartida();
      this.anunciarTurno();
      if (this.partida.turno === 2) void this.jugarMaquina();
    },
    jugarColumna(columna: number): void {
      const partida = this.partida;
      if (!partida || !this.puedeJugar) return;
      const siguiente = aplicarJugadaHumana(partida, columna);
      if (!siguiente) {
        if (!columnasDisponibles(partida.tablero).includes(columna)) {
          this.anuncio = this.texto("anuncio.llena", { n: columna + 1 });
        }
        return;
      }
      this.partida = siguiente;
      this.mensajeAyuda = "";
      this.reproducir("ficha");
      this.anuncio = this.texto("anuncio.colocada", { n: columna + 1 });
      this.animando = true;
      this.persistirPartida();
      window.setTimeout(() => {
        this.animando = false;
        if (!this.partida) return;
        if (this.partida.estado !== "jugando") this.finalizarPartida();
        else if (this.partida.turno === 2) void this.jugarMaquina();
      }, DURACION_CAIDA_MS);
    },
    async jugarMaquina(): Promise<void> {
      const partida = this.partida;
      const gestor = this.gestor;
      if (!partida || partida.estado !== "jugando" || partida.turno !== 2 || !gestor) return;
      this.pensando = true;
      this.mensajeAyuda = "";
      this.anuncio = this.texto("anuncio.turnoMaquina");
      const identidad = partida.id;
      const [columna] = await Promise.all([
        gestor.pedir(partida.tablero, 2, partida.nivel),
        esperar(DURACION_MAQUINA_MINIMA_MS),
      ]);
      // Una respuesta de otra partida, de otra vista o de otro turno se descarta.
      const actual = this.partida;
      if (!actual || actual.id !== identidad || actual.turno !== 2 || actual.estado !== "jugando") return;
      if (this.vista !== "juego") {
        this.pensando = false;
        return;
      }
      this.pensando = false;
      if (columna === null) return;
      const siguiente = aplicarJugadaMaquina(actual, columna);
      if (!siguiente) return;
      this.partida = siguiente;
      this.reproducir("maquina");
      this.anuncio = this.texto("anuncio.colocadaMaquina", { n: columna + 1 });
      this.animando = true;
      this.persistirPartida();
      window.setTimeout(() => {
        this.animando = false;
        if (this.partida && this.partida.estado !== "jugando") this.finalizarPartida();
      }, DURACION_CAIDA_MS);
    },
    finalizarPartida(): void {
      const partida = this.partida;
      if (!partida || partida.estado === "jugando") return;
      this.limpiarCelebracion();
      this.detenerReloj();
      this.duracionFinalMs = Math.max(0, Date.now() - this.inicioMs);
      this.ahoraMs = Date.now();
      const resultado = partida.estado as ResultadoPartida;
      let serieFinal: ResultadoSerie | null = null;
      if (this.serie) {
        this.serie = registrarResultado(this.serie, resultado);
        serieFinal = serieTerminada(this.serie) ? resultadoSerie(this.serie) : null;
      }
      const registro = crearRegistro({
        partida,
        fecha: new Date().toISOString(),
        duracionMs: this.duracionFinalMs,
        serie: serieFinal,
        personaje: this.personaje,
      });
      if (registro) {
        // Otra pestaña puede haber guardado partidas mientras esta jugaba: se fusiona antes de escribir.
        let base = this.historial;
        if (this.almacen) {
          const guardado = cargarHistorial(this.almacen);
          if (guardado.ok) base = guardado.valor;
        }
        this.historial = unirHistorial(base, [...this.historial, registro]);
        if (this.almacen && !guardarHistorial(this.almacen, this.historial)) this.almacenLleno = true;
      }
      let logrosBase = this.logros;
      if (this.almacen) {
        const guardados = cargarLogros(this.almacen);
        if (guardados.ok) logrosBase = guardados.valor;
      }
      const delPersonaje = logrosBase[this.personaje] ?? [];
      const desbloqueados = nuevosLogros(historialDePersonaje(this.historial, this.personaje), delPersonaje);
      const logrosActualizados: LogrosPorPersonaje = {
        ...logrosBase,
        [this.personaje]: [...delPersonaje, ...desbloqueados],
      };
      this.logros = logrosActualizados;
      if (desbloqueados.length > 0) this.resplandorPendiente = [...desbloqueados];
      if (desbloqueados.length > 0 && this.almacen && !guardarLogros(this.almacen, this.logros)) {
        this.almacenLleno = true;
      }
      this.anuncio = this.texto(
        partida.estado === "victoria"
          ? "anuncio.victoria"
          : partida.estado === "derrota"
            ? "anuncio.derrota"
            : "anuncio.empate",
      );
      this.confirmacion = false;
      this.resultadoAbierto = false;
      this.logrosPendientes = [...desbloqueados];
      if (partida.estado === "victoria") {
        this.celebracionVictoria = true;
        this.reproducir("victoria");
        this.temporizadorCelebracion = window.setTimeout(() => {
          this.temporizadorCelebracion = null;
          this.terminarCelebracion();
        }, DURACION_CELEBRACION_MS);
      } else {
        this.reproducir(partida.estado === "empate" ? "empate" : "derrota");
        this.terminarCelebracion();
      }
      this.persistirPartida();
    },
    limpiarCelebracion(): void {
      if (this.temporizadorCelebracion !== null) {
        window.clearTimeout(this.temporizadorCelebracion);
        this.temporizadorCelebracion = null;
      }
      this.celebracionVictoria = false;
      this.logroActual = null;
      this.logrosPendientes = [];
    },
    dispararResplandor(): void {
      if (this.vista !== "juego" || this.resplandorPendiente.length === 0) return;
      this.logrosResaltados = [...this.resplandorPendiente];
      this.resplandorPendiente = [];
      if (this.temporizadorResplandor !== null) window.clearTimeout(this.temporizadorResplandor);
      this.temporizadorResplandor = window.setTimeout(() => {
        this.temporizadorResplandor = null;
        this.logrosResaltados = [];
      }, DURACION_RESPLANDOR_MS);
    },
    cancelarResplandor(): void {
      if (this.temporizadorResplandor !== null) {
        window.clearTimeout(this.temporizadorResplandor);
        this.temporizadorResplandor = null;
      }
      this.logrosResaltados = [];
      this.resplandorPendiente = [];
    },
    terminarCelebracion(): void {
      this.celebracionVictoria = false;
      if (this.logrosPendientes.length > 0) {
        this.mostrarSiguienteLogro();
        return;
      }
      this.logroActual = null;
      this.resultadoAbierto = true;
    },
    mostrarSiguienteLogro(): void {
      const [siguiente, ...resto] = this.logrosPendientes;
      this.logrosPendientes = resto;
      this.logroActual = siguiente ?? null;
      if (!siguiente) {
        this.resultadoAbierto = true;
        return;
      }
      this.resultadoAbierto = false;
      this.reproducir("recompensa");
    },
    cerrarLogro(): void {
      if (this.logrosPendientes.length > 0) {
        this.mostrarSiguienteLogro();
        return;
      }
      this.logroActual = null;
      this.resultadoAbierto = true;
    },
    siguienteRonda(): void {
      this.limpiarCelebracion();
      this.resultadoAbierto = false;
      if (!this.serie || serieTerminada(this.serie)) {
        this.empezarPartida();
        return;
      }
      this.cancelarIa();
      this.idPartida += 1;
      this.partida = crearPartida({
        modo: "mejor_de_tres",
        nivel: this.nivel,
        comienza: this.comienza,
        id: this.idPartida,
      });
      this.inicioMs = Date.now();
      this.ahoraMs = this.inicioMs;
      this.duracionFinalMs = 0;
      this.animando = false;
      this.pensando = false;
      this.mensajeAyuda = "";
      this.iniciarReloj();
      this.persistirPartida();
      this.anunciarTurno();
      if (this.partida.turno === 2) void this.jugarMaquina();
    },
    nuevaPartida(): void {
      if (this.partida && !partidaTerminada(this.partida)) {
        this.confirmacion = true;
        return;
      }
      this.empezarPartida();
    },
    confirmarNueva(): void {
      this.confirmacion = false;
      this.empezarPartida();
    },
    cancelarNueva(): void {
      this.confirmacion = false;
    },
    elegirPersonajeLogros(personaje: PersonajeHumano): void {
      this.personajeLogros = personaje;
    },
    deshacer(): void {
      if (!this.partida) return;
      this.cancelarIa();
      const deshecha = deshacerRonda(this.partida);
      if (!deshecha) return;
      this.limpiarCelebracion();
      this.partida = deshecha;
      this.resultadoAbierto = false;
      this.reproducir("deshacer");
      this.anunciarTurno();
      this.persistirPartida();
    },
    async pedirSugerencia(): Promise<void> {
      const partida = this.partida;
      const gestor = this.gestor;
      if (!partida || !this.puedeJugar || !gestor) return;
      this.partida = registrarSugerencia(partida);
      this.persistirPartida();
      const identidad = partida.id;
      const movimientos = partida.movimientos.length;
      // La pista usa el mismo worker que la máquina: no bloquea la interfaz.
      const columna = await gestor.pedir(partida.tablero, JUGADOR_HUMANO, partida.nivel);
      const actual = this.partida;
      if (!actual || actual.id !== identidad || actual.movimientos.length !== movimientos) return;
      if (actual.turno !== JUGADOR_HUMANO) return;
      this.columnaSugerida = columna;
      this.mensajeAyuda =
        columna === null
          ? this.texto("juego.ayudaSinSugerencia")
          : this.texto("juego.ayudaSugerencia", { n: columna + 1 });
    },
    abandonar(): void {
      this.cancelarIa();
      this.limpiarCelebracion();
      this.cancelarResplandor();
      this.detenerReloj();
      this.pensando = false;
      this.animando = false;
      this.resultadoAbierto = false;
      this.confirmacion = false;
      this.vista = "inicio";
    },
    cerrarResultado(): void {
      this.resultadoAbierto = false;
    },
    continuarPartida(): void {
      const instantanea = this.instantaneaPendiente;
      if (!instantanea) return;
      this.cancelarIa();
      this.limpiarCelebracion();
      this.resultadoAbierto = false;
      this.confirmacion = false;
      this.partida = instantanea.partida;
      this.serie = instantanea.serie;
      this.nivel = instantanea.configuracion.nivel;
      this.modo = instantanea.configuracion.modo;
      this.comienza = instantanea.configuracion.comienza;
      this.ayudasActivas = instantanea.configuracion.ayudas;
      this.idPartida = Math.max(this.idPartida, instantanea.partida.id);
      this.inicioMs = Date.now() - instantanea.transcurridoMs;
      this.ahoraMs = Date.now();
      this.duracionFinalMs = instantanea.transcurridoMs;
      this.instantaneaPendiente = null;
      this.vista = "juego";
      this.anunciarTurno();
      if (this.partida.estado !== "jugando") {
        this.resultadoAbierto = true;
        return;
      }
      this.iniciarReloj();
      if (this.partida.turno === 2) void this.jugarMaquina();
    },
    alternarSonido(): void {
      this.sonidoActivo = !this.sonidoActivo;
      if (this.sonidoActivo) this.reproducir("ficha");
    },
    ciclarApariencia(): void {
      this.apariencia = this.apariencia === "" ? "dark" : this.apariencia === "dark" ? "light" : "";
    },
    rotarCielo(): void {
      const cielos: readonly string[] = CIELOS_CABECERA;
      this.cielo = cielos[(cielos.indexOf(this.cielo) + 1) % cielos.length] as string;
    },
    irAInicio(): void {
      this.rotarCielo();
      this.cambiarVista("inicio");
    },
    aplicarApariencia(transicionar = false): void {
      if (typeof document === "undefined") return;
      const apariencia = this.apariencia;
      const actual = document.documentElement.dataset.theme;
      const nuevo = apariencia === "" ? undefined : apariencia;
      if (nuevo === actual) return;
      const aplicar = (): void => {
        if (apariencia === "") delete document.documentElement.dataset.theme;
        else document.documentElement.dataset.theme = apariencia;
      };
      const reducido =
        typeof window !== "undefined" &&
        window.matchMedia?.("(prefers-reduced-motion: reduce)").matches === true;
      if (transicionar && typeof document.startViewTransition === "function" && !reducido) {
        document.startViewTransition(aplicar);
      } else {
        aplicar();
      }
    },
    reproducir(evento: EventoSonido): void {
      this.reproductor?.reproducir(evento);
    },
    anunciarTurno(): void {
      const partida = this.partida;
      if (!partida) {
        this.anuncio = "";
        return;
      }
      if (partida.estado === "victoria") this.anuncio = this.texto("anuncio.victoria");
      else if (partida.estado === "derrota") this.anuncio = this.texto("anuncio.derrota");
      else if (partida.estado === "empate") this.anuncio = this.texto("anuncio.empate");
      else if (partida.turno === 2) this.anuncio = this.texto("anuncio.turnoMaquina");
      else {
        this.anuncio = this.texto("anuncio.turnoTu", {
          columnas: columnasDisponibles(partida.tablero)
            .map((columna) => columna + 1)
            .join(", "),
        });
      }
    },
    iniciarReloj(): void {
      this.detenerReloj();
      this.reloj = window.setInterval(() => {
        this.ahoraMs = Date.now();
      }, 1000);
    },
    detenerReloj(): void {
      if (this.reloj !== null) {
        window.clearInterval(this.reloj);
        this.reloj = null;
      }
    },
    formatearDuracion(ms: number): string {
      const total = Math.max(0, Math.floor(ms / 1000));
      const minutos = Math.floor(total / 60);
      const segundos = total % 60;
      return `${minutos}:${String(segundos).padStart(2, "0")}`;
    },
    formatearFecha(iso: string): string {
      const fecha = new Date(iso);
      if (Number.isNaN(fecha.getTime())) return iso;
      const dia = String(fecha.getDate()).padStart(2, "0");
      const mes = String(fecha.getMonth() + 1).padStart(2, "0");
      const hora = String(fecha.getHours()).padStart(2, "0");
      const minuto = String(fecha.getMinutes()).padStart(2, "0");
      return `${dia}/${mes} ${hora}:${minuto}`;
    },
    cancelarIa(): void {
      this.gestor?.cancelar();
      this.pensando = false;
    },
    persistirPreferencias(): void {
      if (!this.almacen) return;
      guardarPreferencias(this.almacen, {
        apariencia: this.apariencia,
        sonido: this.sonidoActivo,
        nivel: this.nivel,
        modo: this.modo,
        comienza: this.comienza,
        ayudas: this.ayudasActivas,
        personaje: this.personaje,
      });
    },
    persistirPartida(): void {
      const almacen = this.almacen;
      const partida = this.partida;
      if (!almacen || !partida) return;
      const serieSigue = this.serie !== null && !serieTerminada(this.serie);
      if (partida.estado !== "jugando" && !serieSigue) {
        borrarInstantanea(almacen);
        return;
      }
      guardarInstantanea(almacen, {
        partida,
        serie: this.serie,
        configuracion: {
          nivel: this.nivel,
          modo: this.modo,
          comienza: this.comienza,
          ayudas: this.ayudasActivas,
        },
        guardadaEn: new Date().toISOString(),
        transcurridoMs:
          partida.estado === "jugando" ? Math.max(0, Date.now() - this.inicioMs) : this.duracionFinalMs,
      });
    },
    cargarEstado(): void {
      const almacen = this.almacen;
      if (!almacen) return;
      const preferencias = cargarPreferencias(almacen);
      if (preferencias.ok) {
        this.apariencia = preferencias.valor.apariencia;
        this.sonidoActivo = preferencias.valor.sonido;
        this.nivel = preferencias.valor.nivel;
        this.modo = preferencias.valor.modo;
        this.comienza = preferencias.valor.comienza;
        this.ayudasActivas = preferencias.valor.ayudas;
        this.personaje = preferencias.valor.personaje;
      } else {
        this.apariencia = PREFERENCIAS_POR_DEFECTO.apariencia;
      }
      const historial = cargarHistorial(almacen);
      if (historial.ok) this.historial = historial.valor;
      const logros = cargarLogros(almacen);
      if (logros.ok) this.logros = logros.valor;
      const instantanea = cargarInstantanea(almacen);
      if (instantanea.ok) {
        const valor = instantanea.valor;
        const serieSigue = valor.serie !== null && !serieTerminada(valor.serie);
        if (valor.partida.estado === "jugando" || serieSigue) this.instantaneaPendiente = valor;
        else borrarInstantanea(almacen);
      }
    },
  },
});
</script>

<template>
  <div class="aplicacion">
    <div class="ambiente" aria-hidden="true" />

    <a class="salto-contenido" href="#contenido" :inert="modal || fichaAbierta ? true : undefined">{{
      texto("nav.saltar")
    }}</a>

    <header class="cabecera" :inert="modal || fichaAbierta ? true : undefined">
      <button class="marca" type="button" @click="irAInicio">
        <img class="marca-sky" :src="cielo" alt="" aria-hidden="true">
        <span class="marca-cartela">
          <img
            class="marca-imagen"
            src="/art/cartela.webp"
            :alt="texto('marca.alt')"
            width="1774"
            height="887"
            fetchpriority="high"
            decoding="async"
          >
        </span>
      </button>

      <div class="cabecera-barra">
        <div class="cabecera-barra-interior">
          <nav class="navegacion" :aria-label="texto('nav.principal')">
            <div class="navegacion-interior">
              <button
                v-for="entrada in navegacion"
                :key="entrada.vista"
                type="button"
                class="nav-boton"
                :class="{ activa: vista === entrada.vista }"
                :aria-current="vista === entrada.vista ? 'page' : undefined"
                @click="cambiarVista(entrada.vista)"
              >
                <Icono :nombre="entrada.icono" />
                <span>{{ texto(entrada.clave) }}</span>
              </button>
            </div>
          </nav>

          <div class="acciones-cabecera">
            <button
              class="boton-icono"
              type="button"
              :aria-label="texto('nav.sonido')"
              :aria-pressed="sonidoActivo"
              @click="alternarSonido"
            >
              <Icono :nombre="sonidoActivo ? 'sonido' : 'silencio'" />
            </button>
            <button
              class="boton-icono"
              type="button"
              :aria-label="texto('nav.apariencia')"
              @click="ciclarApariencia"
            >
              <Icono :nombre="iconoApariencia" />
            </button>
          </div>
        </div>
      </div>
    </header>

    <main id="contenido" class="contenido" tabindex="-1" :inert="fichaAbierta ? true : undefined">
      <!-- Inicio -->
      <section v-if="vista === 'inicio'" class="vista inicio" aria-labelledby="titulo-inicio">
        <div class="escena escena-inicio">
          <div class="hero">
            <div class="hero-texto">
              <p class="etiqueta">{{ texto("inicio.capitulo") }}</p>
              <h1 id="titulo-inicio">{{ texto("inicio.titulo") }}</h1>
              <p class="hero-descripcion">{{ texto("inicio.descripcion") }}</p>
              <div class="hero-duelo" aria-hidden="true">
                <figure class="hero-jugador">
                  <img
                    class="hero-medallon"
                    :src="medallonPersonaje(personaje)"
                    alt=""
                    width="448"
                    height="448"
                  >
                  <figcaption>{{ nombrePersonaje(personaje) }}</figcaption>
                </figure>
                <span class="versus">vs</span>
                <figure class="hero-jugador">
                  <img class="hero-medallon" :src="medallonRival(nivel)" alt="" width="448" height="448">
                  <figcaption>{{ nombreRival(nivel) }}</figcaption>
                </figure>
              </div>
              <ul class="hero-indicadores" :aria-label="texto('inicio.indicadores')">
                <li v-for="indicador in indicadoresInicio" :key="indicador.clave" class="hero-indicador">
                  <span class="hero-indicador-cifra">{{ indicador.valor }}</span>
                  <span class="hero-indicador-etiqueta">{{ texto(indicador.clave) }}</span>
                </li>
              </ul>
              <div class="hero-acciones">
                <button class="boton primario" type="button" @click="jugarRapida">
                  <Icono nombre="jugar" />
                  {{ texto("inicio.jugar") }}
                </button>
                <button class="boton secundario" type="button" @click="configurar">
                  <Icono nombre="configuracion" />
                  {{ texto("inicio.configurar") }}
                </button>
              </div>
              <button v-if="instantaneaPendiente" class="continuar" type="button" @click="continuarPartida">
                <span class="continuar-titulo">{{ texto("inicio.continuar") }}</span>
                <span class="continuar-detalle">{{ etiquetaReanudar }}</span>
                <Icono nombre="continuar" />
              </button>
            </div>
          </div>
        </div>

        <section class="inicio-seccion inicio-modos" aria-labelledby="titulo-modos">
          <h2 id="titulo-modos" class="titulo-seccion">{{ texto("inicio.modosTitulo") }}</h2>
          <div class="rejilla-modos">
            <button
              v-for="modo in modosDisponibles"
              :key="modo.id"
              type="button"
              class="tarjeta modo"
              @click="elegirModo(modo.id)"
            >
              <span class="modo-cabecera">
                <span class="modo-emblema" aria-hidden="true">
                  <Icono :nombre="modo.icono" />
                </span>
                <span class="modo-nombre">{{ texto(modo.nombre) }}</span>
              </span>
              <span class="modo-descripcion">{{ texto(modo.descripcion) }}</span>
            </button>
          </div>

          <section class="inicio-previa panel pergamino" aria-labelledby="titulo-previa">
            <div class="inicio-previa-texto">
              <p class="etiqueta">{{ texto("inicio.previaEtiqueta") }}</p>
              <h3 id="titulo-previa">{{ texto("inicio.previaTitulo") }}</h3>
              <p>{{ texto("inicio.previaDesc") }}</p>
              <section class="como-jugar" :aria-label="texto('inicio.comoJugar')">
                <h4 class="como-jugar-titulo">{{ texto("inicio.comoJugar") }}</h4>
                <ol>
                  <li>{{ texto("inicio.regla1") }}</li>
                  <li>{{ texto("inicio.regla2") }}</li>
                  <li>{{ texto("inicio.regla3") }}</li>
                </ol>
              </section>
            </div>
            <TableroPrevia />
          </section>
        </section>

        <section class="inicio-seccion inicio-protagonistas" aria-labelledby="titulo-protagonistas">
          <h2 id="titulo-protagonistas" class="titulo-seccion">
            {{ texto("inicio.protagonistasTitulo") }}
          </h2>
          <div class="protagonistas-rejilla">
            <section class="protagonistas-panel personalidades panel" aria-labelledby="titulo-personalidades">
              <header class="protagonistas-cabecera">
                <div class="protagonistas-texto">
                  <Icono nombre="personaje" class="protagonistas-icono" />
                  <h3 id="titulo-personalidades">{{ texto("inicio.personalidadTitulo") }}</h3>
                  <p>{{ texto("inicio.personalidadDesc") }}</p>
                </div>
              </header>
              <ul class="protagonistas-lista">
                <li
                  v-for="opcion in personajesDisponibles"
                  :key="opcion"
                  class="protagonista"
                  :class="{ seleccionado: personaje === opcion }"
                >
                  <figure class="protagonista-ficha">
                    <button
                      type="button"
                      class="protagonista-marco"
                      :aria-label="texto('ficha.abrir', { personaje: nombrePersonaje(opcion) })"
                      aria-haspopup="dialog"
                      @click="abrirFicha({ tipo: 'personaje', id: opcion })"
                    >
                      <span v-if="personaje === opcion" class="protagonista-distintivo" aria-hidden="true">
                        <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                          <path d="M6.5 12.4l3.5 3.5 7.5-8.1" />
                        </svg>
                      </span>
                      <img
                        class="protagonista-retrato"
                        :src="retratoPersonaje(opcion)"
                        alt=""
                        width="144"
                        height="144"
                      >
                    </button>
                    <figcaption>
                      <strong class="protagonista-nombre">{{ nombrePersonaje(opcion) }}</strong>
                      <span v-if="personaje === opcion" class="sr-only">
                        {{ texto("inicio.seleccionado") }}
                      </span>
                    </figcaption>
                  </figure>
                </li>
              </ul>
              <div class="protagonistas-pie">
                <button class="boton secundario" type="button" @click="configurar">
                  <Icono nombre="personaje" />
                  {{ texto("inicio.personalidadAccion") }}
                </button>
              </div>
            </section>

            <section class="protagonistas-panel adversarios panel" aria-labelledby="titulo-adversarios">
              <header class="protagonistas-cabecera">
                <div class="protagonistas-texto">
                  <Icono nombre="adversario" class="protagonistas-icono" />
                  <h3 id="titulo-adversarios">{{ texto("inicio.adversariosTitulo") }}</h3>
                  <p>{{ texto("inicio.adversariosDesc") }}</p>
                </div>
              </header>
              <ul class="protagonistas-lista">
                <li
                  v-for="opcion in nivelesDisponibles"
                  :key="opcion"
                  class="protagonista"
                  :class="{ seleccionado: nivel === opcion }"
                >
                  <figure class="protagonista-ficha">
                    <button
                      type="button"
                      class="protagonista-marco"
                      :aria-label="texto('ficha.abrir', { personaje: nombreRival(opcion) })"
                      aria-haspopup="dialog"
                      @click="abrirFicha({ tipo: 'rival', id: opcion })"
                    >
                      <span v-if="nivel === opcion" class="protagonista-distintivo" aria-hidden="true">
                        <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                          <path d="M6.5 12.4l3.5 3.5 7.5-8.1" />
                        </svg>
                      </span>
                      <img
                        class="protagonista-retrato"
                        :src="retratoRival(opcion)"
                        alt=""
                        width="144"
                        height="144"
                      >
                    </button>
                    <figcaption>
                      <strong class="protagonista-nombre">{{ nombreRival(opcion) }}</strong>
                      <span class="protagonista-nivel">{{ nombreNivel(opcion) }}</span>
                      <span v-if="nivel === opcion" class="sr-only">
                        {{ texto("inicio.seleccionado") }}
                      </span>
                    </figcaption>
                  </figure>
                </li>
              </ul>
              <div class="protagonistas-pie">
                <button class="boton secundario" type="button" @click="configurar">
                  <Icono nombre="adversario" />
                  {{ texto("inicio.adversariosAccion") }}
                </button>
              </div>
            </section>
          </div>
        </section>

        <!-- Los tratados no enlazan a su lección: la Academia no expone prop ni ruta para abrirla. -->
        <section class="inicio-seccion inicio-academia-seccion" aria-labelledby="titulo-inicio-academia">
          <div class="inicio-academia">
            <div class="inicio-academia-texto">
              <p class="inicio-academia-etiqueta">{{ texto("inicio.academiaEtiqueta") }}</p>
              <h2 id="titulo-inicio-academia">{{ texto("inicio.academiaTitulo") }}</h2>
              <img class="inicio-academia-separador" src="/art/separador.svg" alt="" width="600" height="60">
              <p class="inicio-academia-desc">{{ texto("inicio.academiaDesc") }}</p>
              <button class="boton primario" type="button" @click="cambiarVista('academia')">
                <Icono nombre="academia" />
                {{ texto("inicio.academiaAccion") }}
              </button>
            </div>
            <ul class="inicio-tratados" :aria-label="texto('inicio.academiaEtiqueta')">
              <li
                v-for="leccion in leccionesAcademia"
                :key="leccion.id"
                class="inicio-tratado"
                :class="`inicio-tratado-${leccion.id}`"
              >
                <figure class="inicio-tratado-figura">
                  <button
                    type="button"
                    class="inicio-tratado-boton"
                    :aria-label="texto('academia.abrir', { numero: leccion.numero, titulo: leccion.titulo })"
                    @click="abrirLeccionAcademia(leccion.id)"
                  >
                    <span class="inicio-tratado-portada">
                      <img
                        v-if="tienePortadaAcademia(leccion.id)"
                        :src="portadaAcademia(leccion.id)"
                        alt=""
                        width="600"
                        height="800"
                        loading="lazy"
                        decoding="async"
                        draggable="false"
                      >
                      <span v-else class="inicio-tratado-portada-provisional" aria-hidden="true">{{
                        leccion.numero
                      }}</span>
                    </span>
                    <span class="inicio-tratado-cartela">
                      <span class="inicio-tratado-numero">{{ leccion.numero }}</span>
                      <span class="inicio-tratado-titulo">{{ leccion.titulo }}</span>
                    </span>
                  </button>
                </figure>
              </li>
            </ul>
          </div>
        </section>

        <section class="inicio-seccion inicio-honores" :aria-label="texto('inicio.vitrinaTitulo')">
          <VitrinaLogros
            class="vitrina-inicio"
            :logros="logrosVista"
            :desbloqueados="logrosDesbloqueados"
            :titulo="texto('inicio.vitrinaTitulo')"
            :subtitulo="texto('inicio.vitrinaSubtituloPersonaje', { personaje: nombrePersonaje(personaje) })"
          >
            <template #pie>
              <div class="inicio-honores-pie">
                <p class="inicio-honores-contador">
                  {{
                    texto("inicio.vitrinaContadorPersonaje", {
                      personaje: nombrePersonaje(personaje),
                      n: logrosDesbloqueados,
                      total: logrosVista.length,
                    })
                  }}
                </p>
                <button class="boton secundario" type="button" @click="cambiarVista('progreso')">
                  <Icono nombre="progreso" />
                  {{ texto("inicio.vitrinaAccion") }}
                </button>
              </div>
            </template>
          </VitrinaLogros>
        </section>
      </section>

      <!-- Academia -->
      <Academia
        v-else-if="vista === 'academia'"
        :leccion-inicial="leccionInicialAcademia"
        @practicar="configurar"
      />

      <!-- Configuración -->
      <section
        v-else-if="vista === 'configuracion'"
        class="vista configuracion escena escena-clara"
        aria-labelledby="titulo-configuracion"
      >
        <CabeceraSeccion
          id-titulo="titulo-configuracion"
          :titulo="texto('config.titulo')"
          :descripcion="texto('config.descripcion')"
          icono="configuracion"
        />

        <div class="config-rejilla">
          <div class="config-formulario">
            <fieldset class="grupo panel pergamino grupo-personaje">
              <legend>{{ texto("config.personaje") }}</legend>
              <div class="niveles">
                <button
                  v-for="opcion in personajesDisponibles"
                  :key="opcion"
                  type="button"
                  class="tarjeta nivel"
                  :class="{ seleccionado: personaje === opcion }"
                  :aria-pressed="personaje === opcion"
                  aria-haspopup="dialog"
                  @click="abrirFicha({ tipo: 'personaje', id: opcion })"
                >
                  <img class="nivel-retrato" :src="retratoPersonaje(opcion)" alt="" width="144" height="144">
                  <span class="nivel-cabecera">
                    <strong>{{ nombrePersonaje(opcion) }}</strong>
                  </span>
                  <span class="nivel-descripcion">{{ descripcionPersonaje(opcion) }}</span>
                </button>
              </div>
            </fieldset>

            <fieldset class="grupo panel pergamino grupo-rival">
              <legend>{{ texto("config.nivel") }}</legend>
              <div class="niveles">
                <button
                  v-for="opcion in nivelesDisponibles"
                  :key="opcion"
                  type="button"
                  class="tarjeta nivel"
                  :class="{ seleccionado: nivel === opcion }"
                  :aria-pressed="nivel === opcion"
                  aria-haspopup="dialog"
                  @click="abrirFicha({ tipo: 'rival', id: opcion })"
                >
                  <img class="nivel-retrato" :src="retratoRival(opcion)" alt="" width="144" height="144">
                  <span class="nivel-cabecera">
                    <strong>{{ nombreRival(opcion) }}</strong>
                    <span class="nivel-nombre">{{ nombreNivel(opcion) }}</span>
                    <span class="nivel-puntos" aria-hidden="true">
                      <i
                        v-for="punto in 5"
                        :key="punto"
                        :class="{ encendido: punto <= nivelesDisponibles.indexOf(opcion) + 1 }"
                      />
                    </span>
                  </span>
                  <span class="nivel-descripcion">{{ descripcionNivel(opcion) }}</span>
                </button>
              </div>
            </fieldset>

            <fieldset class="grupo panel pergamino">
              <legend>{{ texto("config.modo") }}</legend>
              <div class="modos-config">
                <label v-for="opcion in modosDisponibles" :key="opcion.id" class="tarjeta modo-config">
                  <input v-model="modo" type="radio" name="modo" :value="opcion.id">
                  <span class="modo-config-etiqueta">
                    <Icono :nombre="opcion.icono" />
                    <span>{{ texto(opcion.nombre) }}</span>
                  </span>
                </label>
              </div>
              <p v-if="modo === 'mejor_de_tres'" class="nota">{{ texto("config.rondaSerie") }}</p>
            </fieldset>

            <div class="config-ajustes">
              <fieldset class="grupo panel pergamino">
                <legend>{{ texto("config.comienza") }}</legend>
                <div class="segmentado">
                  <button type="button" :aria-pressed="comienza === 'humano'" @click="comienza = 'humano'">
                    {{ texto("config.comienza.humano") }}
                  </button>
                  <button type="button" :aria-pressed="comienza === 'maquina'" @click="comienza = 'maquina'">
                    {{ texto("config.comienza.maquina") }}
                  </button>
                </div>
              </fieldset>

              <fieldset class="grupo panel pergamino">
                <legend>{{ texto("config.apariencia") }}</legend>
                <div class="segmentado">
                  <button type="button" :aria-pressed="apariencia === ''" @click="apariencia = ''">
                    {{ texto("config.apariencia.auto") }}
                  </button>
                  <button type="button" :aria-pressed="apariencia === 'light'" @click="apariencia = 'light'">
                    {{ texto("config.apariencia.claro") }}
                  </button>
                  <button type="button" :aria-pressed="apariencia === 'dark'" @click="apariencia = 'dark'">
                    {{ texto("config.apariencia.oscuro") }}
                  </button>
                </div>
              </fieldset>
            </div>

            <div class="grupo ajustes panel pergamino">
              <label class="interruptor">
                <input v-model="ayudasActivas" type="checkbox">
                <span class="interruptor-pista" aria-hidden="true" />
                <span class="interruptor-texto">
                  <span>{{ texto("config.ayudas") }}</span>
                  <small>{{ texto("config.ayudasDesc") }}</small>
                </span>
              </label>
              <label class="interruptor">
                <input v-model="sonidoActivo" type="checkbox">
                <span class="interruptor-pista" aria-hidden="true" />
                <span class="interruptor-texto">
                  <span>{{ texto("config.sonido") }}</span>
                  <small>{{ texto("config.sonidoDesc") }}</small>
                </span>
              </label>
            </div>
          </div>

          <aside class="config-previa panel pergamino" :aria-label="texto('config.previa')">
            <div class="previa-duelo">
              <div class="previa-personaje">
                <p class="etiqueta">{{ texto("config.personajeElegido") }}</p>
                <button
                  type="button"
                  class="previa-ficha"
                  :aria-label="texto('ficha.abrir', { personaje: nombrePersonaje(personaje) })"
                  aria-haspopup="dialog"
                  @click="abrirFicha({ tipo: 'personaje', id: personaje })"
                >
                  <img
                    class="previa-retrato"
                    :src="retratoPersonaje(personaje)"
                    :alt="texto('retrato.personaje', { personaje: nombrePersonaje(personaje) })"
                    width="144"
                    height="144"
                  >
                </button>
                <h2 class="previa-nombre">{{ nombrePersonaje(personaje) }}</h2>
                <p class="previa-desc">{{ descripcionPersonaje(personaje) }}</p>
              </div>
              <div class="previa-rival">
                <p class="etiqueta">{{ texto("config.rivalElegido") }}</p>
                <button
                  type="button"
                  class="previa-ficha"
                  :aria-label="texto('ficha.abrir', { personaje: nombreNivel(nivel) })"
                  aria-haspopup="dialog"
                  @click="abrirFicha({ tipo: 'rival', id: nivel })"
                >
                  <img
                    class="previa-retrato"
                    :src="retratoRival(nivel)"
                    :alt="texto('retrato.rival', { rival: nombreNivel(nivel) })"
                    width="144"
                    height="144"
                  >
                </button>
                <h2 class="previa-nombre previa-rival-nombre">{{ nombreNivel(nivel) }}</h2>
                <p class="previa-desc previa-rival-desc">{{ descripcionNivel(nivel) }}</p>
              </div>
            </div>
            <div class="tablero-previa">
              <TableroConnect
                :tablero="tableroPrevia"
                :turno="1"
                :linea="null"
                :ultima="null"
                deshabilitado
                :animar="false"
              />
            </div>
            <p class="resumen">{{ resumenConfiguracion }}</p>
            <button class="boton primario ancho" type="button" @click="empezarPartida">
              <Icono nombre="jugar" />
              {{ texto("config.empezar") }}
            </button>
          </aside>
        </div>
      </section>

      <!-- Juego -->
      <section
        v-else-if="vista === 'juego' && partida"
        class="vista juego escena escena-juego"
        aria-labelledby="titulo-juego"
      >
        <header class="juego-cabecera" :inert="!!modal">
          <div class="juego-titulo-bloque">
            <h1 id="titulo-juego" class="juego-titulo">{{ texto("juego.duelo") }}</h1>
          </div>
          <div class="juego-datos">
            <span class="chip">{{ nombreModo(partida.modo) }}</span>
            <span class="chip nivel-chip">{{ nombreNivel(partida.nivel) }}</span>
            <span v-if="serie" class="chip serie">{{ textoSerie }}</span>
          </div>
          <button
            class="boton-icono destructivo"
            type="button"
            :aria-label="texto('juego.abandonar')"
            @click="abandonar"
          >
            <Icono nombre="cerrar" />
          </button>
        </header>

        <div class="arena" :inert="!!modal">
          <aside class="panel pergamino panel-jugador humano">
            <span class="etiqueta">{{ texto("juego.desafiante") }}</span>
            <button
              type="button"
              class="retrato-marco retrato-marco-medallon retrato-ficha"
              :aria-label="texto('ficha.abrir', { personaje: nombrePersonaje(personaje) })"
              aria-haspopup="dialog"
              @click="abrirFicha({ tipo: 'personaje', id: personaje })"
            >
              <img
                class="retrato retrato-medallon"
                :src="medallonPersonaje(personaje)"
                :alt="texto('retrato.personaje', { personaje: nombrePersonaje(personaje) })"
                width="448"
                height="448"
              >
            </button>
            <h2 class="jugador-nombre">{{ nombrePersonaje(personaje) }}</h2>
            <p class="jugador-descripcion">{{ descripcionPersonaje(personaje) }}</p>
            <p class="jugador-fichas">
              <span class="ficha-muestra humano" aria-hidden="true" />{{ texto("juego.fichasHumano") }}
            </p>
            <hr class="separador">
            <dl class="jugador-datos">
              <div>
                <dt>{{ texto("juego.tiempo") }}</dt>
                <dd>{{ formatearDuracion(ahoraMs - inicioMs) }}</dd>
              </div>
              <div>
                <dt>{{ texto("juego.movimientos") }}</dt>
                <dd>{{ partida.movimientos.length }}</dd>
              </div>
              <div>
                <dt>{{ texto("progreso.mejorRacha") }}</dt>
                <dd>{{ estadisticas.mejorRacha }}</dd>
              </div>
            </dl>
          </aside>

          <div class="mesa-juego">
            <p class="estado" :class="{ pensando }">{{ estadoTexto }}</p>
            <div class="mesa-marco">
              <div class="tablero-juego">
                <TableroConnect
                  :tablero="partida.tablero"
                  :turno="partida.turno"
                  :linea="partida.linea"
                  :ultima="ultimoMovimiento"
                  :deshabilitado="!puedeJugar"
                  :animar="animando"
                  @jugar="jugarColumna"
                />
              </div>
              <div v-if="celebracionVictoria" class="celebracion-victoria" aria-hidden="true">
                <p class="cartel-victoria">{{ texto("resultado.victoria.titulo") }}</p>
                <i
                  v-for="(particula, indice) in particulasVictoria"
                  :key="indice"
                  class="particula"
                  :style="particula"
                  aria-hidden="true"
                />
              </div>
            </div>
          </div>

          <div class="mesa-mensajes" role="status">
            <p v-for="aviso in avisos" :key="aviso.tipo" class="aviso" :class="`aviso-${aviso.tipo}`">
              {{ aviso.texto }}
            </p>
            <p v-if="mensajeAyuda" class="aviso aviso-sugerencia mensaje-ayuda">
              <Icono nombre="pista" class="aviso-icono" />
              <span>{{ mensajeAyuda }}</span>
            </p>
          </div>

          <aside class="panel pergamino panel-jugador rival">
            <span class="etiqueta">{{ nombreRival(partida.nivel) }}</span>
            <button
              type="button"
              class="retrato-marco retrato-marco-medallon retrato-ficha"
              :aria-label="texto('ficha.abrir', { personaje: nombreRival(partida.nivel) })"
              aria-haspopup="dialog"
              @click="abrirFicha({ tipo: 'rival', id: partida.nivel })"
            >
              <img
                class="retrato retrato-medallon"
                :src="medallonRival(partida.nivel)"
                :alt="texto('retrato.rival', { rival: nombreNivel(partida.nivel) })"
                width="448"
                height="448"
              >
            </button>
            <h2 class="jugador-nombre">{{ nombreNivel(partida.nivel) }}</h2>
            <p class="jugador-descripcion">{{ descripcionNivel(partida.nivel) }}</p>
            <p class="jugador-fichas">
              <span class="ficha-muestra maquina" aria-hidden="true" />{{ texto("juego.fichasMaquina") }}
            </p>
            <hr class="separador">
            <h3 class="acciones-titulo">{{ texto("juego.acciones") }}</h3>
            <div class="juego-acciones">
              <button
                v-if="ayudasActivas"
                class="boton secundario"
                type="button"
                :disabled="!puedeJugar"
                @click="pedirSugerencia"
              >
                <Icono nombre="pista" />
                {{ texto("juego.sugerir") }}
              </button>
              <button
                v-if="partida.modo === 'entrenamiento'"
                class="boton secundario"
                type="button"
                :disabled="!deshacerDisponible || pensando"
                @click="deshacer"
              >
                <Icono nombre="deshacer" />
                {{ texto("juego.desahacer") }}
              </button>
              <button ref="nueva" class="boton secundario" type="button" @click="nuevaPartida">
                <Icono nombre="reiniciar" />
                {{ texto("juego.nuevaPartida") }}
              </button>
            </div>
          </aside>

          <VitrinaLogros
            class="vitrina-arena"
            :logros="logrosVista"
            :desbloqueados="logrosDesbloqueados"
            :resaltados="logrosResaltados"
            :subtitulo="texto('inicio.vitrinaSubtituloPersonaje', { personaje: nombrePersonaje(personaje) })"
            :inert="!!modal"
          />
        </div>

        <div v-if="logroActual" class="velo">
          <section
            ref="logro"
            class="dialogo desbloqueo panel pergamino"
            role="dialog"
            aria-modal="true"
            aria-labelledby="titulo-desbloqueo"
            tabindex="-1"
            @keydown.esc="cerrarLogro"
            @keydown.tab="atraparFocoModal"
          >
            <p class="dialogo-marca">{{ texto("marca.nombre") }} <span>· {{ texto("marca.lema") }}</span></p>
            <p class="desbloqueo-etiqueta">{{ texto("desbloqueo.etiqueta") }}</p>
            <div class="desbloqueo-figura">
              <span class="desbloqueo-halo" aria-hidden="true" />
              <img
                class="desbloqueo-medalla"
                :src="logroActualVista.imagen"
                alt=""
                aria-hidden="true"
                draggable="false"
                width="400"
                height="480"
              >
              <span
                class="desbloqueo-destello"
                :style="{ '--medalla': `url(${logroActualVista.imagen})` }"
                aria-hidden="true"
              />
            </div>
            <p class="desbloqueo-distincion">{{ texto("desbloqueo.distincion") }}</p>
            <h2 id="titulo-desbloqueo" class="desbloqueo-nombre">{{ logroActualVista.nombre }}</h2>
            <p class="desbloqueo-descripcion">{{ logroActualVista.descripcion }}</p>
            <div class="dialogo-acciones">
              <button class="boton primario" type="button" @click="cerrarLogro">
                {{ texto("desbloqueo.continuar") }}
              </button>
            </div>
          </section>
        </div>

        <div v-if="resultadoAbierto" class="velo">
          <section
            ref="resultado"
            class="dialogo resultado panel pergamino"
            role="dialog"
            aria-modal="true"
            aria-labelledby="titulo-resultado"
            tabindex="-1"
            @keydown.esc="cerrarResultado"
            @keydown.tab="atraparFocoModal"
          >
            <p class="dialogo-marca">{{ texto("marca.nombre") }} <span>· {{ texto("marca.lema") }}</span></p>
            <p class="etiqueta">{{ nombreNivel(partida.nivel) }} · {{ nombreModo(partida.modo) }}</p>
            <h2 id="titulo-resultado" :class="`resultado-${partida.estado}`">{{ tituloResultado }}</h2>
            <p class="resultado-texto">{{ textoResultado }}</p>
            <dl class="resultado-datos">
              <div>
                <dt>{{ texto("juego.movimientos") }}</dt>
                <dd>{{ partida.movimientos.length }}</dd>
              </div>
              <div>
                <dt>{{ texto("juego.tiempo") }}</dt>
                <dd>{{ formatearDuracion(duracionFinalMs) }}</dd>
              </div>
              <div>
                <dt>{{ texto("juego.ayudasUsadas") }}</dt>
                <dd>{{ partida.ayudas.sugerencias + partida.ayudas.deshaceres }}</dd>
              </div>
            </dl>
            <p v-if="serie" class="resultado-serie">{{ textoSerie }}</p>
            <p v-if="almacenLleno" class="resultado-texto">{{ texto("general.noGuardado") }}</p>
            <div class="dialogo-acciones">
              <button v-if="serieAbierta" class="boton primario" type="button" @click="siguienteRonda">
                {{ texto("juego.siguienteRonda") }}
              </button>
              <button v-else class="boton primario" type="button" @click="empezarPartida">
                {{ texto("juego.otraPartida") }}
              </button>
              <button
                class="boton secundario"
                type="button"
                @click="
                  cambiarVista('progreso');
                  cerrarResultado();
                "
              >
                {{ texto("juego.verProgreso") }}
              </button>
              <button class="boton fantasma" type="button" @click="cerrarResultado">
                {{ texto("general.cerrar") }}
              </button>
            </div>
          </section>
        </div>

        <div v-if="confirmacion" class="velo">
          <section
            class="dialogo confirmacion panel pergamino"
            role="dialog"
            aria-modal="true"
            aria-labelledby="titulo-confirmacion"
            tabindex="-1"
            @keydown.esc="cancelarNueva"
            @keydown.tab="atraparFocoModal"
          >
            <p class="dialogo-marca">{{ texto("marca.nombre") }} <span>· {{ texto("marca.lema") }}</span></p>
            <h2 id="titulo-confirmacion">{{ texto("juego.confirmarNueva") }}</h2>
            <div class="dialogo-acciones">
              <button class="boton destructivo" type="button" @click="confirmarNueva">
                {{ texto("juego.confirmarSi") }}
              </button>
              <button ref="confirmacion" class="boton secundario" type="button" @click="cancelarNueva">
                {{ texto("juego.confirmarNo") }}
              </button>
            </div>
          </section>
        </div>
      </section>

      <!-- Progreso -->
      <section
        v-else-if="vista === 'progreso'"
        class="vista progreso escena escena-clara"
        aria-labelledby="titulo-progreso"
      >
        <CabeceraSeccion
          id-titulo="titulo-progreso"
          :titulo="texto('progreso.titulo')"
          :descripcion="texto('progreso.descripcion')"
          icono="progreso"
        />

        <div v-if="historial.length === 0" class="vacio panel pergamino">
          <Icono nombre="progreso" />
          <h2>{{ texto("progreso.vacio") }}</h2>
          <p>{{ texto("progreso.vacioDesc") }}</p>
          <button class="boton primario" type="button" @click="jugarRapida">
            <Icono nombre="jugar" />
            {{ texto("progreso.jugar") }}
          </button>
        </div>

        <template v-else>
          <dl class="kpis">
            <div class="kpi">
              <dt>{{ texto("progreso.partidas") }}</dt>
              <dd>{{ estadisticas.partidas }}</dd>
            </div>
            <div class="kpi">
              <dt>{{ texto("progreso.victorias") }}</dt>
              <dd>{{ estadisticas.victorias }}</dd>
            </div>
            <div class="kpi">
              <dt>{{ texto("progreso.porcentaje") }}</dt>
              <dd>
                {{
                  estadisticas.porcentajeVictorias === null ? "—" : `${estadisticas.porcentajeVictorias} %`
                }}
              </dd>
            </div>
            <div class="kpi">
              <dt>{{ texto("progreso.mejorRacha") }}</dt>
              <dd>{{ estadisticas.mejorRacha }}</dd>
            </div>
            <div class="kpi">
              <dt>{{ texto("progreso.rachaActual") }}</dt>
              <dd>{{ estadisticas.rachaActual }}</dd>
            </div>
            <div v-if="estadisticas.duracionMedia !== null" class="kpi">
              <dt>{{ texto("progreso.duracionMedia") }}</dt>
              <dd>{{ formatearDuracion(estadisticas.duracionMedia.mediaMs) }}</dd>
            </div>
            <div class="kpi">
              <dt>{{ texto("progreso.conAyudas") }}</dt>
              <dd>{{ estadisticas.partidasConAyudas }}</dd>
            </div>
          </dl>

          <div class="progreso-rejilla">
            <article class="panel pergamino donut">
              <h2>{{ texto("progreso.donut") }}</h2>
              <ProgresoDonut
                :victorias="estadisticas.victorias"
                :derrotas="estadisticas.derrotas"
                :empates="estadisticas.empates"
                :etiqueta="texto('progreso.donut')"
              />
              <ul class="leyenda">
                <li>
                  <i class="muestra victorias" aria-hidden="true" />{{ texto("progreso.victorias") }} ·
                  {{ estadisticas.victorias }}
                </li>
                <li>
                  <i class="muestra derrotas" aria-hidden="true" />{{ texto("progreso.derrotas") }} ·
                  {{ estadisticas.derrotas }}
                </li>
                <li>
                  <i class="muestra empates" aria-hidden="true" />{{ texto("progreso.empates") }} ·
                  {{ estadisticas.empates }}
                </li>
              </ul>
            </article>

            <article class="panel pergamino linea">
              <h2>{{ texto("progreso.evolucion") }}</h2>
              <p class="panel-descripcion">{{ texto("progreso.evolucionDesc") }}</p>
              <ProgresoLinea :puntos="evolucion" :etiqueta="texto('progreso.evolucion')" />
            </article>

            <article class="panel pergamino dificultad">
              <h2>{{ texto("progreso.dificultad") }}</h2>
              <ProgresoBarras :items="barrasDificultad" />
            </article>

            <article class="panel pergamino actividad">
              <h2>{{ texto("progreso.actividad") }}</h2>
              <p class="panel-descripcion">{{ texto("progreso.actividadDesc") }}</p>
              <ProgresoActividad :dias="estadisticas.actividad" :etiqueta="texto('progreso.actividad')" />
            </article>

            <article class="panel pergamino logros">
              <h2>{{ texto("progreso.logros") }}</h2>
              <p class="panel-descripcion">
                {{
                  texto("progreso.logrosDescPersonaje", {
                    personaje: nombrePersonaje(personajeLogrosActivo),
                    n: logrosDesbloqueados,
                    total: logrosVista.length,
                  })
                }}
              </p>
              <fieldset class="segmentado logros-personajes" :aria-label="texto('progreso.logrosPersonaje')">
                <button
                  v-for="opcion in personajesLogros"
                  :key="opcion.id"
                  type="button"
                  :aria-pressed="personajeLogrosActivo === opcion.id"
                  @click="elegirPersonajeLogros(opcion.id)"
                >
                  {{ opcion.nombre }}
                </button>
              </fieldset>
              <div class="rejilla-logros">
                <MedallaLogro
                  v-for="logro in logrosVista"
                  :key="logro.id"
                  :nombre="logro.nombre"
                  :descripcion="logro.descripcion"
                  :desbloqueado="logro.desbloqueado"
                  :forma="logro.forma"
                  :progreso-texto="logro.progresoTexto"
                />
              </div>
            </article>

            <article class="panel pergamino historial">
              <h2>{{ texto("progreso.historial") }}</h2>
              <div class="historial-controles">
                <fieldset class="segmentado historial-filtro" :aria-label="texto('progreso.filtro')">
                  <button
                    v-for="opcion in filtrosHistorial"
                    :key="opcion.id"
                    type="button"
                    :aria-pressed="filtroHistorial === opcion.id"
                    @click="cambiarFiltroHistorial(opcion.id)"
                  >
                    {{ texto(opcion.clave) }}
                  </button>
                </fieldset>
                <nav
                  v-if="paginaHistorial.totalPaginas > 1"
                  class="historial-paginacion"
                  :aria-label="texto('progreso.paginacion')"
                >
                  <button
                    class="boton secundario"
                    type="button"
                    :disabled="paginaHistorial.pagina <= 1"
                    @click="irAPaginaHistorial(paginaHistorial.pagina - 1)"
                  >
                    {{ texto("progreso.anterior") }}
                  </button>
                  <p class="historial-pagina">
                    {{
                      texto("progreso.pagina", {
                        actual: paginaHistorial.pagina,
                        total: paginaHistorial.totalPaginas,
                      })
                    }}
                  </p>
                  <button
                    class="boton secundario"
                    type="button"
                    :disabled="paginaHistorial.pagina >= paginaHistorial.totalPaginas"
                    @click="irAPaginaHistorial(paginaHistorial.pagina + 1)"
                  >
                    {{ texto("progreso.siguiente") }}
                  </button>
                </nav>
              </div>
              <div v-if="paginaHistorial.registros.length > 0" class="historial-cabecera">
                <span>{{ texto("progreso.columna.resultado") }}</span>
                <span>{{ texto("progreso.columna.nivel") }}</span>
                <span>{{ texto("progreso.columna.modo") }}</span>
                <span>{{ texto("progreso.columna.fecha") }}</span>
                <span>{{ texto("progreso.columna.duracion") }}</span>
                <span>{{ texto("progreso.columna.movimientos") }}</span>
              </div>
              <ul v-if="paginaHistorial.registros.length > 0" class="historial-lista">
                <li
                  v-for="(registro, indice) in paginaHistorial.registros"
                  :key="indice"
                  class="historial-fila"
                >
                  <span class="resultado-chip" :class="`chip-${registro.resultado}`">
                    {{
                      registro.resultado === "victoria"
                        ? texto("progreso.victorias")
                        : registro.resultado === "derrota"
                          ? texto("progreso.derrotas")
                          : texto("progreso.empates")
                    }}
                  </span>
                  <span class="historial-nivel">{{ nombreNivel(registro.nivel) }}</span>
                  <span class="historial-modo">{{ nombreModo(registro.modo) }}</span>
                  <span class="historial-fecha">{{ formatearFecha(registro.fecha) }}</span>
                  <span class="historial-duracion" :data-etiqueta="texto('progreso.columna.duracion')">
                    {{ formatearDuracion(registro.duracionMs) }}
                  </span>
                  <span class="historial-movimientos" :data-etiqueta="texto('progreso.columna.movimientos')">
                    {{ registro.movimientos }}
                  </span>
                </li>
              </ul>
              <p v-else class="historial-vacio">{{ texto("progreso.filtroVacio") }}</p>
            </article>
          </div>
        </template>
      </section>
    </main>

    <FichaPersonaje
      v-if="fichaAbierta"
      :ficha="fichaAbierta"
      :puede-elegir="puedeElegirFicha"
      @cerrar="cerrarFicha"
      @elegir="elegirFicha"
      @navegar="navegarFicha"
    />

    <div class="separador-pie" aria-hidden="true">
      <img src="/art/separador.svg" alt="">
    </div>
    <footer class="pie" :inert="modal || fichaAbierta ? true : undefined">
      <img
        class="pie-arte"
        src="/art/footer-original.webp"
        alt=""
        width="1600"
        height="533"
        loading="lazy"
        decoding="async"
        aria-hidden="true"
        draggable="false"
      >
      <div class="pie-leyenda">
        <span class="pie-ornamento" aria-hidden="true" />
        <span class="pie-marca">{{ texto("marca.nombre") }} <em>{{ texto("marca.sufijo") }}</em></span>
        <span class="pie-lema">{{ texto("marca.lema") }}</span>
      </div>
    </footer>

    <p class="sr-only" aria-live="polite" aria-atomic="true">{{ anuncio }}</p>
  </div>
</template>

<style scoped>
.aplicacion {
  --ui-oro: var(--c4-acento-3);
  --ui-borde-oro: color-mix(in srgb, var(--c4-acento-3) 62%, var(--c4-borde));
  --ui-petroleo: color-mix(in srgb, var(--c4-acento) 34%, #102b2d);
  --ui-petroleo-2: color-mix(in srgb, var(--c4-acento) 18%, #0a1f21);
  --ui-crema: #f9edce;
  --ui-crema-tenue: #e6d6ae;
  --ui-burdeos: var(--c4-burdeos-medio);
  --ui-sombra-placa: 0 1px 0 rgba(255, 246, 218, 0.5), 0 2px 5px rgba(28, 16, 8, 0.35);
  --ui-sombra-esmalte:
    inset 0 1px 0 rgba(255, 248, 224, 0.38), inset 0 0 0 1px rgba(230, 201, 135, 0.26),
    inset 0 -8px 12px rgba(4, 20, 19, 0.42), 0 2px 0 #4b3118, 0 5px 10px rgba(13, 8, 6, 0.42);
  --ui-sombra-burdeos:
    inset 0 1px 0 rgba(255, 226, 205, 0.3), inset 0 0 0 1px rgba(230, 201, 135, 0.24),
    inset 0 -8px 12px rgba(28, 5, 5, 0.44), 0 2px 0 #4a2b18, 0 5px 10px rgba(13, 8, 6, 0.42);
  position: relative;
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  isolation: isolate;
  color: var(--c4-texto);
  font-family: var(--c4-fuente);
}

.ambiente {
  position: absolute;
  inset: 0;
  z-index: -1;
  pointer-events: none;
  background:
    radial-gradient(ellipse at 50% 380px, color-mix(in srgb, var(--c4-luz) 21%, transparent), transparent 58%),
    radial-gradient(
      60rem 38rem at 10% -6%,
      color-mix(in srgb, var(--c4-acento) 15%, transparent),
      transparent 70%
    ),
    radial-gradient(
      48rem 32rem at 92% 0%,
      color-mix(in srgb, var(--c4-acento-3) 16%, transparent),
      transparent 70%
    ),
    radial-gradient(
      42rem 30rem at 55% 108%,
      color-mix(in srgb, var(--c4-acento-2) 8%, transparent),
      transparent 72%
    ),
    linear-gradient(180deg, var(--c4-fondo), var(--c4-fondo-2));
}
.ambiente::after {
  content: "";
  position: absolute;
  inset: 0;
  background-image: var(--c4-grano);
  opacity: 0.38;
  mix-blend-mode: overlay;
}

.salto-contenido {
  position: fixed;
  top: 8px;
  left: 8px;
  z-index: 60;
  padding: 8px 14px;
  background: var(--c4-acento);
  color: var(--c4-acento-tinta);
  border-radius: var(--c4-radio-m);
  font-weight: 700;
  text-decoration: none;
  clip-path: inset(100%);
}
.salto-contenido:focus-visible {
  clip-path: none;
}

/* --- Cabecera panorámica y navegación petróleo/oro --- */
.cabecera {
  --ui-oro: #d9b46a;
  --ui-borde-oro: #b88d4c;
  position: relative;
  z-index: 20;
  border-bottom: 1px solid var(--ui-oro);
  box-shadow: 0 1px 0 color-mix(in srgb, #000 28%, transparent);
  background: var(--c4-fondo-2);
}
.marca {
  position: relative;
  display: block;
  width: 100%;
  padding: 0;
  border: 0;
  overflow: hidden;
  cursor: pointer;
  background: linear-gradient(180deg, var(--c4-superficie-2), var(--c4-superficie));
  font: inherit;
}
.marca-sky {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center 46%;
  filter: var(--c4-cielo);
}
.marca::after {
  content: "";
  position: absolute;
  inset: 0;
  pointer-events: none;
  background:
    radial-gradient(ellipse at 50% 0%, color-mix(in srgb, #f8d490 24%, transparent), transparent 68%),
    linear-gradient(
      180deg,
      color-mix(in srgb, var(--c4-fondo) 6%, transparent),
      transparent 45%,
      color-mix(in srgb, var(--c4-fondo) 20%, transparent)
    ),
    radial-gradient(
      ellipse 54% 76% at 50% 52%,
      color-mix(in srgb, var(--c4-fondo) 30%, transparent),
      transparent 72%
    );
}
.marca-cartela {
  position: relative;
  z-index: 1;
  display: grid;
  place-items: center;
  width: min(430px, 70vw, 36vh);
  aspect-ratio: 442 / 236;
  margin: 0 auto;
  padding-block: clamp(0.5rem, 1vw, 0.85rem);
}
.marca-imagen {
  width: 100%;
  height: 100%;
  /* La cartela de CONNECT IV es más ancha que la de Jade VI: fijar la proporción de la referencia conserva la altura. */
  aspect-ratio: 442 / 236;
  transform: scale(1.06);
  object-fit: contain;
  pointer-events: none;
  filter: drop-shadow(0 6px 14px color-mix(in srgb, #000 42%, transparent));
  transition: filter var(--c4-dur-micro) var(--c4-curva);
}
.marca:hover .marca-imagen,
.marca:focus-visible .marca-imagen {
  filter: drop-shadow(0 8px 18px color-mix(in srgb, #000 48%, transparent)) brightness(1.04);
}
.marca:focus-visible {
  outline: 3px solid var(--c4-foco);
  outline-offset: -3px;
}

.cabecera-barra {
  position: relative;
  z-index: 2;
  overflow: hidden;
  /* Mismo tono medio que los botones de acciones de la cabecera. */
  background-color: #1b4a46;
  background-image: var(--c4-cuero-imagen);
  background-repeat: repeat;
  background-size: var(--c4-cuero-tamano);
  background-blend-mode: var(--c4-cuero-mezcla);
  border-top: 2px solid var(--ui-oro);
  box-shadow:
    inset 0 1px 0 color-mix(in srgb, #fff 12%, transparent),
    inset 0 -1px 0 color-mix(in srgb, #000 35%, transparent);
}
.cabecera-barra-interior {
  position: relative;
  z-index: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  width: min(100% - 2rem, 1180px);
  min-height: 54px;
  margin-inline: auto;
  padding-block: 5px;
}
.navegacion {
  display: flex;
  justify-content: center;
  max-width: 100%;
  padding: 3px;
  background:
    linear-gradient(180deg, color-mix(in srgb, #fff 7%, transparent), transparent 46%),
    color-mix(in srgb, #000 26%, transparent);
  border: 1px solid color-mix(in srgb, var(--ui-oro) 62%, transparent);
  border-radius: var(--c4-radio-m);
  box-shadow:
    inset 0 0 0 1px color-mix(in srgb, #000 35%, transparent),
    inset 0 1px 0 color-mix(in srgb, #fff 12%, transparent);
}
.navegacion-interior {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 4px;
  overflow: visible;
}
.nav-boton {
  position: relative;
  display: inline-flex;
  flex: 0 0 auto;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  min-height: 44px;
  padding: 0.35rem clamp(0.65rem, 1.4vw, 1.25rem);
  background: linear-gradient(180deg, rgba(255, 246, 218, 0.08), rgba(0, 0, 0, 0.12)), transparent;
  border: 1px solid transparent;
  border-radius: var(--c4-radio-s);
  color: var(--ui-crema-tenue);
  font: inherit;
  font-size: 0.95rem;
  font-weight: 700;
  line-height: 1.2;
  white-space: nowrap;
  cursor: pointer;
  text-shadow: 0 1px 0 color-mix(in srgb, #000 45%, transparent);
  transition:
    transform var(--c4-dur-micro) var(--c4-curva),
    color var(--c4-dur-micro) var(--c4-curva),
    background var(--c4-dur-micro) var(--c4-curva),
    border-color var(--c4-dur-micro) var(--c4-curva),
    box-shadow var(--c4-dur-micro) var(--c4-curva);
}
.nav-boton .icono {
  width: 24px;
  height: 24px;
}
.nav-boton:hover {
  color: var(--ui-crema);
  background: linear-gradient(180deg, rgba(255, 246, 218, 0.16), rgba(0, 0, 0, 0.08)), transparent;
  border-color: color-mix(in srgb, var(--ui-oro) 58%, transparent);
  transform: translateY(-1px);
  box-shadow: inset 0 1px 0 rgba(255, 246, 218, 0.16);
}
.nav-boton:active {
  transform: translateY(1px);
  box-shadow:
    inset 0 2px 4px rgba(0, 0, 0, 0.45),
    inset 0 1px 0 rgba(255, 246, 218, 0.12);
}
.nav-boton.activa {
  color: #fff8e6;
  background:
    radial-gradient(110% 80% at 50% 0%, rgba(255, 255, 255, 0.24), transparent 58%),
    linear-gradient(180deg, #3a8074 0%, #235f59 42%, #123d3a 100%);
  border-color: #d9b46a;
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.34),
    inset 0 0 0 1px rgba(230, 201, 135, 0.22),
    inset 0 0 14px rgba(255, 226, 160, 0.16),
    inset 0 -8px 12px rgba(0, 0, 0, 0.28),
    0 2px 0 #0a2423,
    0 4px 10px rgba(0, 0, 0, 0.38);
  text-shadow: 0 1px 1px rgba(0, 0, 0, 0.5);
}
.nav-boton.activa:active {
  transform: translateY(1px);
  box-shadow:
    inset 0 2px 4px rgba(0, 0, 0, 0.45),
    inset 0 1px 0 rgba(255, 246, 218, 0.16);
}
.nav-boton:focus-visible {
  outline: 2px solid #f4d58c;
  outline-offset: 2px;
}

.acciones-cabecera {
  position: absolute;
  right: 0;
  display: flex;
  align-items: center;
  gap: 6px;
}

.aplicacion .boton-icono {
  display: inline-grid;
  place-items: center;
  width: 42px;
  height: 42px;
  background:
    radial-gradient(circle at 35% 24%, color-mix(in srgb, #fff 16%, transparent), transparent 62%),
    linear-gradient(180deg, #f8e4b2 0%, #d6b06b 52%, #a77b3c 100%);
  border: 1px solid color-mix(in srgb, var(--ui-borde-oro) 70%, #4a2d12);
  border-radius: var(--c4-radio-m);
  color: #2f1d0d;
  cursor: pointer;
  box-shadow:
    inset 0 0 0 1px rgba(255, 250, 235, 0.58),
    inset 0 0 0 2px rgba(176, 138, 74, 0.45),
    inset 0 1px 0 rgba(255, 255, 255, 0.65),
    0 2px 4px rgba(20, 10, 4, 0.35);
  transition:
    transform var(--c4-dur-micro) var(--c4-curva),
    filter var(--c4-dur-micro) var(--c4-curva),
    box-shadow var(--c4-dur-micro) var(--c4-curva);
}
.aplicacion .boton-icono:hover {
  filter: brightness(1.08);
  transform: translateY(-1px);
  box-shadow:
    inset 0 0 0 1px rgba(255, 250, 235, 0.62),
    inset 0 0 0 2px rgba(30, 91, 84, 0.48),
    inset 0 1px 0 rgba(255, 255, 255, 0.7),
    0 3px 7px rgba(20, 10, 4, 0.42);
}
.aplicacion .boton-icono:active {
  transform: translateY(1px);
  box-shadow:
    inset 0 2px 4px rgba(20, 10, 4, 0.5),
    inset 0 0 0 1px rgba(255, 250, 235, 0.45),
    0 1px 1px rgba(20, 10, 4, 0.3);
}
.aplicacion .boton-icono .icono {
  width: 22px;
  height: 22px;
}
.acciones-cabecera .boton-icono {
  width: 44px;
  height: 44px;
  background:
    radial-gradient(circle at 35% 24%, color-mix(in srgb, #fff 18%, transparent), transparent 62%),
    linear-gradient(180deg, #2f6a61 0%, #1b4a46 52%, #0c2b2a 100%);
  border-color: color-mix(in srgb, var(--ui-oro) 75%, #4a2d12);
  color: var(--ui-crema);
  box-shadow:
    inset 0 0 0 1px #173f3c,
    inset 0 0 0 2px rgba(217, 180, 106, 0.34),
    inset 0 1px 0 rgba(255, 255, 255, 0.18),
    0 2px 4px color-mix(in srgb, #000 30%, transparent);
}
.acciones-cabecera .boton-icono:hover {
  background:
    radial-gradient(circle at 35% 24%, color-mix(in srgb, #fff 22%, transparent), transparent 62%),
    linear-gradient(180deg, #3b8176 0%, #235f59 52%, #103735 100%);
  border-color: var(--ui-oro);
  color: #fff7df;
}
.acciones-cabecera .boton-icono .icono {
  width: 24px;
  height: 24px;
}

/* --- Contenido y paneles --- */
.contenido {
  flex: 1;
  width: 100%;
  margin-inline: auto;
  padding: 0;
}
.contenido:has(.juego) {
  padding-block: 0;
}

/* Escenas ilustradas a todo el ancho, sin blur ni fondos fijos. */
.escena {
  position: relative;
  isolation: isolate;
  padding-inline: max(clamp(14px, 3vw, 30px), calc((100% - 1180px) / 2));
}
.escena::before {
  content: "";
  position: absolute;
  inset: 0;
  z-index: -1;
  pointer-events: none;
  background-position: center;
  background-size: cover;
  background-repeat: no-repeat;
  -webkit-mask-image: linear-gradient(180deg, #000 0%, #000 78%, transparent 100%);
  mask-image: linear-gradient(180deg, #000 0%, #000 78%, transparent 100%);
}
.escena-inicio {
  position: relative;
  margin-bottom: clamp(22px, 3vw, 34px);
  padding-block: 0;
}
.escena-inicio::before {
  inset: 0 0 auto 0;
  height: 100%;
  max-height: none;
  background-image: var(--c4-escena-inicio);
  background-position: center 32%;
  -webkit-mask-image: linear-gradient(180deg, #000 0%, #000 76%, transparent 100%);
  mask-image: linear-gradient(180deg, #000 0%, #000 76%, transparent 100%);
}
.escena-inicio::after {
  content: "";
  position: absolute;
  inset: 0;
  z-index: 0;
  pointer-events: none;
  background: linear-gradient(
    90deg,
    rgba(7, 18, 17, 0.95) 0%,
    rgba(7, 18, 17, 0.9) 16%,
    rgba(7, 18, 17, 0.74) 30%,
    rgba(7, 18, 17, 0.38) 44%,
    rgba(7, 18, 17, 0.12) 52%,
    transparent 62%
  );
  -webkit-mask-image: linear-gradient(180deg, #000 0%, #000 74%, transparent 100%);
  mask-image: linear-gradient(180deg, #000 0%, #000 74%, transparent 100%);
}
.vista:has(.velo) {
  z-index: 70;
}
.escena-juego {
  padding-block: clamp(10px, 1.6vw, 18px) clamp(34px, 4.5vw, 56px);
  min-height: 100svh;
}
.escena-juego::before {
  inset: 0 0 auto 0;
  height: 100%;
  max-height: 100svh;
  background-image: var(--c4-escena-juego);
  -webkit-mask-image: linear-gradient(180deg, #000 0%, #000 82%, transparent 100%);
  mask-image: linear-gradient(180deg, #000 0%, #000 82%, transparent 100%);
}
.escena-clara {
  padding-block: clamp(14px, 2.4vw, 30px) 36px;
}
.escena-clara::before {
  inset: 0 0 auto 0;
  height: 100%;
  max-height: 100svh;
  background-image: var(--c4-escena-clara);
}
.inicio-seccion {
  padding-inline: max(clamp(14px, 3vw, 30px), calc((100% - 1180px) / 2));
}
.vista.inicio {
  padding-bottom: 36px;
}
.vista:not(.juego),
.arena {
  animation: vista-entrar var(--c4-dur-entrada) var(--c4-curva) backwards;
}
@keyframes vista-entrar {
  from {
    opacity: 0;
    transform: translateY(6px);
  }
  to {
    opacity: 1;
    transform: none;
  }
}
/* Aparición progresiva al montar la vista: una sola vez y sin bucles. */
.aplicacion .panel:not(.dialogo),
.tarjeta,
.kpi,
.rejilla-logros > *,
.protagonista,
.inicio-tratado {
  animation: aparicion var(--c4-dur-panel) var(--c4-curva) backwards;
}
.rejilla-modos > :nth-child(2),
.niveles > :nth-child(2),
.modos-config > :nth-child(2),
.protagonistas-lista > :nth-child(2),
.inicio-tratados > :nth-child(2),
.kpis > :nth-child(2),
.progreso-rejilla > :nth-child(2),
.rejilla-logros > :nth-child(2),
.config-formulario > :nth-child(2) {
  animation-delay: 35ms;
}
.rejilla-modos > :nth-child(3),
.niveles > :nth-child(3),
.modos-config > :nth-child(3),
.protagonistas-lista > :nth-child(3),
.inicio-tratados > :nth-child(3),
.kpis > :nth-child(3),
.progreso-rejilla > :nth-child(3),
.rejilla-logros > :nth-child(3),
.config-formulario > :nth-child(3) {
  animation-delay: 70ms;
}
.rejilla-modos > :nth-child(4),
.niveles > :nth-child(4),
.modos-config > :nth-child(4),
.protagonistas-lista > :nth-child(4),
.inicio-tratados > :nth-child(4),
.kpis > :nth-child(4),
.progreso-rejilla > :nth-child(4),
.rejilla-logros > :nth-child(4),
.config-formulario > :nth-child(4) {
  animation-delay: 105ms;
}
.rejilla-modos > :nth-child(5),
.niveles > :nth-child(5),
.modos-config > :nth-child(5),
.protagonistas-lista > :nth-child(5),
.kpis > :nth-child(5),
.progreso-rejilla > :nth-child(5),
.rejilla-logros > :nth-child(5),
.config-formulario > :nth-child(5) {
  animation-delay: 140ms;
}
.rejilla-modos > :nth-child(n + 6),
.niveles > :nth-child(n + 6),
.modos-config > :nth-child(n + 6),
.protagonistas-lista > :nth-child(n + 6),
.inicio-tratados > :nth-child(n + 6),
.kpis > :nth-child(n + 6),
.progreso-rejilla > :nth-child(n + 6),
.rejilla-logros > :nth-child(n + 6),
.config-formulario > :nth-child(n + 6) {
  animation-delay: 175ms;
}
@keyframes aparicion {
  from {
    opacity: 0;
    transform: translateY(8px);
  }
  to {
    opacity: 1;
    transform: none;
  }
}

.etiqueta {
  margin: 0 0 9px;
  color: var(--c4-acento);
  font-family: var(--c4-fuente-titulo);
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.14em;
  line-height: 1.4;
  text-transform: uppercase;
}

.aplicacion h1,
.aplicacion h2,
.aplicacion h3 {
  margin: 0;
  font-family: var(--c4-fuente-titulo);
  line-height: 1.2;
}
.aplicacion h1 {
  font-size: clamp(32px, 4.2vw, 50px);
  font-weight: 700;
  letter-spacing: 0.01em;
}
.aplicacion h2 {
  font-size: clamp(21px, 2.4vw, 28px);
  font-weight: 700;
}
.aplicacion h3 {
  font-size: 18px;
  font-weight: 700;
}

.aplicacion .panel {
  position: relative;
  min-width: 0;
  padding: clamp(18px, 2vw, 26px);
  background:
    var(--c4-grano),
    radial-gradient(
      ellipse at top left,
      color-mix(in srgb, var(--c4-acento-3) 12%, transparent),
      transparent 58%
    ),
    linear-gradient(
      170deg,
      var(--c4-superficie),
      color-mix(in srgb, var(--c4-superficie-2) 78%, var(--c4-superficie))
    );
  background-blend-mode: soft-light, normal, normal;
  border: 1px solid color-mix(in srgb, var(--c4-acento-3) 45%, var(--c4-borde));
  border-radius: var(--c4-radio-l);
  box-shadow:
    var(--c4-sombra-suave),
    inset 0 0 0 1px color-mix(in srgb, #fff 6%, transparent);
}
.aplicacion .pergamino {
  --c4-texto: var(--c4-papel-tinta);
  --c4-texto-suave: var(--c4-papel-tinta-suave);
  --c4-texto-tenue: var(--c4-papel-tinta-tenue);
  --c4-superficie: var(--c4-papel-1);
  --c4-superficie-2: var(--c4-papel-2);
  --c4-superficie-3: var(--c4-papel-3);
  --c4-borde: var(--c4-papel-borde-control);
  --c4-borde-fuerte: var(--c4-papel-borde-fuerte);
  --c4-acento: var(--c4-papel-acento);
  --c4-acento-tinta: var(--c4-papel-acento-tinta);
  --c4-acento-2: var(--c4-papel-acento-2);
  --c4-acento-3: var(--c4-papel-acento-3);
  --c4-foco: var(--c4-papel-foco);
  --c4-victoria: var(--c4-papel-victoria);
  --c4-peligro: var(--c4-papel-peligro);
  --ui-oro: var(--c4-papel-oro);
  --ui-borde-oro: var(--c4-papel-borde);
  color: var(--c4-texto);
  background:
    var(--c4-grano), radial-gradient(ellipse at 16% 0%, var(--c4-papel-brillo), transparent 56%),
    radial-gradient(ellipse at 100% 100%, var(--c4-papel-sombra), transparent 62%),
    linear-gradient(
      170deg,
      var(--c4-papel-grad-1) 0%,
      var(--c4-papel-grad-2) 56%,
      var(--c4-papel-grad-3) 100%
    );
  background-blend-mode: soft-light, normal, normal, normal;
  border: 1px solid var(--c4-papel-borde);
  border-radius: var(--c4-radio-l);
  box-shadow:
    inset 0 0 0 1px color-mix(in srgb, var(--c4-papel-brillo) 61%, transparent),
    inset 0 0 0 3px var(--c4-papel-1),
    inset 0 0 0 4px var(--c4-papel-filete),
    inset 0 0 34px var(--c4-papel-sombra-interior),
    var(--c4-papel-sombra-exterior);
}
.aplicacion .pergamino::before,
.aplicacion .pergamino::after {
  content: "";
  position: absolute;
  width: 24px;
  height: 24px;
  background: url("/art/esquina.svg") center / contain no-repeat;
  pointer-events: none;
  opacity: 0.68;
  filter: drop-shadow(0 1px 1px rgba(58, 34, 18, 0.32));
}
.aplicacion .pergamino::before {
  top: 5px;
  left: 5px;
}
.aplicacion .pergamino::after {
  right: 5px;
  bottom: 5px;
  transform: rotate(180deg);
}
.aplicacion .pergamino > * {
  position: relative;
  z-index: 1;
}
/* Paneles principales: filete doble fino, esquinas mayores y filigrana central. */
.aplicacion .hero.panel,
.aplicacion .pergamino.config-previa,
.aplicacion .pergamino.dialogo,
.aplicacion .pergamino.logros {
  background:
    url("/art/filigrana.svg") top 9px center / min(180px, 42%) auto no-repeat,
    url("/art/filigrana.svg") bottom 7px center / min(180px, 42%) auto no-repeat,
    var(--c4-grano),
    radial-gradient(ellipse at 16% 0%, var(--c4-papel-brillo-alto), transparent 56%),
    radial-gradient(ellipse at 100% 100%, var(--c4-papel-sombra-alta), transparent 62%),
    linear-gradient(
      170deg,
      var(--c4-papel-grad-1) 0%,
      var(--c4-papel-grad-2) 56%,
      var(--c4-papel-grad-3) 100%
    );
  background-blend-mode: normal, normal, soft-light, normal, normal, normal;
  box-shadow:
    inset 0 0 0 1px color-mix(in srgb, var(--c4-papel-brillo-alto) 63%, transparent),
    inset 0 0 0 4px var(--c4-papel-1),
    inset 0 0 0 5px var(--c4-papel-filete),
    inset 0 0 36px var(--c4-papel-sombra-interior),
    var(--c4-papel-sombra-exterior);
}
.aplicacion .hero.panel::before,
.aplicacion .hero.panel::after,
.aplicacion .pergamino.config-previa::before,
.aplicacion .pergamino.config-previa::after,
.aplicacion .pergamino.dialogo::before,
.aplicacion .pergamino.dialogo::after,
.aplicacion .pergamino.logros::before,
.aplicacion .pergamino.logros::after {
  width: 30px;
  height: 30px;
  opacity: 0.78;
}
.aplicacion .pergamino.config-previa,
.aplicacion .pergamino.dialogo,
.aplicacion .pergamino.logros {
  padding: clamp(22px, 2.3vw, 28px);
}
.aplicacion .pergamino.panel-jugador::before,
.aplicacion .pergamino.panel-jugador::after {
  width: 22px;
  height: 22px;
  opacity: 0.8;
}

.aplicacion .boton {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  min-height: 44px;
  padding: 10px 19px;
  border: 1px solid transparent;
  border-radius: var(--c4-radio-m);
  font: inherit;
  font-size: 15px;
  font-weight: 700;
  letter-spacing: 0.01em;
  cursor: pointer;
  transition:
    transform var(--c4-dur-micro) var(--c4-curva),
    background var(--c4-dur-micro) var(--c4-curva),
    border-color var(--c4-dur-micro) var(--c4-curva),
    color var(--c4-dur-micro) var(--c4-curva),
    box-shadow var(--c4-dur-micro) var(--c4-curva),
    filter var(--c4-dur-micro) var(--c4-curva);
}
.aplicacion .boton .icono {
  width: 22px;
  height: 22px;
}
.aplicacion .boton.primario .icono,
.aplicacion .boton.destructivo .icono {
  color: var(--c4-laton-claro);
}
.aplicacion .boton.secundario .icono {
  color: var(--c4-papel-acento);
  filter: drop-shadow(0 1px 1px rgba(40, 24, 12, 0.24));
}
.aplicacion .boton:active:not(:disabled) {
  transform: translateY(1px);
  box-shadow:
    inset 0 2px 4px rgba(28, 16, 8, 0.38),
    inset 0 1px 0 rgba(255, 248, 224, 0.28);
}
.aplicacion .boton:focus-visible {
  outline: 2px solid var(--c4-foco);
  outline-offset: 3px;
}
.aplicacion .boton:disabled {
  opacity: 0.46;
  cursor: not-allowed;
  filter: saturate(0.55);
  box-shadow: 0 1px 2px rgba(28, 16, 8, 0.25);
}
.aplicacion .boton.primario {
  border-radius: 9px;
  color: #fff8df;
  background:
    radial-gradient(120% 90% at 50% 0%, rgba(255, 255, 255, 0.24), transparent 56%),
    linear-gradient(
      180deg,
      var(--c4-esmalte-claro) 0%,
      var(--c4-esmalte-medio) 24%,
      #123e3c 62%,
      var(--c4-esmalte-oscuro) 100%
    );
  border: 1px solid var(--c4-laton-medio);
  box-shadow: var(--ui-sombra-esmalte);
  text-shadow:
    0 1px 1px rgba(0, 0, 0, 0.55),
    0 -1px 0 rgba(255, 255, 255, 0.18);
}
.aplicacion .boton.primario:hover:not(:disabled) {
  filter: brightness(1.12);
  transform: translateY(-1px);
  border-color: var(--c4-laton-claro);
}
.aplicacion .boton.primario:active:not(:disabled) {
  transform: translateY(1px);
  box-shadow:
    inset 0 2px 5px rgba(4, 20, 19, 0.55),
    inset 0 0 0 2px rgba(230, 201, 135, 0.18),
    0 0 0 1px #4a2d12,
    0 1px 0 #4b3118;
}
.aplicacion .boton.secundario {
  border-radius: 9px;
  color: var(--c4-papel-tinta);
  background:
    radial-gradient(ellipse at 50% 0%, var(--c4-papel-brillo), transparent 62%),
    linear-gradient(
      180deg,
      var(--c4-pergamino-claro) 0%,
      var(--c4-pergamino-medio) 58%,
      var(--c4-pergamino-oscuro) 100%
    );
  border: 1px solid var(--c4-papel-borde-boton);
  box-shadow:
    inset 0 0 0 1px color-mix(in srgb, var(--c4-papel-borde) 16%, transparent),
    inset 0 1px 0 color-mix(in srgb, var(--c4-papel-brillo) 67%, transparent),
    inset 0 -6px 10px color-mix(in srgb, var(--c4-papel-sombra-interior) 78%, transparent),
    0 3px 5px rgba(28, 16, 8, 0.28);
  text-shadow: 0 1px 0 color-mix(in srgb, var(--c4-papel-brillo) 72%, transparent);
}
.aplicacion .boton.secundario:hover:not(:disabled) {
  border-color: var(--c4-papel-acento);
  color: var(--c4-papel-acento);
  background:
    radial-gradient(ellipse at 50% 0%, var(--c4-papel-brillo-alto), transparent 62%),
    linear-gradient(
      180deg,
      var(--c4-papel-hover-1) 0%,
      var(--c4-papel-hover-2) 58%,
      var(--c4-papel-hover-3) 100%
    );
  transform: translateY(-1px);
  box-shadow:
    inset 0 0 0 1px color-mix(in srgb, var(--c4-papel-acento) 12%, transparent),
    inset 0 1px 0 color-mix(in srgb, var(--c4-papel-brillo-alto) 76%, transparent),
    0 4px 8px rgba(28, 16, 8, 0.3);
}
.aplicacion .boton.secundario:active:not(:disabled) {
  transform: translateY(1px);
  box-shadow:
    inset 0 2px 5px rgba(90, 62, 30, 0.35),
    inset 0 1px 0 rgba(255, 255, 255, 0.35),
    0 1px 2px rgba(28, 16, 8, 0.3);
}
.aplicacion .boton.destructivo {
  border-radius: 9px;
  color: #fff3dd;
  background:
    radial-gradient(120% 90% at 50% 0%, rgba(255, 232, 214, 0.22), transparent 56%),
    linear-gradient(
      180deg,
      var(--c4-burdeos-claro) 0%,
      var(--c4-burdeos-medio) 26%,
      #5c1f1e 62%,
      var(--c4-burdeos-oscuro) 100%
    );
  border: 1px solid var(--c4-laton-medio);
  box-shadow: var(--ui-sombra-burdeos);
  text-shadow:
    0 1px 1px rgba(0, 0, 0, 0.55),
    0 -1px 0 rgba(255, 255, 255, 0.16);
}
.aplicacion .boton.destructivo:hover:not(:disabled) {
  filter: brightness(1.13);
  transform: translateY(-1px);
  border-color: var(--c4-laton-claro);
}
.aplicacion .boton.destructivo:active:not(:disabled) {
  transform: translateY(1px);
  box-shadow:
    inset 0 2px 5px rgba(28, 5, 5, 0.55),
    inset 0 0 0 2px rgba(230, 201, 135, 0.16),
    0 0 0 1px #3f2010,
    0 1px 0 #4a2b18;
}
.aplicacion .boton.fantasma {
  background: transparent;
  border-color: transparent;
  color: var(--c4-texto-suave);
}
.aplicacion .boton.fantasma:hover:not(:disabled) {
  color: var(--c4-texto);
  background: color-mix(in srgb, var(--c4-texto) 7%, transparent);
  transform: translateY(-1px);
}
.aplicacion .boton.ancho {
  width: 100%;
}

/* --- Inicio --- */
.escena-inicio .hero {
  position: relative;
  z-index: 1;
  display: grid;
  grid-template-columns: minmax(0, 660px) minmax(0, 1fr);
  align-items: start;
  min-height: clamp(560px, 52vw, 880px);
  margin: 0;
  padding-block: clamp(64px, 6vw, 92px) clamp(48px, 5.4vw, 76px);
  padding-inline: 0;
  animation: aparicion var(--c4-dur-panel) var(--c4-curva) backwards;
}
.hero-texto {
  max-width: 660px;
}
.hero-texto h1 {
  max-width: none;
  color: #f8ecd0;
  text-shadow: 0 2px 18px rgba(0, 0, 0, 0.55);
}
.escena-inicio .hero .etiqueta {
  color: #e3bf76;
  text-shadow: 0 1px 8px rgba(0, 0, 0, 0.6);
}
.hero-descripcion {
  max-width: 48ch;
  margin: 15px 0 10px;
  color: #e9d8b8;
  font-size: 17px;
  line-height: 1.58;
  text-shadow: 0 1px 8px rgba(0, 0, 0, 0.5);
}
.hero-indicadores {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 6px 0;
  margin: 0 0 22px;
  padding: 0;
  list-style: none;
}
.hero-indicador {
  position: relative;
  display: inline-flex;
  align-items: baseline;
  gap: 6px;
  padding-inline: clamp(8px, 0.9vw, 12px);
}
.hero-indicador:first-child {
  padding-left: 0;
}
.hero-indicador:last-child {
  padding-right: 0;
}
.hero-indicador + .hero-indicador::before {
  content: "";
  position: absolute;
  top: 50%;
  left: 0;
  width: 1px;
  height: 1.15em;
  background: linear-gradient(180deg, transparent, rgba(227, 191, 118, 0.85), transparent);
  transform: translateY(-50%);
}
.hero-indicador-cifra {
  color: #e3bf76;
  font-family: var(--c4-fuente-titulo);
  font-size: clamp(18px, 1.6vw, 22px);
  font-weight: 700;
  line-height: 1;
  text-shadow: 0 1px 6px rgba(0, 0, 0, 0.55);
}
.hero-indicador-etiqueta {
  color: #f3e6cb;
  text-shadow: 0 1px 5px rgba(0, 0, 0, 0.5);
  font-family: var(--c4-fuente-titulo);
  font-size: clamp(9.5px, 0.82vw, 10.5px);
  font-weight: 700;
  letter-spacing: 0.1em;
  line-height: 1.25;
  text-transform: uppercase;
}
.hero-acciones {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}
.hero-acciones .boton .icono {
  width: 26px;
  height: 26px;
}
.continuar {
  display: flex;
  align-items: center;
  gap: 10px;
  width: 100%;
  max-width: 460px;
  margin-top: 16px;
  padding: 11px 15px;
  background: color-mix(in srgb, var(--c4-acento) 8%, var(--c4-superficie));
  border: 1px solid color-mix(in srgb, var(--c4-acento) 42%, var(--c4-borde));
  border-radius: var(--c4-radio-m);
  color: var(--c4-texto);
  font: inherit;
  text-align: left;
  cursor: pointer;
  transition:
    transform var(--c4-dur-micro) var(--c4-curva),
    border-color var(--c4-dur-micro) var(--c4-curva),
    box-shadow var(--c4-dur-micro) var(--c4-curva);
}
.continuar:hover {
  border-color: var(--c4-acento);
  transform: translateY(-1px);
  box-shadow:
    inset 0 1px 0 color-mix(in srgb, var(--c4-luz) 22%, transparent),
    0 4px 12px -8px rgba(40, 24, 12, 0.5);
}
.continuar:active {
  transform: translateY(1px);
  box-shadow:
    inset 0 2px 4px rgba(40, 24, 12, 0.28),
    inset 0 1px 0 color-mix(in srgb, var(--c4-luz) 14%, transparent);
}
.continuar-titulo {
  font-weight: 700;
}
.continuar-detalle {
  margin-left: auto;
  color: var(--c4-texto-suave);
  font-size: 13.5px;
}
.continuar .icono {
  width: 24px;
  height: 24px;
  color: var(--c4-acento);
}

.hero-duelo {
  display: flex;
  align-items: center;
  gap: 14px;
  margin: 0 0 16px;
  animation: aparicion var(--c4-dur-panel) var(--c4-curva) 120ms backwards;
}
.hero-jugador {
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 0;
  text-align: left;
}
.hero-medallon {
  width: 46px;
  height: 46px;
  object-fit: contain;
  filter: drop-shadow(0 3px 6px rgba(0, 0, 0, 0.55));
}
.hero-jugador figcaption {
  color: #f3e6cb;
  font-size: 13.5px;
  font-weight: 700;
  text-shadow: 0 1px 5px rgba(0, 0, 0, 0.55);
}
.versus {
  color: #e3bf76;
  font-family: var(--c4-fuente-mono);
  font-size: 13px;
  font-weight: 700;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  text-shadow: 0 1px 6px rgba(0, 0, 0, 0.5);
}
.hero-tablero {
  width: 100%;
  max-width: 480px;
  padding: 12px;
  border: 1px solid var(--ui-borde-oro);
  border-radius: var(--c4-radio-m);
  background: linear-gradient(
    135deg,
    color-mix(in srgb, var(--c4-acento-3) 14%, var(--c4-superficie-2)),
    var(--c4-superficie) 55%,
    color-mix(in srgb, var(--c4-acento-3) 10%, var(--c4-superficie-2))
  );
  box-shadow:
    inset 0 0 0 1px rgba(255, 252, 240, 0.45),
    var(--c4-sombra-suave);
}
.tablero-previa :deep(.columnas) {
  display: none;
}
.tablero-previa :deep(.tablero-svg) {
  margin-top: -7%;
}

.inicio-seccion {
  margin-bottom: clamp(24px, 3.2vw, 38px);
}
.inicio-previa {
  display: grid;
  grid-template-columns: minmax(0, 0.85fr) minmax(0, 1.15fr);
  align-items: center;
  gap: clamp(16px, 2.6vw, 30px);
  margin-top: 14px;
  padding: clamp(16px, 2.2vw, 24px);
}
.inicio-previa-texto h3 {
  margin: 0 0 8px;
  color: var(--c4-texto);
  font-size: clamp(20px, 2vw, 26px);
  line-height: 1.2;
}
.inicio-previa-texto > p:not(.etiqueta) {
  margin: 0;
  color: var(--c4-texto-suave);
  font-size: 15px;
  line-height: 1.55;
}
.inicio-previa .hero-tablero {
  justify-self: center;
  max-width: 460px;
}
.aplicacion .titulo-seccion {
  margin: 0 0 13px;
  color: var(--c4-texto-suave);
  font-family: var(--c4-fuente-titulo);
  font-size: 14px;
  font-weight: 700;
  letter-spacing: 0.13em;
  text-transform: uppercase;
  text-shadow: 0 1px 10px color-mix(in srgb, var(--c4-fondo) 85%, transparent);
}
.inicio .titulo-seccion {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
}
.inicio .titulo-seccion::before,
.inicio .titulo-seccion::after {
  content: "";
  height: 1px;
  width: min(60px, 12vw);
  background: linear-gradient(90deg, transparent, var(--ui-oro));
}
.inicio .titulo-seccion::after {
  background: linear-gradient(90deg, var(--ui-oro), transparent);
}
.rejilla-modos {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(210px, 1fr));
  gap: 12px;
}
.tarjeta {
  position: relative;
  background: linear-gradient(
    170deg,
    var(--c4-superficie),
    color-mix(in srgb, var(--c4-superficie-2) 70%, var(--c4-superficie))
  );
  border: 1px solid var(--ui-borde-oro);
  border-radius: var(--c4-radio-m);
  box-shadow: var(--c4-sombra-suave);
}
.tarjeta.modo {
  display: grid;
  gap: 9px;
  padding: 17px 18px;
  border-width: 1px;
  color: var(--c4-texto);
  font: inherit;
  text-align: left;
  cursor: pointer;
  transition:
    transform var(--c4-dur-micro) var(--c4-curva),
    border-color var(--c4-dur-micro) var(--c4-curva),
    box-shadow var(--c4-dur-micro) var(--c4-curva);
}
.tarjeta.modo:hover,
.tarjeta.modo:focus-visible {
  border-color: var(--c4-acento);
  transform: translateY(-1px);
  box-shadow:
    inset 0 1px 0 color-mix(in srgb, var(--c4-luz) 22%, transparent),
    var(--c4-sombra);
}
.tarjeta.modo:active {
  transform: translateY(1px);
  box-shadow:
    inset 0 2px 5px rgba(40, 24, 12, 0.28),
    var(--c4-sombra-suave);
}
.modo-cabecera {
  display: flex;
  align-items: center;
  gap: 11px;
}
.modo-emblema {
  display: grid;
  place-items: center;
  flex: none;
  width: 38px;
  height: 38px;
  border-radius: 50%;
  color: #f4d58c;
  background: radial-gradient(circle at 34% 26%, #3f8378 0%, #1c504b 52%, #0a2829 100%);
  border: 1px solid #c9a45f;
  box-shadow:
    inset 0 0 0 2px rgba(18, 44, 43, 0.85),
    inset 0 0 0 3px rgba(217, 180, 106, 0.3),
    0 1px 2px rgba(20, 10, 4, 0.35);
}
.modo-emblema .icono {
  width: 28px;
  height: 28px;
  filter: drop-shadow(0 1px 0 rgba(0, 0, 0, 0.4));
  transition: transform var(--c4-dur-micro) var(--c4-curva);
}
.tarjeta.modo:hover .modo-emblema .icono,
.tarjeta.modo:focus-visible .modo-emblema .icono {
  transform: scale(1.07);
}
.modo-nombre {
  font-size: 18px;
  font-weight: 700;
}
.modo-descripcion {
  color: color-mix(in srgb, var(--c4-texto) 62%, var(--c4-texto-suave));
  font-size: 15px;
  line-height: 1.55;
}

/* --- Inicio: ayuda, protagonistas, Academia y honores --- */
.como-jugar {
  margin-top: 12px;
  padding-top: 10px;
  border-top: 1px solid color-mix(in srgb, var(--c4-borde) 45%, transparent);
}
.como-jugar-titulo {
  margin: 0 0 8px;
  color: var(--c4-texto);
  font-family: var(--c4-fuente-titulo);
  font-size: 12.75px;
  font-weight: 700;
  letter-spacing: 0.12em;
  line-height: 1.3;
  text-transform: uppercase;
  white-space: nowrap;
}
.como-jugar ol {
  display: grid;
  grid-template-columns: 1fr;
  gap: 6px;
  margin: 0;
  padding: 0;
  list-style: none;
  counter-reset: regla;
  color: var(--c4-texto-suave);
  font-size: 15px;
  line-height: 1.55;
}
.como-jugar li {
  position: relative;
  padding-left: 28px;
  counter-increment: regla;
}
.como-jugar li::before {
  content: counter(regla);
  position: absolute;
  top: 1px;
  left: 0;
  display: grid;
  place-items: center;
  width: 20px;
  height: 20px;
  border: 1px solid var(--ui-borde-oro);
  border-radius: 50%;
  background: color-mix(in srgb, var(--c4-superficie) 74%, transparent);
  color: var(--c4-acento);
  font-family: var(--c4-fuente-mono);
  font-size: 11.5px;
  font-weight: 700;
  line-height: 1;
}

.protagonistas-rejilla {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: clamp(10px, 1.4vw, 16px);
  align-items: stretch;
}
.aplicacion .protagonistas-panel {
  display: grid;
  grid-template-rows: auto 1fr auto;
  gap: clamp(12px, 1.4vw, 16px);
  align-content: stretch;
  padding: clamp(13px, 1.4vw, 16px);
  background:
    var(--c4-grano),
    radial-gradient(
      ellipse at 50% 0%,
      color-mix(in srgb, var(--c4-acento-3) 12%, transparent),
      transparent 56%
    ),
    linear-gradient(
      164deg,
      color-mix(in srgb, var(--c4-fondo) 72%, var(--c4-superficie)) 0%,
      color-mix(in srgb, var(--c4-fondo) 86%, var(--c4-superficie)) 48%,
      color-mix(in srgb, var(--c4-fondo) 94%, var(--c4-superficie-2)) 100%
    );
  background-blend-mode: soft-light, normal, normal;
  border-color: var(--ui-borde-oro);
  box-shadow:
    inset 0 0 0 1px color-mix(in srgb, var(--c4-acento-3) 28%, transparent),
    inset 0 0 0 4px color-mix(in srgb, var(--c4-fondo-2) 82%, transparent),
    inset 0 0 0 5px color-mix(in srgb, var(--ui-oro) 36%, transparent),
    inset 0 0 24px rgba(0, 0, 0, 0.28),
    var(--c4-sombra-suave);
}
.protagonistas-cabecera {
  display: grid;
  align-content: center;
  justify-items: center;
  min-height: 75px;
  text-align: center;
}
.protagonistas-texto {
  display: grid;
  justify-items: center;
  gap: 4px;
  min-width: 0;
  text-align: center;
}
.protagonistas-icono {
  width: 40px;
  height: 40px;
  margin-bottom: 4px;
}
.protagonistas-texto h3 {
  color: var(--c4-texto);
  font-size: clamp(18px, 1.6vw, 21px);
  line-height: 1.2;
}
.protagonistas-texto p {
  margin: 0;
  color: var(--c4-texto-suave);
  font-size: 14.5px;
  line-height: 1.45;
}
.protagonistas-lista {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: clamp(6px, 0.65vw, 8px);
  align-items: start;
  align-content: start;
  margin: 0;
  padding: 0;
  list-style: none;
}
.protagonista {
  min-width: 0;
}
.protagonista-ficha {
  display: grid;
  justify-items: center;
  gap: 7px;
  margin: 0;
  min-width: 0;
}
.protagonista-marco {
  position: relative;
  display: block;
  width: 100%;
  padding: 3px;
  font: inherit;
  color: inherit;
  cursor: pointer;
  background: linear-gradient(
    150deg,
    color-mix(in srgb, var(--c4-acento-3) 52%, var(--c4-superficie-2)),
    color-mix(in srgb, var(--c4-borde) 78%, #2a1a0d)
  );
  border: 1px solid var(--ui-borde-oro);
  border-radius: var(--c4-radio-m);
  box-shadow:
    var(--c4-sombra-suave),
    inset 0 0 0 1px color-mix(in srgb, #fff 18%, transparent);
}
.protagonista-retrato {
  display: block;
  width: 100%;
  height: auto;
  aspect-ratio: 1 / 1;
  object-fit: cover;
  object-position: center 18%;
  border-radius: var(--c4-radio-s);
  background: var(--c4-superficie-2);
  box-shadow: inset 0 0 12px rgba(0, 0, 0, 0.28);
}
.protagonista-distintivo {
  position: absolute;
  top: -5px;
  right: -5px;
  z-index: 2;
  display: grid;
  place-items: center;
  width: clamp(20px, 1.8vw, 24px);
  height: clamp(20px, 1.8vw, 24px);
  border: 1px solid #f5df9e;
  border-radius: 50%;
  color: #fff8e6;
  background: radial-gradient(circle at 34% 28%, #3b8a7e 0%, #1c5a53 52%, #0a2a28 100%);
  box-shadow:
    inset 0 0 0 1px rgba(7, 37, 33, 0.85),
    0 1px 3px rgba(0, 0, 0, 0.5),
    0 0 0 2px color-mix(in srgb, var(--c4-acento-3) 35%, transparent);
}
.protagonista-distintivo svg {
  width: 72%;
  height: 72%;
  fill: none;
  stroke: currentColor;
  stroke-width: 2.6;
  stroke-linecap: round;
  stroke-linejoin: round;
}
.protagonista figcaption {
  display: grid;
  justify-items: center;
  gap: 3px;
  min-width: 0;
  text-align: center;
}
.protagonista-nombre {
  color: var(--c4-texto);
  font-size: clamp(14px, 1.1vw, 15px);
  font-weight: 700;
  line-height: 1.25;
  overflow-wrap: anywhere;
}
.protagonista-nivel {
  max-width: 100%;
  color: var(--c4-texto-suave);
  font-family: var(--c4-fuente-mono);
  font-size: 13px;
  letter-spacing: 0.02em;
  line-height: 1.3;
  overflow-wrap: anywhere;
  text-transform: uppercase;
}
/* Cuero teñido de prueba limitada: solo personalidades y adversarios, mismo tono en claro y oscuro. */
.aplicacion .protagonistas-panel.personalidades,
.aplicacion .protagonistas-panel.adversarios {
  --c4-foco: #fff0c4;
  background-image: var(--c4-cuero-imagen), var(--c4-cuero-luz), var(--c4-cuero-degradado);
  background-repeat: repeat, no-repeat, no-repeat;
  background-size: var(--c4-cuero-tamano), auto, auto;
  background-blend-mode: var(--c4-cuero-mezcla), normal, normal;
}
.aplicacion .protagonistas-panel.personalidades {
  --c4-cuero-degradado: var(--c4-cuero-personaje-degradado);
  background-color: var(--c4-cuero-personaje-fondo);
}
.aplicacion .protagonistas-panel.adversarios {
  --c4-cuero-degradado: var(--c4-cuero-adversario-degradado);
  background-color: var(--c4-cuero-adversario-fondo);
}
.aplicacion .protagonistas-panel.personalidades .protagonistas-texto h3,
.aplicacion .protagonistas-panel.adversarios .protagonistas-texto h3,
.aplicacion .protagonistas-panel.personalidades .protagonista-nombre,
.aplicacion .protagonistas-panel.adversarios .protagonista-nombre {
  color: var(--c4-cuero-texto);
}
.aplicacion .protagonistas-panel.personalidades .protagonistas-texto p,
.aplicacion .protagonistas-panel.adversarios .protagonistas-texto p,
.aplicacion .protagonistas-panel.personalidades .protagonista-nivel,
.aplicacion .protagonistas-panel.adversarios .protagonista-nivel {
  color: var(--c4-cuero-texto-suave);
}

.protagonistas-pie {
  display: flex;
  align-items: center;
  justify-content: center;
}
.protagonistas-pie .boton {
  min-width: min(190px, 100%);
  max-width: 100%;
}
.protagonista.seleccionado .protagonista-marco {
  border-color: var(--c4-acento);
  box-shadow:
    0 0 0 1px var(--c4-acento),
    var(--c4-sombra-suave),
    inset 0 0 0 1px color-mix(in srgb, var(--c4-acento) 30%, transparent);
}

.inicio-academia {
  --c4-foco: #fff0c4;
  position: relative;
  isolation: isolate;
  display: grid;
  grid-template-columns: minmax(0, 0.78fr) minmax(0, 1.22fr);
  align-items: center;
  gap: clamp(18px, 2.4vw, 32px);
  padding: clamp(20px, 3vw, 38px);
  color: #f9edce;
  background:
    var(--c4-grano), radial-gradient(ellipse at 14% 0%, rgba(227, 191, 118, 0.18), transparent 48%),
    radial-gradient(ellipse at 100% 100%, rgba(208, 127, 99, 0.15), transparent 55%),
    linear-gradient(152deg, #2e2418 0%, #1d1610 46%, #0c201e 100%);
  background-blend-mode: soft-light, normal, normal, normal;
  border: 1px solid rgba(201, 162, 92, 0.8);
  border-radius: var(--c4-radio-l);
  box-shadow:
    inset 0 0 0 1px rgba(255, 233, 180, 0.18),
    inset 0 0 28px rgba(0, 0, 0, 0.35),
    0 20px 46px -28px rgba(0, 0, 0, 0.78);
}
.inicio-academia::before,
.inicio-academia::after {
  content: "";
  position: absolute;
  z-index: 0;
  width: clamp(18px, 2vw, 26px);
  height: clamp(18px, 2vw, 26px);
  background: url("/art/esquina.svg") center / contain no-repeat;
  pointer-events: none;
  opacity: 0.72;
  filter: drop-shadow(0 1px 1px rgba(0, 0, 0, 0.35));
}
.inicio-academia::before {
  top: 5px;
  left: 5px;
}
.inicio-academia::after {
  right: 5px;
  bottom: 5px;
  transform: rotate(180deg);
}
.aplicacion .inicio-academia > * {
  position: relative;
  z-index: 1;
}
.inicio-academia-texto {
  display: grid;
  justify-items: start;
  gap: 10px;
  min-width: 0;
}
.inicio-academia-etiqueta {
  margin: 0;
  color: #e3bf76;
  font-family: var(--c4-fuente-titulo);
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.14em;
  line-height: 1.4;
  text-transform: uppercase;
}
.inicio-academia-texto h2 {
  max-width: 15ch;
  color: #f9edce;
  font-size: clamp(26px, 3vw, 38px);
  line-height: 1.14;
  text-shadow: 0 1px 1px rgba(0, 0, 0, 0.45);
}
.inicio-academia-separador {
  display: block;
  width: min(260px, 80%);
  height: auto;
  opacity: 0.86;
  filter: drop-shadow(0 1px 1px rgba(0, 0, 0, 0.35));
}
.inicio-academia-desc {
  max-width: 44ch;
  margin: 0 0 6px;
  color: #e7d3a8;
  font-size: clamp(15px, 1.3vw, 16.5px);
  line-height: 1.6;
}
.inicio-tratados {
  position: relative;
  isolation: isolate;
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  align-items: stretch;
  gap: clamp(10px, 1.4vw, 16px);
  min-width: 0;
  margin: 0;
  padding: 0;
  list-style: none;
}
.inicio-tratados::before {
  content: "";
  position: absolute;
  inset: -14% 0;
  z-index: -1;
  pointer-events: none;
  background: radial-gradient(
    ellipse 68% 58% at 50% 46%,
    rgba(227, 191, 118, 0.2) 0%,
    rgba(227, 191, 118, 0.07) 46%,
    transparent 72%
  );
}
.inicio-tratado {
  --inicio-tratado-acento: #e3bf76;
  position: relative;
  display: grid;
  min-width: 0;
}
.inicio-tratado-centro {
  --inicio-tratado-acento: color-mix(in srgb, var(--c4-academia-centro) 55%, #f4e6c6);
}
.inicio-tratado-doble-amenaza {
  --inicio-tratado-acento: color-mix(in srgb, var(--c4-academia-doble-amenaza) 55%, #f4e6c6);
}
.inicio-tratado-amenazas-superpuestas {
  --inicio-tratado-acento: color-mix(in srgb, var(--c4-academia-superpuestas) 55%, #f4e6c6);
}
.inicio-tratado-paridad {
  --inicio-tratado-acento: color-mix(in srgb, var(--c4-academia-paridad) 55%, #f4e6c6);
}
.inicio-tratado-defensa {
  --inicio-tratado-acento: color-mix(in srgb, var(--c4-academia-defensa) 55%, #f4e6c6);
}
.inicio-tratado-iniciativa {
  --inicio-tratado-acento: color-mix(in srgb, var(--c4-academia-iniciativa) 55%, #f4e6c6);
}
.inicio-tratado-finales {
  --inicio-tratado-acento: color-mix(in srgb, var(--c4-academia-finales) 55%, #f4e6c6);
}
.inicio-tratado-analisis {
  --inicio-tratado-acento: color-mix(in srgb, var(--c4-academia-analisis) 55%, #f4e6c6);
}
.inicio-tratado-figura {
  display: grid;
  grid-template-rows: 1fr auto;
  align-items: end;
  gap: 8px;
  margin: 0;
  min-width: 0;
  height: 100%;
}
.inicio-tratado-boton {
  display: grid;
  grid-template-rows: 1fr auto;
  align-items: end;
  gap: 8px;
  width: 100%;
  height: 100%;
  padding: 0;
  border: 0;
  background: none;
  color: inherit;
  font: inherit;
  text-align: left;
  cursor: pointer;
}
.inicio-tratado-boton:focus-visible {
  outline: 2px solid var(--c4-foco);
  outline-offset: 4px;
  border-radius: var(--c4-radio-m);
}
.inicio-tratado-portada-provisional {
  display: grid;
  place-items: center;
  width: 100%;
  height: 100%;
  aspect-ratio: 3 / 4;
  border: 2px solid var(--c4-laton-medio);
  border-radius: 4px;
  background:
    linear-gradient(160deg, rgba(255, 233, 180, 0.16), transparent 52%),
    linear-gradient(160deg, var(--c4-esmalte-claro), var(--c4-esmalte-oscuro));
  color: var(--inicio-tratado-acento);
  font-family: var(--c4-fuente-titulo);
  font-size: clamp(28px, 3vw, 44px);
  font-weight: 700;
  box-shadow:
    inset 0 0 0 1px rgba(255, 233, 180, 0.24),
    0 10px 16px -12px rgba(0, 0, 0, 0.7);
  transition:
    transform var(--c4-dur-micro) var(--c4-curva),
    filter var(--c4-dur-micro) var(--c4-curva);
}
.aplicacion .inicio-academia .inicio-tratado:hover .inicio-tratado-portada-provisional,
.aplicacion .inicio-academia .inicio-tratado-boton:focus-visible .inicio-tratado-portada-provisional {
  transform: translateY(-4px);
  filter: brightness(1.05);
}
.inicio-tratado-portada {
  display: block;
  align-self: end;
  width: 100%;
  aspect-ratio: 3 / 4;
}
.inicio-tratado-portada img {
  display: block;
  width: 100%;
  height: 100%;
  aspect-ratio: 3 / 4;
  object-fit: contain;
  pointer-events: none;
  filter: drop-shadow(0 10px 13px rgba(0, 0, 0, 0.55)) drop-shadow(0 2px 3px rgba(0, 0, 0, 0.45));
  transition:
    transform var(--c4-dur-micro) var(--c4-curva),
    filter var(--c4-dur-micro) var(--c4-curva);
}
.aplicacion .inicio-academia .inicio-tratado:hover .inicio-tratado-portada img,
.aplicacion .inicio-academia .inicio-tratado-boton:focus-visible .inicio-tratado-portada img {
  transform: translateY(-4px);
  filter: drop-shadow(0 15px 17px rgba(0, 0, 0, 0.6)) drop-shadow(0 3px 4px rgba(0, 0, 0, 0.48))
    brightness(1.04);
}
.inicio-tratado-cartela {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr);
  align-items: start;
  gap: 6px;
  padding-top: 6px;
  border-top: 1px solid color-mix(in srgb, var(--inicio-tratado-acento) 62%, transparent);
}
.inicio-tratado-numero {
  display: grid;
  place-items: center;
  width: 24px;
  min-width: 24px;
  height: 22px;
  padding: 0;
  border: 1px solid rgba(201, 162, 92, 0.75);
  border-radius: 999px;
  background: rgba(8, 20, 18, 0.55);
  color: var(--inicio-tratado-acento);
  font-family: var(--c4-fuente-titulo);
  font-size: 10.5px;
  font-weight: 700;
  letter-spacing: 0.04em;
  line-height: 1;
}
.inicio-tratado-titulo {
  display: block;
  min-height: calc(1.25em * 3);
  color: #f2e6cc;
  font-family: var(--c4-fuente-titulo);
  font-size: clamp(13px, 1.05vw, 14px);
  font-weight: 700;
  line-height: 1.25;
  overflow-wrap: break-word;
}

.inicio-honores :deep(.vitrina) {
  width: 100%;
  max-width: none;
  margin: 0;
  padding: clamp(7px, 0.8vw, 10px);
  color: #f9edce;
  background:
    var(--c4-grano),
    repeating-linear-gradient(
      92deg,
      rgba(255, 225, 175, 0.05) 0 1px,
      transparent 1px 7px,
      rgba(20, 9, 3, 0.16) 7px 9px,
      transparent 9px 17px
    ),
    linear-gradient(148deg, #4a3020 0%, #2c1c12 30%, #3a2416 58%, #1a100a 100%);
  background-blend-mode: soft-light, normal, normal;
  border: 1px solid #8a673a;
  border-radius: var(--c4-radio-l);
  box-shadow:
    inset 0 0 0 1px rgba(255, 228, 178, 0.22),
    inset 0 0 0 3px #22140c,
    inset 0 0 0 4px rgba(201, 162, 92, 0.55),
    inset 0 2px 8px rgba(255, 221, 170, 0.08),
    0 22px 50px -26px rgba(0, 0, 0, 0.8);
}
.inicio-honores :deep(.vitrina::before),
.inicio-honores :deep(.vitrina::after) {
  width: clamp(20px, 2.4vw, 26px);
  height: clamp(20px, 2.4vw, 26px);
  opacity: 0.88;
  filter: drop-shadow(0 1px 2px rgba(0, 0, 0, 0.55));
}
.inicio-honores :deep(.vitrina::before) {
  top: 4px;
  left: 4px;
}
.inicio-honores :deep(.vitrina::after) {
  right: 4px;
  bottom: 4px;
}
.inicio-honores :deep(.vitrina-cuerpo) {
  position: relative;
  padding: clamp(14px, 2vw, 22px) clamp(12px, 2vw, 20px) clamp(14px, 1.8vw, 18px);
  background:
    var(--c4-grano), radial-gradient(ellipse 62% 40% at 50% 0%, rgba(255, 224, 158, 0.17), transparent 70%),
    radial-gradient(ellipse at 50% 112%, rgba(0, 0, 0, 0.38), transparent 58%),
    linear-gradient(166deg, #1e504d 0%, #133a39 46%, #0a2526 100%);
  background-blend-mode: soft-light, normal, normal, normal;
  border: 1px solid rgba(201, 162, 92, 0.72);
  border-radius: var(--c4-radio-m);
  box-shadow:
    inset 0 0 0 1px rgba(255, 233, 180, 0.16),
    inset 0 1px 0 rgba(255, 236, 190, 0.18),
    inset 0 0 30px rgba(0, 0, 0, 0.46),
    inset 0 0 0 3px rgba(11, 40, 39, 0.75);
  overflow: visible;
}
.inicio-honores :deep(.vitrina-cabecera) {
  gap: 5px;
  margin: 0 0 clamp(12px, 1.6vw, 18px);
  padding-inline: 8px;
}
.inicio-honores :deep(.vitrina-titulo) {
  color: #f7e5ba;
  font-size: clamp(19px, 2.2vw, 28px);
  letter-spacing: 0.12em;
  line-height: 1.16;
  text-shadow:
    0 1px 2px rgba(0, 0, 0, 0.55),
    0 0 20px rgba(227, 191, 118, 0.16);
}
.inicio-honores :deep(.vitrina-subtitulo) {
  color: #e8d5aa;
  font-size: clamp(14px, 1.3vw, 16.5px);
  line-height: 1.42;
}
.inicio-honores :deep(.vitrina-titulo-fila::before),
.inicio-honores :deep(.vitrina-titulo-fila::after) {
  flex: 0 1 clamp(20px, 12cqi, 76px);
}
.inicio-honores :deep(.vitrina-contador) {
  display: none;
}
.inicio-honores :deep(.vitrina-pie) {
  position: relative;
  z-index: 1;
  margin-top: clamp(10px, 1.5vw, 16px);
  padding-top: clamp(10px, 1.4vw, 14px);
  border-top: 1px solid transparent;
  border-image: linear-gradient(
      90deg,
      transparent,
      rgba(201, 162, 92, 0.72) 18%,
      rgba(255, 226, 170, 0.8) 50%,
      rgba(201, 162, 92, 0.72) 82%,
      transparent
    )
    1;
}
.inicio-honores :deep(.vitrina-logro.desbloqueada .vitrina-halo) {
  animation: inicio-halo var(--c4-dur-celebracion) var(--c4-curva) 1;
}
@keyframes inicio-halo {
  0%,
  100% {
    opacity: 0;
    transform: scale(0.82);
  }
  38% {
    opacity: 0.82;
    transform: scale(1.04);
  }
}
.inicio-honores-pie {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 10px 18px;
  margin-top: 0;
}
.inicio-honores-contador {
  margin: 0;
  color: #f2ddb0;
  font-family: var(--c4-fuente-mono);
  font-size: clamp(13px, 1.15vw, 14.5px);
  letter-spacing: 0.02em;
  line-height: 1.4;
  text-shadow: 0 1px 1px rgba(0, 0, 0, 0.5);
}

/* --- Configuración --- */
.config-rejilla {
  display: grid;
  grid-template-columns: minmax(0, 1.35fr) minmax(290px, 0.65fr);
  gap: 20px;
  align-items: start;
}
.config-formulario {
  display: grid;
  gap: 16px;
  min-width: 0;
}
.grupo {
  margin: 0;
  padding: 0;
  border: 0;
  display: grid;
  gap: 10px;
  min-width: 0;
}
.grupo.panel {
  padding: 20px 20px 18px;
}
.grupo legend {
  margin-left: 10px;
  padding: 3px 12px;
  color: var(--c4-papel-tinta);
  background:
    linear-gradient(180deg, color-mix(in srgb, var(--c4-papel-brillo) 67%, transparent), transparent 55%),
    linear-gradient(180deg, var(--c4-papel-placa-1) 0%, var(--c4-papel-placa-2) 100%);
  border: 1px solid var(--c4-papel-borde);
  border-radius: 3px;
  box-shadow:
    inset 0 0 0 1px color-mix(in srgb, var(--c4-papel-brillo-alto) 65%, transparent),
    0 1px 2px rgba(58, 34, 18, 0.3);
  font-family: var(--c4-fuente-titulo);
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.12em;
  line-height: 1.3;
  text-transform: uppercase;
}
.niveles {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: 10px;
}
.tarjeta.nivel {
  display: grid;
  grid-template-rows: auto 1fr auto;
  width: 100%;
  gap: 6px;
  padding: 10px;
  overflow: hidden;
  color: inherit;
  font: inherit;
  text-align: left;
  cursor: pointer;
  transition:
    transform var(--c4-dur-micro) var(--c4-curva),
    border-color var(--c4-dur-micro) var(--c4-curva),
    box-shadow var(--c4-dur-micro) var(--c4-curva);
}
.nivel-retrato {
  display: block;
  width: 100%;
  height: auto;
  object-fit: cover;
  object-position: center 18%;
  border: 1px solid var(--ui-borde-oro);
  border-radius: var(--c4-radio-s);
  background: var(--c4-superficie-2);
}
.tarjeta input {
  position: absolute;
  opacity: 0;
  pointer-events: none;
}
.tarjeta.nivel:hover {
  border-color: color-mix(in srgb, var(--c4-acento) 65%, var(--ui-borde-oro));
  transform: translateY(-1px);
  box-shadow:
    inset 0 1px 0 color-mix(in srgb, var(--c4-luz) 22%, transparent),
    var(--c4-sombra-suave);
}
.tarjeta.nivel:has(input:checked),
.tarjeta.nivel.seleccionado {
  border-color: var(--c4-acento);
  background: linear-gradient(
    170deg,
    color-mix(in srgb, var(--c4-acento) 12%, var(--c4-superficie)),
    var(--c4-superficie)
  );
  box-shadow:
    inset 0 0 0 1px var(--c4-acento),
    inset 0 0 18px color-mix(in srgb, var(--c4-acento) 10%, transparent),
    inset 0 0 22px var(--c4-luz-activa),
    var(--c4-sombra-suave);
}
.tarjeta.nivel:active {
  transform: translateY(1px);
  box-shadow:
    inset 0 2px 5px rgba(40, 24, 12, 0.26),
    var(--c4-sombra-suave);
}
.tarjeta.nivel:focus-visible,
.tarjeta.modo-config:has(input:focus-visible) {
  outline: 2px solid var(--c4-foco);
  outline-offset: 3px;
}
.nivel-cabecera {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
  text-align: center;
}
.nivel-nombre {
  font-size: 16px;
  font-weight: 700;
}
.nivel-puntos {
  display: inline-flex;
  gap: 3px;
}
.nivel-puntos i {
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: var(--c4-borde);
}
.nivel-puntos i.encendido {
  background: var(--c4-acento);
}
.nivel-descripcion {
  color: var(--c4-texto-suave);
  font-size: 13.2px;
  line-height: 1.45;
}
.nota {
  margin: 2px 0 0;
  color: var(--c4-texto-suave);
  font-size: 14px;
  line-height: 1.45;
}
.modos-config {
  display: flex;
  flex-wrap: wrap;
  gap: 9px;
}
.tarjeta.modo-config {
  display: inline-flex;
  align-items: center;
  min-height: 52px;
  padding: 10px 15px;
  font-size: 14.5px;
  cursor: pointer;
  transition:
    transform var(--c4-dur-micro) var(--c4-curva),
    border-color var(--c4-dur-micro) var(--c4-curva),
    box-shadow var(--c4-dur-micro) var(--c4-curva),
    color var(--c4-dur-micro) var(--c4-curva);
}
.modo-config-etiqueta {
  display: inline-flex;
  align-items: center;
  gap: 10px;
}
.modo-config-etiqueta .icono {
  width: 28px;
  height: 28px;
}
.tarjeta.modo-config:hover {
  border-color: color-mix(in srgb, var(--c4-acento) 65%, var(--ui-borde-oro));
  transform: translateY(-1px);
  box-shadow:
    inset 0 1px 0 color-mix(in srgb, var(--c4-luz) 22%, transparent),
    var(--c4-sombra-suave);
}
.tarjeta.modo-config:has(input:checked) {
  border-color: var(--c4-acento);
  color: #fff8e6;
  background:
    radial-gradient(120% 85% at 50% 0%, rgba(255, 255, 255, 0.2), transparent 58%),
    linear-gradient(180deg, #3a8074 0%, #235f59 48%, #123d3a 100%);
  box-shadow:
    inset 0 0 0 1px rgba(230, 201, 135, 0.72),
    inset 0 1px 0 rgba(255, 255, 255, 0.3),
    inset 0 0 14px var(--c4-luz-activa),
    0 2px 4px rgba(28, 16, 8, 0.35);
}
.tarjeta.modo-config:has(input):active {
  transform: translateY(1px);
  box-shadow:
    inset 0 2px 5px rgba(28, 16, 8, 0.34),
    0 1px 2px rgba(28, 16, 8, 0.3);
}
.config-ajustes {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 16px;
}
.segmentado {
  display: inline-flex;
  flex-wrap: wrap;
  gap: 4px;
  width: fit-content;
  max-width: 100%;
  padding: 4px;
  background:
    linear-gradient(180deg, rgba(120, 82, 40, 0.14), rgba(255, 248, 224, 0.22)),
    color-mix(in srgb, var(--c4-superficie-2) 68%, transparent);
  border: 1px solid #a98245;
  border-radius: 6px;
  box-shadow:
    inset 0 1px 3px rgba(58, 34, 18, 0.3),
    0 1px 0 rgba(255, 248, 224, 0.45);
}
.segmentado button {
  min-height: 44px;
  padding: 8px 14px;
  background: linear-gradient(
    180deg,
    color-mix(in srgb, var(--c4-papel-brillo) 67%, transparent),
    color-mix(in srgb, var(--c4-papel-borde) 12%, transparent)
  );
  border: 1px solid color-mix(in srgb, var(--c4-papel-borde-control) 45%, transparent);
  border-radius: 4px;
  color: var(--c4-texto-suave);
  font: inherit;
  font-size: 14.5px;
  font-weight: 600;
  cursor: pointer;
  box-shadow: inset 0 1px 0 color-mix(in srgb, var(--c4-papel-brillo-alto) 43%, transparent);
  transition:
    transform var(--c4-dur-micro) var(--c4-curva),
    background var(--c4-dur-micro) var(--c4-curva),
    border-color var(--c4-dur-micro) var(--c4-curva),
    color var(--c4-dur-micro) var(--c4-curva),
    box-shadow var(--c4-dur-micro) var(--c4-curva);
}
.segmentado button:hover {
  color: var(--c4-texto);
  border-color: #7a5a33;
  background: linear-gradient(180deg, rgba(255, 250, 235, 0.85), rgba(190, 155, 95, 0.18));
  transform: translateY(-1px);
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.55),
    0 2px 4px rgba(28, 16, 8, 0.22);
}
.segmentado button:active {
  transform: translateY(1px);
  box-shadow:
    inset 0 2px 4px rgba(58, 34, 18, 0.34),
    inset 0 1px 0 rgba(255, 255, 255, 0.25);
}
.segmentado button[aria-pressed="true"] {
  color: #fff8e6;
  background:
    radial-gradient(120% 85% at 50% 0%, rgba(255, 255, 255, 0.2), transparent 58%),
    linear-gradient(180deg, #3a8074 0%, #235f59 46%, #123d3a 100%);
  border-color: #c9a45f;
  box-shadow:
    inset 0 0 0 1px rgba(230, 201, 135, 0.55),
    inset 0 1px 0 rgba(255, 255, 255, 0.3),
    inset 0 0 12px var(--c4-luz-activa),
    0 2px 3px rgba(28, 16, 8, 0.42);
  text-shadow: 0 1px 1px rgba(0, 0, 0, 0.45);
}
.segmentado button[aria-pressed="true"]:active {
  transform: translateY(1px);
  box-shadow:
    inset 0 2px 4px rgba(4, 24, 22, 0.55),
    inset 0 0 0 1px rgba(230, 201, 135, 0.45);
}
.segmentado button:focus-visible {
  outline: 2px solid var(--c4-foco);
  outline-offset: 2px;
}
.ajustes {
  gap: 12px;
}
.interruptor {
  display: flex;
  align-items: flex-start;
  gap: 11px;
  cursor: pointer;
}
.interruptor input {
  position: absolute;
  opacity: 0;
  pointer-events: none;
}
.interruptor-pista {
  position: relative;
  flex: none;
  width: 52px;
  height: 28px;
  margin-top: 1px;
  background:
    linear-gradient(180deg, rgba(255, 250, 235, 0.5), transparent 48%),
    linear-gradient(180deg, #cdb58a, #a98d60);
  border: 1px solid #8a6a3e;
  border-radius: 6px;
  box-shadow:
    inset 0 2px 5px rgba(47, 28, 12, 0.48),
    0 1px 0 rgba(255, 248, 224, 0.55);
  transition:
    background var(--c4-dur-micro) var(--c4-curva),
    border-color var(--c4-dur-micro) var(--c4-curva),
    box-shadow var(--c4-dur-micro) var(--c4-curva);
}
.interruptor-pista::before {
  content: "";
  position: absolute;
  inset: 4px;
  border-radius: 2px;
  border: 1px solid rgba(74, 45, 18, 0.32);
  background: repeating-linear-gradient(90deg, transparent 0 5px, rgba(74, 45, 18, 0.22) 5px 6px);
  pointer-events: none;
}
.interruptor-pista::after {
  content: "";
  position: absolute;
  top: 3px;
  left: 3px;
  width: 18px;
  height: 18px;
  border-radius: 4px;
  background:
    radial-gradient(circle at 34% 28%, rgba(255, 255, 255, 0.7), transparent 48%),
    linear-gradient(135deg, #fff3c4, #d6aa59 55%, #8a5a24);
  border: 1px solid #6f4316;
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.7),
    0 2px 3px rgba(30, 16, 8, 0.55);
  transition:
    transform var(--c4-dur-micro) var(--c4-curva),
    background var(--c4-dur-micro) var(--c4-curva);
}
.interruptor:hover .interruptor-pista {
  border-color: #6d4a24;
}
.interruptor input:checked + .interruptor-pista {
  background:
    linear-gradient(180deg, rgba(255, 255, 255, 0.18), transparent 48%),
    linear-gradient(180deg, #3a8175, #1e5b54 55%, #123b38);
  border-color: #c9a45f;
  box-shadow:
    inset 0 2px 5px rgba(4, 24, 22, 0.58),
    inset 0 0 0 1px rgba(217, 180, 106, 0.35),
    inset 0 0 8px var(--c4-luz-activa),
    0 1px 0 rgba(255, 248, 224, 0.4);
}
.interruptor input:checked + .interruptor-pista::after {
  transform: translateX(22px);
  background:
    radial-gradient(circle at 34% 28%, rgba(255, 255, 255, 0.75), transparent 48%),
    linear-gradient(135deg, #fff6d6, #e6c070 55%, #9a6528);
}
.interruptor input:focus-visible + .interruptor-pista {
  outline: 2px solid var(--c4-foco);
  outline-offset: 3px;
}
.interruptor-texto {
  display: grid;
  gap: 3px;
  font-size: 15.5px;
  font-weight: 700;
  line-height: 1.35;
}
.interruptor-texto small {
  color: var(--c4-texto-suave);
  font-size: 13.5px;
  font-weight: 400;
  line-height: 1.45;
}

.config-previa {
  position: sticky;
  top: 16px;
  display: grid;
  gap: 14px;
}
.previa-duelo {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
  align-items: start;
}
.previa-rival,
.previa-personaje {
  display: grid;
  justify-items: center;
  gap: 6px;
  text-align: center;
}
.previa-rival .etiqueta,
.previa-personaje .etiqueta {
  margin: 0;
}
.previa-retrato {
  width: min(200px, 100%);
  height: auto;
  aspect-ratio: 1;
  object-fit: cover;
  object-position: center 18%;
  border: 2px solid var(--ui-borde-oro);
  border-radius: var(--c4-radio-m);
  background: var(--c4-superficie-2);
  box-shadow: 0 0 0 2px color-mix(in srgb, var(--c4-superficie) 72%, transparent);
}
.aplicacion .previa-nombre {
  font-size: 20px;
}
.previa-desc {
  margin: 0;
  color: var(--c4-texto-suave);
  font-size: 13.5px;
  line-height: 1.45;
}
.config-previa .tablero-previa {
  width: 100%;
  max-width: 360px;
  margin-inline: auto;
  padding: 9px;
  border: 1px solid var(--ui-borde-oro);
  border-radius: var(--c4-radio-m);
  background:
    linear-gradient(180deg, rgba(255, 250, 235, 0.5), transparent 55%),
    color-mix(in srgb, var(--c4-superficie-2) 64%, transparent);
  box-shadow: inset 0 0 0 1px rgba(255, 252, 240, 0.5);
}
.resumen {
  margin: 0;
  color: var(--c4-texto-suave);
  font-family: var(--c4-fuente-mono);
  font-size: 13.5px;
  text-align: center;
}

/* --- Juego --- */
.juego {
  width: 100%;
}
.juego-cabecera {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px 14px;
  margin-bottom: 6px;
  padding: 0 4px;
}
.juego-titulo-bloque {
  display: grid;
}
.aplicacion .juego-titulo {
  color: #f9edce;
  font-size: clamp(20px, 2.4vw, 28px);
  letter-spacing: 0.06em;
  text-shadow:
    0 1px 2px rgba(0, 0, 0, 0.85),
    0 0 14px rgba(0, 0, 0, 0.65);
}
.juego-datos {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-left: auto;
}
.aplicacion .juego .chip {
  padding: 5px 13px;
  background:
    radial-gradient(ellipse at 50% 0%, var(--c4-papel-brillo-alto), transparent 62%),
    linear-gradient(
      180deg,
      var(--c4-pergamino-claro),
      var(--c4-pergamino-medio) 62%,
      var(--c4-pergamino-oscuro)
    );
  border: 1px solid var(--c4-papel-borde);
  border-radius: 3px;
  color: var(--c4-papel-tinta);
  font-family: var(--c4-fuente);
  font-size: 13.5px;
  font-weight: 700;
  letter-spacing: 0.02em;
  text-shadow: 0 1px 0 color-mix(in srgb, var(--c4-papel-brillo) 72%, transparent);
  box-shadow:
    inset 0 0 0 1px color-mix(in srgb, var(--c4-papel-brillo) 61%, transparent),
    inset 0 -2px 3px color-mix(in srgb, var(--c4-papel-sombra-interior) 78%, transparent),
    0 2px 4px rgba(0, 0, 0, 0.35);
}
.aplicacion .juego .chip.nivel-chip {
  color: var(--c4-papel-acento);
  border-color: var(--c4-papel-borde);
}
.aplicacion .juego .chip.serie {
  color: var(--c4-papel-tinta-suave);
}
.aplicacion .juego-cabecera > .boton-icono {
  background:
    radial-gradient(ellipse at 50% 0%, var(--c4-papel-brillo-alto), transparent 62%),
    linear-gradient(
      180deg,
      var(--c4-pergamino-claro),
      var(--c4-pergamino-medio) 62%,
      var(--c4-pergamino-oscuro)
    );
  border: 1px solid var(--c4-papel-borde);
  color: var(--c4-papel-tinta);
  box-shadow:
    inset 0 0 0 1px color-mix(in srgb, var(--c4-papel-brillo) 61%, transparent),
    0 2px 4px rgba(0, 0, 0, 0.35);
}
.aplicacion .juego-cabecera > .boton-icono:hover {
  background:
    radial-gradient(ellipse at 50% 0%, var(--c4-papel-brillo-alto), transparent 62%),
    linear-gradient(180deg, var(--c4-papel-hover-alto), var(--c4-papel-2));
  border-color: var(--c4-papel-acento);
  color: var(--c4-papel-acento);
}
.aplicacion .juego-cabecera > .boton-icono.destructivo {
  background:
    radial-gradient(120% 90% at 50% 0%, rgba(255, 232, 214, 0.22), transparent 56%),
    linear-gradient(
      180deg,
      var(--c4-burdeos-claro) 0%,
      var(--c4-burdeos-medio) 28%,
      #5c1f1e 64%,
      var(--c4-burdeos-oscuro) 100%
    );
  border: 1px solid var(--c4-laton-medio);
  color: #fff3dd;
  box-shadow:
    inset 0 1px 0 rgba(255, 226, 205, 0.3),
    inset 0 0 0 1px rgba(230, 201, 135, 0.22),
    0 2px 5px rgba(0, 0, 0, 0.4);
}
.aplicacion .juego-cabecera > .boton-icono.destructivo:hover {
  filter: brightness(1.13);
  border-color: var(--c4-laton-claro);
  color: #fff8e6;
  background:
    radial-gradient(120% 90% at 50% 0%, rgba(255, 232, 214, 0.3), transparent 56%),
    linear-gradient(180deg, #b35749 0%, #8a352f 28%, #682321 64%, #4e1918 100%);
}
.aplicacion .juego-cabecera > .boton-icono:active {
  transform: translateY(1px);
  box-shadow:
    inset 0 2px 4px rgba(20, 10, 4, 0.42),
    inset 0 0 0 1px rgba(255, 250, 235, 0.35),
    0 1px 1px rgba(0, 0, 0, 0.3);
}

.arena {
  display: grid;
  grid-template-columns: 1fr minmax(410px, min(58%, 112svh - 276px)) 1fr;
  grid-template-areas:
    "humano tablero rival"
    ". mensajes ."
    ". vitrina .";
  column-gap: clamp(12px, 2vw, 22px);
  row-gap: 0;
  align-items: center;
}
.mesa-mensajes {
  grid-area: mensajes;
  display: grid;
  gap: 8px;
  width: min(86%, 560px);
  margin: clamp(12px, 1.5vw, 16px) auto 0;
}
.mesa-mensajes:empty {
  margin: 0;
}
.vitrina-arena {
  grid-area: vitrina;
}
.panel-jugador {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 9px;
  padding: 20px 14px;
  text-align: center;
}
.panel-jugador.humano {
  grid-area: humano;
}
.panel-jugador.rival {
  grid-area: rival;
}
.aplicacion .pergamino.panel-jugador {
  --c4-texto: #f9edce;
  --c4-texto-suave: #e4d2a9;
  --c4-texto-tenue: #cbb78e;
  --c4-superficie: #143b3a;
  --c4-superficie-2: #0d2b2c;
  --c4-superficie-3: #1f4b49;
  --c4-borde: #b88d4c;
  --c4-borde-fuerte: #d9b46a;
  --c4-acento: #e2bd72;
  --c4-acento-tinta: #0e2b2a;
  --c4-acento-2: #d98a6f;
  --c4-acento-3: #d9b46a;
  --c4-foco: #fff0c4;
  --c4-peligro: #ffb4a3;
  --c4-victoria: #f4cf85;
  --ui-oro: #d9b46a;
  --ui-borde-oro: #b88d4c;
  color: var(--c4-texto);
  background:
    var(--c4-grano), radial-gradient(ellipse at 50% 0%, rgba(126, 186, 172, 0.2), transparent 58%),
    linear-gradient(166deg, #1e504d 0%, #133a39 46%, #0b2728 100%);
  background-blend-mode: soft-light, normal, normal;
  border: 1px solid rgba(201, 162, 92, 0.8);
  box-shadow:
    inset 0 0 0 1px rgba(255, 233, 180, 0.22),
    inset 0 0 22px rgba(0, 0, 0, 0.38),
    inset 0 0 0 4px #123635,
    inset 0 0 0 5px rgba(201, 162, 92, 0.42),
    0 20px 46px -26px rgba(0, 0, 0, 0.75);
}
.mesa-juego {
  grid-area: tablero;
  display: grid;
  gap: 10px;
  min-width: 0;
}
.panel-jugador .etiqueta {
  margin: 0;
  color: #f2ddb0;
  font-size: 13px;
  font-family: var(--c4-fuente-titulo);
  letter-spacing: 0.16em;
  text-shadow: 0 1px 1px rgba(0, 0, 0, 0.5);
}
.retrato-marco {
  position: relative;
  padding: 4px;
  border-radius: 50%;
  background: conic-gradient(from 210deg, var(--c4-acento-3), var(--c4-superficie-2), var(--c4-acento-3));
  box-shadow: var(--c4-sombra-suave);
}
.retrato-ficha {
  border: 0;
  font: inherit;
  cursor: pointer;
}
.retrato-marco-medallon {
  padding: 0;
  border-radius: 0;
  background: none;
  box-shadow: none;
}
.retrato.retrato-medallon {
  width: clamp(100px, 10.5vw, 142px);
  height: auto;
  aspect-ratio: 1;
  object-fit: contain;
  object-position: center;
  border: 0;
  border-radius: 0;
  background: none;
  box-shadow: none;
  filter: drop-shadow(0 6px 12px rgba(0, 0, 0, 0.45));
}
.retrato-ficha:focus-visible,
.protagonista-marco:focus-visible,
.previa-ficha:focus-visible {
  outline: 2px solid var(--c4-foco);
  outline-offset: 3px;
}
.previa-ficha {
  padding: 0;
  border: 0;
  border-radius: 50%;
  background: none;
  cursor: pointer;
}
.retrato {
  display: block;
  width: clamp(96px, 10vw, 136px);
  height: clamp(96px, 10vw, 136px);
  object-fit: cover;
  object-position: center 20%;
  border: 2px solid var(--c4-superficie);
  border-radius: 50%;
  background: var(--c4-superficie-2);
}
.aplicacion .jugador-nombre {
  margin: 2px 0 0;
  font-size: 22px;
}
.jugador-descripcion {
  margin: 0;
  color: var(--c4-texto-suave);
  font-size: 13.5px;
  line-height: 1.45;
}
.jugador-fichas {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  margin: 0;
  color: var(--c4-texto-suave);
  font-size: 13.5px;
}
.ficha-muestra {
  position: relative;
  width: 18px;
  height: 18px;
  border-radius: 50%;
}
.ficha-muestra.humano {
  background: radial-gradient(
    circle at 34% 28%,
    var(--c4-ficha-humana-clara),
    var(--c4-ficha-humana-media) 55%,
    var(--c4-ficha-humana-oscura)
  );
}
.ficha-muestra.maquina {
  background: radial-gradient(
    circle at 34% 28%,
    var(--c4-ficha-maquina-clara),
    var(--c4-ficha-maquina-media) 55%,
    var(--c4-ficha-maquina-oscura)
  );
}
.ficha-muestra.humano::after {
  content: "";
  position: absolute;
  inset: 5px;
  border: 1.5px solid var(--c4-ficha-humana-oscura);
  border-radius: 50%;
}
.ficha-muestra.maquina::after {
  content: "";
  position: absolute;
  inset: 6px;
  background: var(--c4-ficha-maquina-oscura);
  transform: rotate(45deg);
}
.separador {
  width: 100%;
  margin: 4px 0;
  border: 0;
  border-top: 1px solid color-mix(in srgb, var(--ui-oro) 45%, transparent);
}
.estado {
  justify-self: center;
  max-width: 100%;
  margin: 0;
  padding: 4px 16px;
  color: #f9edce;
  background:
    var(--c4-grano), radial-gradient(ellipse at 50% 0%, rgba(126, 186, 172, 0.2), transparent 58%),
    linear-gradient(166deg, #1e504d 0%, #133a39 46%, #0b2728 100%);
  background-blend-mode: soft-light, normal, normal;
  border: 1px solid rgba(201, 162, 92, 0.8);
  border-radius: 6px;
  box-shadow:
    inset 0 0 0 1px rgba(255, 233, 180, 0.22),
    inset 0 0 10px rgba(0, 0, 0, 0.35),
    0 4px 10px -4px rgba(0, 0, 0, 0.6);
  font-family: var(--c4-fuente-titulo);
  font-size: 17px;
  font-weight: 700;
  line-height: 1.2;
  text-align: center;
}
.estado.pensando::after {
  content: "…";
  animation: puntos 1.2s steps(4) infinite;
}
@keyframes puntos {
  0% {
    opacity: 0.2;
  }
  50% {
    opacity: 1;
  }
  100% {
    opacity: 0.2;
  }
}
.jugador-datos {
  display: grid;
  gap: 6px;
  width: 100%;
  margin: 0;
}
.jugador-datos > div {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 8px;
  padding: 7px 11px;
  color: var(--c4-papel-tinta);
  background:
    radial-gradient(ellipse at 50% 0%, var(--c4-papel-brillo), transparent 62%),
    linear-gradient(
      180deg,
      var(--c4-pergamino-claro) 0%,
      var(--c4-pergamino-medio) 58%,
      var(--c4-pergamino-oscuro) 100%
    );
  border: 1px solid var(--c4-papel-borde);
  border-radius: 6px;
  box-shadow:
    inset 0 0 0 1px color-mix(in srgb, var(--c4-papel-brillo) 56%, transparent),
    inset 0 -5px 8px color-mix(in srgb, var(--c4-papel-sombra-interior) 89%, transparent),
    0 2px 4px rgba(0, 0, 0, 0.35);
  text-shadow: 0 1px 0 color-mix(in srgb, var(--c4-papel-brillo) 72%, transparent);
}
.jugador-datos dt {
  color: var(--c4-papel-etiqueta);
  font-size: 12px;
  letter-spacing: 0.07em;
  text-transform: uppercase;
}
.jugador-datos dd {
  margin: 0;
  color: var(--c4-papel-tinta);
  font-family: var(--c4-fuente-mono);
  font-size: 16px;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
}

.mesa-marco {
  position: relative;
  filter: drop-shadow(0 7px 7px #26100055);
}
.tablero-juego {
  width: 100%;
  max-width: 700px;
  margin-inline: auto;
}
.celebracion-victoria {
  position: absolute;
  inset: 0;
  z-index: 2;
  overflow: hidden;
  pointer-events: none;
}
.cartel-victoria {
  position: absolute;
  top: clamp(2px, 1.2vw, 8px);
  left: 50%;
  display: inline-flex;
  align-items: center;
  gap: 10px;
  margin: 0;
  padding: 4px clamp(14px, 3vw, 22px);
  background: linear-gradient(
    180deg,
    color-mix(in srgb, var(--c4-papel-grad-1) 94%, transparent),
    color-mix(in srgb, var(--c4-papel-grad-3) 94%, transparent)
  );
  border: 1px solid var(--c4-papel-borde);
  border-radius: 3px;
  box-shadow:
    inset 0 0 0 1px color-mix(in srgb, var(--c4-papel-brillo-alto) 63%, transparent),
    inset 0 0 0 3px color-mix(in srgb, var(--c4-papel-borde) 26%, transparent),
    0 4px 12px -6px rgba(20, 10, 4, 0.65);
  color: var(--c4-papel-tinta);
  font-family: var(--c4-fuente-titulo);
  font-size: clamp(15px, 2.4vw, 22px);
  font-weight: 700;
  letter-spacing: 0.1em;
  line-height: 1.15;
  text-shadow: 0 1px 0 color-mix(in srgb, var(--c4-papel-brillo) 78%, transparent);
  transform: translateX(-50%);
  animation: cartel-victoria 520ms var(--c4-curva) both;
}
.cartel-victoria::before,
.cartel-victoria::after {
  content: "";
  width: clamp(18px, 4vw, 42px);
  height: 1px;
  background: linear-gradient(90deg, transparent, var(--c4-papel-acento-3));
}
.cartel-victoria::after {
  background: linear-gradient(90deg, var(--c4-papel-acento-3), transparent);
}
@keyframes cartel-victoria {
  from {
    opacity: 0;
    transform: translate(-50%, -6px) scale(0.96);
  }
  to {
    opacity: 1;
    transform: translate(-50%, 0) scale(1);
  }
}
.particula {
  position: absolute;
  left: var(--p-x);
  top: var(--p-y);
  width: var(--p-tam);
  height: var(--p-tam);
  border-radius: 50%;
  background: radial-gradient(circle at 35% 30%, #fff7d6, #e8c46a 60%, #a97824);
  box-shadow: 0 0 4px rgba(255, 220, 140, 0.55);
  opacity: 0;
  animation: particula-oro var(--p-dur) ease-out both;
  animation-delay: var(--p-retardo);
}
@keyframes particula-oro {
  0% {
    opacity: 0;
    transform: translate(0, 8px) scale(0.7);
  }
  20% {
    opacity: 0.85;
  }
  70% {
    opacity: 0.65;
  }
  100% {
    opacity: 0;
    transform: translate(var(--p-dx), var(--p-dy)) scale(1);
  }
}
.aviso {
  position: relative;
  display: flex;
  align-items: flex-start;
  gap: 10px;
  margin: 0;
  padding: 11px 18px 11px 15px;
  color: #f9edce;
  background:
    var(--c4-grano), radial-gradient(ellipse at 50% 0%, rgba(126, 186, 172, 0.24), transparent 62%),
    linear-gradient(166deg, #1e504d 0%, #133a39 46%, #0b2728 100%);
  background-blend-mode: soft-light, normal, normal;
  border: 1px solid rgba(201, 162, 92, 0.85);
  border-radius: 6px;
  box-shadow:
    inset 0 0 0 1px rgba(255, 233, 180, 0.24),
    inset 0 0 0 4px #123635,
    inset 0 0 0 5px rgba(201, 162, 92, 0.4),
    0 12px 24px -16px rgba(0, 0, 0, 0.85);
  font-size: 15px;
  font-weight: 600;
  line-height: 1.4;
  text-align: left;
  text-shadow: 0 1px 1px rgba(0, 0, 0, 0.55);
}
.aviso::before {
  content: "";
  flex: 0 0 9px;
  width: 9px;
  height: 9px;
  margin-top: 0.42em;
  border-radius: 50%;
  background: radial-gradient(circle at 35% 30%, #fff7d6, #e8c46a 60%, #a97824);
  box-shadow: 0 0 7px rgba(232, 196, 106, 0.55);
}
.aviso-victoria {
  border-color: rgba(244, 207, 133, 0.95);
  box-shadow:
    inset 0 0 0 1px rgba(255, 243, 205, 0.34),
    inset 0 0 0 4px #1a4b3f,
    inset 0 0 0 5px rgba(244, 207, 133, 0.58),
    0 12px 26px -16px rgba(0, 0, 0, 0.85);
}
.aviso-victoria::before {
  background: radial-gradient(circle at 35% 30%, #fffbe8, #f4cf85 58%, #b07f2c);
  box-shadow: 0 0 9px rgba(244, 207, 133, 0.75);
}
.aviso-amenaza {
  border-color: rgba(226, 140, 120, 0.9);
  background:
    var(--c4-grano), radial-gradient(ellipse at 50% 0%, rgba(232, 150, 120, 0.26), transparent 62%),
    linear-gradient(166deg, #6a2421 0%, #481716 46%, #2b0d0d 100%);
  color: #ffe9dc;
  box-shadow:
    inset 0 0 0 1px rgba(255, 226, 205, 0.26),
    inset 0 0 0 4px #2c0e0e,
    inset 0 0 0 5px rgba(200, 110, 92, 0.45),
    0 12px 26px -16px rgba(0, 0, 0, 0.85);
}
.aviso-amenaza::before {
  background: radial-gradient(circle at 35% 30%, #ffe1d2, #d96a55 60%, #8a2d25);
  box-shadow: 0 0 9px rgba(220, 110, 90, 0.7);
}
.aviso-sugerencia::before {
  display: none;
}
.aviso-icono {
  flex: 0 0 16px;
  width: 16px;
  height: 16px;
  margin-top: 0.15em;
  color: #e8c46a;
}
.mensaje-ayuda {
  font-style: italic;
}
.aplicacion .acciones-titulo {
  margin: 4px 0 0;
  font-size: 17px;
}
.aplicacion .juego-acciones {
  display: grid;
  gap: 9px;
  width: 100%;
  margin-top: 4px;
}
.aplicacion .juego-acciones .boton {
  justify-content: flex-start;
  width: 100%;
  min-height: 44px;
  padding: 9px 13px;
  border-radius: 6px;
  color: var(--c4-papel-tinta);
  background:
    radial-gradient(ellipse at 50% 0%, var(--c4-papel-brillo), transparent 62%),
    linear-gradient(
      180deg,
      var(--c4-pergamino-claro) 0%,
      var(--c4-pergamino-medio) 58%,
      var(--c4-pergamino-oscuro) 100%
    );
  border: 1px solid var(--c4-papel-borde);
  box-shadow:
    inset 0 0 0 1px color-mix(in srgb, var(--c4-papel-brillo) 56%, transparent),
    inset 0 -5px 8px color-mix(in srgb, var(--c4-papel-sombra-interior) 89%, transparent),
    0 2px 4px rgba(0, 0, 0, 0.35);
  text-shadow: 0 1px 0 color-mix(in srgb, var(--c4-papel-brillo) 72%, transparent);
}
.aplicacion .juego-acciones .boton .icono {
  color: var(--c4-papel-acento);
}
.aplicacion .juego-acciones .boton:hover:not(:disabled) {
  border-color: var(--c4-laton-claro);
  color: var(--c4-papel-acento);
  transform: translateY(-1px);
  background:
    radial-gradient(ellipse at 50% 0%, var(--c4-papel-brillo-alto), transparent 62%),
    linear-gradient(
      180deg,
      var(--c4-papel-hover-1) 0%,
      var(--c4-papel-hover-2) 58%,
      var(--c4-papel-hover-3) 100%
    );
  box-shadow:
    inset 0 0 0 1px color-mix(in srgb, var(--c4-papel-acento) 14%, transparent),
    0 3px 7px rgba(0, 0, 0, 0.38);
}
.aplicacion .juego-acciones .boton:active:not(:disabled) {
  transform: translateY(1px);
  box-shadow:
    inset 0 2px 5px rgba(90, 62, 30, 0.35),
    inset 0 1px 0 rgba(255, 255, 255, 0.35),
    0 1px 2px rgba(0, 0, 0, 0.3);
}
.aplicacion .juego-acciones .boton:disabled {
  opacity: 0.5;
  filter: grayscale(0.25);
  box-shadow: none;
}

/* --- Velo y diálogos --- */
.velo {
  position: fixed;
  inset: 0;
  z-index: 40;
  display: grid;
  place-items: center;
  padding: 18px;
  overflow: auto;
  background: color-mix(in srgb, var(--c4-fondo) 74%, transparent);
  backdrop-filter: blur(8px);
  animation: velo-entrar var(--c4-dur-panel) var(--c4-curva) both;
}
@keyframes velo-entrar {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}
.aplicacion .dialogo {
  width: min(500px, 100%);
  padding: 28px;
  text-align: center;
  animation: dialogo-entrar var(--c4-dur-panel) var(--c4-curva) both;
}
@keyframes dialogo-entrar {
  from {
    opacity: 0;
    transform: translateY(10px) scale(0.985);
  }
  to {
    opacity: 1;
    transform: none;
  }
}
.dialogo:focus-visible {
  outline: 2px solid var(--c4-foco);
  outline-offset: 3px;
}
.dialogo-marca {
  margin: 0 0 10px;
  color: var(--c4-acento);
  font-family: var(--c4-fuente);
  font-size: 12.5px;
  font-weight: 700;
  letter-spacing: 0.16em;
  text-transform: uppercase;
}
.dialogo-marca span {
  color: var(--c4-texto-suave);
}
.aplicacion .dialogo h2 {
  font-size: clamp(26px, 4vw, 34px);
}
.dialogo .resultado-victoria {
  color: var(--c4-acento);
}
.dialogo .resultado-derrota {
  color: var(--c4-peligro);
}
.dialogo .resultado-empate {
  color: var(--c4-acento-3);
}
.resultado-texto {
  margin: 9px 0 17px;
  color: var(--c4-texto-suave);
  font-size: 16px;
  line-height: 1.55;
}
.resultado-datos {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin: 0 0 17px;
}
.resultado-datos > div {
  flex: 1 1 100px;
  padding: 11px 10px;
  background:
    linear-gradient(180deg, color-mix(in srgb, var(--c4-papel-brillo-alto) 60%, transparent), transparent 58%),
    color-mix(in srgb, var(--c4-superficie-2) 64%, transparent);
  border: 1px solid var(--ui-borde-oro);
  border-radius: var(--c4-radio-m);
  box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--c4-papel-brillo-alto) 43%, transparent);
  text-align: center;
}
.resultado-datos dt {
  color: var(--c4-texto-tenue);
  font-size: 12px;
  letter-spacing: 0.06em;
  text-transform: uppercase;
}
.resultado-datos dd {
  margin: 4px 0 0;
  font-family: var(--c4-fuente-mono);
  font-size: 19px;
  font-weight: 700;
}
.resultado-serie {
  margin: 0 0 14px;
  color: var(--c4-acento-3);
  font-size: 16px;
  font-weight: 700;
}
.dialogo-acciones {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 8px;
}
.aplicacion .dialogo.confirmacion h2 {
  margin-bottom: 16px;
  font-size: 21px;
}
.aplicacion .dialogo.desbloqueo {
  width: min(440px, 100%);
}
.desbloqueo-etiqueta {
  margin: 0;
  color: var(--c4-acento);
  font-family: var(--c4-fuente-titulo);
  font-size: 13px;
  font-weight: 700;
  letter-spacing: 0.16em;
  text-transform: uppercase;
}
.desbloqueo-figura {
  position: relative;
  isolation: isolate;
  display: grid;
  place-items: center;
  width: clamp(152px, 42vw, 196px);
  margin: 10px auto 4px;
}
.desbloqueo-halo {
  position: absolute;
  inset: -16%;
  z-index: 0;
  border-radius: 50%;
  background: radial-gradient(
    circle,
    rgba(244, 207, 133, 0.5),
    rgba(244, 207, 133, 0.15) 48%,
    transparent 72%
  );
  filter: blur(2px);
  animation: desbloqueo-halo 900ms var(--c4-curva) 60ms both;
}
@keyframes desbloqueo-halo {
  from {
    opacity: 0;
    transform: scale(0.7);
  }
  to {
    opacity: 1;
    transform: scale(1);
  }
}
.desbloqueo-medalla {
  position: relative;
  z-index: 1;
  display: block;
  width: 100%;
  height: auto;
  aspect-ratio: 5 / 6;
  animation: desbloqueo-medalla 560ms var(--c4-curva) 80ms both;
}
@keyframes desbloqueo-medalla {
  from {
    opacity: 0;
    transform: translateY(8px) scale(0.86);
  }
  to {
    opacity: 1;
    transform: none;
  }
}
.desbloqueo-destello {
  position: absolute;
  inset: 0;
  z-index: 2;
  overflow: hidden;
  pointer-events: none;
  -webkit-mask-image: var(--medalla);
  -webkit-mask-position: center;
  -webkit-mask-size: contain;
  -webkit-mask-repeat: no-repeat;
  mask-image: var(--medalla);
  mask-position: center;
  mask-size: contain;
  mask-repeat: no-repeat;
}
.desbloqueo-destello::before {
  content: "";
  position: absolute;
  top: -25%;
  bottom: -25%;
  left: -45%;
  width: 38%;
  background: linear-gradient(90deg, transparent, rgba(255, 252, 232, 0.9), transparent);
  opacity: 0;
  transform: rotate(18deg);
  animation: desbloqueo-brillo 820ms ease-in-out 250ms both;
}
@keyframes desbloqueo-brillo {
  0% {
    opacity: 0;
    transform: rotate(18deg) translateX(0);
  }
  20% {
    opacity: 0.9;
  }
  80% {
    opacity: 0.9;
  }
  100% {
    opacity: 0;
    transform: rotate(18deg) translateX(520%);
  }
}
.desbloqueo-distincion {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  margin: 4px 0 2px;
  color: var(--c4-acento-3);
  font-family: var(--c4-fuente-titulo);
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.16em;
  text-transform: uppercase;
}
.desbloqueo-distincion::before,
.desbloqueo-distincion::after {
  content: "";
  width: min(52px, 14vw);
  height: 1px;
  background: linear-gradient(90deg, transparent, currentColor);
}
.desbloqueo-distincion::after {
  background: linear-gradient(90deg, currentColor, transparent);
}
.aplicacion .desbloqueo-nombre {
  margin-top: 2px;
  color: var(--c4-texto);
  font-size: clamp(25px, 4vw, 32px);
}
.desbloqueo-descripcion {
  margin: 8px 0 18px;
  color: var(--c4-texto-suave);
  font-size: 16px;
  line-height: 1.5;
}

/* --- Progreso --- */
.vacio {
  display: grid;
  justify-items: center;
  gap: 10px;
  padding: 46px 20px;
  text-align: center;
}
.vacio .icono {
  width: 48px;
  height: 48px;
  color: var(--c4-acento);
}
.vacio p {
  max-width: 44ch;
  margin: 0 0 8px;
  color: var(--c4-texto-suave);
}
.kpis {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 12px;
  margin: 0 0 18px;
}
.kpi {
  padding: 15px 17px;
  background:
    radial-gradient(ellipse at top left, color-mix(in srgb, var(--ui-oro) 12%, transparent), transparent 60%),
    linear-gradient(
      170deg,
      var(--c4-superficie),
      color-mix(in srgb, var(--c4-superficie-2) 65%, var(--c4-superficie))
    );
  border: 1px solid var(--ui-borde-oro);
  border-radius: var(--c4-radio-m);
  box-shadow:
    inset 0 0 0 1px color-mix(in srgb, var(--ui-oro) 14%, transparent),
    inset 0 1px 0 color-mix(in srgb, #fff 10%, transparent),
    var(--c4-sombra-suave);
}
.kpi dt {
  color: var(--c4-texto-suave);
  font-family: var(--c4-fuente-mono);
  font-size: 12px;
  letter-spacing: 0.09em;
  text-transform: uppercase;
}
.kpi dd {
  margin: 6px 0 0;
  font-family: var(--c4-fuente-titulo);
  font-size: 34px;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
}
.progreso-rejilla {
  display: grid;
  grid-template-columns: repeat(12, 1fr);
  gap: 14px;
}
.aplicacion .progreso-rejilla .panel h2 {
  margin-bottom: 10px;
  font-size: 20px;
}
.progreso-rejilla .panel.donut,
.progreso-rejilla .panel.linea,
.progreso-rejilla .panel.dificultad,
.progreso-rejilla .panel.actividad {
  grid-column: span 6;
}
.progreso-rejilla .panel.logros,
.progreso-rejilla .panel.historial {
  grid-column: span 12;
}
.panel-descripcion {
  margin: -4px 0 11px;
  color: var(--c4-texto-suave);
  font-size: 14.5px;
  line-height: 1.5;
}
.leyenda {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 10px 16px;
  margin: 10px 0 0;
  padding: 0;
  list-style: none;
  color: var(--c4-texto-suave);
  font-size: 13.5px;
}
.leyenda li {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}
.muestra {
  width: 9px;
  height: 9px;
  border-radius: 50%;
}
.muestra.victorias {
  background: var(--c4-acento);
}
.muestra.derrotas {
  background: var(--c4-peligro);
}
.muestra.empates {
  background: var(--c4-acento-3);
}
.rejilla-logros {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 10px;
}
.historial-controles {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 10px 14px;
  margin-bottom: 12px;
}
.logros-personajes {
  flex-wrap: wrap;
  margin: 0 0 12px;
}
.historial-filtro {
  margin: 0;
  min-inline-size: 0;
}
.historial-paginacion {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
}
.historial-pagina {
  margin: 0;
  min-width: 8em;
  text-align: center;
  color: var(--c4-texto-suave);
  font-family: var(--c4-fuente-mono);
  font-size: 13.5px;
  font-variant-numeric: tabular-nums;
}
.aplicacion .historial-paginacion .boton {
  padding: 7px 14px;
  font-size: 14px;
}
.historial-cabecera,
.historial-fila {
  display: grid;
  grid-template-columns: 110px minmax(84px, 0.8fr) minmax(104px, 1fr) minmax(96px, auto) 72px 96px;
  align-items: center;
  gap: 10px;
}
.historial-cabecera {
  padding: 0 4px 6px;
  border-bottom: 1px solid color-mix(in srgb, var(--c4-borde) 70%, transparent);
  color: var(--c4-texto-tenue);
  font-family: var(--c4-fuente-titulo);
  font-size: 11.5px;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}
.historial-cabecera span:nth-child(5),
.historial-cabecera span:nth-child(6),
.historial-duracion,
.historial-movimientos {
  text-align: right;
}
.historial-lista {
  margin: 0;
  padding: 0;
  list-style: none;
  display: grid;
  gap: 2px;
}
.historial-fila {
  padding: 8px 4px;
  border-bottom: 1px solid color-mix(in srgb, var(--c4-borde) 55%, transparent);
  font-size: 14px;
}
.historial-fila:last-child {
  border-bottom: 0;
}
.resultado-chip {
  min-width: 80px;
  padding: 3px 9px;
  border: 1px solid var(--c4-borde);
  border-radius: 999px;
  background: linear-gradient(180deg, rgba(255, 250, 235, 0.5), rgba(180, 145, 86, 0.1));
  font-size: 12.5px;
  font-weight: 700;
  text-align: center;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.35);
}
.chip-victoria {
  color: var(--c4-acento);
  border-color: color-mix(in srgb, var(--c4-acento) 45%, var(--c4-borde));
}
.chip-derrota {
  color: var(--c4-peligro);
  border-color: color-mix(in srgb, var(--c4-peligro) 45%, var(--c4-borde));
}
.chip-empate {
  color: var(--c4-acento-3);
  border-color: color-mix(in srgb, var(--c4-acento-3) 45%, var(--c4-borde));
}
.historial-nivel {
  font-weight: 700;
}
.historial-modo,
.historial-fecha,
.historial-duracion,
.historial-movimientos {
  color: var(--c4-texto-suave);
}
.historial-duracion,
.historial-movimientos {
  font-family: var(--c4-fuente-mono);
  font-variant-numeric: tabular-nums;
}
.historial-vacio {
  margin: 4px 0 0;
  color: var(--c4-texto-suave);
  font-size: 14.5px;
}

.separador-pie {
  position: relative;
  z-index: 2;
  display: grid;
  place-items: center;
  padding: 10px 0 0;
  margin-bottom: -8px;
}
.separador-pie img {
  display: block;
  width: min(460px, 78vw);
  height: auto;
  opacity: 0.88;
  filter: drop-shadow(0 2px 4px color-mix(in srgb, var(--c4-fondo) 45%, transparent));
}
.pie {
  position: relative;
  display: grid;
  place-items: center;
  width: 100%;
  max-width: 1000px;
  margin-inline: auto;
  padding: 0 0 clamp(6px, 1.2vw, 14px);
  background: radial-gradient(
    ellipse at 50% 62%,
    color-mix(in srgb, var(--c4-acento-3) 15%, transparent),
    transparent 68%
  );
  color: var(--c4-texto-suave);
  font-size: 13.5px;
  line-height: 1.35;
}
.pie-arte,
.pie-leyenda {
  grid-area: 1 / 1;
}
.pie-arte {
  display: block;
  width: 100%;
  height: auto;
  pointer-events: none;
  user-select: none;
}
.pie-leyenda {
  display: grid;
  justify-items: center;
  gap: 3px;
  width: min(38%, 350px);
  padding-inline: 2px;
  text-align: center;
  text-shadow:
    0 1px 2px color-mix(in srgb, var(--c4-fondo) 70%, transparent),
    0 0 14px color-mix(in srgb, var(--c4-fondo) 62%, transparent);
}
.pie-ornamento {
  display: block;
  width: min(190px, 76%);
  height: 16px;
  margin-bottom: 1px;
  background: url("/art/filigrana.svg") center / contain no-repeat;
  opacity: 0.82;
}
.pie-marca {
  display: grid;
  gap: 1px;
  color: var(--c4-texto);
  font-family: var(--c4-fuente-titulo);
  font-size: clamp(19px, 2.1vw, 25px);
  font-weight: 700;
  letter-spacing: 0.11em;
  line-height: 1.15;
}
.pie-marca em {
  display: block;
  margin-top: 2px;
  color: var(--c4-texto-suave);
  font-family: var(--c4-fuente);
  font-size: clamp(11.5px, 1.05vw, 13px);
  font-style: normal;
  font-weight: 600;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}
.pie-lema {
  color: var(--c4-acento-3);
  font-size: clamp(13px, 1.15vw, 15px);
  font-style: italic;
  letter-spacing: 0.03em;
}

.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0 0 0 0);
  white-space: nowrap;
  border: 0;
}

/* --- Adaptación a pantallas estrechas --- */
@media (max-width: 1024px) {
  .protagonistas-rejilla,
  .inicio-academia {
    grid-template-columns: 1fr;
  }
  .inicio-academia-texto h2 {
    max-width: 20ch;
  }
  .inicio-academia-separador {
    width: min(220px, 70%);
  }
}
@media (max-width: 980px) {
  .escena-inicio {
    background: linear-gradient(180deg, #0b1a19, #142624);
  }
  .escena-inicio::before {
    height: clamp(220px, 46vw, 380px);
    max-height: none;
    background-position: center 28%;
    -webkit-mask-image: linear-gradient(180deg, #000 0%, #000 64%, transparent 100%);
    mask-image: linear-gradient(180deg, #000 0%, #000 64%, transparent 100%);
  }
  .escena-inicio .hero {
    grid-template-columns: 1fr;
    min-height: 0;
    padding-top: calc(clamp(220px, 46vw, 380px) - 16px);
    padding-bottom: 34px;
  }
  .escena-inicio::after {
    display: none;
  }
  .hero-texto {
    max-width: 560px;
  }
  .inicio-previa {
    grid-template-columns: 1fr;
  }
  .config-rejilla {
    grid-template-columns: 1fr;
  }
  .config-previa {
    position: static;
  }
  .arena {
    grid-template-columns: 1fr 1fr;
    grid-template-areas:
      "tablero tablero"
      "mensajes mensajes"
      "vitrina vitrina"
      "humano rival";
  }
  .mesa-marco {
    width: 100%;
    max-width: 720px;
    margin-inline: auto;
  }
  .progreso-rejilla .panel.donut,
  .progreso-rejilla .panel.linea,
  .progreso-rejilla .panel.dificultad,
  .progreso-rejilla .panel.actividad {
    grid-column: span 12;
  }
}
@media (min-width: 761px) and (max-width: 960px) {
  .cabecera-barra-interior {
    justify-content: space-between;
  }
  .acciones-cabecera {
    position: static;
  }
}
@media (max-width: 760px) {
  .rejilla-logros {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .como-jugar-titulo {
    white-space: normal;
  }
  .inicio-tratados {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .progreso-rejilla .panel.logros {
    padding-inline: 8px;
    overflow-wrap: anywhere;
  }
  .cabecera-barra-interior {
    flex-direction: column;
    gap: 6px;
    padding-block: 6px;
  }
  .acciones-cabecera {
    position: static;
    order: -1;
    justify-content: center;
  }
  .navegacion {
    width: 100%;
    justify-content: center;
  }
  .navegacion-interior {
    width: 100%;
    flex-wrap: nowrap;
    justify-content: space-between;
    gap: 2px;
  }
  .nav-boton {
    flex: 1 1 auto;
    flex-direction: column;
    gap: 2px;
    min-height: 0;
    padding: 0.3rem 0.2rem;
    font-size: 0.68rem;
  }
  .juego-cabecera {
    gap: 8px 10px;
  }
  .juego-datos {
    gap: 3px;
  }
  .chip {
    padding: 3px 5px;
  }
  .niveles {
    grid-template-columns: repeat(auto-fit, minmax(115px, 1fr));
  }
  .previa-duelo {
    gap: 8px;
  }
  .aplicacion .previa-nombre {
    font-size: 18px;
  }
  .juego-cabecera > .boton-icono {
    margin-left: auto;
  }
  .panel-jugador {
    padding: 12px 10px;
  }
  .retrato {
    width: 78px;
    height: 78px;
  }
  .retrato.retrato-medallon {
    width: 92px;
  }
  .historial-cabecera {
    display: none;
  }
  .historial-fila {
    display: flex;
    flex-wrap: wrap;
    gap: 6px 10px;
  }
  .historial-paginacion {
    width: 100%;
    justify-content: space-between;
  }
  .historial-duracion,
  .historial-movimientos {
    text-align: left;
  }
  .historial-duracion::before,
  .historial-movimientos::before {
    content: attr(data-etiqueta) ": ";
    color: var(--c4-texto-tenue);
    font-family: var(--c4-fuente);
    font-size: 12.5px;
  }
  .separador-pie {
    margin-bottom: 0;
    padding-top: 8px;
  }
  .pie {
    grid-template-rows: auto auto;
    gap: 8px;
    padding-bottom: 14px;
  }
  .pie-arte,
  .pie-leyenda {
    grid-area: auto;
  }
  .pie-leyenda {
    width: 100%;
    padding-inline: clamp(14px, 4vw, 24px);
    text-shadow: none;
  }
  .pie-marca {
    font-size: 21px;
  }
  .pie-ornamento {
    width: min(170px, 58%);
  }
}
@media (max-width: 640px) {
  .marca-cartela {
    width: min(310px, 78vw);
  }
  .navegacion-interior {
    flex-wrap: wrap;
    justify-content: center;
  }
  .nav-boton {
    flex: 1 1 30%;
    padding: 0.35rem 0.4rem;
    font-size: 0.84rem;
  }
}
@media (max-width: 560px) {
  .kpis {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .arena {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    grid-template-areas:
      "tablero tablero"
      "mensajes mensajes"
      "vitrina vitrina"
      "humano rival";
    gap: 10px;
  }
  .arena .panel-jugador {
    padding: 14px 6px;
    align-self: stretch;
    gap: 5px;
    overflow-wrap: anywhere;
  }
  .jugador-datos > div,
  .aplicacion .juego-acciones .boton {
    padding: 5px;
    gap: 3px;
  }
  .jugador-fichas {
    flex-direction: column;
  }
  .protagonistas-lista {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
  .hero-indicadores {
    gap: 7px 8px;
    margin-bottom: 18px;
  }
  .hero-indicador {
    gap: 4px;
    padding-inline: 0;
  }
  .hero-indicador + .hero-indicador::before {
    display: none;
  }
  .hero-indicador-cifra {
    font-size: 17px;
  }
  .hero-indicador-etiqueta {
    font-size: 8.5px;
    letter-spacing: 0.06em;
  }
  .hero-acciones .boton {
    flex: 1 1 100%;
  }
  .aplicacion .inicio-academia .boton,
  .aplicacion .inicio-honores-pie .boton {
    width: 100%;
  }
  .config-ajustes {
    grid-template-columns: 1fr;
  }
  .continuar {
    flex-wrap: wrap;
  }
  .continuar-detalle {
    flex: 1 1 100%;
    margin-left: 0;
  }
}

/* Con movimiento reducido no hay desplazamientos decorativos. */
@media (prefers-reduced-motion: reduce) {
  .vista:not(.juego),
  .arena,
  .velo,
  .aplicacion .dialogo,
  .aplicacion .panel:not(.dialogo),
  .tarjeta,
  .kpi,
  .rejilla-logros > *,
  .protagonista,
  .inicio-tratado,
  .escena-inicio .hero,
  .hero-duelo,
  .estado.pensando::after,
  .cartel-victoria,
  .particula,
  .desbloqueo-halo,
  .desbloqueo-medalla,
  .desbloqueo-destello::before,
  .vitrina :deep(.vitrina-halo),
  .vitrina :deep(.vitrina-imagen),
  .inicio-honores :deep(.vitrina-logro.desbloqueada .vitrina-halo) {
    animation: none;
  }
  .particula,
  .desbloqueo-destello,
  .vitrina :deep(.vitrina-halo) {
    display: none;
  }
  .nav-boton,
  .aplicacion .boton,
  .tarjeta.modo,
  .tarjeta.nivel,
  .tarjeta.modo-config,
  .inicio-tratado-portada img,
  .inicio-tratado-portada-provisional,
  .modo-emblema .icono,
  .segmentado button,
  .aplicacion .boton-icono,
  .marca-imagen,
  .continuar,
  .interruptor-pista,
  .interruptor-pista::after,
  .vitrina :deep(.vitrina-tooltip) {
    transition: none;
  }
  .aplicacion .inicio-academia .inicio-tratado:hover .inicio-tratado-portada img,
  .tarjeta.modo:hover .modo-emblema .icono,
  .tarjeta.modo:focus-visible .modo-emblema .icono {
    transform: none;
  }
  .nav-boton:hover,
  .nav-boton:active,
  .nav-boton.activa:active,
  .tarjeta.modo:hover,
  .tarjeta.modo:active,
  .tarjeta.nivel:hover,
  .tarjeta.nivel:active,
  .tarjeta.modo-config:hover,
  .tarjeta.modo-config:has(input):active,
  .segmentado button:hover,
  .segmentado button:active,
  .segmentado button[aria-pressed="true"]:active,
  .aplicacion .boton-icono:hover,
  .aplicacion .boton-icono:active,
  .aplicacion .juego-cabecera > .boton-icono:active,
  .continuar:hover,
  .continuar:active,
  .aplicacion .boton:hover:not(:disabled),
  .aplicacion .boton:active:not(:disabled),
  .aplicacion .boton.primario:hover:not(:disabled),
  .aplicacion .boton.primario:active:not(:disabled),
  .aplicacion .boton.secundario:hover:not(:disabled),
  .aplicacion .boton.secundario:active:not(:disabled),
  .aplicacion .boton.destructivo:hover:not(:disabled),
  .aplicacion .boton.destructivo:active:not(:disabled),
  .aplicacion .boton.fantasma:hover:not(:disabled),
  .aplicacion .juego-acciones .boton:hover:not(:disabled),
  .aplicacion .juego-acciones .boton:active:not(:disabled) {
    transform: none;
  }
}
</style>
