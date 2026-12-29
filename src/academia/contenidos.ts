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

const DEFENSA: Leccion = {
  id: "defensa",
  numero: "V",
  titulo: "El arte de bloquear",
  resumen: "Detectar la victoria inmediata del rival y ocupar su casilla sin regalar la propia.",
  conceptos: ["Amenaza inmediata", "Casilla de bloqueo", "Contraamenaza"],
  explicacion: [
    "Antes de elegir columna, pregunta si el rival ganaría en su próxima jugada. Si tiene una casilla ganadora libre, tu jugada deja de ser libre: o la ocupas o la partida termina en el siguiente turno.",
    "Bloquear no es solo defender. La ficha que cae en la casilla rival puede cortar su línea y, a la vez, formar parte de la tuya. Cuando el bloqueo crea tu propia amenaza, el rival deberá responder y el turno vuelve a tu favor.",
    "Si el rival tiene dos casillas ganadoras distintas, una sola jugada no puede tapar ambas: esa doble amenaza se evita antes, mirando qué líneas abres con cada ficha.",
  ],
  principio:
    "Si el rival puede ganar en la próxima jugada, la única columna que merece atención es la suya… y, si puedes, la que además te da ventaja.",
  demostracion: {
    inicial: [],
    pasos: [
      { columna: 0, texto: "Tu primera ficha cae en la columna 1, en la base." },
      { columna: 6, texto: "El rival ocupa la base del otro extremo." },
      { columna: 2, texto: "Tu segunda ficha queda separada en la base: buscas una línea horizontal." },
      { columna: 4, texto: "El rival se coloca en la columna 5." },
      { columna: 0, texto: "Apilas en la columna 1: dos fichas propias en la base y la siguiente." },
      {
        columna: 5,
        texto:
          "El rival completa tres en la fila de la base (columnas 5, 6 y 7) y amenaza la columna 4 para cerrar cuatro.",
      },
      {
        columna: 3,
        texto:
          "Bloqueas en la columna 4: tu ficha cae entre el rival y tu hueco y, además de cortar su línea, deja la columna 2 lista para ganar en horizontal.",
      },
    ],
    cierre:
      "El bloqueo no fue un simple freno: la misma ficha que detuvo la cuádruple del rival preparó tu horizontal. Cuando la defensa ocupa la casilla justa, también toma la iniciativa.",
  },
  ejercicio: {
    inicial: [0, 3, 6, 4, 5, 3, 1, 1, 3, 5, 2, 0],
    pasos: [
      {
        enunciado: "El rival amenaza ganar en la fila 2. Elige la columna que lo impide.",
        pista:
          "Mira la fila 2: hay dos fichas del rival a la izquierda y una a la derecha. ¿Qué columna cerraría su línea de cuatro?",
        solucion: 2,
        explicaciones: [
          { columna: 0, texto: "Apilas en la columna 1, en la fila 3: el rival gana en la columna 3." },
          {
            columna: 1,
            texto: "Tu ficha sube a la fila 3: la fila 2 del rival sigue abierta en la columna 3.",
          },
          {
            columna: 2,
            texto: "Tu ficha cae en la fila 2, entre las dos fichas del rival, y corta su línea de cuatro.",
          },
          { columna: 3, texto: "Tu ficha sube a la fila 4: el rival gana en la columna 3." },
          {
            columna: 4,
            texto:
              "Tu ficha cae en la fila 2, pero por fuera de la línea rival: el rival gana en la columna 3.",
          },
          { columna: 5, texto: "Apilas en la columna 6: el rival gana en la columna 3." },
          {
            columna: 6,
            texto: "Tu ficha cae en la fila 2, lejos del hueco de la columna 3: el rival gana allí.",
          },
        ],
        respuestaRival: null,
        textoAcierto:
          "Tu ficha en la fila 2 corta la línea de cuatro del rival. La partida sigue y tu base de la columna 3 queda reforzada.",
        textoRival: null,
        lineaGanadora: false,
      },
    ],
    conclusion:
      "Antes de cada jugada comprueba si el rival tiene una casilla ganadora; si la tiene y es única, ocúpala sin pensarlo. Si tu bloqueo además te da una amenaza, acabas de convertir la defensa en ataque.",
  },
  conclusion:
    "Defender es mirar primero al rival: sus líneas de tres, sus columnas con tres fichas y sus huecos libres. Bloquear a tiempo evita la derrota; bloquear en la casilla que además te favorece cambia el rumbo de la partida.",
};

