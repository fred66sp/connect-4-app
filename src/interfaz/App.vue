<script lang="ts">
/**
 * CONNECT 4 Studio — raíz de la interfaz. Orquesta vistas, partida, IA en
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
      this.resultadoAbierto = true;
      this.persistirPartida();
      void this.$nextTick().then(() => {
        const dialogo = this.$refs.dialogoResultado;
        if (dialogo instanceof HTMLElement) dialogo.focus();
      });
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

    <a class="salto-contenido" href="#contenido">{{ texto("nav.saltar") }}</a>

    <header class="cabecera">
      <button class="marca" type="button" @click="cambiarVista('inicio')">
        <svg class="marca-icono" viewBox="0 0 32 32" aria-hidden="true" focusable="false">
          <rect
            x="0.5"
            y="0.5"
            width="31"
            height="31"
            rx="7"
            fill="none"
            stroke="currentColor"
            opacity="0.35"
          />
          <circle class="marca-ficha f1" cx="9" cy="23" r="4" />
          <circle class="marca-ficha f2" cx="14" cy="18" r="4" />
          <circle class="marca-ficha f3" cx="19" cy="13" r="4" />
          <circle class="marca-ficha f4" cx="24" cy="8" r="4" />
        </svg>
        <span class="marca-texto">{{ texto("marca.nombre") }} <em>{{ texto("marca.sufijo") }}</em></span>
      </button>

      <nav class="navegacion" :aria-label="texto('nav.inicio')">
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
        <button class="boton-idioma" type="button" :aria-label="texto('nav.idioma')" @click="alternarIdioma">
          {{ idioma === "es" ? "EN" : "ES" }}
        </button>
      </div>
    </header>

    <main id="contenido" class="contenido" tabindex="-1">
      <!-- Inicio -->
      <section v-if="vista === 'inicio'" class="vista inicio" aria-labelledby="titulo-inicio">
        <div class="hero">
          <div class="hero-texto">
            <p class="etiqueta">{{ texto("inicio.etiqueta") }}</p>
            <h1 id="titulo-inicio">{{ texto("inicio.titulo") }}</h1>
            <p class="hero-descripcion">{{ texto("inicio.descripcion") }}</p>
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
          <div class="hero-tablero tablero-previa" aria-hidden="true">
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

        <section class="como-jugar" :aria-label="texto('inicio.comoJugar')">
          <h2 class="titulo-seccion">{{ texto("inicio.comoJugar") }}</h2>
          <ol>
            <li>{{ texto("inicio.regla1") }}</li>
            <li>{{ texto("inicio.regla2") }}</li>
            <li>{{ texto("inicio.regla3") }}</li>
          </ol>
        </section>
      </section>

      <!-- Configuración -->
      <section
        v-else-if="vista === 'configuracion'"
        class="vista configuracion"
        aria-labelledby="titulo-configuracion"
      >
        <header class="vista-cabecera">
          <p class="etiqueta">{{ texto("config.previa") }}</p>
          <h1 id="titulo-configuracion">{{ texto("config.titulo") }}</h1>
          <p class="vista-descripcion">{{ texto("config.descripcion") }}</p>
        </header>

        <div class="config-rejilla">
          <div class="config-formulario">
            <fieldset class="grupo">
              <legend>{{ texto("config.nivel") }}</legend>
              <div class="niveles">
                <label v-for="opcion in nivelesDisponibles" :key="opcion" class="tarjeta nivel">
                  <input v-model="nivel" type="radio" name="nivel" :value="opcion">
                  <span class="nivel-cabecera">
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

            <fieldset class="grupo">
              <legend>{{ texto("config.modo") }}</legend>
              <div class="modos-config">
                <label v-for="opcion in modosDisponibles" :key="opcion.id" class="tarjeta modo-config">
                  <input v-model="modo" type="radio" name="modo" :value="opcion.id">
                  <span>{{ texto(opcion.nombre) }}</span>
                </label>
              </div>
              <p v-if="modo === 'mejor_de_tres'" class="nota">{{ texto("config.rondaSerie") }}</p>
            </fieldset>

            <fieldset class="grupo">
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

            <div class="grupo ajustes">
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

            <fieldset class="grupo">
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

            <fieldset class="grupo">
              <legend>{{ texto("config.idioma") }}</legend>
              <div class="segmentado">
                <button type="button" :aria-pressed="idioma === 'es'" @click="idioma = 'es'">Español</button>
                <button type="button" :aria-pressed="idioma === 'en'" @click="idioma = 'en'">English</button>
              </div>
            </fieldset>
          </div>

          <aside class="config-previa" :aria-label="texto('config.previa')">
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
        <header class="juego-cabecera">
          <div class="juego-datos">
            <span class="chip">{{ nombreModo(partida.modo) }}</span>
            <span class="chip nivel-chip">{{ nombreNivel(partida.nivel) }}</span>
            <span v-if="serie" class="chip serie">{{ textoSerie }}</span>
          </div>
          <div class="juego-reloj">
            <span class="reloj-etiqueta">{{ texto("juego.tiempo") }}</span>
            <span class="reloj-valor">{{ formatearDuracion(ahoraMs - inicioMs) }}</span>
          </div>
          <button class="boton-icono" type="button" :aria-label="texto('juego.abandonar')" @click="abandonar">
            <Icono nombre="cerrar" />
          </button>
        </header>

        <h1 id="titulo-juego" class="sr-only">{{ texto("juego.tablero") }}</h1>

        <div class="jugadores">
          <div
            class="jugador humano"
            :class="{ activo: partida.turno === 1 && partida.estado === 'jugando' }"
          >
            <span class="ficha-muestra humano" aria-hidden="true" />
            <span>{{ texto("juego.tu") }}</span>
          </div>
          <span class="versus" aria-hidden="true">vs</span>
          <div
            class="jugador maquina"
            :class="{ activo: partida.turno === 2 && partida.estado === 'jugando' }"
          >
            <span class="ficha-muestra maquina" aria-hidden="true" />
            <span>{{ texto("juego.maquina") }}</span>
          </div>
        </div>

        <p class="estado" :class="{ pensando }">{{ estadoTexto }}</p>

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

        <div v-if="avisos.length > 0" class="avisos">
          <p v-for="aviso in avisos" :key="aviso" class="aviso">{{ aviso }}</p>
        </div>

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
          <button class="boton secundario" type="button" @click="nuevaPartida">
            <Icono nombre="reiniciar" />
            {{ texto("juego.nuevaPartida") }}
          </button>
        </div>

        <p v-if="mensajeAyuda" class="mensaje-ayuda">{{ mensajeAyuda }}</p>

        <div v-if="resultadoAbierto" class="velo">
          <section
            ref="dialogoResultado"
            class="dialogo resultado"
            role="dialog"
            aria-modal="true"
            aria-labelledby="titulo-resultado"
            tabindex="-1"
            @keydown.esc="cerrarResultado"
          >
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
                <dt>
                  {{
                    texto("juego.ayudasUsadas", { n: partida.ayudas.sugerencias + partida.ayudas.deshaceres })
                  }}
                </dt>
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
            class="dialogo confirmacion"
            role="dialog"
            aria-modal="true"
            aria-labelledby="titulo-confirmacion"
            tabindex="-1"
            @keydown.esc="cancelarNueva"
          >
            <h2 id="titulo-confirmacion">{{ texto("juego.confirmarNueva") }}</h2>
            <div class="dialogo-acciones">
              <button class="boton primario" type="button" @click="confirmarNueva">
                {{ texto("juego.confirmarSi") }}
              </button>
              <button class="boton secundario" type="button" @click="cancelarNueva">
                {{ texto("juego.confirmarNo") }}
              </button>
            </div>
          </section>
        </div>
      </section>

      <!-- Progreso -->
      <section v-else-if="vista === 'progreso'" class="vista progreso" aria-labelledby="titulo-progreso">
        <header class="vista-cabecera">
          <p class="etiqueta">{{ texto("progreso.descripcion") }}</p>
          <h1 id="titulo-progreso">{{ texto("progreso.titulo") }}</h1>
        </header>

        <div v-if="historial.length === 0" class="vacio">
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
            <article class="panel donut">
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

            <article class="panel linea">
              <h2>{{ texto("progreso.evolucion") }}</h2>
              <p class="panel-descripcion">{{ texto("progreso.evolucionDesc") }}</p>
              <ProgresoLinea :puntos="evolucion" :etiqueta="texto('progreso.evolucion')" />
            </article>

            <article class="panel dificultad">
              <h2>{{ texto("progreso.dificultad") }}</h2>
              <ProgresoBarras :items="barrasDificultad" />
            </article>

            <article class="panel actividad">
              <h2>{{ texto("progreso.actividad") }}</h2>
              <p class="panel-descripcion">{{ texto("progreso.actividadDesc") }}</p>
              <ProgresoActividad :dias="estadisticas.actividad" :etiqueta="texto('progreso.actividad')" />
            </article>

            <article class="panel logros">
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

            <article class="panel historial">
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
      <span>CONNECT 4 Studio</span>
      <span>{{ texto("marca.lema") }}</span>
    </footer>

    <p class="sr-only" aria-live="polite" aria-atomic="true">{{ anuncio }}</p>
  </div>
</template>

<style scoped>
.aplicacion {
  position: relative;
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  isolation: isolate;
}

/* Ambiente: aurora azul noche, turquesa y violeta, más grano. Solo decorativo. */
.ambiente {
  position: fixed;
  inset: 0;
  z-index: -1;
  pointer-events: none;
  background:
    radial-gradient(
      46rem 30rem at 12% -8%,
      color-mix(in srgb, var(--c4-acento) 12%, transparent),
      transparent 70%
    ),
    radial-gradient(
      40rem 28rem at 92% 4%,
      color-mix(in srgb, var(--c4-acento-2) 14%, transparent),
      transparent 70%
    ),
    radial-gradient(
      36rem 30rem at 60% 110%,
      color-mix(in srgb, var(--c4-acento-3) 7%, transparent),
      transparent 72%
    ),
    linear-gradient(180deg, var(--c4-fondo), var(--c4-fondo-2));
  animation: ambiente-mover var(--c4-dur-ambiente) ease-in-out infinite alternate;
}
.ambiente::after {
  content: "";
  position: absolute;
  inset: 0;
  background-image: var(--c4-grano);
  opacity: 0.06;
  mix-blend-mode: soft-light;
}
@keyframes ambiente-mover {
  from {
    background-position:
      0 0,
      0 0,
      0 0,
      0 0;
  }
  to {
    background-position:
      2% 1%,
      -2% 2%,
      1% -1%,
      0 0;
  }
}

