/**
 * Contenido didáctico de la Academia de Estrategia (docs/PRD.md).
 * Las posiciones se declaran como secuencias de jugadas legales y se derivan
 * con el motor existente; los textos son contenido de producto, no interfaz.
 */
import type { Leccion } from "./tipos.ts";

const CENTRO: Leccion = {
  id: "centro",
  numero: "I",
  titulo: "El dominio del centro",
  resumen: "Por qué las columnas centrales multiplican tus opciones de conexión.",
  conceptos: ["Columna central", "Líneas abiertas", "Flancos"],
  explicacion: [
    "Una ficha en el centro del tablero participa en más líneas que una ficha en el borde: puede crecer en horizontal, en vertical y en las dos diagonales.",
    "Eso no significa que ocupar el centro garantice la victoria. Significa que cada ficha central forma parte de más combinaciones y que las líneas que cruzan el centro son las más fáciles de ampliar por ambos lados.",
    "Cuando elijas columna, pregúntate qué líneas abre tu ficha en esa posición, cuántas deja al rival y si la fila en la que caerá es la que necesitas.",
  ],
  principio:
    "El centro no gana por sí solo: multiplica las líneas que puedes usar y también las que debes vigilar.",
  demostracion: {
    inicial: [],
    pasos: [
      { columna: 3, texto: "Tu ficha ocupa el centro: desde aquí puede crecer en cuatro direcciones." },
      { columna: 0, texto: "El rival se abre a un lado: su ficha solo puede crecer hacia el centro." },
      { columna: 4, texto: "Añades otra ficha central: dos piezas contiguas en la base." },
      { columna: 1, texto: "El rival insiste en el flanco y ya suma dos seguidas." },
      { columna: 5, texto: "Tu tercera ficha central alarga la línea por la derecha." },
      { columna: 2, texto: "El rival completa tres en el flanco, pero se topa con tu ficha central." },
      { columna: 6, texto: "Tú sí tienes salida por el otro lado: cuatro seguidas." },
    ],
    cierre:
      "El rival reunió tres fichas en el borde y se quedó sin salida: tu presencia central le cerraba el paso. Tú, en cambio, podías ampliar por los dos lados. Esa es la ventaja del centro: más líneas y menos puertas para el adversario.",
  },
  ejercicio: {
    inicial: [1, 0, 2, 0, 3, 6],
    pasos: [
      {
        enunciado: "Tu línea horizontal está a una ficha de la victoria. Elige la columna que la completa.",
        pista: "Tu línea termina en la columna 4. Mira qué hay en la base de sus extremos.",
        solucion: 4,
        explicaciones: [
          {
            columna: 0,
            texto:
              "La base la ocupan dos fichas del rival: tu ficha caería dos filas más arriba y no alcanza tu línea.",
          },
          { columna: 1, texto: "Ya tienes ficha en la base: apilarías encima sin completar la fila." },
          { columna: 2, texto: "Ya tienes ficha en la base: no añadirías una casilla nueva a la línea." },
          {
            columna: 3,
            texto: "Ya tienes ficha en la base: la línea seguiría esperando su extremo derecho.",
          },
          { columna: 4, texto: "La base está libre y cierra tu línea por la derecha: cuatro seguidas." },
          { columna: 5, texto: "Queda un hueco entre tu línea y esta ficha: no habría cuatro contiguas." },
          {
            columna: 6,
            texto: "La base la ocupa el rival: tu ficha subiría una fila y no completa la línea.",
          },
        ],
        respuestaRival: null,
        textoAcierto:
          "Tu ficha entró en la fila de la base y unió las cuatro. La columna central ampliaba la línea por la derecha; por la izquierda, el rival ya la había cerrado.",
        textoRival: null,
        lineaGanadora: true,
      },
    ],
    conclusion:
      "El valor del centro no está en ocuparlo siempre, sino en las líneas que abre y cierra en cada posición.",
  },
  conclusion:
    "Busca el centro cuando te dé una línea más larga por los dos lados o cuando le quite al rival su única salida. En una posición sin amenazas, una ficha central suele valer más que una lateral; con amenazas inmediatas, la columna que gana o bloquea manda.",
};

