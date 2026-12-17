// 离线渲染配乐 → WAV（无头 Chrome 的 OfflineAudioContext）。
//   node tools/render-audio.mjs [--out audio/out/film_mix.wav] [--from 5 --to 11.2] [--name s01]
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
const out = arg('out', path.join(root, 'audio/out/film_mix.wav'));
const from = parseFloat(arg('from', '0'));
const to = arg('to', null);
const gain = parseFloat(arg('gain', process.env.FILM_GAIN || '1'));

const { server, url } = await serve(root);
const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, protocolTimeout: 900000,
  args: ['--no-sandbox', '--autoplay-policy=no-user-gesture-required'] });
const page = await browser.newPage();
const errs = [];
page.on('pageerror', (e) => errs.push(String(e)));
page.on('console', (m) => { if (m.type() === 'error') errs.push('console: ' + m.text()); else if (m.text().startsWith('[audio]')) console.log(m.text()); });
await page.goto(url('/audio.html'), { waitUntil: 'load' });
await page.waitForFunction('window.__audioReady === true', { timeout: 60000 });
const t0 = Date.now();
const info = await page.evaluate(async (f, t, g) => await window.__renderAudio(f, t === null ? null : t, g), from, to === null ? null : parseFloat(to), gain);
console.log('render info', JSON.stringify(info));
const CH = 4 * 1024 * 1024; const parts = [];
for (let off = 0; off < info.bytes; off += CH) { const b64 = await page.evaluate((o, l) => window.__wavChunk(o, l), off, CH); parts.push(Buffer.from(b64, 'base64')); }
const buf = Buffer.concat(parts);
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, buf);
console.log('wrote', out, buf.length, 'bytes', 'peak', info.peakV.toFixed(4), 'gain', info.gain.toFixed(3), 'rms', info.rmsDb.toFixed(2), 'dBFS', 'wall', ((Date.now() - t0) / 1000).toFixed(1) + 's');
if (errs.length) console.log('ERRORS:', errs.slice(0, 10));
await browser.close(); server.close();
