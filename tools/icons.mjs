// Custom minimalist stepped-bars icon for au-redundancy-pay (#f5f3ec & #d9a441 on #2f5746 sage).
import { deflateSync, crc32 } from 'node:zlib';
import { mkdirSync, writeFileSync } from 'node:fs';

function number(n) {
  const b = Buffer.alloc(4);
  b.writeUInt32BE(n);
  return b;
}

function chunk(type, data) {
  const input = Buffer.concat([Buffer.from(type), data]);
  return Buffer.concat([number(data.length), input, number(crc32(input))]);
}

function inRoundedRect(px, py, x, y, w, h, r) {
  const rx = Math.min(r, w / 2);
  const ry = Math.min(r, h / 2);
  const cx = Math.max(x + rx, Math.min(px, x + w - rx));
  const cy = Math.max(y + ry, Math.min(py, y + h - ry));
  return Math.hypot(px - cx, py - cy) <= rx;
}

mkdirSync('icons', { recursive: true });
for (const n of [180, 192, 512]) {
  const data = Buffer.alloc((n * 3 + 1) * n);
  const baseY = n * 0.78;
  const barW = n * 0.11;
  const r = n * 0.025;
  const bars = [
    { x: n * 0.17, h: n * 0.18, gold: false },
    { x: n * 0.34, h: n * 0.32, gold: false },
    { x: n * 0.51, h: n * 0.52, gold: true },
    { x: n * 0.68, h: n * 0.40, gold: false }
  ];
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const u = x + 0.5;
      const v = y + 0.5;
      let color = 0x2f5746;
      if (inRoundedRect(u, v, n * 0.15, baseY + n * 0.03, n * 0.70, n * 0.035, n * 0.015)) {
        color = 0xf5f3ec;
      } else {
        for (const b of bars) {
          if (inRoundedRect(u, v, b.x, baseY - b.h, barW, b.h, r)) {
            color = b.gold ? 0xd9a441 : 0xf5f3ec;
            break;
          }
        }
      }
      data.writeUIntBE(color, y * (n * 3 + 1) + 1 + x * 3, 3);
    }
  }
  const png = Buffer.concat([
    Buffer.from('89504e470d0a1a0a', 'hex'),
    chunk('IHDR', Buffer.concat([number(n), number(n), Buffer.from([8, 2, 0, 0, 0])])),
    chunk('IDAT', deflateSync(data)),
    chunk('IEND', Buffer.alloc(0))
  ]);
  writeFileSync('icons/app-' + n + '.png', png);
}
