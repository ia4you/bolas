// Hornea las escenas de las burbujas y las aligera. Antes: npm run build && npm i --no-save meshoptimizer playwright
// node modelado/burbujas.cjs [caras por burbuja] [solo estas burbujas...] · Archivo: vértices (u32), índices (u32), posición (i16×4, metros×16000), normal (i8×4), color (u8×4), índices (u16)
const fs = require('fs'), http = require('http'), path = require('path'), RAIZ = path.resolve(__dirname, '..'), W = fs.mkdtempSync(path.join(require('os').tmpdir(), 'burbujas-')), META = +process.argv[2] || 24000;
fs.cpSync(RAIZ + '/dist', W, { recursive: true });
require(RAIZ + '/node_modules/esbuild').buildSync({ entryPoints: { b: __dirname + '/burbujas.js' }, bundle: true, format: 'esm', outdir: W, loader: { '.woff2': 'file', '.woff': 'empty' } });
fs.writeFileSync(W + '/index.html', '<!doctype html><meta charset=utf8><link rel=stylesheet href=b.css><script type=module src=b.js></script>');
const T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' };
const s = http.createServer((q, r) => { const f = path.join(W, q.url === '/' ? 'index.html' : q.url.split('?')[0]); if (!fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': T[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); }).listen(8124);
(async () => {
  const { MeshoptSimplifier: S } = await import('meshoptimizer'); await S.ready; const b = await require('playwright').chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }); fs.mkdirSync(RAIZ + '/public/galeria', { recursive: true });
  for (const k of process.argv.length > 3 ? process.argv.slice(3) : ['mezcla', 'persecucion', 'fitness', 'turel', 'ruleta', 'taller', 'consulta', 'aleman', 'boxeo', 'libreria', 'misterio']) {
    const p = await b.newPage(); p.setDefaultTimeout(200000); p.on('pageerror', (e) => console.log('ERR', e.stack)); await p.goto('http://localhost:8124/'); await p.waitForFunction(() => window.listo); const d = await p.evaluate((q) => hornear(q), k); await p.close();
    const ab = (x) => { const u = Buffer.from(x, 'base64'); return u.buffer.slice(u.byteOffset, u.byteOffset + u.length); }, P = new Float32Array(ab(d.P)), N = new Float32Array(ab(d.N)), C = new Float32Array(ab(d.C)), I = new Uint32Array(ab(d.I)), n = P.length / 3;
    // juntar los puntos iguales
    const ya = new Map(), re = new Uint32Array(n), P2 = [], A2 = []; for (let i = 0; i < n; i++) { const l = i * 3, c = [Math.round(P[l] * 4000), Math.round(P[l + 1] * 4000), Math.round(P[l + 2] * 4000), Math.round(N[l] * 12), Math.round(N[l + 1] * 12), Math.round(N[l + 2] * 12), Math.round(C[l] * 32), Math.round(C[l + 1] * 32), Math.round(C[l + 2] * 32)].join(); let j = ya.get(c); if (j === undefined) { ya.set(c, j = P2.length / 3); P2.push(P[l], P[l + 1], P[l + 2]); A2.push(N[l], N[l + 1], N[l + 2], C[l], C[l + 1], C[l + 2]); } re[i] = j; }
    const I2 = []; for (let i = 0; i < I.length; i += 3) { const [x, y, z] = [re[I[i]], re[I[i + 1]], re[I[i + 2]]]; if (x !== y && y !== z && x !== z) I2.push(x, y, z); }
    let F = Uint32Array.from(I2), err = 0; if (F.length / 3 > META) [F, err] = S.simplifyWithAttributes(F, Float32Array.from(P2), 3, Float32Array.from(A2), 6, [0.15, 0.15, 0.15, 0.9, 0.9, 0.9], null, META * 3, 1, ['Permissive', 'Prune']);
    const uso = new Map(), or = []; const X = F.map((i) => { let j = uso.get(i); if (j === undefined) { uso.set(i, j = or.length); or.push(i); } return j; }); if (or.length > 65535) throw new Error(k + ' tiene demasiados puntos');
    const v = or.length, o = Buffer.alloc(8 + v * 16 + X.length * 2); o.writeUInt32LE(v, 0); o.writeUInt32LE(X.length, 4); const m = (x) => Math.max(-127, Math.min(127, Math.round(x * 127))), u = (x) => Math.max(0, Math.min(255, Math.round(x * 255)));
    or.forEach((i, j) => { for (let q = 0; q < 3; q++) { o.writeInt16LE(Math.round(P2[i * 3 + q] * 16000), 8 + j * 8 + q * 2); o.writeInt8(m(A2[i * 6 + q]), 8 + v * 8 + j * 4 + q); o.writeUInt8(u(A2[i * 6 + 3 + q]), 8 + v * 12 + j * 4 + q); } o.writeUInt8(255, 8 + v * 12 + j * 4 + 3); }); X.forEach((x, i) => o.writeUInt16LE(x, 8 + v * 16 + i * 2));
    fs.writeFileSync(`${RAIZ}/public/galeria/${k}.bin`, o); console.log(k, I.length / 3, '→', X.length / 3, 'caras', v, 'puntos', (o.length / 1024 | 0) + ' KB', 'error', err.toFixed(4), [...new Set(d.fuera)].join());
  }
  await b.close(); s.close(); fs.rmSync(W, { recursive: true, force: true });
})().catch((e) => { console.log(e.stack.slice(0, 900)); process.exit(1); });
