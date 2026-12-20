// Ikonkalarni yaratadi: public/icons/* va (agar mavjud bo'lsa) android launcher ikonkalari.
import sharp from 'sharp';
import { mkdirSync, writeFileSync, existsSync } from 'node:fs';

const inner = `<rect x="206" y="206" width="100" height="44" fill="#dcbc8d"/><path d="M196 214 C196 150 236 128 256 104 C276 128 316 150 316 214 Z" fill="#2fb3c4"/><rect x="250" y="80" width="12" height="30" rx="4" fill="#e9c46a"/><path d="M120 400 V250 h28 v-24 h28 v24 h28 v-24 h28 v24 h48 v-24 h28 v24 h28 v-24 h28 v24 h28 V400 Z" fill="#e9c46a"/><path d="M216 400 V320 C216 290 236 272 256 262 C276 272 296 290 296 320 V400 Z" fill="#0d2b52"/>`;
const svg = ({ rx = 112, scale = 1, bg = true } = {}) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">${bg ? `<rect width="512" height="512" rx="${rx}" fill="#0d2b52"/>` : ''}<g transform="translate(256 252) scale(${scale}) translate(-256 -252)">${inner}</g></svg>`;
const png = (s, size, out) => sharp(Buffer.from(s)).resize(size, size).png().toFile(out);

mkdirSync('public/icons', { recursive: true });
writeFileSync('public/icons/icon.svg', svg());
await png(svg(), 192, 'public/icons/icon-192.png');
await png(svg(), 512, 'public/icons/icon-512.png');
await png(svg({ rx: 0, scale: 0.78 }), 512, 'public/icons/maskable-512.png');

const res = 'android/app/src/main/res';
if (existsSync(res)) {
  const sizes = { mdpi: 48, hdpi: 72, xhdpi: 96, xxhdpi: 144, xxxhdpi: 192 };
  for (const [d, s] of Object.entries(sizes)) {
    await png(svg({ rx: 96 }), s, `${res}/mipmap-${d}/ic_launcher.png`);
    await png(svg({ rx: 256 }), s, `${res}/mipmap-${d}/ic_launcher_round.png`);
    await png(svg({ bg: false, scale: 0.62 }), Math.round(s * 2.25), `${res}/mipmap-${d}/ic_launcher_foreground.png`);
  }
  mkdirSync(`${res}/values`, { recursive: true });
  writeFileSync(`${res}/values/ic_launcher_background.xml`, `<?xml version="1.0" encoding="utf-8"?>\n<resources>\n    <color name="ic_launcher_background">#0D2B52</color>\n</resources>\n`);
  console.log('Android ikonkalari yangilandi');
}
console.log('Ikonkalar tayyor');
