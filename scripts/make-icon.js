const fs = require('node:fs');
const path = require('node:path');
const sharp = require('sharp');

(async () => {
  const root = path.join(__dirname, '..');
  const svg = path.join(root, 'assets', 'vibe-icon.svg');
  const png = await sharp(svg).resize(256, 256).png().toBuffer();
  const header = Buffer.alloc(22);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(1, 4);
  header.writeUInt8(0, 6);
  header.writeUInt8(0, 7);
  header.writeUInt8(0, 8);
  header.writeUInt8(0, 9);
  header.writeUInt16LE(1, 10);
  header.writeUInt16LE(32, 12);
  header.writeUInt32LE(png.length, 14);
  header.writeUInt32LE(22, 18);
  fs.writeFileSync(path.join(root, 'assets', 'vibe-icon.ico'), Buffer.concat([header, png]));
  console.log('Generated assets/vibe-icon.ico');
})().catch(error => { console.error(error); process.exit(1); });
