# Mezcla Oculta para Quest 2

El juego Mezcla Oculta, igual que el original en pantalla y jugable en VR desde el navegador de las gafas.

- `src/juego.js`: el juego original, con los ganchos para VR.
- `src/vr.js`: la mesa delante de ti, las manos y los paneles.
- `src/pintor-html.js`: pinta los menús (HTML) en esos paneles.
- `src/mundo.js`: el mundo gris que se pinta con cada nivel ganado.
- `src/lugares.js`: los sitios de cada grupo de niveles (bosque, mar, espacio, taller).
- `src/publico.js`: los personajes sentados alrededor. Hacen de porteros con las bolas que huyen y apuestan (al azar, sin dar pistas) si la mezcla saldrá bien.
- `src/patas.js`: las patitas y cómo huye cada personaje.
- `src/galeria.js`: la galería de colores.
- `src/cristal.js`: las bolas de cristal con líquido.
- `src/manos.js`: las manos virtuales.
- `public/mano-*.glb`: modelos de mano de [WebXR Input Profiles](https://github.com/immersive-web/webxr-input-profiles) (licencia MIT, Amazon 2019).

## La persecución (`/persecucion/`)

Conduces un coche de policía detrás de las bolas malas y tu compañera las atrapa con la red. Se juega con las gafas o en la pantalla.

- `src/persecucion/main.js`: las reglas, los niveles, los mandos y las manos.
- `src/persecucion/coche.js`: el coche por dentro, el cristal que se ensucia y la compañera.
- `src/persecucion/camino.js`: la carretera y el bosque. `bolas.js`, `sonido.js` y `piezas.js`: lo demás.
- `src/persona.js` y `public/gente/`: la compañera, creada con `modelado/persona.py`. `src/bosque.js`: árboles, setas y plantas.

## A golpe de bola (`/fitness/`)

Una clase de ejercicio de 5, 10 o 15 minutos: bolas que se golpean al ritmo, troncos para agacharse y respiros.

- `src/fitness/rutina.js`: qué viene y cuándo, según la intensidad y cómo lo haces.
- `src/fitness/main.js`: los guantes, los golpes, el menú y Bruno, el entrenador.
- `src/fitness/ejercicios.js`: cuerda, puerta, giro, costado, puntillas, la bola gigante y la bola de piedra. Aquí están las repeticiones de cada intensidad.
- `src/fitness/rivales.js`: los personajes con guantes que atacan y enseñan las dianas.
- `src/fitness/musica.js`: la música y los sonidos, fabricados al momento.

## Universo Turel (`/turel/`)

Una aventura espacial propia: la Gran Bola y el Capitán Sombra roban los colores de los planetas y tú los recuperas.

- `src/turel/main.js`: el menú, las manos y el paso de las misiones.
- `src/turel/base.js`: el cielo, el planeta, los disparos, la pintura y los carteles que comparten las misiones.
- `src/turel/naves.js`: la batalla: la cabina con dos palancas, las naves, los aros, las piedras y la Gran Bola. Dificultad en `REGLAS`.
- `src/turel/duelo.js`: el duelo. Dificultad en `REGLAS`. `pincel.js`: el pincel de luz. `sonido.js`: música y sonidos, fabricados al momento.

## Póker con la pandilla (`/poker/`)

Texas Hold'em contra cuatro rivales, con bolas de colores en lugar de fichas y sin dinero. Los rivales siguen reglas: solo ven sus cartas y las de la mesa.

- `src/poker/cartas.js`: la baraja, el valor de las jugadas, cómo deciden los rivales (`CARACTER`, `NIVELES`), la duración (`DURA`) y una mano paso a paso.
- `src/poker/partida.js`: el hilo de la partida y tus decisiones.
- `src/poker/mesa.js`: la sala, la mesa, las cartas y las bolas. `jugadores.js`: gestos y frases. `main.js`: menú, manos y botones. `sonido.js`: música y sonidos.

`npm install` y `npm run build` dejan la web lista en `dist/`.

## Publicar con Dokploy

Aplicación desde este repositorio, rama `main`, tipo de compilación **Dockerfile** (`Dockerfile`) y puerto del contenedor **80**. El dominio necesita HTTPS: sin él, las gafas no dejan entrar en VR.
