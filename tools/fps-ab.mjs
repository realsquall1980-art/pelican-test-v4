// 30 fps vs 60 fps 实测：取全片镜头平移最剧烈的 1 s（16.5–17.5 s，02→03 穿框），两档各渲一遍逐帧对比。
import fs from 'node:fs';
import puppeteer from 'puppeteer-core';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { serve } from './http.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, '..');
const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const R0 = 16.5, R1 = 17.5;
const dir = path.join(root, 'out/p4/fps_ab');
fs.mkdirSync(dir, { recursive: true });
const { server, url } = await serve(root);
const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, protocolTimeout: 600000, args: ['--no-sandbox', '--ignore-gpu-blocklist', '--disable-gpu-rasterization', '--font-render-hinting=none'] });
const page = await browser.newPage();
await page.setViewport({ width: 1920, height: 1080, deviceScaleFactor: 1 });
await page.goto(url('/index.html?render=1'), { waitUntil: 'load' });
await page.waitForFunction('window.__ready && window.__ready()', { timeout: 120000 });
for (const fps of [30, 60]) {
  const n = Math.round((R1 - R0) * fps);
  for (let k = 0; k <= n; k++) {
    const t = R0 + k / fps;
    await page.evaluate(async (tt) => { await window.__seek(tt); }, t);
    fs.writeFileSync(path.join(dir, `f${fps}_${String(k).padStart(4, '0')}.jpg`), await page.screenshot({ type: 'jpeg', quality: 92 }));
  }
  console.log(`fps=${fps} frames=${n + 1}`);
}
await browser.close(); server.close();
const r = spawnSync('/usr/bin/python3', [path.join(__dirname, 'fps_ab.py')], { encoding: 'utf8' });
process.stdout.write(r.stdout); if (r.stderr) process.stderr.write(r.stderr);
