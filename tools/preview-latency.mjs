// 预览页实时音频延迟实测：点播放后 __audioStart 的耗时、audio 时钟推进速率。
import puppeteer from 'puppeteer-core';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { serve } from './http.mjs';
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, '..');
const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const { server, url } = await serve(root);
const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, protocolTimeout: 300000, args: ['--no-sandbox', '--ignore-gpu-blocklist', '--disable-gpu-rasterization', '--autoplay-policy=no-user-gesture-required', '--mute-audio'] });
const pg = await browser.newPage(); await pg.setViewport({ width: 1280, height: 720 });
const errs = []; pg.on('pageerror', (e) => errs.push(String(e))); pg.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
await pg.goto(url('/index.html'), { waitUntil: 'load' });
await pg.waitForFunction('window.__ready && window.__ready()', { timeout: 120000 });
const r = await pg.evaluate(async () => {
  const out = {};
  out.t0 = performance.now(); await window.__seek(11.2); out.seekMs = performance.now() - out.t0;
  const t1 = performance.now(); const pr = window.__audioStart(11.2); const t2 = performance.now();
  out.startReturnMs = t2 - t1; await pr; out.startAwaitMs = performance.now() - t1;
  const samples = [];
  for (let i = 0; i < 12; i++) { await new Promise((r) => setTimeout(r, 250)); samples.push([Math.round(performance.now() - t1), window.__audioTime() === null ? null : +window.__audioTime().toFixed(2)]); }
  out.samples = samples; return out;
});
console.log(JSON.stringify(r)); console.log('errs', errs.slice(0, 5));
await browser.close(); server.close();
