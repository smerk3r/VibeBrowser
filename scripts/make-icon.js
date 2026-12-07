const fs = require('node:fs');
const path = require('node:path');

const size = 256;
const pixels = new Uint8Array(size * size * 4);
const insideRoundedRect = (x, y, left, top, right, bottom, radius) => {
  const cx = Math.max(left + radius, Math.min(x, right - radius));
  const cy = Math.max(top + radius, Math.min(y, bottom - radius));
  return (x - cx) ** 2 + (y - cy) ** 2 <= radius ** 2;
};
const polygon = [[42, 48], [82, 48], [128, 164], [174, 48], [214, 48], [150, 216], [108, 216]];
function insidePolygon(x, y, points) {
  let inside = false;
  for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
    const a = points[i], b = points[j];
    if (((a[1] > y) !== (b[1] > y)) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
  }
  return inside;
}
function blend(a, b, t) { return Math.round(a + (b - a) * t); }
for (let y = 0; y < size; y++) {
  for (let x = 0; x < size; x++) {
    const idx = (y * size + x) * 4;
    const inCard = insideRoundedRect(x, y, 7, 7, 249, 249, 52);
    if (!inCard) continue;
    let color = [13, 9, 12, 255];
    const border = !insideRoundedRect(x, y, 12, 12, 244, 244, 46);
    if (border) color = [99, 22, 38, 255];
    if (insidePolygon(x, y, polygon)) {
      const t = Math.max(0, Math.min(1, y / 230));
      color = [blend(255, 119, t), blend(74, 5, t), blend(91, 24, t), 255];
      if (y < 62) color = [255, 111, 125, 255];
    }
    pixels[idx] = color[2];
    pixels[idx + 1] = color[1];
    pixels[idx + 2] = color[0];
    pixels[idx + 3] = color[3];
  }
}
const xorSize = size * size * 4;
const maskRow = Math.ceil(size / 32) * 4;
const andSize = maskRow * size;
const dib = Buffer.alloc(40 + xorSize + andSize);
dib.writeUInt32LE(40, 0);
dib.writeInt32LE(size, 4);
dib.writeInt32LE(size * 2, 8);
dib.writeUInt16LE(1, 12);
dib.writeUInt16LE(32, 14);
dib.writeUInt32LE(0, 16);
dib.writeUInt32LE(xorSize + andSize, 20);
let offset = 40;
for (let y = size - 1; y >= 0; y--) {
  for (let x = 0; x < size; x++) {
    const src = (y * size + x) * 4;
    dib[offset++] = pixels[src];
    dib[offset++] = pixels[src + 1];
    dib[offset++] = pixels[src + 2];
    dib[offset++] = pixels[src + 3];
  }
}
const ico = Buffer.alloc(6 + 16 + dib.length);
ico.writeUInt16LE(0, 0);
ico.writeUInt16LE(1, 2);
ico.writeUInt16LE(1, 4);
ico.writeUInt8(0, 6);
ico.writeUInt8(0, 7);
ico.writeUInt8(0, 8);
ico.writeUInt8(0, 9);
ico.writeUInt16LE(1, 10);
ico.writeUInt16LE(32, 12);
ico.writeUInt32LE(dib.length, 14);
ico.writeUInt32LE(22, 18);
dib.copy(ico, 22);
const out = path.join(__dirname, '..', 'build', 'icon.ico');
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, ico);
console.log('Generated VibeBrowser GX icon:', out);