.salto-contenido {
  position: fixed;
  top: 8px;
  left: 8px;
  z-index: 60;
  padding: 8px 12px;
  background: var(--c4-acento);
  color: var(--c4-acento-tinta);
  border-radius: var(--c4-radio-m);
  font-weight: 600;
  text-decoration: none;
  transform: translateY(-160%);
  transition: transform var(--c4-dur-micro) var(--c4-curva);
}
.salto-contenido:focus-visible {
  transform: none;
}

.cabecera {
  position: sticky;
  top: 0;
  z-index: 20;
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 10px clamp(14px, 4vw, 40px);
  background: color-mix(in srgb, var(--c4-fondo) 78%, transparent);
  border-bottom: 1px solid var(--c4-borde);
  backdrop-filter: blur(14px);
}

.marca {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  padding: 4px;
  background: none;
  border: 0;
  color: var(--c4-texto);
  cursor: pointer;
}
.marca-icono {
  width: 30px;
  height: 30px;
  color: var(--c4-borde-fuerte);
}
.marca-ficha.f1 {
  fill: var(--c4-logo-1);
}
.marca-ficha.f2 {
  fill: var(--c4-logo-2);
}
.marca-ficha.f3 {
  fill: var(--c4-logo-3);
}
.marca-ficha.f4 {
  fill: var(--c4-acento);
}
.marca-texto {
  font-weight: 700;
  letter-spacing: 0.08em;
  font-size: 14px;
  white-space: nowrap;
}
.marca-texto em {
  font-style: normal;
  font-weight: 500;
  color: var(--c4-texto-suave);
  letter-spacing: 0.04em;
}

