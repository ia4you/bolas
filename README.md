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

`npm install` y `npm run build` dejan la web lista en `dist/`.

## Publicar con Dokploy

Aplicación desde este repositorio, rama `main`, tipo de compilación **Dockerfile** (`Dockerfile`) y puerto del contenedor **80**. El dominio necesita HTTPS: sin él, las gafas no dejan entrar en VR.
