// 配乐乐谱验收：逐秒 RMS / 逐版块 RMS / 峰值 / 静音段（纯 node，无依赖）。
import fs from 'node:fs';
const file = process.argv[2] || 'audio/out/film_mix.wav';
const buf = fs.readFileSync(file);
if (buf.toString('ascii', 0, 4) !== 'RIFF') throw new Error('not RIFF');
const sr = buf.readUInt32LE(24), ch = buf.readUInt16LE(22), bits = buf.readUInt16LE(34);
let off = 12, dataOff = -1, dataLen = 0;
while (off < buf.length - 8) { const id = buf.toString('ascii', off, off + 4); const sz = buf.readUInt32LE(off + 4); if (id === 'data') { dataOff = off + 8; dataLen = sz; break; } off += 8 + sz + (sz % 2); }
const n = Math.floor(dataLen / 2 / ch);
const rd = (i) => buf.readInt16LE(dataOff + i * 2 * ch) / 32768;
const db = (x) => 20 * Math.log10(Math.max(1e-9, x));
const dur = n / sr;
console.log(`file ${file}  sr=${sr} ch=${ch} bits=${bits}  dur=${dur.toFixed(3)}s  frames=${n}`);
let peak = 0, dc = 0, clip = 0;
for (let i = 0; i < n; i++) { for (let c = 0; c < ch; c++) { const v = buf.readInt16LE(dataOff + (i * ch + c) * 2) / 32768; const a = Math.abs(v); if (a > peak) peak = a; dc += v; if (a > 0.998) clip++; } }
console.log(`peak=${db(peak).toFixed(2)} dBFS  clipSamples=${clip}  dc=${(dc / (n * ch)).toFixed(5)}`);
// 逐秒 RMS
const secRms = [];
for (let s = 0; s < Math.ceil(dur); s++) { const a = Math.floor(s * sr), b = Math.min(n, Math.floor((s + 1) * sr)); let sum = 0, cnt = 0; for (let i = a; i < b; i++) for (let c = 0; c < ch; c++) { const v = buf.readInt16LE(dataOff + (i * ch + c) * 2) / 32768; sum += v * v; cnt++; } secRms.push(cnt ? db(Math.sqrt(sum / cnt)) : -99); }
// 逐版块 RMS
const seg = [['Intro', 0, 5]]; for (let i = 0; i < 20; i++) seg.push(['S' + String(i + 1).padStart(2, '0'), 5 + i * 6, 11 + i * 6]); seg.push(['Outro', 125, 137]);
console.log('\n--- 逐版块 RMS(dBFS) / 峰值 ---');
for (const [name, t0, t1] of seg) {
  const a = Math.floor(t0 * sr), b = Math.min(n, Math.floor(t1 * sr)); let sum = 0, cnt = 0, pk = 0;
  for (let i = a; i < b; i++) for (let c = 0; c < ch; c++) { const v = buf.readInt16LE(dataOff + (i * ch + c) * 2) / 32768; sum += v * v; cnt++; if (Math.abs(v) > pk) pk = Math.abs(v); }
  console.log(`${name.padEnd(6)} ${t0.toFixed(0).padStart(3)}–${t1.toFixed(0).padStart(3)}s  rms=${db(Math.sqrt(sum / cnt)).toFixed(1).padStart(6)}  peak=${db(pk).toFixed(1).padStart(6)}`);
}
console.log('\n--- 逐秒 RMS(dBFS) ---');
let line = '';
for (let s = 0; s < secRms.length; s++) { line += `${String(s).padStart(3)}:${secRms[s].toFixed(0).padStart(4)} `; if ((s + 1) % 12 === 0) { console.log(line); line = ''; } }
if (line) console.log(line);
// 静音段（< -50 dBFS 且 >= 0.08 s），仅列 0–137 s 内
const sil = []; let st = -1;
for (let i = 0; i < n; i++) { const v = Math.max(Math.abs(rd(i)), ch > 1 ? Math.abs(buf.readInt16LE(dataOff + (i * ch + 1) * 2) / 32768) : 0); if (v < 0.003) { if (st < 0) st = i; } else { if (st >= 0 && (i - st) / sr >= 0.08) sil.push([st / sr, i / sr]); st = -1; } }
if (st >= 0) sil.push([st / sr, dur]);
console.log('\n--- 静音段 (>=80ms, <-50dBFS) ---'); console.log(sil.map(([a, b]) => `${a.toFixed(2)}–${b.toFixed(2)}`).join('  ') || '(none)');