.navegacion {
  display: flex;
  gap: 2px;
  margin-inline: auto;
  padding: 3px;
  background: color-mix(in srgb, var(--c4-superficie) 70%, transparent);
  border: 1px solid var(--c4-borde);
  border-radius: var(--c4-radio-m);
}
.nav-boton {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 7px 11px;
  background: none;
  border: 0;
  border-radius: var(--c4-radio-s);
  color: var(--c4-texto-suave);
  font: inherit;
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  transition:
    color var(--c4-dur-micro) var(--c4-curva),
    background var(--c4-dur-micro) var(--c4-curva);
}
.nav-boton .icono {
  width: 16px;
  height: 16px;
}
.nav-boton:hover {
  color: var(--c4-texto);
}
.nav-boton.activa {
  color: var(--c4-acento);
  background: color-mix(in srgb, var(--c4-acento) 10%, transparent);
}

.acciones-cabecera {
  display: flex;
  align-items: center;
  gap: 6px;
}
.boton-icono {
  display: inline-grid;
  place-items: center;
  width: 34px;
  height: 34px;
  background: var(--c4-superficie);
  border: 1px solid var(--c4-borde);
  border-radius: var(--c4-radio-m);
  color: var(--c4-texto-suave);
  cursor: pointer;
  transition:
    color var(--c4-dur-micro) var(--c4-curva),
    border-color var(--c4-dur-micro) var(--c4-curva);
}
.boton-icono:hover {
  color: var(--c4-acento);
  border-color: var(--c4-acento);
}
.boton-icono .icono {
  width: 18px;
  height: 18px;
}
.boton-idioma {
  height: 34px;
  padding: 0 9px;
  background: var(--c4-superficie);
  border: 1px solid var(--c4-borde);
  border-radius: var(--c4-radio-m);
  color: var(--c4-texto-suave);
  font-family: var(--c4-fuente-mono);
  font-size: 12px;
  font-weight: 700;
  cursor: pointer;
}
.boton-idioma:hover {
  color: var(--c4-acento);
  border-color: var(--c4-acento);
}