const INICIATIVA: Leccion = {
  id: "iniciativa",
  numero: "VI",
  titulo: "La iniciativa y la casilla de apoyo",
  resumen: "Crear una amenaza que obligue al rival a responder y aprovechar su bloqueo para rematar.",
  conceptos: ["Iniciativa", "Amenaza única", "Casilla de apoyo"],
  explicacion: [
    "Tener la iniciativa es obligar al rival a responder. Una amenaza única —una sola columna desde la que ganarías en la próxima jugada— le quita la libertad: su siguiente movimiento queda atado a tu casilla.",
    "El bloqueo del rival no siempre cierra tu ataque. Su ficha cae a menudo en la casilla que tú querías ocupar y, al hacerlo, cambia la fila de tu siguiente ficha o te abre una diagonal. Cuando la amenaza obliga y el bloqueo deja una segunda victoria, la iniciativa vale doble.",
    "En Connect 4, la iniciativa se concreta en jugadas así: amenazas simples en columnas donde tu siguiente ficha, tras el bloqueo, vuelve a ganar por otra línea. No es una promesa abstracta: cuéntala con el tablero delante y comprueba las columnas.",
  ],
  principio:
    "Obligar a responder es ganar tiempo; si la respuesta del rival te deja otra victoria, has ganado la partida.",
  demostracion: {
    inicial: [],
    pasos: [
      { columna: 4, texto: "Tu ficha abre la columna 5 en la base." },
      { columna: 1, texto: "El rival ocupa la base de la columna 2." },
      { columna: 6, texto: "Buscas el otro extremo de la fila: columna 7." },
      { columna: 2, texto: "El rival se instala en la columna 3." },
      { columna: 4, texto: "Apilas en la columna 5: dos fichas propias en vertical." },
      { columna: 6, texto: "El rival responde en la columna 7, donde ya tenías una ficha." },
      { columna: 1, texto: "Tu ficha cae en la columna 2, una fila más arriba: preparas la fila 2." },
      { columna: 1, texto: "El rival apila en la columna 2." },
      { columna: 2, texto: "Tu ficha cae en la columna 3, fila 2: la fila 2 empieza a tomar forma." },
      { columna: 1, texto: "El rival vuelve a apilar en la columna 2." },
      {
        columna: 5,
        texto:
          "Tu ficha en la columna 6 completa tres seguidas en la base (columnas 5, 6 y 7) y amenaza la columna 4.",
      },
      { columna: 3, texto: "El rival bloquea en la columna 4: su ficha tapa la horizontal de la base." },
      {
        columna: 3,
        texto:
          "Tu ficha cae sobre el bloqueo, en la fila 2, entre tus fichas de las columnas 2, 3 y 5: cuatro seguidas.",
      },
    ],
    cierre:
      "La amenaza obligó al rival a jugar donde tú querías. Su bloqueo cayó en la base y abrió la fila siguiente: tu ficha de la columna 4 remató la horizontal que ya estaba esperándola.",
  },
  ejercicio: {
    inicial: [5, 0, 3, 2, 0, 3, 3, 4, 4, 1, 4, 5, 5, 4],
    pasos: [
      {
        enunciado: "Solo hay una jugada que crea una amenaza inmediata. Juega con iniciativa.",
        pista:
          "Tienes tres fichas propias en la fila 3 (columnas 4, 5 y 6). ¿Qué columna, al caer en la fila 2, prepara esa horizontal para la jugada siguiente?",
        solucion: 2,
        explicaciones: [
          { columna: 0, texto: "Tu ficha sube a la fila 3, lejos de tus tres fichas: no crea amenaza." },
          { columna: 1, texto: "Tu ficha cae en la fila 2 sin tocar la fila 3: no amenaza." },
          {
            columna: 2,
            texto:
              "Tu ficha cae en la fila 2, debajo del hueco de la fila 3: la próxima ficha en esta columna completaría las cuatro de la fila 3.",
          },
          { columna: 3, texto: "Tu ficha sube a la fila 4 y queda fuera de tus tres de la fila 3." },
          { columna: 4, texto: "La columna 5 está muy ocupada: tu ficha sube a la fila 5 y no conecta." },
          {
            columna: 5,
            texto: "Tu ficha sube a la fila 4, por encima de tus tres de la fila 3: no amenaza.",
          },
          { columna: 6, texto: "Tu ficha cae en la base: no participa en la fila 3." },
        ],
        respuestaRival: 2,
        textoAcierto: "Tu ficha en la fila 2 obliga al rival a tapar el hueco de la fila 3 en la columna 3.",
        textoRival:
          "El rival tapa el hueco con su ficha, pero tu siguiente jugada en la columna 3 cae en la fila 4 y cierra la diagonal de las columnas 6, 5, 4 y 3.",
        lineaGanadora: false,
      },
      {
        enunciado: "El rival tapó la fila 3. Su ficha es ahora el escalón de tu diagonal: remata.",
        pista: "Mira la diagonal que sube desde la columna 6, fila 1, hasta la columna 3, fila 4.",
        solucion: 2,
        explicaciones: [
          { columna: 0, texto: "Tu ficha sube a la fila 3: no cierra la diagonal." },
          { columna: 1, texto: "Tu ficha cae en la fila 2: no cierra la diagonal." },
          {
            columna: 2,
            texto:
              "Tu ficha cae en la fila 4 y completa la diagonal de las columnas 6, 5, 4 y 3: cuatro seguidas.",
          },
          {
            columna: 3,
            texto: "Tu ficha sube a la fila 4 por encima de la del rival: no cierra la diagonal.",
          },
          { columna: 4, texto: "Tu ficha sube a la fila 5: no cierra la diagonal." },
          { columna: 5, texto: "Tu ficha sube a la fila 4: no cierra la diagonal." },
          { columna: 6, texto: "Tu ficha cae en la base: no cierra la diagonal." },
        ],
        respuestaRival: null,
        textoAcierto: "Cuatro en diagonal: la columna 3 era la única casilla que faltaba.",
        textoRival: null,
        lineaGanadora: true,
      },
    ],
    conclusion:
      "La iniciativa no está en jugar rápido, sino en obligar: crea una amenaza, mira qué casilla debe ocupar el rival y comprueba si su ficha te abre otra línea. Si la amenaza no le deja alternativa, el siguiente golpe es tuyo.",
  },
  conclusion:
    "Antes de construir una combinación larga, busca la jugada que obliga al rival a responder. Una amenaza simple bien elegida puede convertir su bloqueo en tu casilla de apoyo.",
};