const DOBLE_AMENAZA: Leccion = {
  id: "doble-amenaza",
  numero: "II",
  titulo: "La doble amenaza",
  resumen: "Cómo crear dos victorias inmediatas que el rival no puede bloquear a la vez.",
  conceptos: ["Doble amenaza", "Extremos abiertos", "Cierre del rival"],
  explicacion: [
    "Una amenaza se convierte en doble amenaza cuando una sola ficha tuya crea dos casillas ganadoras distintas. El rival solo puede jugar una: la otra te da la partida.",
    "La doble amenaza no depende de tener más fichas, sino de colocarlas donde una pieza nueva alimente dos líneas a la vez. Una ficha entre dos grupos separados suele ser el gesto que las une.",
    "Cuidado con el orden: si el rival tiene una amenaza más rápida, tu doble amenaza puede llegar tarde. Antes de construirla, comprueba que él no gana en su siguiente jugada.",
  ],
  principio: "Una jugada que amenaza dos veces vale más que dos jugadas que amenazan una.",
  demostracion: {
    inicial: [],
    pasos: [
      { columna: 2, texto: "Primera ficha: un ancla en la mitad izquierda." },
      { columna: 0, texto: "El rival se instala en el flanco." },
      { columna: 4, texto: "Segunda ficha, separada por una columna: la grieta donde cabrá la tercera." },
      { columna: 6, texto: "El rival se estira al otro extremo." },
      { columna: 3, texto: "Tu ficha cae en la grieta: ahora amenazas por la izquierda y por la derecha." },
      { columna: 1, texto: "El rival solo puede cerrar una puerta." },
      { columna: 5, texto: "La otra seguía abierta: cuatro seguidas." },
    ],
    cierre:
      "No había dos jugadas milagrosas: había una jugada que valía por dos. Cuando el rival tiene que elegir qué pierde, ya has ganado medio duelo.",
  },
  ejercicio: {
    inicial: [1, 5, 3, 6],
    pasos: [
      {
        enunciado: "Coloca una ficha que amenace dos casillas a la vez.",
        pista: "Tienes fichas en las columnas 2 y 4. ¿Qué columna las une?",
        solucion: 2,
        explicaciones: [
          { columna: 0, texto: "Extiendes la base por el otro lado, pero solo creas una amenaza de tres." },
          { columna: 1, texto: "Ya tienes ficha en la base: no une tus dos piezas." },
          { columna: 2, texto: "La ficha cae entre las dos: dos extremos abiertos, dos amenazas." },
          { columna: 3, texto: "Ya tienes ficha en la base: no añade una casilla nueva a la línea." },
          { columna: 4, texto: "Queda un hueco a su izquierda: solo una amenaza." },
          { columna: 5, texto: "El rival ocupa la base: tu ficha subiría una fila." },
          { columna: 6, texto: "El rival ocupa la base: tu ficha subiría una fila." },
        ],
        respuestaRival: 0,
        textoAcierto: "Tu ficha central creó dos amenazas a la vez: los dos extremos de la fila.",
        textoRival: "El rival solo podía tapar un extremo: bloqueó el izquierdo.",
        lineaGanadora: false,
      },
      {
        enunciado: "El otro extremo sigue abierto. Remata.",
        pista: "Tu línea tiene un hueco en la base, a la derecha de tus tres fichas.",
        solucion: 4,
        explicaciones: [
          { columna: 0, texto: "La ocupa el rival: tu ficha subiría una fila." },
          { columna: 1, texto: "Ya forma parte de tu línea: apilarías sin completarla." },
          { columna: 2, texto: "Ya forma parte de tu línea: apilarías sin completarla." },
          { columna: 3, texto: "Ya forma parte de tu línea: apilarías sin completarla." },
          { columna: 4, texto: "Cierra las cuatro seguidas por la derecha." },
          { columna: 5, texto: "La ocupa el rival: tu ficha subiría una fila." },
          { columna: 6, texto: "La ocupa el rival: tu ficha subiría una fila." },
        ],
        respuestaRival: null,
        textoAcierto: "Cuatro seguidas. La doble amenaza hizo que una de las dos puertas quedara abierta.",
        textoRival: null,
        lineaGanadora: true,
      },
    ],
    conclusion:
      "Construye la doble amenaza cuando el rival no pueda ganar antes; si puede, primero se neutraliza su amenaza.",
  },
  conclusion:
    "Busca fichas separadas por una sola columna y juega la que las une: si los dos extremos quedan libres, tendrás dos maneras de ganar y el rival solo una jugada para intentar evitarlas.",
};