.contenido {
  flex: 1;
  width: min(1120px, 100%);
  margin-inline: auto;
  padding: clamp(18px, 4vw, 44px) clamp(14px, 4vw, 32px) 48px;
}

.vista {
  animation: vista-entrar var(--c4-dur-entrada) var(--c4-curva) both;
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
  margin: 0 0 10px;
  color: var(--c4-acento);
  font-family: var(--c4-fuente-mono);
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.14em;
  text-transform: uppercase;
}

h1,
h2,
h3 {
  margin: 0;
  line-height: 1.15;
  letter-spacing: -0.01em;
}
h1 {
  font-size: clamp(28px, 4.4vw, 46px);
  font-weight: 700;
}
h2 {
  font-size: clamp(19px, 2.2vw, 24px);
  font-weight: 650;
}
h3 {
  font-size: 16px;
  font-weight: 600;
}

.hero {
  display: grid;
  grid-template-columns: minmax(0, 1.05fr) minmax(0, 0.95fr);
  align-items: center;
  gap: clamp(20px, 4vw, 48px);
  padding-block: clamp(12px, 3vw, 36px) clamp(24px, 5vw, 56px);
}
.hero-texto h1 {
  max-width: 15ch;
  background: linear-gradient(100deg, var(--c4-texto) 40%, var(--c4-acento) 78%, var(--c4-acento-2));
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}
.hero-descripcion {
  max-width: 46ch;
  margin: 16px 0 22px;
  color: var(--c4-texto-suave);
  font-size: 16px;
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
  max-width: 420px;
  margin-top: 18px;
  padding: 11px 14px;
  background: color-mix(in srgb, var(--c4-acento) 8%, var(--c4-superficie));
  border: 1px solid color-mix(in srgb, var(--c4-acento) 34%, var(--c4-borde));
  border-radius: var(--c4-radio-m);
  color: var(--c4-texto);
  text-align: left;
  cursor: pointer;
}
.continuar:hover {
  border-color: var(--c4-acento);
}
.continuar-titulo {
  font-weight: 600;
}
.continuar-detalle {
  margin-left: auto;
  color: var(--c4-texto-suave);
  font-size: 12.5px;
}
.continuar .icono {
  width: 16px;
  height: 16px;
  color: var(--c4-acento);
}