const FINALES: Leccion = {
  id: "finales",
  numero: "VII",
  titulo: "El final y el tablero lleno",
  resumen: "Cuando quedan pocas casillas, cada hueco cuenta: ganar antes de que el tablero se llene.",
  conceptos: ["Tablero lleno", "Casillas libres", "Empate", "Última jugada"],
  explicacion: [
    "El tablero tiene 42 casillas. Cuando quedan pocas libres, cada jugada reduce las opciones de ambos y el empate aparece si se llenan todas sin línea de cuatro. En ese tramo, mirar las casillas libres es tan importante como mirar tus líneas.",
    "Antes de mover, cuenta los huecos accesibles y comprueba si tienes una victoria inmediata. Si la tienes, no la cambies por apilar fichas. Si no la tienes, piensa qué casilla llenas y qué le dejas al rival: a veces la jugada más segura es la que conserva abierta una columna propia.",
    "Un final bien jugado se reconoce por jugadas concretas: completar una línea antes de que se agote el espacio, bloquear la última amenaza rival o aceptar el empate si es el mejor resultado. La paridad de la lección IV ayuda a contar huecos; aquí se aplica al tablero casi lleno.",
  ],
  principio:
    "Con pocas casillas libres, cuenta primero los huecos y las victorias inmediatas: el final se decide antes de llenar el tablero.",
  demostracion: {
    inicial: [
      1, 6, 5, 1, 2, 0, 0, 3, 1, 2, 5, 2, 3, 5, 0, 6, 5, 6, 6, 3, 3, 6, 1, 0, 2, 3, 0, 3, 6, 2, 2, 5, 1, 1, 5,
      0, 4,
    ],
    pasos: [
      {
        columna: 4,
        texto:
          "El tablero está casi lleno: quedan cinco casillas libres y todas están en la columna 5. El rival gasta la primera.",
      },
      {
        columna: 4,
        texto:
          "Tu ficha ocupa la siguiente en la fila 3 y cierra la diagonal de las columnas 3, 4, 5 y 6: victoria antes de llenar el tablero.",
      },
    ],
    cierre:
      "No hizo falta contar hasta cuarenta y dos: cuatro casillas libres en una sola columna bastaron para decidir el final. Uno de los dos tenía que rematar, y la diagonal estaba esperando a quien moviera primero.",
  },
  ejercicio: {
    inicial: [
      3, 1, 5, 2, 2, 5, 0, 1, 2, 3, 5, 0, 0, 2, 1, 1, 6, 4, 2, 1, 5, 2, 6, 3, 5, 6, 3, 6, 4, 3, 4, 5, 3, 6, 4,
      1, 6, 4,
    ],
    pasos: [
      {
        enunciado: "Quedan cuatro casillas libres y solo dos columnas disponibles. Elige la jugada que gana.",
        pista:
          "Las columnas 1 y 5 son las únicas abiertas. ¿En cuál se esconde una línea de cuatro que ya está a un paso?",
        solucion: 0,
        explicaciones: [
          {
            columna: 0,
            texto: "Tu ficha cae en la fila 4 y completa la diagonal de las columnas 1 a 4: victoria.",
          },
          {
            columna: 4,
            texto:
              "Rellenas la columna 5 sin cerrar ninguna línea: la victoria sigue esperando, y el rival aún puede intentar lo suyo.",
          },
        ],
        respuestaRival: null,
        textoAcierto:
          "Cuatro en diagonal antes de que el tablero se llenara. La columna 1 guardaba la última casilla útil.",
        textoRival: null,
        lineaGanadora: true,
      },
    ],
    conclusion:
      "Con el tablero casi lleno, cuenta los huecos disponibles y busca primero la victoria inmediata; si no la tienes, elige la casilla que no regale la última oportunidad al rival.",
  },
  conclusion:
    "Un final no se improvisa: se cuenta. Mira cuántas casillas quedan, qué columnas siguen abiertas y qué línea puedes cerrar antes de que el tablero se llene; el empate es un resultado, pero la victoria suele estar en el último hueco bien elegido.",
};

