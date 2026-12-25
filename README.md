# Mezcla Oculta para Quest 2

El juego Mezcla Oculta, igual que el original en pantalla y jugable en VR desde el navegador de las gafas.

- `src/juego.js`: el juego original, con los ganchos para VR.
- `src/vr.js`: la mesa delante de ti, las manos y los paneles.
- `src/pintor-html.js`: pinta los menús (HTML) en esos paneles.
- `src/manos.js`: las manos virtuales.
- `public/mano-*.glb`: modelos de mano de [WebXR Input Profiles](https://github.com/immersive-web/webxr-input-profiles) (licencia MIT, Amazon 2019).

`npm install` y `npm run build` dejan la web lista en `dist/`.