.hero-tablero {
  position: relative;
  padding: 14px;
  background: linear-gradient(160deg, color-mix(in srgb, var(--c4-superficie) 92%, transparent), transparent);
  border: 1px solid var(--c4-borde);
  border-radius: var(--c4-radio-l);
  box-shadow: var(--c4-sombra);
  transform: rotate(-1.2deg);
}
.tablero-previa :deep(.columnas) {
  display: none;
}

.boton {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  min-height: 40px;
  padding: 9px 16px;
  border-radius: var(--c4-radio-m);
  border: 1px solid transparent;
  font: inherit;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition:
    transform var(--c4-dur-micro) var(--c4-curva),
    background var(--c4-dur-micro) var(--c4-curva),
    border-color var(--c4-dur-micro) var(--c4-curva),
    color var(--c4-dur-micro) var(--c4-curva);
}
.boton .icono {
  width: 17px;
  height: 17px;
}
.boton:active:not(:disabled) {
  transform: translateY(1px);
}
.boton:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}
.boton.primario {
  background: linear-gradient(
    135deg,
    var(--c4-acento),
    color-mix(in srgb, var(--c4-acento) 62%, var(--c4-acento-2))
  );
  color: var(--c4-acento-tinta);
  box-shadow: 0 10px 30px -14px color-mix(in srgb, var(--c4-acento) 70%, transparent);
}
.boton.primario:hover:not(:disabled) {
  filter: brightness(1.06);
}
.boton.secundario {
  background: color-mix(in srgb, var(--c4-superficie) 80%, transparent);
  border-color: var(--c4-borde);
  color: var(--c4-texto);
}
.boton.secundario:hover:not(:disabled) {
  border-color: var(--c4-acento);
  color: var(--c4-acento);
}
.boton.fantasma {
  background: none;
  color: var(--c4-texto-suave);
}
.boton.fantasma:hover {
  color: var(--c4-texto);
}
.boton.ancho {
  width: 100%;
}

.titulo-seccion {
  margin: 8px 0 14px;
  font-family: var(--c4-fuente-mono);
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--c4-texto-suave);
}

.rejilla-modos {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 10px;
  margin-bottom: 32px;
}
.tarjeta {
  position: relative;
  background: linear-gradient(
    170deg,
    var(--c4-superficie),
    color-mix(in srgb, var(--c4-superficie-2) 70%, transparent)
  );
  border: 1px solid var(--c4-borde);
  border-radius: var(--c4-radio-m);
  box-shadow: var(--c4-sombra-suave);
}
.tarjeta.modo {
  display: grid;
  gap: 8px;
  padding: 14px 16px;
  color: var(--c4-texto);
  text-align: left;
  font: inherit;
  cursor: pointer;
  transition:
    border-color var(--c4-dur-micro) var(--c4-curva),
    transform var(--c4-dur-micro) var(--c4-curva);
}
.tarjeta.modo:hover {
  border-color: var(--c4-acento);
  transform: translateY(-2px);
}
.modo-cabecera {
  display: flex;
  align-items: center;
  gap: 8px;
}
.modo-cabecera .icono {
  width: 18px;
  height: 18px;
  color: var(--c4-acento);
}
.modo-nombre {
  font-weight: 600;
}
.modo-descripcion {
  color: var(--c4-texto-suave);
  font-size: 13.5px;
  line-height: 1.45;
}

