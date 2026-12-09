// Renders the texture SVGs to PNG once (cheap to paint, unlike live SVG filters).
// Usage: node scripts/textures.mjs   → writes public/tex/*.png
import fs from "node:fs";
import sharp from "sharp";

function seeded(seed) { let s = seed % 233280; return () => (s = (s * 9301 + 49297) % 233280) / 233280; }

function scratches(seed = 7) {
  const r = seeded(seed);
  let d = "";
  for (let i = 0; i < 46; i++) {
    const x = r() * 600, y = r() * 600, len = 20 + r() * 140, a = (-0.35 + r() * 0.5) * Math.PI;
    const x2 = x + Math.cos(a) * len, y2 = y + Math.sin(a) * len;
    const cx = (x + x2) / 2 + (r() - 0.5) * 20, cy = (y + y2) / 2 + (r() - 0.5) * 20;
    d += `<path d="M${x.toFixed(1)} ${y.toFixed(1)}Q${cx.toFixed(1)} ${cy.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}" stroke-width="${(0.4 + r() * 1.3).toFixed(2)}" opacity="${(0.25 + r() * 0.7).toFixed(2)}"/>`;
  }
  let dots = "";
  for (let i = 0; i < 140; i++) dots += `<circle cx="${(r() * 600).toFixed(1)}" cy="${(r() * 600).toFixed(1)}" r="${(0.4 + r() * 1.8).toFixed(2)}" opacity="${(0.3 + r() * 0.7).toFixed(2)}"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="600"><g fill="none" stroke="#fff" stroke-linecap="round">${d}</g><g fill="#fff">${dots}</g></svg>`;
}

