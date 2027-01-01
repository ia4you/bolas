import { build } from 'esbuild';
import { cpSync, rmSync } from 'node:fs';
rmSync('dist', { recursive: true, force: true });
await build({
  entryPoints: { juego: 'src/main.js', entrada: 'src/entrada/main.js', persecucion: 'src/persecucion/main.js', fitness: 'src/fitness/main.js', turel: 'src/turel/main.js', ruleta: 'src/ruleta/main.js', taller: 'src/taller/main.js', consulta: 'src/consulta/main.js', aleman: 'src/aleman/main.js', boxeo: 'src/boxeo/main.js', libreria: 'src/libreria/main.js', misterio: 'src/misterio/main.js' }, bundle: true, minify: true, format: 'esm', target: 'es2022', outdir: 'dist',
  loader: { '.woff2': 'file', '.woff': 'empty' }, assetNames: 'letras/[name]'
});
cpSync('index.html', 'dist/index.html');
cpSync('public', 'dist', { recursive: true });
// Los juegos, cada uno en su dirección (galeria solo lleva a la portada, que es la propia galería; poker solo lleva a la ruleta, que ocupó su sitio)
for (const juego of ['galeria', 'mezcla', 'persecucion', 'fitness', 'turel', 'ruleta', 'poker', 'taller', 'consulta', 'aleman', 'boxeo', 'libreria', 'misterio']) cpSync(juego, 'dist/' + juego, { recursive: true });
