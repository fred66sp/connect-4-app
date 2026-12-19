<script lang="ts">
/**
 * CONNECT IV — raíz de la interfaz. Orquesta vistas, partida, IA en
 * segundo plano, persistencia y progresión. Las reglas viven en el motor; el
 * ciclo de partida, en el dominio; aquí solo se conecta todo.
 */
import { defineComponent, markRaw } from "vue";
import type { Idioma } from "../comun/idioma.ts";
import {
  amenazaInmediata,
  aplicarJugadaHumana,
  aplicarJugadaMaquina,
  type Comienzo,
  crearPartida,
  crearSerie,
  deshacerPermitido,
  deshacerRonda,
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
  sugerirColumna,
  victoriaInmediata,
} from "../dominio/index.ts";
import { buscarMovimiento, NIVELES_IA, type NivelIa } from "../ia/index.ts";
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
  PREFERENCIAS_POR_DEFECTO,
} from "../persistencia/index.ts";
import {
  calcularEstadisticas,
  cargarHistorial,
  cargarLogros,
  crearRegistro,
  guardarHistorial,
  guardarLogros,
  LOGROS,
  type Logro,
  nuevosLogros,
  type RegistroPartida,
  valorLogro,
} from "../progresion/index.ts";
import { crearAlmacenLocal } from "./almacen-local.ts";
import Icono from "./Icono.vue";
import { crearGestorIa, type FuenteIa, type GestorIa } from "./ia-gestor.ts";
import MedallaLogro, { type FormaMedalla } from "./MedallaLogro.vue";
import ProgresoActividad from "./ProgresoActividad.vue";
import ProgresoBarras from "./ProgresoBarras.vue";
import ProgresoDonut from "./ProgresoDonut.vue";
import ProgresoLinea from "./ProgresoLinea.vue";
import { crearReproductorSonido, type EventoSonido, type ReproductorSonido } from "./sonido.ts";
import TableroConnect from "./TableroConnect.vue";
import { type ClaveTexto, t } from "./textos.ts";

type Vista = "inicio" | "configuracion" | "juego" | "progreso";

/** Espera visible de la máquina: nunca responde de forma instantánea. */
export const DURACION_MAQUINA_MINIMA_MS = 520;
/** Duración de la caída visual; el estado lógico ya está aplicado antes. */
export const DURACION_CAIDA_MS = 340;

