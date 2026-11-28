// Generates src/grain.png: a small tileable noise of white and black specks
// with alpha. It replaces an SVG feTurbulence + mix-blend-mode overlay, which
// forced a full-screen blend on every scroll frame (the cause of ~30 fps).
import { deflateSync } from 'node:zlib';
import { writeFileSync } from 'node:fs';

const N = 192;
let seed = 1337;
const rand = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 2 ** 32);
const raw = Buffer.alloc((N * 4 + 1) * N);
for (let y = 0; y < N; y++) {
  raw[y * (N * 4 + 1)] = 0;
  for (let x = 0; x < N; x++) {
    const v = (rand() + rand() + rand()) / 3; // gaussian-ish, centred on .5
    const d = (v - 0.5) * 2; // -1..1
    const o = y * (N * 4 + 1) + 1 + x * 4;
    const c = d > 0 ? 255 : 0;
    raw[o] = raw[o + 1] = raw[o + 2] = c;
    raw[o + 3] = Math.min(255, Math.round(Math.abs(d) * 150));
  }
}
const crcTable = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});
const crc = (b) => {
  let c = 0xffffffff;
  for (const x of b) c = crcTable[(c ^ x) & 255] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
};
const chunk = (type, data) => {
  const t = Buffer.from(type);
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const c = Buffer.alloc(4);
  c.writeUInt32BE(crc(Buffer.concat([t, data])));
  return Buffer.concat([len, t, data, c]);
};
const ihdr = Buffer.alloc(13);
ihdr.writeUInt32BE(N, 0);
ihdr.writeUInt32BE(N, 4);
ihdr[8] = 8;
ihdr[9] = 6;
writeFileSync(
  new URL('../src/grain.png', import.meta.url),
  Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk('IHDR', ihdr),
    chunk('IDAT', deflateSync(raw)),
    chunk('IEND', Buffer.alloc(0)),
  ]),
);
