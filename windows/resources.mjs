// SPDX-License-Identifier: AGPL-3.0-only
// Build a compact multi-size icon (4-bit BMP for small sizes, PNG for large sizes)
// from the hand-drawn pixel grid, plus Notices.txt.
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { deflateSync } from "node:zlib";

const grid = [
 "................",
 "....bbbbbbbbbb..",
 "...bccccccccccb.",
 "..bcccccccccccb.",
 "..bcbbccccccccb.",
 "..bcbbcccyccccb.",
 "..bcbbccyyycccb.",
 "..bcbbcyyyyyccb.",
 "..bcbbcccyccccb.",
 "..bcbbccccccccb.",
 "..bcbbbbbbbbbbb.",
 "..bwwwwwwwwwwb..",
 "..bggggggrrrgb..",
 "..bbbbbbbrrrbbb.",
 ".........r.r....",
 "................"
];
const keys = [".", "b", "c", "w", "g", "r", "y"];
const palette = {
  ".": 0x00000000, b: 0xff18354e, c: 0xff5faafa, w: 0xffffffff,
  g: 0xffb8daf4, r: 0xfff47d6a, y: 0xffffde7f
};

// Minimal CRC32 + PNG encoder (indexed 4-bit palette + tRNS transparency).
const crcTable = new Uint32Array(256);
for (let n = 0; n < 256; n++) {
  let c = n;
  for (let k = 0; k < 8; k++) c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
  crcTable[n] = c >>> 0;
}
function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = crcTable[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
function chunk(type, data) {
  const out = Buffer.alloc(12 + data.length);
  out.writeUInt32BE(data.length, 0);
  out.write(type, 4, 4, "ascii");
  data.copy(out, 8);
  out.writeUInt32BE(crc32(out.subarray(4, 8 + data.length)), 8 + data.length);
  return out;
}
function makePng(n) {
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(n, 0);
  ihdr.writeUInt32BE(n, 4);
  ihdr[8] = 4; // 4-bit indexed
  ihdr[9] = 3; // palette
  const plte = Buffer.alloc(keys.length * 3);
  const trns = Buffer.alloc(keys.length);
  keys.forEach((k, i) => {
    const c = palette[k];
    plte[i * 3] = (c >>> 16) & 255;
    plte[i * 3 + 1] = (c >>> 8) & 255;
    plte[i * 3 + 2] = c & 255;
    trns[i] = (c >>> 24) & 255;
  });
  const rowBytes = (n + 1) >> 1;
  const raw = Buffer.alloc((1 + rowBytes) * n);
  for (let y = 0; y < n; y++) {
    const srcRow = grid[Math.floor(y * 16 / n)];
    const off = y * (1 + rowBytes) + 1;
    for (let x = 0; x < n; x++) {
      const idx = keys.indexOf(srcRow[Math.floor(x * 16 / n)]);
      if (x & 1) raw[off + (x >> 1)] |= idx;
      else raw[off + (x >> 1)] = idx << 4;
    }
  }
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk("IHDR", ihdr),
    chunk("PLTE", plte),
    chunk("tRNS", trns),
    chunk("IDAT", deflateSync(raw, { level: 9 })),
    chunk("IEND", Buffer.alloc(0))
  ]);
}
function makeBmp4(n) {
  const rowStride = Math.ceil(((n + 1) >> 1) / 4) * 4;
  const maskStride = Math.ceil(n / 32) * 4;
  const buf = Buffer.alloc(40 + 64 + n * rowStride + n * maskStride);
  buf.writeUInt32LE(40, 0);
  buf.writeInt32LE(n, 4);
  buf.writeInt32LE(n * 2, 8);
  buf.writeUInt16LE(1, 12);
  buf.writeUInt16LE(4, 14);
  buf.writeUInt32LE(16, 32);
  keys.forEach((k, i) => {
    const c = palette[k];
    buf[40 + i * 4] = c & 255;
    buf[40 + i * 4 + 1] = (c >>> 8) & 255;
    buf[40 + i * 4 + 2] = (c >>> 16) & 255;
  });
  const pixBase = 40 + 64;
  const maskBase = pixBase + n * rowStride;
  for (let y = 0; y < n; y++) {
    const line = n - 1 - y;
    const srcRow = grid[Math.floor(y * 16 / n)];
    for (let x = 0; x < n; x++) {
      const ch = srcRow[Math.floor(x * 16 / n)];
      const idx = keys.indexOf(ch);
      if (idx) {
        const p = pixBase + line * rowStride + (x >> 1);
        buf[p] |= (x & 1) ? idx : (idx << 4);
      } else {
        buf[maskBase + line * maskStride + (x >> 3)] |= 128 >> (x & 7);
      }
    }
  }
  return buf;
}

const sizes = [16, 24, 32, 48, 64, 128, 256];
const header = Buffer.alloc(6 + 16 * sizes.length);
const parts = [header];
header.writeUInt16LE(1, 2);
header.writeUInt16LE(sizes.length, 4);
let offset = header.length;
sizes.forEach((n, i) => {
  const img = n <= 32 ? makeBmp4(n) : makePng(n);
  const p = 6 + i * 16;
  header[p] = header[p + 1] = n % 256;
  header[p + 2] = n <= 32 ? 16 : 0;
  header.writeUInt16LE(1, p + 4);
  header.writeUInt16LE(n <= 32 ? 4 : 32, p + 6);
  header.writeUInt32LE(img.length, p + 8);
  header.writeUInt32LE(offset, p + 12);
  parts.push(img);
  offset += img.length;
});
const ico = Buffer.concat(parts);
writeFileSync("dist/Fieldbook.ico", ico);
const sdk = process.argv[2];
writeFileSync("dist/Notices.txt", [
  readFileSync("NOTICE", "utf8"), readFileSync("LICENSE", "utf8"), "Microsoft WebView2 SDK",
  ...["LICENSE.txt", "NOTICE.txt"].map(name => readFileSync(join(sdk, name), "utf8"))
].join("\n\n"));
console.log("Built dist/Fieldbook.ico (" + ico.length + " bytes)");