const AMENAZAS_SUPERPUESTAS: Leccion = {
  id: "amenazas-superpuestas",
  numero: "III",
  titulo: "Las amenazas superpuestas",
  resumen: "Dos casillas ganadoras en la misma columna: una encima de otra.",
  conceptos: ["Casilla objetivo", "Casilla de apoyo", "Bloqueo como apoyo"],
  explicacion: [
    "En una columna, las fichas se apilan: la gravedad decide qué casilla ocupa cada jugada. Si tienes tres fichas en una columna, la cuarta casilla es una amenaza de victoria vertical. Si el rival la bloquea, su ficha ocupa esa casilla y la siguiente jugada de la columna cae justo encima.",
    "Ahí está la amenaza superpuesta: la cuarta y la quinta casilla pueden ser ganadoras a la vez, por líneas distintas. El rival solo puede ocupar una. No es lo mismo que una simple alineación vertical: en una vertical normal, tapar la cuarta casilla agota la amenaza; con amenazas superpuestas, el bloqueo es el apoyo de tu siguiente jugada.",
    "El orden de los turnos lo es todo: la quinta casilla solo es tuya si la cuarta ya está ocupada. Por eso se cuenta desde la base y se mira de quién es cada hueco.",
  ],
  principio:
    "Cuando dos casillas ganadoras se apilan, el bloqueo del rival puede ser la base de tu siguiente victoria.",
  demostracion: {
    inicial: [0, 0, 1, 1, 2, 2, 5, 4, 4, 4, 5, 6, 6, 5, 0, 3],
    pasos: [
      {
        columna: 3,
        texto:
          "La fila 2 ya estaba tapada por el rival. Tu ficha cae en la fila 3 y completa la horizontal de arriba: cuatro seguidas.",
      },
    ],
    cierre:
      "Dos casillas ganadoras en la misma columna: la de abajo ya estaba ocupada y la de arriba seguía siendo tuya. El bloqueo no cerró la amenaza, la desplazó una fila.",
  },
  ejercicio: {
    inicial: [0, 0, 1, 1, 2, 2, 5, 4, 4, 4, 5, 6, 6, 5],
    pasos: [
      {
        enunciado: "Tu columna esconde dos victorias apiladas. Juega la que tienes ahora.",
        pista: "Mira la fila de tu ficha y la de encima: ¿qué línea completaría cada una?",
        solucion: 3,
        explicaciones: [
          {
            columna: 0,
            texto: "Apilarías sobre tu propia ficha: la horizontal de la base seguiría sin su cuarta pieza.",
          },
          { columna: 1, texto: "Apilarías sobre tu propia ficha: no añade una casilla nueva a la línea." },
          { columna: 2, texto: "Apilarías sobre tu propia ficha: no añade una casilla nueva a la línea." },
          {
            columna: 3,
            texto:
              "La casilla libre de la base cierra tu horizontal; y si el rival la tapara, la de encima también gana.",
          },
          { columna: 4, texto: "Ya forma parte de tu línea: apilarías sin completarla." },
          { columna: 5, texto: "Ya forma parte de tu línea: apilarías sin completarla." },
          { columna: 6, texto: "Ya forma parte de tu línea: apilarías sin completarla." },
        ],
        respuestaRival: null,
        textoAcierto:
          "Cuatro seguidas en la base. Y no era el final de la historia: si el rival hubiera tapado esta casilla, tu ficha siguiente habría caído en la de encima, que también era ganadora.",
        textoRival: null,
        lineaGanadora: true,
      },
    ],
    conclusion:
      "Cuenta la columna desde la base y pregunta quién ocupa cada fila: el orden de los turnos decide qué amenaza sobrevive al bloqueo.",
  },
  conclusion:
    "Cuando apiles fichas, no mires solo la casilla que amenazas: mira la de encima y a quién le tocará. Una amenaza superpuesta convierte la defensa del rival en tu apoyo.",
};

