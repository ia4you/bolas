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

## La portada y la galería (`/`)

La portada solo dice «Bienvenido al universo Turel» y tiene un botón, «Acceder». Con las gafas, el botón entra en la galería: se camina por un camino sobre las nubes y cada juego flota dentro de una burbuja. En el móvil y el ordenador avisa de que hay que abrirla con las gafas. Mezcla Oculta está en `/mezcla/`.

- `src/entrada/mundo.js`: el cielo, el camino y las burbujas. Para añadir un juego, ponlo en `JUEGOS` y crea su escena.
- `src/entrada/main.js`: caminar, señalar, tocar, entrar y volver.
- `src/entrada/puente.js`: pasa la sesión de VR de la galería al juego y al revés, sin salir de VR. Cada juego se abre en un marco con su propia página. Si un juego no consigue dibujar así, se abre su página.
- `src/vuelta.js`: la burbuja «Volver a la galería» que cada juego enseña a tu izquierda. Se toca con cualquier parte de la mano, o se señala y se mantiene el gatillo.
- `modelado/burbujas.js` y `burbujas.cjs`: montan las escenas con piezas de los juegos y crean `public/galeria/*.bin`.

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
- `src/fitness/carrera.js`: el modo Carrera. Se avanza moviendo los brazos; aquí están la longitud y la velocidad de las bolas malas.
- `src/fitness/rivales.js`: los personajes con guantes que atacan y enseñan las dianas.
- `src/fitness/musica.js`: los sonidos, fabricados al momento (y la música que usan otros juegos).
- `src/fitness/canciones.js`: las canciones, una por tramo en la carrera y una por asalto en la clase, con el reloj del juego atado a la canción. Están en `public/fitness/musica/`, con sus autores y su licencia (CC0) en `LICENCIAS.md`.

## Universo Turel (`/turel/`)

Una aventura espacial propia: la Gran Bola y el Capitán Sombra roban los colores de los planetas y tú los recuperas.

- `src/turel/main.js`: el menú, las manos y el paso de las misiones.
- `src/turel/base.js`: el cielo, el planeta, los disparos, la pintura y los carteles que comparten las misiones.
- `src/turel/naves.js`: la batalla: la cabina con dos palancas, las naves, los aros, las piedras y la Gran Bola. Dificultad en `REGLAS`.
- `src/turel/duelo.js`: el duelo. Dificultad en `REGLAS`. `pincel.js`: el pincel de luz. `sonido.js`: música y sonidos, fabricados al momento.

## La ruleta de la pandilla (`/ruleta/`)

Doce números, rojo y negro. Se apuestan bolas de colores, sin dinero. Sustituye al póker, que está en el historial (commit c842202).

- `src/ruleta/reglas.js`: el sorteo, los premios, la meta y qué apuesta cada rival.
- `src/ruleta/partida.js`: el hilo de la partida y tus apuestas.
- `src/ruleta/mesa.js`: la sala, la ruleta, el tablero y las bolas. `jugadores.js`: gestos y frases. `main.js`: menú, manos y botones. `sonido.js`: música y sonidos.

## El taller de personajes (`/taller/`)

Se crean hasta seis personajes cogiendo pelos, ropa y bolas de color, y con un panel para la cara y la voz. Lo elegido se guarda en el navegador (`localStorage`, clave `taller`).

- `src/taller/persona.js`: el personaje: piezas que comparten huesos, colores por zonas, forma de la cara, posturas y gestos (`POSTURAS`).
- `src/taller/sala.js`: la habitación y las cosas que se cogen (`PELOS`, `ROPAS`, `COLORES`).
- `src/taller/salon.js`: el salón: muebles que se mueven, asientos, ventana y luces.
- `src/taller/main.js`: tu gente y su vida en el salón, manos, paneles y botones sin gafas. `sonido.js`: sonidos y voz inventada.
- `modelado/taller.py`: crea las piezas de `public/taller/`. Para añadir un pelo o una prenda, ponlo en `PIEZAS` y en la lista de `sala.js`.

