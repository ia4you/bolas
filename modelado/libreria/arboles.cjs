// node modelado/libreria/arboles.cjs   (antes: npm i --no-save @dgreenheck/ez-tree meshoptimizer; hace falta Playwright y python3 con Pillow)
const fs = require('fs'), http = require('http'), path = require('path'), R = path.join(__dirname, '../..'), { execFileSync } = require('child_process'), OUT = R + '/public/libreria/';
const js = require(R + '/node_modules/esbuild').buildSync({ entryPoints: [__dirname + '/arboles.js'], bundle: true, format: 'esm', write: false, nodePaths: [R + '/node_modules'], loader: { '.png': 'dataurl', '.jpg': 'dataurl' } }).outputFiles[0].contents;
const s = http.createServer((q, r) => { if (q.url === '/p.js') { r.writeHead(200, { 'content-type': 'text/javascript' }); return r.end(js); } if (q.url === '/bosque.webp') { r.writeHead(200, { 'content-type': 'image/webp' }); return r.end(fs.readFileSync(OUT + 'bosque.webp')); } r.writeHead(200, { 'content-type': 'text/html' }); r.end('<!doctype html><meta charset=utf8><script type=module src=p.js></script>'); }).listen(0);
(async () => {
  const b = await require(process.env.PLAYWRIGHT || '/opt/node22/lib/node_modules/playwright').chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), p = await b.newPage(); p.setDefaultTimeout(200000); p.on('pageerror', (e) => console.log('ERR', e.stack.slice(0, 700)));
  await p.goto(`http://localhost:${s.address().port}/`); await p.waitForFunction(() => window.listo); const d = await p.evaluate(() => hacer()); await b.close(); s.close(); console.log(d.caras.join(' | '));
  // cabecera JSON y detrás los datos: posición i16 (mm/2), normal i8, uv i16 (/2048), sombra y hoja u8, índices u16
  const F = (x) => { const u = Buffer.from(x, 'base64'); return new Float32Array(u.buffer.slice(u.byteOffset, u.byteOffset + u.length)); }, trozos = [], cab = []; let o = 0; const mete = (a) => { const q = Buffer.from(a.buffer, a.byteOffset, a.byteLength), n = Math.ceil(q.length / 4) * 4, z = Buffer.alloc(n); q.copy(z); trozos.push(z); const x = o; o += n; return x; };
  for (const a of d.sale) { const P = F(a.P), N = F(a.N), U = F(a.U), D = F(a.D), u = Buffer.from(a.I, 'base64'), I = new Uint32Array(u.buffer.slice(u.byteOffset, u.byteOffset + u.length)), v = a.v, p4 = new Int16Array(v * 4), n4 = new Int8Array(v * 4), u2 = new Int16Array(v * 2), d4 = new Uint8Array(v * 4); if (v > 65535) throw new Error(a.n);
    for (let i = 0; i < v; i++) { for (let k = 0; k < 3; k++) { p4[i * 4 + k] = Math.round(P[i * 3 + k] * 1500); n4[i * 4 + k] = Math.round(N[i * 3 + k] * 127); } u2[i * 2] = Math.round(U[i * 2] * 2048); u2[i * 2 + 1] = Math.round(U[i * 2 + 1] * 2048); d4[i * 4] = Math.round(Math.min(1, D[i * 2]) * 255); d4[i * 4 + 1] = D[i * 2 + 1] * 255; }
    cab.push({ n: a.n, corteza: a.corteza, hoja: a.hoja, alto: a.alto, R: +a.R.toFixed(3), v, i: I.length, p: mete(p4), q: mete(n4), u: mete(u2), d: mete(d4), x: mete(Uint16Array.from(I)) }); }
  let j = Buffer.from(JSON.stringify({ arboles: cab, celdas: d.celdas })); j = Buffer.concat([j, Buffer.alloc((4 - (j.length % 4)) % 4, 32)]); const n = Buffer.alloc(4); n.writeUInt32LE(j.length); fs.writeFileSync(OUT + 'arboles.bin', Buffer.concat([n, j, ...trozos]));
  fs.writeFileSync('/tmp/lejos.png', Buffer.from(d.foto.split(',')[1], 'base64')); execFileSync('python3', ['-I', '-c', `
import sys, re
src = open('${__dirname}/texturas.py').read()
from PIL import Image, ImageFilter
import numpy as np
exec(src[src.index('def sangra'):src.index('def bosque')])
im = Image.open('/tmp/lejos.png').convert('RGBA'); o = Image.new('RGBA', im.size)
for i in range(8):
    c = im.crop((i*512, 0, i*512+512, 1024))
    if c.getextrema()[3][1]:
        a = Image.new('RGBA', (1024, 1024)); a.paste(c, (256, 0)); o.paste(sangra(a, 1024).crop((256, 0, 768, 1024)), (i*512, 0))
o.save('${OUT}lejos.webp', quality=80, alpha_quality=85, exact=True, method=6)`]);
  for (const f of ['arboles.bin', 'lejos.webp']) console.log(f, fs.statSync(OUT + f).size);
})().catch((e) => { console.log(e.message.slice(0, 900)); process.exit(1); });
