// 接触表：给定时刻列表（或 --range/--each），逐帧截图后用 sheet.py 拼成带编号的宫格图。
//   node tools/contact-sheet.mjs --times 8,14,20 --cols 3 --cell 420 --out out/sheet.jpg
import puppeteer from 'puppeteer-core';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { serve } from './http.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, '..');
const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const argv = process.argv.slice(2);
const arg = (k, d) => { const i = argv.indexOf('--' + k); return i >= 0 ? argv[i + 1] : d; };
let times;
if (arg('times')) times = arg('times').split(',').map(Number);
else if (arg('range')) { const [t0, t1] = arg('range').split(':').map(Number); const each = parseFloat(arg('each', '4')); times = []; for (let t = t0; t < t1 - 1e-6; t += each) times.push(+t.toFixed(3)); }
else throw new Error('需要 --times 或 --range');
const cols = parseInt(arg('cols', '4'), 10), cell = parseInt(arg('cell', '420'), 10);
const out = arg('out', path.join(root, 'out/contact-sheet.jpg'));
const tmp = path.join(root, 'out/_cs_frames');
fs.rmSync(tmp, { recursive: true, force: true }); fs.mkdirSync(tmp, { recursive: true });

const { server, url } = await serve(root);
const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, protocolTimeout: 600000,
  args: ['--no-sandbox', '--use-angle=metal', '--ignore-gpu-blocklist', '--enable-gpu-rasterization', '--font-render-hinting=none'] });
const page = await browser.newPage();
await page.setViewport({ width: 1920, height: 1080, deviceScaleFactor: 1 });
const errs = [];
page.on('pageerror', (e) => errs.push(String(e)));
page.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
await page.goto(url('/index.html?render=1'), { waitUntil: 'load' });
await page.waitForFunction('window.__ready && window.__ready()', { timeout: 120000 });
for (let i = 0; i < times.length; i++) {
  await page.evaluate(async (tt) => { await window.__seek(tt); }, times[i]);
  fs.writeFileSync(path.join(tmp, `s${String(i).padStart(2, '0')}.jpg`), await page.screenshot({ type: 'jpeg', quality: 90, captureBeyondViewport: false }));
}
await browser.close(); server.close();
const labels = times.map((t) => t.toFixed(2) + 's');
execFileSync('/usr/bin/python3', [path.join(__dirname, 'sheet.py'), tmp, out, String(cols), String(cell), labels.join('|')], { stdio: 'inherit' });
console.log(`wrote ${out} ${times.length} 格 errors=${errs.length}`);
if (errs.length) console.log(errs.slice(0, 5).join('\n'));