const FORMAS_LOGRO: Readonly<Record<Logro, FormaMedalla>> = {
  primera_victoria: "estrella",
  racha_tres: "rayo",
  victoria_facil: "escudo",
  victoria_dificil: "escudo",
  victoria_experto: "trofeo",
  victoria_sin_ayudas: "estrella",
  diez_partidas: "trofeo",
  serie_ganada: "rayo",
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
      queueMicrotask(() => {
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
    Icono,
    TableroConnect,
    ProgresoDonut,
    ProgresoBarras,
    ProgresoLinea,
    ProgresoActividad,
    MedallaLogro,
  },
  data() {
    return {
      vista: "inicio" as Vista,
      idioma: "es" as Idioma,
      apariencia: "" as Apariencia,
      sonidoActivo: true,
      nivel: "normal" as NivelIa,
      modo: "clasica" as ModoJuego,
      comienza: "humano" as Comienzo,
      ayudasActivas: true,
      partida: null as Partida | null,
      serie: null as Serie | null,
      historial: [] as readonly RegistroPartida[],
      logros: [] as readonly Logro[],
      instantaneaPendiente: null as Instantanea | null,
      anuncio: "",
      mensajeAyuda: "",
      animando: false,
      pensando: false,
      resultadoAbierto: false,
      confirmacion: false,
      columnaSugerida: null as number | null,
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
      icono: "inicio" | "jugar" | "configuracion" | "progreso";
      clave: ClaveTexto;
    }[] {
      return [
        { vista: "inicio", icono: "inicio", clave: "nav.inicio" },
        { vista: "juego", icono: "jugar", clave: "nav.jugar" },
        { vista: "configuracion", icono: "configuracion", clave: "nav.configuracion" },
        { vista: "progreso", icono: "progreso", clave: "nav.progreso" },
      ];
    },
    nivelesDisponibles(): NivelIa[] {
      return [...NIVELES_IA];
    },
    modosDisponibles(): { id: ModoJuego; nombre: ClaveTexto; descripcion: ClaveTexto }[] {
      return [
        { id: "clasica", nombre: "modo.clasica", descripcion: "modo.clasica.desc" },
        { id: "rapida", nombre: "modo.rapida", descripcion: "modo.rapida.desc" },
        { id: "mejor_de_tres", nombre: "modo.mejor_de_tres", descripcion: "modo.mejor_de_tres.desc" },
        { id: "entrenamiento", nombre: "modo.entrenamiento", descripcion: "modo.entrenamiento.desc" },
      ];
    },
    aparienciaEfectiva(): "light" | "dark" {
      if (this.apariencia === "light" || this.apariencia === "dark") return this.apariencia;
      if (typeof window !== "undefined" && window.matchMedia?.("(prefers-color-scheme: light)").matches) {
        return "light";
      }
      return "dark";
    },
    modal(): "resultado" | "confirmacion" | null {
      if (this.vista !== "juego") return null;
      if (this.resultadoAbierto) return "resultado";
      return this.confirmacion ? "confirmacion" : null;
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
    avisos(): string[] {
      const partida = this.partida;
      if (!partida || !this.ayudasActivas || partida.estado !== "jugando" || partida.turno !== 1) return [];
      const lista: string[] = [];
      const victoria = victoriaInmediata(partida);
      if (victoria !== null) lista.push(this.texto("juego.ayudaVictoria", { n: victoria + 1 }));
      const amenaza = amenazaInmediata(partida);
      if (amenaza !== null) lista.push(this.texto("juego.ayudaAmenaza", { n: amenaza + 1 }));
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
      let tablero = crearTablero();
      const jugadas: readonly (readonly [number, Jugador])[] = [
        [3, 1],
        [3, 2],
        [2, 1],
        [4, 2],
        [1, 1],
        [5, 2],
        [3, 1],
        [4, 2],
        [4, 1],
        [2, 2],
      ];
      for (const [columna, jugador] of jugadas) {
        const resultado = soltar(tablero, columna, jugador);
        if (resultado) tablero = resultado.tablero;
      }
      return tablero;
    },
    hoy(): string {
      return new Date().toISOString().slice(0, 10);
    },
    estadisticas() {
      return calcularEstadisticas(this.historial, this.hoy);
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
    logrosVista(): {
      id: Logro;
      nombre: string;
      descripcion: string;
      desbloqueado: boolean;
      forma: FormaMedalla;
      progresoTexto: string;
    }[] {
      return LOGROS.map((definicion) => {
        const id = definicion.id as Logro;
        return {
          id,
          nombre: this.texto(`logro.${id}` as ClaveTexto),
          descripcion: this.texto(`logro.${id}.desc` as ClaveTexto),
          desbloqueado: this.logros.includes(id),
          forma: FORMAS_LOGRO[id] ?? "estrella",
          progresoTexto: this.texto("progreso.progresoLogro", {
            valor: valorLogro(id, this.historial),
            meta: definicion.meta,
          }),
        };
      });
    },
    logrosDesbloqueados(): number {
      return this.logros.length;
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
      handler(tipo: string | null) {
        const destino = this.$refs[tipo ?? "nueva"];
        if (destino instanceof HTMLElement) destino.focus();
      },
    },
    apariencia() {
      this.aplicarApariencia();
      this.persistirPreferencias();
    },
    idioma() {
      this.aplicarIdioma();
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
  },
  created() {
    this.almacen = crearAlmacenLocal() ?? crearAlmacenMemoria();
    this.gestor = markRaw(crearGestorIa(crearFuenteNavegador));
    this.reproductor = markRaw(crearReproductorSonido({ activo: () => this.sonidoActivo }));
    this.ahoraMs = Date.now();
    this.inicioMs = this.ahoraMs;
    this.cargarEstado();
  },
  mounted() {
    this.aplicarApariencia();
    this.aplicarIdioma();
  },
  methods: {
    texto(clave: ClaveTexto, valores?: Record<string, string | number>): string {
      return valores ? t(this.idioma, clave, valores) : t(this.idioma, clave);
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
      return `/art/rival-${NIVELES_IA.indexOf(nivel)}-original.webp`;
    },
    elegirRival(nivel: NivelIa): void {
      this.nivel = nivel;
      this.vista = "configuracion";
    },
    nombreModo(modo: ModoJuego): string {
      return this.texto(`modo.${modo}` as ClaveTexto);
    },
    descripcionModo(modo: ModoJuego): string {
      return this.texto(`modo.${modo}.desc` as ClaveTexto);
    },
    cambiarVista(vista: Vista): void {
      if (vista === "juego") {
        this.abrirJuego();
        return;
      }
      this.vista = vista;
    },
    abrirJuego(): void {
      if (this.partida && !partidaTerminada(this.partida)) {
        this.vista = "juego";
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
      this.cancelarIa();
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
      });
      if (registro) {
        this.historial = [...this.historial, registro];
        if (this.almacen) guardarHistorial(this.almacen, this.historial);
      }
      const desbloqueados = nuevosLogros(this.historial, this.logros);
      if (desbloqueados.length > 0) {
        this.logros = [...this.logros, ...desbloqueados];
        if (this.almacen) guardarLogros(this.almacen, this.logros);
      }
      this.reproducir(
        partida.estado === "empate" ? "empate" : partida.estado === "victoria" ? "victoria" : "derrota",
      );
      this.anuncio = this.texto(
        partida.estado === "victoria"
          ? "anuncio.victoria"
          : partida.estado === "derrota"
            ? "anuncio.derrota"
            : "anuncio.empate",
      );
      this.confirmacion = false;
      this.resultadoAbierto = true;
      this.persistirPartida();
    },
    siguienteRonda(): void {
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
    deshacer(): void {
      if (!this.partida) return;
      this.cancelarIa();
      const deshecha = deshacerRonda(this.partida);
      if (!deshecha) return;
      this.partida = deshecha;
      this.resultadoAbierto = false;
      this.reproducir("deshacer");
      this.anunciarTurno();
      this.persistirPartida();
    },
    pedirSugerencia(): void {
      if (!this.partida || !this.puedeJugar) return;
      this.partida = registrarSugerencia(this.partida);
      const columna = sugerirColumna(this.partida);
      this.columnaSugerida = columna;
      this.mensajeAyuda =
        columna === null
          ? this.texto("juego.ayudaSinSugerencia")
          : this.texto("juego.ayudaSugerencia", { n: columna + 1 });
      this.persistirPartida();
    },
    abandonar(): void {
      this.cancelarIa();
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
      this.partida = instantanea.partida;
      this.serie = instantanea.serie;
      this.nivel = instantanea.configuracion.nivel;
      this.modo = instantanea.configuracion.modo;
      this.comienza = instantanea.configuracion.comienza;
      this.ayudasActivas = instantanea.configuracion.ayudas;
      this.idioma = instantanea.idioma;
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
    alternarIdioma(): void {
      this.idioma = this.idioma === "es" ? "en" : "es";
    },
    ciclarApariencia(): void {
      this.apariencia = this.apariencia === "" ? "dark" : this.apariencia === "dark" ? "light" : "";
    },
    aplicarApariencia(): void {
      if (typeof document === "undefined") return;
      if (this.apariencia === "") delete document.documentElement.dataset.theme;
      else document.documentElement.dataset.theme = this.apariencia;
    },
    aplicarIdioma(): void {
      if (typeof document !== "undefined") document.documentElement.lang = this.idioma;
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
        idioma: this.idioma,
        nivel: this.nivel,
        modo: this.modo,
        comienza: this.comienza,
        ayudas: this.ayudasActivas,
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
        idioma: this.idioma,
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
        this.idioma = preferencias.valor.idioma;
        this.nivel = preferencias.valor.nivel;
        this.modo = preferencias.valor.modo;
        this.comienza = preferencias.valor.comienza;
        this.ayudasActivas = preferencias.valor.ayudas;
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

    <a class="salto-contenido" href="#contenido" :inert="!!modal">{{ texto("nav.saltar") }}</a>

    <header class="cabecera" :inert="!!modal">
      <button class="marca" type="button" @click="cambiarVista('inicio')">
        <img class="marca-sky" src="/art/sky-original.webp" alt="" aria-hidden="true">
        <span class="marca-cartela">
          <img
            class="marca-crest"
            src="/art/crest-original.svg"
            alt=""
            aria-hidden="true"
            width="560"
            height="132"
          >
          <span class="marca-texto">
            <span class="marca-nombre">{{ texto("marca.nombre") }}</span>
            <span class="marca-lema">{{ texto("marca.lema") }}</span>
          </span>
        </span>
      </button>

      <div class="cabecera-barra">
        <nav class="navegacion" :aria-label="texto('nav.principal')">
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
            <Icono :nombre="aparienciaEfectiva === 'dark' ? 'oscuro' : 'claro'" />
          </button>
          <button
            class="boton-idioma"
            type="button"
            :aria-label="texto('nav.idioma')"
            @click="alternarIdioma"
          >
            {{ idioma === "es" ? "EN" : "ES" }}
          </button>
        </div>
      </div>
    </header>

    <main id="contenido" class="contenido" tabindex="-1">
      <!-- Inicio -->
      <section v-if="vista === 'inicio'" class="vista inicio" aria-labelledby="titulo-inicio">
        <div class="hero panel pergamino">
          <div class="hero-texto">
            <p class="etiqueta">{{ texto("inicio.capitulo") }}</p>
            <h1 id="titulo-inicio">{{ texto("inicio.titulo") }}</h1>
            <p class="hero-descripcion">{{ texto("inicio.descripcion") }}</p>
            <p class="hero-dato">{{ texto("inicio.etiqueta") }}</p>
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
              <Icono nombre="flecha" />
            </button>
          </div>
          <div class="hero-escena" aria-hidden="true">
            <div class="hero-duelo">
              <figure class="hero-jugador">
                <img class="retrato" src="/art/human-original.webp" alt="" width="144" height="144">
                <figcaption>{{ texto("juego.tu") }}</figcaption>
              </figure>
              <span class="versus">vs</span>
              <figure class="hero-jugador">
                <img class="retrato" :src="retratoRival(nivel)" alt="" width="144" height="144">
                <figcaption>{{ nombreRival(nivel) }}</figcaption>
              </figure>
            </div>
            <div class="hero-tablero tablero-previa">
              <TableroConnect
                :tablero="tableroPrevia"
                :turno="1"
                :linea="null"
                :ultima="null"
                deshabilitado
                :animar="false"
                :idioma="idioma"
              />
            </div>
          </div>
        </div>

        <section class="inicio-seccion">
          <h2 class="titulo-seccion">{{ texto("inicio.modosTitulo") }}</h2>
          <div class="rejilla-modos">
            <button
              v-for="modo in modosDisponibles"
              :key="modo.id"
              type="button"
              class="tarjeta modo"
              @click="elegirModo(modo.id)"
            >
              <span class="modo-cabecera">
                <Icono :nombre="modo.id === 'rapida' ? 'jugar' : 'progreso'" />
                <span class="modo-nombre">{{ texto(modo.nombre) }}</span>
              </span>
              <span class="modo-descripcion">{{ texto(modo.descripcion) }}</span>
            </button>
          </div>
        </section>

        <div class="inicio-inferior">
          <section class="como-jugar panel pergamino" :aria-label="texto('inicio.comoJugar')">
            <h2 class="titulo-seccion">{{ texto("inicio.comoJugar") }}</h2>
            <ol>
              <li>{{ texto("inicio.regla1") }}</li>
              <li>{{ texto("inicio.regla2") }}</li>
              <li>{{ texto("inicio.regla3") }}</li>
            </ol>
          </section>

          <section class="inicio-rivales panel pergamino" :aria-label="texto('inicio.rivalesTitulo')">
            <h2 class="titulo-seccion">{{ texto("inicio.rivalesTitulo") }}</h2>
            <p class="inicio-rivales-desc">{{ texto("inicio.rivalesDesc") }}</p>
            <div class="rejilla-rivales">
              <button
                v-for="opcion in nivelesDisponibles"
                :key="opcion"
                type="button"
                class="tarjeta rival-mini"
                @click="elegirRival(opcion)"
              >
                <img :src="retratoRival(opcion)" alt="" width="144" height="144">
                <strong>{{ nombreRival(opcion) }}</strong>
                <span>{{ nombreNivel(opcion) }}</span>
              </button>
            </div>
          </section>
        </div>
      </section>

      <!-- Configuración -->
      <section
        v-else-if="vista === 'configuracion'"
        class="vista configuracion"
        aria-labelledby="titulo-configuracion"
      >
        <header class="vista-cabecera">
          <p class="etiqueta">{{ texto("config.capitulo") }}</p>
          <h1 id="titulo-configuracion">{{ texto("config.titulo") }}</h1>
          <p class="vista-descripcion">{{ texto("config.descripcion") }}</p>
        </header>

        <div class="config-rejilla">
          <div class="config-formulario">
            <fieldset class="grupo panel pergamino">
              <legend>{{ texto("config.nivel") }}</legend>
              <div class="niveles">
                <label v-for="opcion in nivelesDisponibles" :key="opcion" class="tarjeta nivel">
                  <input v-model="nivel" type="radio" name="nivel" :value="opcion">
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
                </label>
              </div>
            </fieldset>

            <fieldset class="grupo panel pergamino">
              <legend>{{ texto("config.modo") }}</legend>
              <div class="modos-config">
                <label v-for="opcion in modosDisponibles" :key="opcion.id" class="tarjeta modo-config">
                  <input v-model="modo" type="radio" name="modo" :value="opcion.id">
                  <span>{{ texto(opcion.nombre) }}</span>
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

              <fieldset class="grupo panel pergamino">
                <legend>{{ texto("config.idioma") }}</legend>
                <div class="segmentado">
                  <button type="button" :aria-pressed="idioma === 'es'" @click="idioma = 'es'">
                    Español
                  </button>
                  <button type="button" :aria-pressed="idioma === 'en'" @click="idioma = 'en'">
                    English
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
            <div class="previa-rival">
              <p class="etiqueta">{{ texto("config.rivalElegido") }}</p>
              <img
                class="previa-retrato"
                :src="retratoRival(nivel)"
                :alt="texto('retrato.rival', { rival: nombreNivel(nivel) })"
                width="144"
                height="144"
              >
              <h2 class="previa-rival-nombre">{{ nombreNivel(nivel) }}</h2>
              <p class="previa-rival-desc">{{ descripcionNivel(nivel) }}</p>
            </div>
            <div class="tablero-previa">
              <TableroConnect
                :tablero="tableroPrevia"
                :turno="1"
                :linea="null"
                :ultima="null"
                deshabilitado
                :animar="false"
                :idioma="idioma"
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
      <section v-else-if="vista === 'juego' && partida" class="vista juego" aria-labelledby="titulo-juego">
        <header class="juego-cabecera" :inert="!!modal">
          <div class="juego-titulo-bloque">
            <h1 id="titulo-juego" class="juego-titulo">{{ texto("juego.duelo") }}</h1>
          </div>
          <div class="juego-datos">
            <span class="chip">{{ nombreModo(partida.modo) }}</span>
            <span class="chip nivel-chip">{{ nombreNivel(partida.nivel) }}</span>
            <span v-if="serie" class="chip serie">{{ textoSerie }}</span>
          </div>
          <button class="boton-icono" type="button" :aria-label="texto('juego.abandonar')" @click="abandonar">
            <Icono nombre="cerrar" />
          </button>
        </header>

        <div class="arena" :inert="!!modal">
          <aside
            class="panel pergamino panel-jugador humano"
            :class="{ activo: partida.turno === 1 && partida.estado === 'jugando' }"
          >
            <span class="etiqueta">{{ texto("juego.desafiante") }}</span>
            <div class="retrato-marco">
              <img
                class="retrato"
                src="/art/human-original.webp"
                :alt="texto('retrato.humano')"
                width="144"
                height="144"
              >
            </div>
            <h2 class="jugador-nombre">{{ texto("juego.tu") }}</h2>
            <p class="jugador-fichas">
              <span class="ficha-muestra humano" aria-hidden="true" />{{ texto("juego.fichasHumano") }}
            </p>
            <hr class="separador">
            <p class="estado" :class="{ pensando }">{{ estadoTexto }}</p>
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
            <div class="mesa-marco">
              <div class="tablero-juego">
                <TableroConnect
                  :tablero="partida.tablero"
                  :turno="partida.turno"
                  :linea="partida.linea"
                  :ultima="ultimoMovimiento"
                  :deshabilitado="!puedeJugar"
                  :animar="animando"
                  :idioma="idioma"
                  @jugar="jugarColumna"
                />
              </div>
            </div>
            <div v-if="avisos.length > 0" class="avisos">
              <p v-for="aviso in avisos" :key="aviso" class="aviso">{{ aviso }}</p>
            </div>
            <p v-if="mensajeAyuda" class="mensaje-ayuda">{{ mensajeAyuda }}</p>
          </div>

          <aside
            class="panel pergamino panel-jugador rival"
            :class="{ activo: partida.turno === 2 && partida.estado === 'jugando' }"
          >
            <span class="etiqueta">{{ nombreRival(partida.nivel) }}</span>
            <div class="retrato-marco">
              <img
                class="retrato"
                :src="retratoRival(partida.nivel)"
                :alt="texto('retrato.rival', { rival: nombreNivel(partida.nivel) })"
                width="144"
                height="144"
              >
            </div>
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
          >
            <p class="dialogo-marca">{{ texto("marca.nombre") }} <span>· {{ texto("marca.lema") }}</span></p>
            <h2 id="titulo-confirmacion">{{ texto("juego.confirmarNueva") }}</h2>
            <div class="dialogo-acciones">
              <button class="boton primario" type="button" @click="confirmarNueva">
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
      <section v-else-if="vista === 'progreso'" class="vista progreso" aria-labelledby="titulo-progreso">
        <header class="vista-cabecera">
          <p class="etiqueta">{{ texto("progreso.capitulo") }}</p>
          <h1 id="titulo-progreso">{{ texto("progreso.titulo") }}</h1>
          <p class="vista-descripcion">{{ texto("progreso.descripcion") }}</p>
        </header>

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
              <dd>{{ estadisticas.porcentajeVictorias ?? "—" }}</dd>
            </div>
            <div class="kpi">
              <dt>{{ texto("progreso.mejorRacha") }}</dt>
              <dd>{{ estadisticas.mejorRacha }}</dd>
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
                {{ texto("progreso.logrosDesc", { n: logrosDesbloqueados, total: logrosVista.length }) }}
              </p>
              <div class="rejilla-logros">
                <MedallaLogro
                  v-for="logro in logrosVista"
                  :key="logro.id"
                  :nombre="logro.nombre"
                  :descripcion="logro.descripcion"
                  :desbloqueado="logro.desbloqueado"
                  :forma="logro.forma"
                  :progreso-texto="logro.progresoTexto"
                  :idioma="idioma"
                />
              </div>
            </article>

            <article class="panel pergamino historial">
              <h2>{{ texto("progreso.historial") }}</h2>
              <ul class="historial-lista">
                <li v-for="(registro, indice) in estadisticas.recientes" :key="indice" class="historial-fila">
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
                  <span class="historial-duracion">{{ formatearDuracion(registro.duracionMs) }}</span>
                </li>
              </ul>
            </article>
          </div>
        </template>
      </section>
    </main>

    <footer class="pie">
      <span class="pie-marca">{{ texto("marca.nombre") }} <em>{{ texto("marca.sufijo") }}</em></span>
      <span>{{ texto("marca.lema") }}</span>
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
  position: relative;
  z-index: 20;
  border-bottom: 3px double var(--ui-oro);
  background: var(--c4-fondo-2);
}
.marca {
  position: relative;
  display: block;
  width: 100%;
  min-height: 92px;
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
  background: linear-gradient(
    180deg,
    color-mix(in srgb, var(--c4-fondo) 6%, transparent),
    transparent 45%,
    color-mix(in srgb, var(--c4-fondo) 20%, transparent)
  );
}
.marca-cartela {
  position: relative;
  z-index: 1;
  display: grid;
  place-items: center;
  width: min(560px, 98vw, 62vh);
  aspect-ratio: 560 / 132;
  margin: 0 auto;
  container-type: inline-size;
}
.marca-crest {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: contain;
  pointer-events: none;
  filter: drop-shadow(0 5px 12px color-mix(in srgb, #000 35%, transparent));
  transition: filter var(--c4-dur-micro) var(--c4-curva);
}
.marca-texto {
  position: relative;
  display: grid;
  justify-items: center;
  gap: 0.15em;
  padding-bottom: 4cqw;
  text-align: center;
  color: #3b2417;
}
.marca-nombre {
  font-family: var(--c4-fuente-titulo);
  font-size: 8.3cqw;
  font-weight: 700;
  line-height: 1;
  letter-spacing: 0.05em;
  text-transform: uppercase;
}
.marca-lema {
  font-size: max(9px, 2.5cqw);
  font-weight: 700;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: #5a3a24;
}
.marca:hover .marca-crest,
.marca:focus-visible .marca-crest {
  filter: drop-shadow(0 6px 14px color-mix(in srgb, #000 40%, transparent)) brightness(1.04);
}
.marca:focus-visible {
  outline: 3px solid var(--c4-foco);
  outline-offset: -3px;
}

.cabecera-barra {
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  align-items: center;
  gap: 12px;
  padding: 3px clamp(12px, 3vw, 28px);
  background: linear-gradient(100deg, var(--ui-petroleo-2), var(--ui-petroleo), var(--ui-petroleo-2));
  border-top: 2px solid var(--ui-oro);
  box-shadow: inset 0 1px 0 color-mix(in srgb, #fff 12%, transparent);
}
.navegacion {
  grid-column: 2;
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 4px;
  padding: 3px;
  background: color-mix(in srgb, #000 22%, transparent);
  border: 1px solid color-mix(in srgb, var(--ui-oro) 55%, transparent);
  border-radius: var(--c4-radio-m);
}
.nav-boton {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
  min-height: 40px;
  padding: 6px clamp(12px, 2vw, 32px);
  background: transparent;
  border: 1px solid transparent;
  border-radius: var(--c4-radio-s);
  color: var(--ui-crema-tenue);
  font: inherit;
  font-size: 17px;
  font-weight: 600;
  cursor: pointer;
  transition:
    color var(--c4-dur-micro) var(--c4-curva),
    background var(--c4-dur-micro) var(--c4-curva),
    border-color var(--c4-dur-micro) var(--c4-curva);
}
.nav-boton .icono {
  width: 17px;
  height: 17px;
}
.nav-boton:hover {
  color: var(--ui-crema);
  background: color-mix(in srgb, #fff 8%, transparent);
  border-color: color-mix(in srgb, var(--ui-oro) 55%, transparent);
}
.nav-boton.activa {
  color: var(--c4-acento-tinta);
  background: linear-gradient(
    180deg,
    var(--c4-acento),
    color-mix(in srgb, var(--c4-acento) 72%, var(--c4-acento-3))
  );
  border-color: var(--ui-oro);
  box-shadow: 0 3px 10px color-mix(in srgb, #000 30%, transparent);
}

.acciones-cabecera {
  grid-column: 3;
  justify-self: end;
  display: flex;
  align-items: center;
  gap: 6px;
}

.aplicacion .boton-icono {
  display: inline-grid;
  place-items: center;
  width: 40px;
  height: 40px;
  background: var(--c4-superficie);
  border: 1px solid var(--ui-borde-oro);
  border-radius: var(--c4-radio-m);
  color: var(--c4-texto-suave);
  cursor: pointer;
  transition:
    color var(--c4-dur-micro) var(--c4-curva),
    border-color var(--c4-dur-micro) var(--c4-curva);
}
.aplicacion .boton-icono:hover {
  color: var(--c4-acento);
  border-color: var(--c4-acento);
}
.aplicacion .boton-icono .icono {
  width: 19px;
  height: 19px;
}
.aplicacion .boton-idioma {
  height: 40px;
  padding: 0 11px;
  background: var(--c4-superficie);
  border: 1px solid var(--ui-borde-oro);
  border-radius: var(--c4-radio-m);
  color: var(--c4-texto-suave);
  font-family: var(--c4-fuente-mono);
  font-size: 12px;
  font-weight: 700;
  cursor: pointer;
  transition:
    color var(--c4-dur-micro) var(--c4-curva),
    border-color var(--c4-dur-micro) var(--c4-curva);
}
.aplicacion .boton-idioma:hover {
  color: var(--c4-acento);
  border-color: var(--c4-acento);
}
.acciones-cabecera .boton-icono,
.acciones-cabecera .boton-idioma {
  background: color-mix(in srgb, #fff 8%, transparent);
  border-color: color-mix(in srgb, var(--ui-oro) 65%, transparent);
  color: var(--ui-crema);
}
.acciones-cabecera .boton-icono:hover,
.acciones-cabecera .boton-idioma:hover {
  background: color-mix(in srgb, var(--c4-acento) 26%, transparent);
  border-color: var(--ui-oro);
  color: #fff7df;
}

/* --- Contenido y paneles --- */
.contenido {
  flex: 1;
  width: min(1240px, 100%);
  margin-inline: auto;
  padding: 20px clamp(14px, 3vw, 30px) 36px;
}
.contenido:has(.juego) {
  padding-block: 6px 18px;
}
.vista:not(.juego),
.arena {
  animation: vista-entrar var(--c4-dur-entrada) var(--c4-curva) backwards;
}
@keyframes vista-entrar {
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
  margin: 0 0 8px;
  color: var(--c4-acento);
  font-family: var(--c4-fuente);
  font-size: 11.5px;
  font-weight: 700;
  letter-spacing: 0.16em;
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
  font-size: clamp(30px, 4.2vw, 48px);
  font-weight: 700;
  letter-spacing: 0.01em;
}
.aplicacion h2 {
  font-size: clamp(20px, 2.4vw, 26px);
  font-weight: 700;
}
.aplicacion h3 {
  font-size: 17px;
  font-weight: 700;
}

.aplicacion .panel {
  position: relative;
  min-width: 0;
  padding: clamp(16px, 2vw, 24px);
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
  border: 3px double var(--ui-borde-oro);
  box-shadow:
    inset 0 0 24px #a5642040,
    inset 0 0 0 4px var(--c4-superficie),
    inset 0 0 0 5px color-mix(in srgb, var(--ui-oro) 45%, transparent),
    var(--c4-sombra-suave);
}
.aplicacion .pergamino::before,
.aplicacion .pergamino::after {
  content: "";
  position: absolute;
  top: 6px;
  width: 18px;
  height: 18px;
  background:
    url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath d='M2 20C3 10 8 4 20 3M5 15C3 12 4 8 8 6M8 11C9 7 12 6 15 7M12 8C14 4 18 4 20 3M5 16C8 18 12 16 13 13' fill='none' stroke='%23b88d4c' stroke-width='1.4' stroke-linecap='round'/%3E%3Ccircle cx='4' cy='19' r='1.5' fill='%23b88d4c'/%3E%3C/svg%3E")
    center / contain no-repeat;
  pointer-events: none;
  opacity: 0.85;
}
.aplicacion .pergamino::before {
  left: 7px;
}
.aplicacion .pergamino::after {
  right: 7px;
  transform: scaleX(-1);
}

.aplicacion .boton {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  min-height: 42px;
  padding: 10px 18px;
  border: 1px solid transparent;
  border-radius: var(--c4-radio-m);
  font: inherit;
  font-size: 14px;
  font-weight: 700;
  cursor: pointer;
  transition:
    transform var(--c4-dur-micro) var(--c4-curva),
    background var(--c4-dur-micro) var(--c4-curva),
    border-color var(--c4-dur-micro) var(--c4-curva),
    color var(--c4-dur-micro) var(--c4-curva),
    filter var(--c4-dur-micro) var(--c4-curva);
}
.aplicacion .boton .icono {
  width: 18px;
  height: 18px;
}
.aplicacion .boton:active:not(:disabled) {
  transform: translateY(1px);
}
.aplicacion .boton:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}
.aplicacion .boton.primario {
  color: #fff8df;
  background: linear-gradient(180deg, #397b71 0%, #205b55 12%, #123e3c 56%, #102e2e 100%);
  border: 2px solid #bd985a;
  box-shadow:
    inset 0 1px 0 #c6e2bf80,
    inset 0 0 0 2px #dfc18138,
    0 3px 0 #5f3d20,
    0 6px 12px #100a0870;
  text-shadow: 0 1px 2px #071b1a;
}
.aplicacion .boton.primario:hover:not(:disabled) {
  filter: brightness(1.16);
}
.aplicacion .boton.secundario {
  background: linear-gradient(180deg, var(--c4-superficie), var(--c4-superficie-2));
  border: 2px solid var(--ui-borde-oro);
  box-shadow:
    inset 0 0 0 2px color-mix(in srgb, var(--ui-oro) 22%, transparent),
    0 3px 5px #1c100e45;
  color: var(--c4-texto);
}
.aplicacion .boton.secundario:hover:not(:disabled) {
  border-color: var(--c4-acento);
  color: var(--c4-acento);
}
.aplicacion .boton.fantasma {
  background: transparent;
  border-color: transparent;
  color: var(--c4-texto-suave);
}
.aplicacion .boton.fantasma:hover:not(:disabled) {
  color: var(--c4-texto);
}
.aplicacion .boton.ancho {
  width: 100%;
}

/* --- Inicio --- */
.aplicacion .hero.panel {
  padding: clamp(20px, 4vw, 40px);
  margin-bottom: 28px;
}
.hero {
  display: grid;
  grid-template-columns: minmax(0, 1.05fr) minmax(0, 0.95fr);
  align-items: center;
  gap: clamp(20px, 4vw, 48px);
}
.hero-texto h1 {
  max-width: 16ch;
  color: var(--c4-texto);
}
.hero-descripcion {
  max-width: 48ch;
  margin: 14px 0 8px;
  color: var(--c4-texto-suave);
  font-size: 16px;
}
.hero-dato {
  margin: 0 0 20px;
  color: var(--c4-texto-tenue);
  font-family: var(--c4-fuente-mono);
  font-size: 12px;
  letter-spacing: 0.06em;
}
.hero-acciones {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}
.continuar {
  display: flex;
  align-items: center;
  gap: 10px;
  width: 100%;
  max-width: 440px;
  margin-top: 16px;
  padding: 10px 14px;
  background: color-mix(in srgb, var(--c4-acento) 8%, var(--c4-superficie));
  border: 1px solid color-mix(in srgb, var(--c4-acento) 42%, var(--c4-borde));
  border-radius: var(--c4-radio-m);
  color: var(--c4-texto);
  font: inherit;
  text-align: left;
  cursor: pointer;
  transition: border-color var(--c4-dur-micro) var(--c4-curva);
}
.continuar:hover {
  border-color: var(--c4-acento);
}
.continuar-titulo {
  font-weight: 700;
}
.continuar-detalle {
  margin-left: auto;
  color: var(--c4-texto-suave);
  font-size: 12.5px;
}
.continuar .icono {
  width: 17px;
  height: 17px;
  color: var(--c4-acento);
}

.hero-escena {
  display: grid;
  justify-items: center;
  gap: 12px;
  min-width: 0;
}
.hero-duelo {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 18px;
}
.hero-jugador {
  margin: 0;
  text-align: center;
}
.hero-jugador .retrato {
  width: clamp(64px, 7vw, 88px);
  height: clamp(64px, 7vw, 88px);
  object-fit: cover;
  object-position: center 22%;
  border-radius: 50%;
  border: 3px double var(--ui-oro);
  background: var(--c4-superficie-2);
  box-shadow: var(--c4-sombra-suave);
}
.hero-jugador figcaption {
  margin-top: 4px;
  color: var(--c4-texto-suave);
  font-size: 12px;
  font-weight: 700;
}
.versus {
  color: var(--c4-acento-3);
  font-family: var(--c4-fuente-mono);
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}
.hero-tablero {
  width: 100%;
  max-width: 420px;
  padding: 12px;
  border: 3px double var(--ui-oro);
  border-radius: var(--c4-radio-m);
  background: linear-gradient(
    135deg,
    color-mix(in srgb, var(--c4-acento-3) 18%, var(--c4-superficie-2)),
    var(--c4-superficie) 55%,
    color-mix(in srgb, var(--c4-acento-3) 12%, var(--c4-superficie-2))
  );
  box-shadow: var(--c4-sombra-suave);
}
.tablero-previa :deep(.columnas) {
  display: none;
}
.tablero-previa :deep(.tablero-svg) {
  margin-top: -7%;
}

.inicio-seccion {
  margin-bottom: 26px;
}
.aplicacion .titulo-seccion {
  margin: 0 0 12px;
  color: var(--c4-texto-suave);
  font-family: var(--c4-fuente-mono);
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.16em;
  text-transform: uppercase;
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
  gap: 8px;
  padding: 16px;
  border-width: 2px;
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
  transform: translateY(-2px);
  box-shadow: var(--c4-sombra);
}
.modo-cabecera {
  display: flex;
  align-items: center;
  gap: 8px;
}
.modo-cabecera .icono {
  width: 19px;
  height: 19px;
  color: var(--c4-acento);
}
.modo-nombre {
  font-size: 17px;
  font-weight: 700;
}
.modo-descripcion {
  color: var(--c4-texto-suave);
  font-size: 13.5px;
  line-height: 1.45;
}

.inicio-inferior {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1.2fr);
  gap: 18px;
  align-items: start;
}
.como-jugar .titulo-seccion,
.inicio-rivales .titulo-seccion {
  justify-content: flex-start;
}
.inicio .como-jugar .titulo-seccion::before,
.inicio .como-jugar .titulo-seccion::after,
.inicio .inicio-rivales .titulo-seccion::before,
.inicio .inicio-rivales .titulo-seccion::after {
  display: none;
}
.como-jugar ol {
  margin: 0;
  padding-left: 22px;
  display: grid;
  gap: 8px;
  color: var(--c4-texto-suave);
}
.inicio-rivales-desc {
  margin: -4px 0 12px;
  color: var(--c4-texto-suave);
  font-size: 13px;
}
.rejilla-rivales {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: 10px;
}
.tarjeta.rival-mini {
  display: grid;
  justify-items: center;
  grid-template-rows: auto 1fr auto;
  gap: 6px;
  padding: 10px 8px;
  color: var(--c4-texto);
  font: inherit;
  font-size: 14px;
  text-align: center;
  cursor: pointer;
  transition:
    transform var(--c4-dur-micro) var(--c4-curva),
    border-color var(--c4-dur-micro) var(--c4-curva);
}
.tarjeta.rival-mini img {
  width: 100%;
  max-width: 96px;
  height: 92px;
  object-fit: cover;
  object-position: center 20%;
  border: 2px solid var(--ui-borde-oro);
  border-radius: var(--c4-radio-m);
  background: var(--c4-superficie-2);
}
.tarjeta.rival-mini span {
  font-size: 12px;
  font-weight: 700;
}
.tarjeta.rival-mini:hover,
.tarjeta.rival-mini:focus-visible {
  border-color: var(--c4-acento);
  transform: translateY(-2px);
}

/* --- Configuración --- */
.vista-cabecera {
  max-width: 760px;
  margin: 0 auto 22px;
  text-align: center;
}
.vista-descripcion {
  max-width: 62ch;
  margin: 8px auto 0;
  color: var(--c4-texto-suave);
}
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
  padding: 16px 18px;
}
.grupo legend {
  margin-left: 6px;
  padding: 0 8px;
  color: var(--c4-acento);
  background: color-mix(in srgb, var(--c4-superficie) 92%, transparent);
  font-family: var(--c4-fuente-mono);
  font-size: 11.5px;
  font-weight: 700;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}
.niveles {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: 10px;
}
.tarjeta.nivel {
  display: grid;
  gap: 6px;
  padding: 10px;
  overflow: hidden;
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
.tarjeta.nivel:has(input:checked) {
  border-color: var(--c4-acento);
  background: linear-gradient(
    170deg,
    color-mix(in srgb, var(--c4-acento) 10%, var(--c4-superficie)),
    var(--c4-superficie)
  );
  box-shadow:
    inset 0 0 0 1px var(--c4-acento),
    var(--c4-sombra-suave);
}
.tarjeta.nivel:has(input:focus-visible),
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
  font-size: 15px;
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
  font-size: 12px;
  line-height: 1.38;
}
.nota {
  margin: 2px 0 0;
  color: var(--c4-texto-suave);
  font-size: 12.5px;
}
.modos-config {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
.tarjeta.modo-config {
  padding: 9px 14px;
  font-size: 13.5px;
  cursor: pointer;
}
.tarjeta.modo-config:has(input:checked) {
  border-color: var(--c4-acento);
  color: var(--c4-acento);
  box-shadow: inset 0 0 0 1px var(--c4-acento);
}
.config-ajustes {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 16px;
}
.segmentado {
  display: inline-flex;
  flex-wrap: wrap;
  gap: 3px;
  width: fit-content;
  max-width: 100%;
  padding: 3px;
  background: color-mix(in srgb, var(--c4-superficie-2) 65%, transparent);
  border: 1px solid var(--ui-borde-oro);
  border-radius: var(--c4-radio-m);
}
.segmentado button {
  min-height: 44px;
  padding: 7px 12px;
  background: none;
  border: 0;
  border-radius: var(--c4-radio-s);
  color: var(--c4-texto-suave);
  font: inherit;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
}
.segmentado button[aria-pressed="true"] {
  background: linear-gradient(180deg, #397b71, #154540);
  color: #fff8df;
  box-shadow:
    inset 0 0 0 1px #d6b778,
    0 2px 3px #1c100e80;
}
.ajustes {
  gap: 12px;
}
.interruptor {
  display: flex;
  align-items: flex-start;
  gap: 10px;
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
  width: 38px;
  height: 22px;
  margin-top: 2px;
  background: var(--c4-superficie-2);
  border: 1px solid var(--c4-borde);
  border-radius: 4px;
  box-shadow:
    inset 0 2px 4px #0006,
    0 1px 0 #f5d89466;
  transition:
    background var(--c4-dur-micro) var(--c4-curva),
    border-color var(--c4-dur-micro) var(--c4-curva);
}
.interruptor-pista::after {
  content: "";
  position: absolute;
  top: 3px;
  left: 3px;
  width: 14px;
  height: 14px;
  border-radius: 50%;
  background: linear-gradient(135deg, #fff1bd, #bc8e4a 55%, #714b24);
  box-shadow: 0 1px 3px #0009;
  transition:
    transform var(--c4-dur-micro) var(--c4-curva),
    background var(--c4-dur-micro) var(--c4-curva);
}
.interruptor input:checked + .interruptor-pista {
  background: color-mix(in srgb, var(--c4-acento) 30%, transparent);
  border-color: var(--c4-acento);
}
.interruptor input:checked + .interruptor-pista::after {
  transform: translateX(16px);
  background: linear-gradient(135deg, #fff1bd, #d6aa59 55%, #805121);
}
.interruptor input:focus-visible + .interruptor-pista {
  outline: 2px solid var(--c4-foco);
  outline-offset: 3px;
}
.interruptor-texto {
  display: grid;
  gap: 2px;
  font-size: 14px;
}
.interruptor-texto small {
  color: var(--c4-texto-suave);
  font-size: 12.5px;
  line-height: 1.4;
}

.config-previa {
  position: sticky;
  top: 16px;
  display: grid;
  gap: 14px;
}
.previa-rival {
  display: grid;
  justify-items: center;
  gap: 6px;
  text-align: center;
}
.previa-rival .etiqueta {
  margin: 0;
}
.previa-retrato {
  width: min(180px, 100%);
  height: 180px;
  object-fit: cover;
  object-position: center 18%;
  border: 3px double var(--ui-oro);
  border-radius: var(--c4-radio-m);
  background: var(--c4-superficie-2);
}
.aplicacion .previa-rival-nombre {
  font-size: 22px;
}
.previa-rival-desc {
  margin: 0;
  color: var(--c4-texto-suave);
  font-size: 13px;
  line-height: 1.4;
}
.config-previa .tablero-previa {
  width: 100%;
  max-width: 360px;
  margin-inline: auto;
  padding: 8px;
  border: 2px solid var(--ui-borde-oro);
  border-radius: var(--c4-radio-m);
  background: color-mix(in srgb, var(--c4-superficie-2) 60%, transparent);
}
.resumen {
  margin: 0;
  color: var(--c4-texto-suave);
  font-family: var(--c4-fuente-mono);
  font-size: 12.5px;
  text-align: center;
}

/* --- Juego --- */
.juego {
  max-width: 1240px;
  margin-inline: auto;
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
  font-size: clamp(20px, 2.4vw, 28px);
}
.juego-datos {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-left: auto;
}
.chip {
  padding: 4px 10px;
  background: color-mix(in srgb, var(--c4-superficie-2) 75%, transparent);
  border: 1px solid var(--ui-borde-oro);
  border-radius: var(--c4-radio-s);
  color: var(--c4-texto-suave);
  font-family: var(--c4-fuente-mono);
  font-size: 11.5px;
  letter-spacing: 0.04em;
}
.chip.nivel-chip {
  color: var(--c4-acento);
  border-color: color-mix(in srgb, var(--c4-acento) 50%, var(--c4-borde));
}
.chip.serie {
  color: var(--c4-acento-3);
}

.arena {
  display: grid;
  grid-template-columns: 1fr minmax(410px, min(58%, 112svh - 276px)) 1fr;
  grid-template-areas: "humano tablero rival";
  gap: clamp(12px, 2vw, 22px);
  align-items: center;
}
.panel-jugador {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  padding: 16px 14px;
  text-align: center;
}
.panel-jugador.humano {
  grid-area: humano;
}
.panel-jugador.rival {
  grid-area: rival;
}
.mesa-juego {
  grid-area: tablero;
  display: grid;
  gap: 10px;
  min-width: 0;
}
.panel-jugador.activo {
  border-color: var(--c4-acento);
  box-shadow:
    0 0 0 1px var(--c4-acento),
    var(--c4-sombra-suave);
}
.panel-jugador .etiqueta {
  margin: 0;
  font-size: 14px;
  font-family: var(--c4-fuente);
}
.retrato-marco {
  position: relative;
  padding: 4px;
  border-radius: 50%;
  background: conic-gradient(from 210deg, var(--c4-acento-3), var(--c4-superficie-2), var(--c4-acento-3));
  box-shadow: var(--c4-sombra-suave);
}
.retrato {
  display: block;
  width: clamp(84px, 9vw, 124px);
  height: clamp(84px, 9vw, 124px);
  object-fit: cover;
  object-position: center 20%;
  border: 2px solid var(--c4-superficie);
  border-radius: 50%;
  background: var(--c4-superficie-2);
}
.aplicacion .jugador-nombre {
  margin: 2px 0 0;
  font-size: 20px;
}
.jugador-descripcion {
  margin: 0;
  color: var(--c4-texto-suave);
  font-size: 12px;
  line-height: 1.35;
}
.jugador-fichas {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  margin: 0;
  color: var(--c4-texto-suave);
  font-size: 12px;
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
  margin: 0;
  min-height: 1.5em;
  width: 100%;
  padding: 4px 14px;
  color: var(--c4-acento-tinta);
  background: var(--c4-acento);
  clip-path: polygon(0 0, 100% 0, 94% 50%, 100% 100%, 0 100%, 6% 50%);
  font-size: 18px;
  font-weight: 700;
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
  padding: 5px 8px;
  background: color-mix(in srgb, var(--c4-superficie-2) 55%, transparent);
  border: 1px solid color-mix(in srgb, var(--ui-oro) 30%, var(--c4-borde));
  border-radius: var(--c4-radio-s);
}
.jugador-datos dt {
  color: var(--c4-texto-suave);
  font-size: 11px;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}
.jugador-datos dd {
  margin: 0;
  font-family: var(--c4-fuente-mono);
  font-size: 15px;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
}

.mesa-marco {
  filter: drop-shadow(0 7px 7px #26100055);
}
.tablero-juego {
  width: 100%;
  max-width: 700px;
  margin-inline: auto;
}
.avisos {
  display: grid;
  gap: 6px;
}
.aviso {
  margin: 0;
  padding: 8px 12px;
  background: color-mix(in srgb, var(--c4-acento-3) 12%, var(--c4-superficie));
  border: 1px solid color-mix(in srgb, var(--c4-acento-3) 45%, var(--c4-borde));
  border-radius: var(--c4-radio-m);
  color: var(--c4-texto);
  font-size: 13.5px;
}
.mensaje-ayuda {
  margin: 0;
  color: var(--c4-acento);
  font-size: 14px;
  font-weight: 700;
  text-align: center;
}
.aplicacion .acciones-titulo {
  margin: 4px 0 0;
  font-size: 16px;
}
.aplicacion .juego-acciones {
  display: grid;
  gap: 8px;
  width: 100%;
  margin-top: 4px;
}
.aplicacion .juego-acciones .boton {
  justify-content: flex-start;
  width: 100%;
  min-height: 44px;
  color: var(--ui-crema);
  background: linear-gradient(180deg, color-mix(in srgb, var(--ui-petroleo) 92%, #fff), var(--ui-petroleo-2));
  border-color: var(--c4-acento-3);
  box-shadow:
    inset 0 1px 0 color-mix(in srgb, #fff 12%, transparent),
    0 3px 8px color-mix(in srgb, #000 25%, transparent);
}
.aplicacion .juego-acciones .boton:hover:not(:disabled) {
  filter: brightness(1.12);
  border-color: var(--c4-acento-3);
  color: #fff7df;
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
  width: min(480px, 100%);
  padding: 24px;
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
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.18em;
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
  margin: 8px 0 16px;
  color: var(--c4-texto-suave);
}
.resultado-datos {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin: 0 0 16px;
}
.resultado-datos > div {
  flex: 1 1 100px;
  padding: 10px;
  background: color-mix(in srgb, var(--c4-superficie-2) 60%, transparent);
  border: 1px solid var(--ui-borde-oro);
  border-radius: var(--c4-radio-m);
  text-align: center;
}
.resultado-datos dt {
  color: var(--c4-texto-tenue);
  font-size: 11px;
  letter-spacing: 0.06em;
  text-transform: uppercase;
}
.resultado-datos dd {
  margin: 4px 0 0;
  font-family: var(--c4-fuente-mono);
  font-size: 18px;
  font-weight: 700;
}
.resultado-serie {
  margin: 0 0 14px;
  color: var(--c4-acento-3);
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

/* --- Progreso --- */
.vacio {
  display: grid;
  justify-items: center;
  gap: 10px;
  padding: 46px 20px;
  text-align: center;
}
.vacio .icono {
  width: 40px;
  height: 40px;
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
  padding: 14px 16px;
  background: linear-gradient(
    170deg,
    var(--c4-superficie),
    color-mix(in srgb, var(--c4-superficie-2) 65%, var(--c4-superficie))
  );
  border: 2px solid var(--ui-borde-oro);
  border-radius: var(--c4-radio-m);
  box-shadow: var(--c4-sombra-suave);
}
.kpi dt {
  color: var(--c4-texto-suave);
  font-family: var(--c4-fuente-mono);
  font-size: 11px;
  letter-spacing: 0.1em;
  text-transform: uppercase;
}
.kpi dd {
  margin: 6px 0 0;
  font-size: 32px;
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
  margin: -4px 0 10px;
  color: var(--c4-texto-suave);
  font-size: 13px;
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
  font-size: 12.5px;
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
.historial-lista {
  margin: 0;
  padding: 0;
  list-style: none;
  display: grid;
  gap: 2px;
}
.historial-fila {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 7px 4px;
  border-bottom: 1px solid color-mix(in srgb, var(--c4-borde) 55%, transparent);
  font-size: 13px;
}
.historial-fila:last-child {
  border-bottom: 0;
}
.resultado-chip {
  min-width: 74px;
  padding: 2px 8px;
  border: 1px solid var(--c4-borde);
  border-radius: 999px;
  font-size: 11.5px;
  font-weight: 700;
  text-align: center;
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
.historial-duracion {
  color: var(--c4-texto-suave);
}
.historial-fecha {
  margin-left: auto;
}
.historial-duracion {
  font-family: var(--c4-fuente-mono);
  font-variant-numeric: tabular-nums;
}

.pie {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 8px;
  padding: 18px clamp(14px, 3vw, 30px) 24px;
  border-top: 3px double var(--ui-oro);
  background: color-mix(in srgb, var(--c4-fondo-2) 80%, transparent);
  color: var(--c4-texto-tenue);
  font-size: 12px;
}
.pie-marca {
  color: var(--c4-texto-suave);
  font-weight: 700;
  letter-spacing: 0.06em;
}
.pie-marca em {
  font-style: normal;
  font-weight: 500;
}
@media (min-width: 1100px) {
  .ambiente::before {
    content: "";
    position: absolute;
    inset: 0;
    background:
      url("/art/library-illustrated.webp") left bottom / min(21vw, 310px) auto no-repeat,
      url("/art/sphere-illustrated.webp") right bottom / min(8vw, 118px) auto no-repeat;
    filter: drop-shadow(0 4px 6px #30160066);
  }
  .pie {
    justify-content: center;
    background: transparent;
    margin-inline: 22%;
  }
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
@media (max-width: 980px) {
  .hero {
    grid-template-columns: 1fr;
  }
  .hero-escena {
    max-width: 520px;
    margin-inline: auto;
    width: 100%;
  }
  .inicio-inferior {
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
@media (max-width: 760px) {
  .rejilla-logros {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .progreso-rejilla .panel.logros {
    padding-inline: 8px;
    overflow-wrap: anywhere;
  }
  .marca {
    min-height: 80px;
  }
  .cabecera-barra {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 4px;
    padding: 4px;
  }
  .navegacion {
    order: 2;
    width: 100%;
  }
  .nav-boton {
    padding: 3px;
    flex-direction: column;
    gap: 1px;
    font-size: 13px;
  }
  .acciones-cabecera {
    order: 1;
    margin-inline: auto;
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
  .historial-fila {
    flex-wrap: wrap;
  }
  .historial-fecha {
    margin-left: 0;
  }
}
@media (max-width: 560px) {
  .navegacion {
    display: grid;
    grid-template-columns: 1fr 1fr 1.65fr 1fr;
  }
  .kpis {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .arena {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    grid-template-areas:
      "tablero tablero"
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
  .rejilla-rivales {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .hero-acciones .boton {
    flex: 1 1 100%;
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
  .dialogo {
    animation: none;
  }
  .estado.pensando::after {
    animation: none;
  }
  .nav-boton,
  .aplicacion .boton,
  .tarjeta.modo,
  .tarjeta.nivel,
  .tarjeta.rival-mini,
  .boton-icono,
  .boton-idioma,
  .marca-crest,
  .continuar,
  .interruptor-pista,
  .interruptor-pista::after {
    transition: none;
  }
  .tarjeta.modo:hover,
  .tarjeta.rival-mini:hover {
    transform: none;
  }
  .aplicacion .boton:active:not(:disabled) {
    transform: none;
  }
}
</style>