## Turel Box (`/boxeo/`)

Un torneo de boxeo contra Rufo, Greta, Lula y Sombra, con combates de tres asaltos. El rival pega cuando quiere, sin avisar y también mientras le pegas, y no se queda quieto. Los golpes dejan pintura (cuanta más, más cansado está el rival), esquivar pone de vez en cuando todo a cámara lenta con dianas, y si te tumban el mundo se queda gris y hay que atrapar los colores antes de que cuenten diez. Se juega sin mover los pies. Hasta dónde has llegado se guarda en el navegador (`localStorage`, clave `boxeo`).

- `src/boxeo/reglas.js`: los rivales, sus combinaciones y sus frases, y los niveles. Aquí se ajusta la dificultad.
- `src/boxeo/rival.js`: el cuerpo del rival, su guardia, sus golpes y la pintura que lleva encima.
- `src/boxeo/ring.js`: el pabellón, el público y el marcador. `sonido.js`: golpes, público y música (las canciones CC0 de `public/fitness/musica/`).
- `src/boxeo/main.js`: el combate, tus golpes y esquivas, la caída, el menú, las manos y la pantalla sin gafas.

## La última luz del faro (`/misterio/`)

Un misterio en blanco y negro, con tinta de cómic. Hay dos escenas: la cocina (registras, preguntas, unes pistas en la libreta y decides cuándo irte; puedes equivocarte) y la habitación (se registra a tu ritmo). Las pistas se vuelven de color al descubrirlas. A Tomás, el guía, solo lo ve el detective. Solo está cargada la escena que se juega.

- `src/misterio/guion.js`: las frases y quién las dice. Si cambias una, hay que crear otra vez su voz con `modelado/voces.py` (juego `misterio`).
- `src/misterio/main.js`: lo común: andar, señalar, coger, textos, gafas, elegir escena y página sin gafas. Con `?prueba` deja `window.prueba`.
- `src/misterio/sitio1.js` y `sitio2.js`: cada escena: por dónde se anda y qué se puede usar. Lo que pasa, paso a paso, en `escena.js` y `escena2.js` (con `hilo.js`). En la cocina nadie te guía: Tomás solo habla si se lo pides en la libreta o si llevas mucho rato sin descubrir nada.
- `src/misterio/caso.js`: las pistas de la cocina, qué parejas van juntas, qué se puede deducir y cómo reacciona Remedios. También guarda si el caso está resuelto: la habitación se abre entonces.
- `src/misterio/hoja.js`: la hoja de papel de la libreta y las preguntas. `cosas1.js`: el cajón, la alacena y lo que se coge en la cocina.
- `src/misterio/cocina.js` y `habitacion.js`: los sitios. `tormenta.js`: la ventana. `remedios.js`: la cocinera. `tomas.js`: el guía. `manos.js` y `brazo.js`: manos y brazos. `reflejo.js`: tú en el espejo. `sonido.js`: voces y ruidos.
- `src/misterio/tinta.js`: el dibujo a tinta, sin repasar la pantalla entera. El espejo es un hueco por el que se ve la habitación dibujada otra vez al otro lado.
- `public/misterio/escena1.*` y `escena2.*`: los modelos, hechos y aligerados fuera de este repositorio.

## La librería del lago (`/libreria/`)

Un sitio tranquilo: una cabaña junto a un lago y, dentro, 24 libros con una pregunta en el lomo. Al coger uno se abre en la mano y sale un mensaje de apoyo. Fuera se puede pasear por el bosque y subir a una barca que va sola al centro del lago. No hay puntos, no se guarda nada y no usa ningún servicio de fuera.

