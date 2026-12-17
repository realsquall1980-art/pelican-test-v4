// 单帧 / 区间渲染（无头 Chrome 整页截图）。
//   node tools/render.mjs --still 8.5 [--out out/still_8.50.jpg]
//   node tools/render.mjs --range 5:11 --fps 60 --out out/frames [--prefix f]
import puppeteer from 'puppeteer-core';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { serve } from './http.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, '..');
const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const argv = process.argv.slice(2);
const arg = (k, d) => { const i = argv.indexOf('--' + k); return i >= 0 ? argv[i + 1] : d; };

const { server, url } = await serve(root);
const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, protocolTimeout: 600000,
  args: ['--no-sandbox', '--use-angle=metal', '--ignore-gpu-blocklist', '--enable-gpu-rasterization', '--font-render-hinting=none'] });
const page = await browser.newPage();
await page.setViewport({ width: 1920, height: 1080, deviceScaleFactor: 1 });
const errors = [];
page.on('pageerror', (e) => errors.push(String(e)));
page.on('console', (m) => { if (m.type() === 'error') errors.push('console: ' + m.text()); });
await page.goto(url('/index.html?render=1'), { waitUntil: 'load' });
await page.waitForFunction('window.__ready && window.__ready()', { timeout: 120000 });
const shot = async (t) => { await page.evaluate(async (tt) => { await window.__seek(tt); }, t); return page.screenshot({ type: 'jpeg', quality: 93, captureBeyondViewport: false }); };

if (arg('still') !== undefined) {
  const t = parseFloat(arg('still'));
  const out = arg('out', path.join(root, `out/still_${t.toFixed(2)}.jpg`));
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, await shot(t));
  console.log('wrote', out, `(t=${t}s, errors=${errors.length})`);
} else if (arg('range')) {
  const fps = parseInt(arg('fps', '60'), 10);
  const [t0, t1] = arg('range').split(':').map(Number);
  const n0 = Math.round(t0 * fps), n1 = Math.round(t1 * fps);
  const outDir = arg('out', path.join(root, 'out/frames'));
  fs.mkdirSync(outDir, { recursive: true });
  const t0ms = Date.now();
  for (let n = n0; n <= n1; n++) {
    fs.writeFileSync(path.join(outDir, `${arg('prefix', 'f')}_${String(n).padStart(5, '0')}.jpg`), await shot(n / fps));
    if ((n - n0) % 100 === 0) console.log(`  ${n - n0}/${n1 - n0 + 1}`);
  }
  console.log(`frames ${n0}..${n1} → ${outDir}  ${((Date.now() - t0ms) / 1000).toFixed(1)}s errors=${errors.length}`);
}
if (errors.length) console.log('ERRORS:', errors.slice(0, 6));
await browser.close(); server.close();
