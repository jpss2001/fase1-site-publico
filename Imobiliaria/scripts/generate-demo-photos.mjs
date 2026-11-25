// Gera as imagens de demonstração (ilustrações próprias, sem direitos de terceiros)
// em scripts/demo-photos/. Rodar uma vez: `node scripts/generate-demo-photos.mjs`.
import sharp from "sharp";
import { mkdirSync } from "node:fs";
import path from "node:path";

const out = path.join(import.meta.dirname, "demo-photos");
mkdirSync(out, { recursive: true });

const W = 1200, H = 800;
const sky = (a, b) => `<defs><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="${W}" height="${H}" fill="url(#s)"/>`;
const ground = (c) => `<rect y="640" width="${W}" height="160" fill="${c}"/>`;
const windows = (x, y, cols, rows, w, h, gx, gy, c) => {
  let s = "";
  for (let r = 0; r < rows; r++) for (let i = 0; i < cols; i++)
    s += `<rect x="${x + i * (w + gx)}" y="${y + r * (h + gy)}" width="${w}" height="${h}" rx="3" fill="${c}"/>`;
  return s;
};
const tree = (x, s = 1) => `<rect x="${x - 6 * s}" y="${640 - 70 * s}" width="${12 * s}" height="${70 * s}" fill="#6b4f3a"/><circle cx="${x}" cy="${640 - 95 * s}" r="${45 * s}" fill="#4f7d4a"/><circle cx="${x - 30 * s}" cy="${640 - 70 * s}" r="${30 * s}" fill="#5c8f55"/>`;

const house = (wall, roof, door) => `${sky("#9cc9ea", "#e8f3fb")}${ground("#7fae6a")}
  <rect x="330" y="360" width="540" height="280" fill="${wall}"/>
  <polygon points="300,370 600,190 900,370" fill="${roof}"/>
  <rect x="560" y="480" width="80" height="160" fill="${door}"/>
  ${windows(380, 420, 2, 1, 120, 90, 250, 0, "#cfe6f5")}
  <rect x="240" y="630" width="720" height="14" fill="#c9c2b4"/>${tree(170)}${tree(1040, 0.8)}`;

const tower = (wall, glass, floors) => `${sky("#7fb2df", "#dceaf6")}${ground("#9aa39a")}
  <rect x="420" y="${640 - floors * 42}" width="360" height="${floors * 42}" fill="${wall}"/>
  ${windows(445, 640 - floors * 42 + 14, 5, floors - 1, 50, 26, 18, 16, glass)}
  <rect x="560" y="590" width="80" height="50" fill="#3b4450"/>
  <rect x="160" y="420" width="200" height="220" fill="#b9c3cc"/>${windows(180, 440, 3, 5, 42, 24, 22, 16, "#e3eef6")}
  <rect x="840" y="380" width="220" height="260" fill="#c7cdd3"/>${windows(860, 400, 3, 6, 46, 24, 24, 14, "#e3eef6")}`;

const room = (wall, floor, sofa, accent) => `<rect width="${W}" height="${H}" fill="${wall}"/>
  <rect y="560" width="${W}" height="240" fill="${floor}"/>
  <rect x="740" y="120" width="320" height="300" fill="#dceefa" stroke="#ffffff" stroke-width="14"/>
  <line x1="900" y1="120" x2="900" y2="420" stroke="#fff" stroke-width="10"/>
  <rect x="180" y="440" width="460" height="150" rx="24" fill="${sofa}"/>
  <rect x="160" y="400" width="500" height="80" rx="30" fill="${sofa}" opacity="0.85"/>
  <rect x="230" y="450" width="90" height="70" rx="14" fill="${accent}"/>
  <ellipse cx="420" cy="690" rx="230" ry="38" fill="#000" opacity="0.08"/>
  <rect x="330" y="620" width="200" height="22" rx="8" fill="#8b6a4f"/>
  <rect x="300" y="170" width="200" height="140" fill="${accent}" opacity="0.7"/>
  <rect x="1000" y="480" width="40" height="110" fill="#6b4f3a"/><circle cx="1020" cy="460" r="50" fill="#5c8f55"/>`;

const kitchen = (wall, cab, top) => `<rect width="${W}" height="${H}" fill="${wall}"/>
  <rect y="600" width="${W}" height="200" fill="#d8d2c8"/>
  <rect x="120" y="120" width="960" height="150" fill="${cab}"/>
  ${windows(130, 130, 6, 1, 150, 130, 10, 0, cab)}
  <rect x="120" y="420" width="960" height="30" fill="${top}"/>
  <rect x="120" y="450" width="960" height="170" fill="${cab}"/>
  <rect x="520" y="300" width="160" height="110" fill="#e6f1f8"/>
  <rect x="300" y="520" width="600" height="20" fill="#000" opacity="0.06"/>`;

const shop = (front, sign) => `${sky("#a6cbe6", "#eef5fb")}${ground("#a8a8a0")}
  <rect x="180" y="300" width="840" height="340" fill="${front}"/>
  <rect x="180" y="300" width="840" height="70" fill="${sign}"/>
  <rect x="230" y="410" width="740" height="230" fill="#cfe3f0" stroke="#5a6470" stroke-width="10"/>
  <line x1="600" y1="410" x2="600" y2="640" stroke="#5a6470" stroke-width="10"/>${tree(110, 0.9)}${tree(1110, 0.9)}`;

const images = [
  ["casa-1", house("#f2e3c6", "#b5543c", "#6b4f3a")],
  ["casa-2", house("#dfe7ec", "#4b5563", "#2f3a46")],
  ["predio-1", tower("#e7e1d6", "#7fa7c9", 12)],
  ["predio-2", tower("#c9d3da", "#5d87a8", 13)],
  ["sala-1", room("#efe9e1", "#c8a27c", "#7c8b94", "#e0b04f")],
  ["sala-2", room("#e3ebe8", "#b9b2a6", "#4f6b5f", "#d98c6a")],
  ["cozinha-1", kitchen("#f4f1ec", "#ffffff", "#6b6f75")],
  ["cozinha-2", kitchen("#ece7df", "#5f7468", "#d9cdb8")],
  ["comercial-1", shop("#e8e2d8", "#2f4858")],
  ["comercial-2", shop("#d9dee3", "#8a4b3c")],
];

for (const [name, body] of images) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${body}</svg>`;
  await sharp(Buffer.from(svg)).jpeg({ quality: 82 }).toFile(path.join(out, `${name}.jpg`));
}
console.log(`${images.length} imagens em ${out}`);