- `src/libreria/textos.js`: las preguntas y los mensajes, por estantes. El mensaje que nombra el 024 (teléfono de ayuda en España) debe conservarlo.
- `src/libreria/main.js`: el hilo, andar, la barca, las manos, las gafas y la página sin gafas. `libro.js`: los lomos, el libro que tienes en la mano y el mensaje. `sonido.js`: los sonidos.
- `src/libreria/pesca.js`: la caña de la barca (coger, lanzar, esperar, sacar el pez y soltarlo) y los cuatro peces. Sin puntos ni prisas.
- `src/libreria/terreno.js`: la forma del lago y de las lomas, los caminos y por dónde se puede andar. `naturaleza.js`: cielo, suelo, agua, árboles, hierba y helechos. Los árboles de cerca son mallas y los de lejos una foto del mismo árbol; si las gafas van justas, se ponen menos mallas.
- `src/libreria/fuera.js`: la cabaña, el muelle, la barca y los carteles. `sala.js`: la librería por dentro. `horno.js` calcula la luz una vez al cargar y la deja pintada en los vértices.
- `src/libreria/casa.js`: el resto de la casa (salón, cocina y dormitorio), con las mismas medidas que la biblioteca. `tele.js`: los canales. `mar.js`: el canal en 3D, con la pantalla como ventana y la ballena que sale al salón. `espacio.js`: el otro canal en 3D, con los planetas que salen y dan vueltas por el salón. `nevera.js`: la nevera y la cerveza que se lleva en la mano. `luz.js`: la luz calculada de los cuatro cuartos y el interruptor del salón para compararla con la de antes; se calcula con `node modelado/libreria/luz.cjs 32 salon biblio cocina cama` (tras `npm run build`; unos 3 minutos por cuarto, se puede pedir uno solo) y hay que repetirlo si cambian los muebles, los cuadros o las paredes de ese cuarto. Las lámparas están en `modelado/libreria/luces.cjs`. `piano.js`: 88 teclas y banqueta; se toca con los dedos o señalando, y sabe tocar solo. `cuerdas.js`: su sonido, con las grabaciones de `public/libreria/piano/`. `cocina.js`: del pez a la sartén y al plato. `pecera.js`: la pecera del salón, sus peces y el bote de comida.
- `src/libreria/huerto.js`: sembrar, regar, crecer y recoger. `verduras.js`: los cinco cultivos (`crece`: segundos hasta estar listos; `da`: frutos por mata) y lo que se guarda en el navegador (peces, cesta y huerto, en `libreria-casa-1`). Los libros que se abren no se guardan.
- `src/libreria/animales.js`: Roy (te sigue a todas partes y hace tonterías al acariciarlo), el gato y los del bosque; qué decide cada uno. `animal.js`: lo común a todos. La cara de Roy (lengua, risa, ladrido, bostezo) está en `cara()`. `ronroneo.js`: el ronroneo del gato. `ventanas.js`: las ventanas de la casa, que se abren. `granja.js`: ovejas, gallinas, cisnes y los pajarillos que se posan en la mano levantada. `palo.js`: el palo que se lanza a Roy (cesto y comedero incluidos). `posturas.js`: sentarse, tumbarse, panza arriba… `bicho.js`: esqueleto, patas que pisan, el paso según la velocidad y el pelo. Son modelos propios: `modelado/libreria/animales.cjs` los esculpe (hace falta `npm i meshoptimizer` en otra carpeta).
- `src/libreria/laura.js`: Laura, la compañera de la casa: saluda, habla, te acompaña de un cuarto a otro (también al dormitorio, donde se tumba a tu lado si te acuestas), se sienta en el sofá cuando la llamas o donde le señales, responde a tu mano en el pelo, la cara, los hombros, el brazo y la rodilla, te da la mano, te abraza si se lo pides y a veces te arropa, y su armario de ropa, color y peinado. Nueve ropas, y solo se carga la que lleva puesta. `laura-fuera.js`: cómo te acompaña fuera (paseo, banco, hierba y barca). `laura-dice.js`: lo que dice, por temas, sin repetir ninguna frase hasta acabar el tema; la frase del 024 debe conservarlo. `laura-cuerpo.js`: sus huesos y posturas. `laura-pasos.js`: andar, sentarse y levantarse. Sus voces se generan con `modelado/voces.py`.
- `modelado/libreria/`: cómo se hacen los archivos de `public/libreria/`. Primero `texturas.py`, luego `arboles.cjs`, `muebles.cjs` y, después de `npm run build`, `ventana.cjs` y `ventana.cjs jardin` (lo que se ve por las ventanas del lago y del huerto). Si cambia el campo, repite estos dos.
- El sonido del piano: «Salamander Grand Piano V3», de Alexander Holm (CC BY 3.0); detalles en `public/libreria/piano/LICENCIA.txt`.
- Créditos: cielo, suelos, maderas y muebles, de Poly Haven y ambientCG (CC0), tomados de los paquetes de npm `aframe-enviropacks` y `fitout-assets`. Árboles, hojas y cortezas, de `@dgreenheck/ez-tree` (MIT, © Daniel Greenheck). Cuadros de `public/libreria/cuadros/` (Bierstadt, Moran, Hassam, Gifford y Church): Smithsonian American Art Museum, Open Access (CC0); `roy` y `gato` son retratos hechos con los modelos del juego.