const PARIDAD: Leccion = {
  id: "paridad",
  numero: "IV",
  titulo: "La paridad y el control del final",
  resumen: "Filas pares e impares desde la base para saber quién pone la última ficha.",
  conceptos: ["Filas desde la base", "Paridad de huecos", "Orden de turnos"],
  explicacion: [
    "Numera las filas desde la base: la fila 1 es la de abajo, la 2 la siguiente, y así hasta la 6. Cada ficha que cae ocupa la primera casilla libre de su columna, así que su fila depende de cuántas fichas haya debajo.",
    "Si una columna se disputa alternadamente, el número de huecos decide quién pondrá la última ficha: con un número impar de huecos la pone quien empieza; con un número par, el otro. Contar huecos es contar turnos.",
    "En el final de partida, esa cuenta orienta qué columna conviene abrir o cerrar para llegar antes a una casilla clave. Pero no es una garantía: el rival puede jugar en otra columna y cambiar el turno. La paridad es una brújula, no una promesa.",
  ],
  principio:
    "La paridad dice quién llegaría antes a una casilla si ambos insistieran en la misma columna; no dice quién ganará la partida.",
  demostracion: {
    inicial: [0, 0, 1, 6],
    pasos: [
      { columna: 0, texto: "La columna 1 tiene 4 huecos (número par) y empiezas tú: ocupas la fila 3." },
      { columna: 0, texto: "El rival ocupa la fila 4." },
      { columna: 0, texto: "Tú, la fila 5." },
      {
        columna: 0,
        texto:
          "El rival llega a la fila 6: última ficha de la columna. Con huecos pares, el que no empieza se queda el final.",
      },
      { columna: 1, texto: "La columna 2 tiene 5 huecos (número impar). Empiezas tú." },
      { columna: 1, texto: "El rival sube a la fila 3." },
      { columna: 1, texto: "Tú, la fila 4." },
      { columna: 1, texto: "El rival, la fila 5." },
      { columna: 1, texto: "Y tú, la fila 6: con huecos impares, la última es tuya." },
    ],
    cierre:
      "La misma persona que empieza acaba distinta según la paridad de los huecos. En el final, elige la columna cuyo último hueco quieras para ti… sin olvidar que el rival puede no seguirte.",
  },
  ejercicio: {
    inicial: [0, 0, 0, 1],
    pasos: [
      {
        enunciado:
          "Quieres cerrar una columna con la última ficha en tu mano y llegar antes. Elige la columna.",
        pista:
          "Cuenta los huecos: los impares te reservan la última ficha; entre dos impares, gana la que se llena antes.",
        solucion: 0,
        explicaciones: [
          { columna: 0, texto: "Tres huecos, número impar: la última es tuya y llega antes." },
          { columna: 1, texto: "Cinco huecos, número impar: la última sería tuya, pero más tarde." },
          { columna: 2, texto: "Seis huecos, número par: la última sería del rival." },
          { columna: 3, texto: "Seis huecos, número par: la última sería del rival." },
          { columna: 4, texto: "Seis huecos, número par: la última sería del rival." },
          { columna: 5, texto: "Seis huecos, número par: la última sería del rival." },
          { columna: 6, texto: "Seis huecos, número par: la última sería del rival." },
        ],
        respuestaRival: null,
        textoAcierto:
          "Con tres huecos, tú, rival, tú, rival… y tú: la última es tuya, y la columna se cierra antes que la de cinco.",
        textoRival: null,
        lineaGanadora: false,
      },
    ],
    conclusion:
      "Cuenta los huecos antes de elegir columna en el final; si el rival no te sigue, su turno cambia y la cuenta se recalcula.",
  },
  conclusion:
    "Usa la paridad para leer el final: qué columna cerrará antes y quién ocupará su última fila. Súmala a las amenazas reales; nunca la uses sola como excusa para dejar de mirar el tablero.",
};

export const LECCIONES: readonly Leccion[] = [CENTRO, DOBLE_AMENAZA, AMENAZAS_SUPERPUESTAS, PARIDAD];
