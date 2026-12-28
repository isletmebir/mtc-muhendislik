// Kullanım: npm run render  (Google Chrome ve puppeteer-core gerekir)
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';
import puppeteer from 'puppeteer-core';
const root = fileURLToPath(new URL('..', import.meta.url));
const bundle = async (f) => (await build({ entryPoints: [root + f], bundle: true, write: false, format: 'iife' })).outputFiles[0].text;
const only = process.argv[2]; // "ev", "dukkan", "kombi" ya da "iklim" yazılırsa yalnızca o görsel
const b = await puppeteer.launch({ channel: 'chrome', args: ['--use-angle=metal', '--allow-file-access-from-files'] });
const p = await b.newPage();
await p.goto('file://' + root + 'tools/blank.html');
const save = (k, d) => writeFileSync(`${root}assets/img/${k}.webp`, Buffer.from(d.split(',')[1], 'base64'));
mkdirSync(root + 'assets/img', { recursive: true });
p.on('pageerror', (e) => console.error(e.message));
mkdirSync(root + 'assets/img/urunler', { recursive: true });
if (!only || only === 'iklim') { // npm run render iklim a7,kion
  await p.addScriptTag({ content: await bundle('src/render.js') });
  for (const [k, d] of Object.entries(await p.evaluate((l) => window.renderClimate(l), process.argv[3]?.split(',')))) save('urunler/' + k, d);
}
if (!only || only === 'kombi') {
  await p.addScriptTag({ content: await bundle('src/render.js') });
  for (const [k, d] of Object.entries(await p.evaluate(() => window.renderAll()))) save(k, d);
}
if (!only || only === 'ev') {
  await p.addScriptTag({ content: await bundle('src/house.js') });
  const ev = await p.evaluate((n) => window.renderHouse(1500, 1300, n), +(process.argv[3] || 96));
  save('ev', ev.img);
  writeFileSync(root + 'assets/img/ev-akis.svg', ev.flow);
  writeFileSync(root + 'assets/img/ev-sabit.svg', ev.flow.replace('</style>', '*{animation:none!important}</style>')); // "hareketi azalt" ayarı için
  console.log('Etiket konumları (%):', JSON.stringify(ev.tags));
}
if (!only || only === 'dukkan') {
  await p.addScriptTag({ content: await bundle('src/shop.js') });
  const logo = 'data:image/png;base64,' + readFileSync(root + 'assets/img/demirdokum-logo.png', 'base64');
  save('dukkan', await p.evaluate((n, l) => window.renderShop(1600, 1360, n, l), +(process.argv[3] || 96), logo));
}
await b.close();