## El pueblo alemán (`/aleman/`)

Alemán general, con cuatro juegos en una plaza: La casa (lanzas der, die o das a cada objeto), El café (coges lo que quieres pedir, eliges el artículo y pagas), La gata (la pones donde te dicen y luego eliges den o dem) y Las bolas (juntas palabras para formar frases). El contenido sale de la web de alemán (repo `ia4you/aleman`). Las estrellas, los días jugados y lo que falta por repasar se guardan en el navegador (`localStorage`, clave `aleman`).

- `src/aleman/palabras.js`: todo el texto en alemán y español.
- `src/aleman/juegos.js`: las reglas de los cuatro juegos y cómo se cogen, se lanzan y se sueltan las piezas.
- `src/aleman/sitios.js`: la plaza, las habitaciones, el café y los objetos.
- `src/aleman/main.js`: el hilo, las voces, los paneles, las manos y la página sin gafas.
- Las voces están en `public/aleman/voces/` y las crea `modelado/voces.py` (quinto argumento: `aleman`).

## La consulta (`/consulta/`)

Alemán médico, con cuatro juegos: La consulta (escuchas a un paciente, le preguntas en alemán y completas su ficha), El cuerpo (cada órgano a su sitio), El instrumental (le das al médico lo que pide) y Las parejas (la palabra de la calle con la de médico). Las estrellas se guardan en el navegador (`localStorage`, clave `consulta`).

- `src/consulta/casos.js`: los pacientes, sus preguntas, sus respuestas y la frase del informe. Todo el texto en alemán y español está aquí.
- `src/consulta/palabras.js`: las palabras y frases de los otros tres juegos.
- `src/consulta/mesa.js`: las reglas de los otros tres juegos y cómo se cogen y se sueltan las piezas. `formas.js`: los órganos y los instrumentos.
- `src/consulta/sala.js`: la sala, la camilla y la bola enfermera.
- `src/consulta/main.js`: el juego, el paciente, los paneles, las manos y los botones sin gafas.
- `modelado/voces.py`: crea las voces de `public/consulta/voces/` (y las de `aleman` y `misterio`) (una normal y otra lenta, `-l`, por frase). Si cambias una frase de `casos.js` o `palabras.js`, hay que crear otra vez su voz. Usa Supertonic 3 con sherpa-onnx 1.13.8.

`npm install` y `npm run build` dejan la web lista en `dist/`.

## Publicar con Dokploy

Aplicación desde este repositorio, rama `main`, tipo de compilación **Dockerfile** (`Dockerfile`) y puerto del contenedor **80**. El dominio necesita HTTPS: sin él, las gafas no dejan entrar en VR.