const ANALISIS: Leccion = {
  id: "analisis",
  numero: "VIII",
  titulo: "Análisis de una partida",
  resumen: "Leer una posición completa: bloquear lo urgente, mirar el centro y preparar la victoria.",
  conceptos: ["Lectura completa", "Bloqueo", "Diagonal", "Síntesis"],
  explicacion: [
    "Una partida no se gana con una sola idea, sino encadenando lecturas: quién amenaza, qué casilla lo detiene y qué línea queda abierta después. En una posición con varias piezas en el tablero, ordena tus comprobaciones siempre igual.",
    "Primero, ¿puede ganar el rival en su próxima jugada? Si tiene una casilla ganadora, esa es tu prioridad. Segundo, ¿tienes tú una victoria inmediata? Si la tienes, no la cambies por otra cosa. Tercero, ¿qué línea tuya puede crecer con la próxima ficha y qué hace el rival después?",
    "El análisis de una partida breve sirve para practicar ese orden: una jugada defensiva puede preparar una diagonal, un rival que tapa una amenaza puede abrir otra fila y una posición aparentemente tranquila puede esconder una victoria a dos jugadas.",
  ],
  principio:
    "Lee siempre en el mismo orden: primero su amenaza, después la tuya y, por último, la línea que quieres construir.",
  demostracion: {
    inicial: [],
    pasos: [
      { columna: 4, texto: "Tu ficha abre la columna 5 en la base." },
      { columna: 6, texto: "El rival ocupa la base de la columna 7." },
      { columna: 3, texto: "Tu ficha se coloca a la izquierda de la columna 5." },
      { columna: 6, texto: "El rival apila en la columna 7." },
      {
        columna: 5,
        texto:
          "Tu ficha en la columna 6 completa tres en la fila de la base (columnas 4, 5 y 6) y amenaza la columna 3.",
      },
      { columna: 2, texto: "El rival bloquea en la columna 3 y corta tu horizontal." },
      { columna: 4, texto: "Apilas en la columna 5: dos fichas propias en la fila 2." },
      {
        columna: 6,
        texto: "El rival apila de nuevo en la columna 7: tres fichas en vertical y amenaza la columna 7.",
      },
      { columna: 6, texto: "Te adelantas y tapas su vertical: tu ficha cae en la fila 4." },
      {
        columna: 5,
        texto: "El rival ocupa la columna 6 en la fila 2 y deja abierta tu casilla de la diagonal.",
      },
      {
        columna: 5,
        texto:
          "Tu ficha cae en la fila 3 y completa la diagonal de las columnas 4, 5, 6 y 7: cuatro seguidas.",
      },
    ],
    cierre:
      "El rival bloqueó tu primera amenaza, tú bloqueaste la suya y, cuando él volvió a atacar, su ficha abrió la diagonal que decidió la partida. Leer en orden —amenaza rival, amenaza propia, línea abierta— evita que se escape la jugada.",
  },
  ejercicio: {
    inicial: [4, 2, 1, 3, 6, 1, 5, 2, 4, 4, 1, 2, 6, 1],
    pasos: [
      {
        enunciado: "El rival tiene tres fichas apiladas en la columna 3. Bloquea su victoria vertical.",
        pista:
          "La columna 3 está a una casilla de la vertical del rival: ocúpala aunque no te dé una amenaza inmediata.",
        solucion: 2,
        explicaciones: [
          { columna: 0, texto: "Tu ficha cae en la base; el rival gana en la columna 3." },
          { columna: 1, texto: "Tu ficha sube a la fila 5: no tapas la vertical de la columna 3." },
          {
            columna: 2,
            texto:
              "Tu ficha cae en la fila 4, justo encima de las tres fichas del rival, y corta su vertical.",
          },
          {
            columna: 3,
            texto: "Tu ficha cae en la fila 2 y crea una amenaza, pero el rival gana antes en la columna 3.",
          },
          { columna: 4, texto: "Tu ficha sube a la fila 4: el rival gana en la columna 3." },
          {
            columna: 5,
            texto: "Tu ficha cae en la fila 2 y crea una amenaza, pero el rival gana antes en la columna 3.",
          },
          {
            columna: 6,
            texto: "Tu ficha cae en la fila 3: no evita que el rival complete su vertical en la columna 3.",
          },
        ],
        respuestaRival: 3,
        textoAcierto:
          "Tu ficha tapa la vertical del rival en la columna 3 y conserva el tablero en juego: ahora hay que leer la respuesta.",
        textoRival:
          "El rival responde en la columna 4, fila 2; tu casilla de la diagonal queda justo encima.",
        lineaGanadora: false,
      },
      {
        enunciado:
          "El rival bloqueó tu vertical y respondió en la columna 4. Ahora hay una diagonal a un paso: remata.",
        pista:
          "Mira la diagonal que sube desde la columna 6, fila 1, hasta la columna 3, fila 4; solo falta una casilla.",
        solucion: 3,
        explicaciones: [
          {
            columna: 0,
            texto:
              "Tu ficha cae en la fila 1; no cierra la diagonal y dejas al rival una amenaza en esa misma columna.",
          },
          { columna: 1, texto: "Tu ficha cae en la fila 5; la diagonal sigue abierta." },
          { columna: 2, texto: "Tu ficha cae en la fila 5; no es la casilla de la diagonal." },
          {
            columna: 3,
            texto:
              "Tu ficha cae en la fila 3 y completa la diagonal de las columnas 6, 5, 4 y 3: cuatro seguidas.",
          },
          { columna: 4, texto: "Tu ficha cae en la fila 4; no completa la diagonal." },
          { columna: 5, texto: "Tu ficha cae en la fila 2; no completa la diagonal." },
          { columna: 6, texto: "Tu ficha cae en la fila 3; no completa la diagonal." },
        ],
        respuestaRival: null,
        textoAcierto: "Cuatro en diagonal: la columna 4 era la única casilla que faltaba.",
        textoRival: null,
        lineaGanadora: true,
      },
    ],
    conclusion:
      "Ordena la lectura de cada posición: primero su amenaza, después la tuya y luego la línea que quieres abrir. Un bloqueo oportuno puede convertirse en la primera ficha de tu próxima combinación.",
  },
  conclusion:
    "Analizar una partida es repetir el mismo orden con calma: mira qué amenaza el rival, qué puedes ganar ahora y qué línea crece con tu próxima ficha. Con la práctica, ese repaso se hace en segundos.",
};

export const LECCIONES: readonly Leccion[] = [
  CENTRO,
  DOBLE_AMENAZA,
  AMENAZAS_SUPERPUESTAS,
  PARIDAD,
  DEFENSA,
  INICIATIVA,
  FINALES,
  ANALISIS,
];
