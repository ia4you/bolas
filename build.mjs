import { build } from 'esbuild';
import { cpSync, rmSync } from 'node:fs';
rmSync('dist', { recursive: true, force: true });
await build({
  entryPoints: { juego: 'src/main.js', persecucion: 'src/persecucion/main.js', fitness: 'src/fitness/main.js', turel: 'src/turel/main.js', poker: 'src/poker/main.js' }, bundle: true, minify: true, format: 'esm', target: 'es2022', outdir: 'dist',
  loader: { '.woff2': 'file', '.woff': 'empty' }, assetNames: 'letras/[name]'
});
cpSync('index.html', 'dist/index.html');
cpSync('public', 'dist', { recursive: true });
// Los otros juegos, cada uno en su dirección
for (const juego of ['persecucion', 'fitness', 'turel', 'poker']) cpSync(juego, 'dist/' + juego, { recursive: true });