.como-jugar {
  max-width: 780px;
  padding: 18px 20px;
  background: color-mix(in srgb, var(--c4-superficie) 66%, transparent);
  border: 1px solid var(--c4-borde);
  border-radius: var(--c4-radio-m);
}
.como-jugar ol {
  margin: 0;
  padding-left: 20px;
  display: grid;
  gap: 6px;
  color: var(--c4-texto-suave);
}

/* --- Configuración --- */
.vista-cabecera {
  margin-bottom: 22px;
}
.vista-descripcion {
  max-width: 62ch;
  margin: 8px 0 0;
  color: var(--c4-texto-suave);
}
.config-rejilla {
  display: grid;
  grid-template-columns: minmax(0, 1.25fr) minmax(280px, 0.75fr);
  gap: 22px;
  align-items: start;
}
.config-formulario {
  display: grid;
  gap: 18px;
}
.grupo {
  margin: 0;
  padding: 0;
  border: 0;
  display: grid;
  gap: 8px;
}
.grupo legend {
  margin-bottom: 8px;
  padding: 0;
  font-family: var(--c4-fuente-mono);
  font-size: 11.5px;
  font-weight: 600;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--c4-texto-suave);
}
.niveles {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
  gap: 8px;
}
.tarjeta.nivel {
  display: grid;
  gap: 5px;
  padding: 12px 13px;
  cursor: pointer;
  transition: border-color var(--c4-dur-micro) var(--c4-curva);
}
.tarjeta input {
  position: absolute;
  opacity: 0;
  pointer-events: none;
}
.tarjeta.nivel:has(input:checked) {
  border-color: var(--c4-acento);
  box-shadow:
    inset 0 0 0 1px var(--c4-acento),
    var(--c4-sombra-suave);
}
.tarjeta.nivel:has(input:focus-visible) {
  outline: 2px solid var(--c4-foco);
  outline-offset: 3px;
}
.nivel-cabecera {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  gap: 8px;
}
.nivel-nombre {
  font-weight: 600;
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
  font-size: 12.5px;
  line-height: 1.4;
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
.tarjeta.modo-config:has(input:focus-visible) {
  outline: 2px solid var(--c4-foco);
  outline-offset: 3px;
}
.nota {
  margin: 2px 0 0;
  color: var(--c4-texto-suave);
  font-size: 12.5px;
}
.segmentado {
  display: inline-flex;
  flex-wrap: wrap;
  gap: 3px;
  padding: 3px;
  background: var(--c4-superficie);
  border: 1px solid var(--c4-borde);
  border-radius: var(--c4-radio-m);
  width: fit-content;
}
.segmentado button {
  padding: 7px 12px;
  background: none;
  border: 0;
  border-radius: var(--c4-radio-s);
  color: var(--c4-texto-suave);
  font: inherit;
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
}
.segmentado button[aria-pressed="true"] {
  background: color-mix(in srgb, var(--c4-acento) 14%, transparent);
  color: var(--c4-acento);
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
  border-radius: 11px;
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
  background: var(--c4-texto-suave);
  transition:
    transform var(--c4-dur-micro) var(--c4-curva),
    background var(--c4-dur-micro) var(--c4-curva);
}
.interruptor input:checked + .interruptor-pista {
  background: color-mix(in srgb, var(--c4-acento) 24%, transparent);
  border-color: var(--c4-acento);
}
.interruptor input:checked + .interruptor-pista::after {
  transform: translateX(16px);
  background: var(--c4-acento);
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
  top: 76px;
  display: grid;
  gap: 12px;
  padding: 14px;
  background: color-mix(in srgb, var(--c4-superficie) 74%, transparent);
  border: 1px solid var(--c4-borde);
  border-radius: var(--c4-radio-l);
  box-shadow: var(--c4-sombra-suave);
}
.tablero-previa :deep(.columnas) {
  display: none;
}
.resumen {
  margin: 0;
  color: var(--c4-texto-suave);
  font-size: 13px;
  text-align: center;
}

/* --- Juego --- */
.juego {
  max-width: 760px;
  margin-inline: auto;
}
.juego-cabecera {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 14px;
}
.juego-datos {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}
.chip {
  padding: 4px 9px;
  background: var(--c4-superficie);
  border: 1px solid var(--c4-borde);
  border-radius: var(--c4-radio-s);
  color: var(--c4-texto-suave);
  font-family: var(--c4-fuente-mono);
  font-size: 11.5px;
  letter-spacing: 0.04em;
}
.chip.nivel-chip {
  color: var(--c4-acento);
  border-color: color-mix(in srgb, var(--c4-acento) 40%, var(--c4-borde));
}
.chip.serie {
  color: var(--c4-acento-3);
}
.juego-reloj {
  display: grid;
  margin-left: auto;
  text-align: right;
}
.reloj-etiqueta {
  color: var(--c4-texto-tenue);
  font-size: 10.5px;
  text-transform: uppercase;
  letter-spacing: 0.1em;
}
.reloj-valor {
  font-family: var(--c4-fuente-mono);
  font-variant-numeric: tabular-nums;
  font-size: 16px;
  font-weight: 600;
}
.jugadores {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 14px;
  margin-bottom: 8px;
}
.jugador {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 6px 12px;
  border: 1px solid var(--c4-borde);
  border-radius: var(--c4-radio-m);
  color: var(--c4-texto-suave);
  font-size: 13.5px;
  font-weight: 500;
  transition:
    color var(--c4-dur-micro) var(--c4-curva),
    border-color var(--c4-dur-micro) var(--c4-curva);
}
.jugador.activo {
  color: var(--c4-texto);
  border-color: var(--c4-acento);
  box-shadow: 0 0 0 1px color-mix(in srgb, var(--c4-acento) 40%, transparent);
}
.versus {
  color: var(--c4-texto-tenue);
  font-family: var(--c4-fuente-mono);
  font-size: 11px;
  text-transform: uppercase;
  letter-spacing: 0.12em;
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
.estado {
  margin: 0 0 12px;
  min-height: 1.5em;
  text-align: center;
  font-size: 15px;
  color: var(--c4-texto);
}
.estado.pensando {
  color: var(--c4-acento);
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
.tablero-juego {
  margin-inline: auto;
  max-width: 640px;
}
.avisos {
  display: grid;
  gap: 6px;
  margin-top: 12px;
}
.aviso {
  margin: 0;
  padding: 8px 12px;
  background: color-mix(in srgb, var(--c4-acento-3) 10%, var(--c4-superficie));
  border: 1px solid color-mix(in srgb, var(--c4-acento-3) 35%, var(--c4-borde));
  border-radius: var(--c4-radio-m);
  color: var(--c4-texto);
  font-size: 13.5px;
}
.juego-acciones {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 8px;
  margin-top: 16px;
}
.mensaje-ayuda {
  margin: 12px 0 0;
  text-align: center;
  color: var(--c4-acento);
  font-size: 14px;
}

/* --- Velo y diálogos --- */
.velo {
  position: fixed;
  inset: 0;
  z-index: 40;
  display: grid;
  place-items: center;
  padding: 18px;
  background: color-mix(in srgb, var(--c4-fondo) 72%, transparent);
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
.dialogo {
  width: min(460px, 100%);
  padding: 22px;
  background: linear-gradient(
    170deg,
    var(--c4-superficie),
    color-mix(in srgb, var(--c4-superficie-2) 64%, var(--c4-superficie))
  );
  border: 1px solid var(--c4-borde);
  border-radius: var(--c4-radio-l);
  box-shadow: var(--c4-sombra);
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
.dialogo h2 {
  font-size: 26px;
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
  gap: 10px;
  margin: 0 0 16px;
}
.resultado-datos > div {
  flex: 1;
  padding: 10px;
  background: color-mix(in srgb, var(--c4-superficie-2) 60%, transparent);
  border: 1px solid var(--c4-borde);
  border-radius: var(--c4-radio-m);
  text-align: center;
}
.resultado-datos dt {
  color: var(--c4-texto-tenue);
  font-size: 11px;
  text-transform: uppercase;
  letter-spacing: 0.06em;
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
  font-weight: 600;
}
.dialogo-acciones {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
.dialogo.confirmacion h2 {
  font-size: 19px;
  margin-bottom: 16px;
}

/* --- Progreso --- */
.vacio {
  display: grid;
  justify-items: center;
  gap: 10px;
  padding: 46px 20px;
  text-align: center;
  background: color-mix(in srgb, var(--c4-superficie) 70%, transparent);
  border: 1px dashed var(--c4-borde-fuerte);
  border-radius: var(--c4-radio-l);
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
  grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));
  gap: 10px;
  margin: 0 0 18px;
}
.kpi {
  padding: 14px;
  background: linear-gradient(
    170deg,
    var(--c4-superficie),
    color-mix(in srgb, var(--c4-superficie-2) 60%, transparent)
  );
  border: 1px solid var(--c4-borde);
  border-radius: var(--c4-radio-m);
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
  font-size: 28px;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
}
.progreso-rejilla {
  display: grid;
  grid-template-columns: repeat(12, 1fr);
  gap: 12px;
}
.panel {
  padding: 16px;
  background: color-mix(in srgb, var(--c4-superficie) 80%, transparent);
  border: 1px solid var(--c4-borde);
  border-radius: var(--c4-radio-m);
}
.panel h2 {
  margin-bottom: 10px;
  font-size: 17px;
}
.panel-descripcion {
  margin: -4px 0 10px;
  color: var(--c4-texto-suave);
  font-size: 13px;
}
.panel.donut,
.panel.linea,
.panel.dificultad,
.panel.actividad {
  grid-column: span 6;
}
.panel.logros,
.panel.historial {
  grid-column: span 12;
}
.leyenda {
  display: flex;
  flex-wrap: wrap;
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
  grid-template-columns: repeat(auto-fill, minmax(210px, 1fr));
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
  border-radius: 999px;
  border: 1px solid var(--c4-borde);
  font-size: 11.5px;
  font-weight: 600;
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
  font-weight: 600;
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
  padding: 16px clamp(14px, 4vw, 40px) 22px;
  border-top: 1px solid var(--c4-borde);
  color: var(--c4-texto-tenue);
  font-size: 12px;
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
@media (max-width: 860px) {
  .hero {
    grid-template-columns: 1fr;
  }
  .hero-tablero {
    order: -1;
    max-width: 460px;
    justify-self: center;
    transform: none;
  }
  .config-rejilla {
    grid-template-columns: 1fr;
  }
  .config-previa {
    position: static;
    order: -1;
  }
  .panel.donut,
  .panel.linea,
  .panel.dificultad,
  .panel.actividad {
    grid-column: span 12;
  }
}
@media (max-width: 640px) {
  .cabecera {
    flex-wrap: wrap;
    gap: 8px;
  }
  .navegacion {
    order: 3;
    width: 100%;
    margin: 0;
    justify-content: space-between;
  }
  .nav-boton span {
    display: none;
  }
  .acciones-cabecera {
    margin-left: auto;
  }
  .juego-cabecera {
    flex-wrap: wrap;
  }
  .juego-reloj {
    order: 3;
    margin-left: 0;
    text-align: left;
  }
  .historial-fila {
    flex-wrap: wrap;
  }
  .historial-fecha {
    margin-left: 0;
  }
}

/* Con movimiento reducido no hay desplazamientos decorativos. */
@media (prefers-reduced-motion: reduce) {
  .ambiente {
    animation: none;
  }
  .vista,
  .velo,
  .dialogo {
    animation: none;
  }
  .estado.pensando::after {
    animation: none;
  }
}
</style>