function specks(seed = 11) {
  const r = seeded(seed);
  let dots = "";
  for (let i = 0; i < 90; i++) {
    const big = r() > 0.92;
    dots += `<circle cx="${(r() * 420).toFixed(1)}" cy="${(r() * 420).toFixed(1)}" r="${(big ? 1.6 + r() * 1.6 : 0.4 + r() * 0.9).toFixed(2)}" opacity="${(0.35 + r() * 0.6).toFixed(2)}"/>`;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="420" height="420"><g fill="#0c0d10">${dots}</g></svg>`;
}

// film grain: random per-pixel alpha (same character as fractal noise, no filter needed)
async function noise(size = 240) {
  const r = seeded(1234);
  const px = Buffer.alloc(size * size * 4);
  for (let i = 0; i < size * size; i++) {
    const v = r();
    const a = Math.max(0, (v - 0.5) * 2) ** 1.6;
    px[i * 4] = px[i * 4 + 1] = px[i * 4 + 2] = 0;
    px[i * 4 + 3] = Math.round(a * 255);
  }
  return sharp(px, { raw: { width: size, height: size, channels: 4 } }).png().toBuffer();
}

fs.mkdirSync("public/tex", { recursive: true });
await sharp(Buffer.from(scratches())).png().toFile("public/tex/scratches.png");
await sharp(Buffer.from(specks())).png().toFile("public/tex/specks.png");
fs.writeFileSync("public/tex/noise.png", await noise());
for (const f of fs.readdirSync("public/tex")) console.log(f, fs.statSync("public/tex/" + f).size, "bytes");

// ---- tiny repeating patterns, rendered at 2x (CSS background-size uses the 1x numbers) ----
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
async function tile(name, w, h, paint) {
  const W = w * 2, H = h * 2, px = Buffer.alloc(W * H * 4);
  const set = (x, y, [r, g, b], a) => { if (x < 0 || y < 0 || x >= W || y >= H) return; const i = (y * W + x) * 4; px[i] = r; px[i + 1] = g; px[i + 2] = b; px[i + 3] = Math.max(px[i + 3], Math.round(a * 255)); };
  paint(set, W, H);
  await sharp(px, { raw: { width: W, height: H, channels: 4 } }).png().toFile(`public/tex/${name}.png`);
}
const PAPER = hex("#e9ecf1"), INK = hex("#0c0d10");
const dot = (set, W, H, col, alpha, r1, r2) => {
  const cx = W / 2, cy = H / 2;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const d = Math.hypot(x + 0.5 - cx, y + 0.5 - cy);
    const a = d <= r1 ? 1 : d >= r2 ? 0 : 1 - (d - r1) / (r2 - r1);
    if (a > 0) set(x, y, col, alpha * a);
  }
};
const row = (set, W, y, x0, x1, col, a) => { for (let yy = y * 2; yy < y * 2 + 2; yy++) for (let x = x0 * 2; x < x1 * 2; x++) set(x, yy, col, a); };
await tile("dots", 8, 8, (s, W, H) => dot(s, W, H, PAPER, 0.13, 2, 3.2));          // .dots grid
await tile("dots-ring", 8, 8, (s, W, H) => dot(s, W, H, PAPER, 0.4, 2, 3));        // ribbon card backs
await tile("halftone", 4, 4, (s, W, H) => dot(s, W, H, INK, 0.28, 1.8, 2.6));      // photo dots
await tile("scan", 1, 3, (s, W) => row(s, W, 0, 0, 1, INK, 0.06));                // cover scanlines
await tile("tick-h", 8, 8, (s, W) => row(s, W, 0, 0, 8, PAPER, 0.4));             // compare table ruler
await tile("ruler-v", 14, 45, (s, W) => {                                          // process altitude ruler
  for (let y = 0; y < 45; y += 9) row(s, W, y, 0, 8, INK, 0.58);
  row(s, W, 0, 0, 14, INK, 1);
});
await tile("tick-badge", 10, 6, (s, W) => row(s, W, 0, 0, 10, INK, 0.58));         // career badge ticks
for (const f of fs.readdirSync("public/tex")) console.log(f, fs.statSync("public/tex/" + f).size, "bytes");

// ---- rocket (pre-rendered: detailed vector paths are slow to rasterize the first time) ----
const css = fs.readFileSync("src/app/globals.css", "utf8");
const ACCENT = (css.match(/--accent:\s*(#[0-9a-fA-F]{6})/) || [, "#c6f135"])[1];
const body = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 420" width="400" height="840">
  <defs><linearGradient id="b" x1="0" x2="1"><stop offset="0" stop-color="#9aa0a6"/><stop offset=".45" stop-color="#f4f6f8"/><stop offset="1" stop-color="#b9bec4"/></linearGradient></defs>
  <path d="M100 18 C 150 70, 158 170, 150 300 L 50 300 C 42 170, 50 70, 100 18 Z" fill="url(#b)" stroke="#16181d" stroke-width="4"/>
  <path d="M100 18 C 118 36, 130 56, 137 80 L 63 80 C 70 56, 82 36, 100 18 Z" fill="${ACCENT}" stroke="#16181d" stroke-width="4"/>
  <circle cx="100" cy="150" r="27" fill="#16181d"/><circle cx="100" cy="150" r="19" fill="#2c3a4a" stroke="${ACCENT}" stroke-width="4"/><circle cx="93" cy="143" r="5" fill="#fff" opacity=".7"/>
  <path d="M54 220 L 14 290 L 14 330 L 54 300 Z" fill="#16181d"/><path d="M146 220 L 186 290 L 186 330 L 146 300 Z" fill="#16181d"/>
  <path d="M56 238 L 24 292 L 24 312 L 56 290 Z" fill="${ACCENT}"/><path d="M144 238 L 176 292 L 176 312 L 144 290 Z" fill="${ACCENT}"/>
  <rect x="70" y="300" width="60" height="22" rx="4" fill="#16181d"/>
  <path d="M100 196 L 100 296" stroke="#16181d" stroke-width="3" stroke-dasharray="6 6"/>
  <circle cx="80" cy="96" r="3" fill="#16181d"/><circle cx="120" cy="96" r="3" fill="#16181d"/><circle cx="66" cy="250" r="3" fill="#16181d"/><circle cx="134" cy="250" r="3" fill="#16181d"/>
</svg>`;
const flame = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="72 318 56 100" width="112" height="200">
  <defs><linearGradient id="f" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset=".35" stop-color="${ACCENT}"/><stop offset="1" stop-color="${ACCENT}" stop-opacity="0"/></linearGradient></defs>
  <path d="M78 318 C 72 360, 92 400, 100 418 C 108 400, 128 360, 122 318 Z" fill="url(#f)"/>
</svg>`;
{
  const art = await sharp(Buffer.from(body)).png().toBuffer();
  // soft drop shadow baked in (was a CSS drop-shadow filter): 18px down, 20px blur, at 2x
  const alpha = await sharp(art).extractChannel(3).toBuffer();
  const shadow = await sharp({ create: { width: 400, height: 840, channels: 3, background: "#000" } }).joinChannel(alpha).png().toBuffer();
  const soft = await sharp(shadow).blur(20).linear([1, 1, 1, 0.25], [0, 0, 0, 0]).png().toBuffer();
  await sharp({ create: { width: 400, height: 920, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } })
    .composite([{ input: soft, top: 36, left: 0 }, { input: art, top: 0, left: 0 }])
    .png().toFile("public/tex/rocket.png");
  await sharp(Buffer.from(flame)).png().toFile("public/tex/rocket-flame.png");
  console.log("rocket.png, rocket-flame.png (accent " + ACCENT + ")");
}
