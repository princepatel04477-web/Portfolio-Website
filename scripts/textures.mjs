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
const ACCENT = (css.match(/--accent:\s*(#[0-9a-fA-F]{6})/) || [, "#670e10"])[1];
const OUTLINE = "#16181d";
// body silhouette, reused for the clip so shading never spills past the outline
const HULL = "M100 14 C 136 44, 152 96, 152 150 L 150 296 Q 150 302, 144 302 L 56 302 Q 50 302, 50 296 L 48 150 C 48 96, 64 44, 100 14 Z";
const rivets = (y, xs) => xs.map(x => `<circle cx="${x}" cy="${y}" r="1.8" fill="${OUTLINE}" opacity=".55"/>`).join("");
const bolts = Array.from({ length: 8 }, (_, i) => {
  const a = (i / 8) * Math.PI * 2;
  return `<circle cx="${(100 + Math.cos(a) * 21).toFixed(1)}" cy="${(160 + Math.sin(a) * 21).toFixed(1)}" r="1.6" fill="${OUTLINE}" opacity=".7"/>`;
}).join("");
const body = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 420" width="400" height="840">
  <defs>
    <linearGradient id="metal" x1="0" x2="1"><stop offset="0" stop-color="#7d838b"/><stop offset=".18" stop-color="#c9ced4"/><stop offset=".42" stop-color="#f7f8fa"/><stop offset=".6" stop-color="#e3e6ea"/><stop offset=".85" stop-color="#a7adb4"/><stop offset="1" stop-color="#6f757d"/></linearGradient>
    <linearGradient id="shade" x1="0" x2="1"><stop offset="0" stop-color="#000" stop-opacity=".45"/><stop offset=".3" stop-color="#000" stop-opacity="0"/><stop offset=".42" stop-color="#fff" stop-opacity=".32"/><stop offset=".56" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".35"/></linearGradient>
    <linearGradient id="finL" x1="0" x2="1"><stop offset="0" stop-color="#000" stop-opacity=".4"/><stop offset="1" stop-color="#000" stop-opacity="0"/></linearGradient>
    <linearGradient id="finR" x1="1" x2="0"><stop offset="0" stop-color="#000" stop-opacity=".5"/><stop offset="1" stop-color="#000" stop-opacity=".05"/></linearGradient>
    <linearGradient id="chrome" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".45" stop-color="#9aa1a9"/><stop offset=".7" stop-color="#e9ecef"/><stop offset="1" stop-color="#5d636b"/></linearGradient>
    <radialGradient id="glass" cx=".38" cy=".34" r=".8"><stop offset="0" stop-color="#5f84a8"/><stop offset=".55" stop-color="#23384f"/><stop offset="1" stop-color="#0b121b"/></radialGradient>
    <linearGradient id="bell" x1="0" x2="1"><stop offset="0" stop-color="#1b1d21"/><stop offset=".4" stop-color="#5a5f67"/><stop offset=".6" stop-color="#3a3e45"/><stop offset="1" stop-color="#141519"/></linearGradient>
    <clipPath id="hull"><path d="${HULL}"/></clipPath>
  </defs>
  <!-- swept side fins, behind the hull -->
  <path d="M54 206 C 30 232, 18 266, 14 314 L 14 330 L 54 306 Z" fill="${ACCENT}" stroke="${OUTLINE}" stroke-width="4" stroke-linejoin="round"/>
  <path d="M54 206 C 30 232, 18 266, 14 314 L 14 330 L 54 306 Z" fill="url(#finL)"/>
  <path d="M146 206 C 170 232, 182 266, 186 314 L 186 330 L 146 306 Z" fill="${ACCENT}" stroke="${OUTLINE}" stroke-width="4" stroke-linejoin="round"/>
  <path d="M146 206 C 170 232, 182 266, 186 314 L 186 330 L 146 306 Z" fill="url(#finR)"/>
  <!-- engine bell -->
  <path d="M80 300 L 120 300 L 127 322 L 73 322 Z" fill="url(#bell)" stroke="${OUTLINE}" stroke-width="4" stroke-linejoin="round"/>
  <path d="M77 314 L 123 314" stroke="#000" stroke-width="2" opacity=".35"/>
  <!-- hull: metal, accent nose and band, then one shading pass over everything -->
  <g clip-path="url(#hull)">
    <rect x="40" y="0" width="120" height="310" fill="url(#metal)"/>
    <rect x="40" y="0" width="120" height="92" fill="${ACCENT}"/>
    <rect x="40" y="238" width="120" height="14" fill="${ACCENT}"/>
    <rect x="40" y="0" width="120" height="310" fill="url(#shade)"/>
    <path d="M40 92 L 160 92" stroke="${OUTLINE}" stroke-width="4"/>
    <path d="M40 98 L 160 98" stroke="#fff" stroke-width="1.5" opacity=".5"/>
    <path d="M40 206 L 160 206 M40 280 L 160 280" stroke="${OUTLINE}" stroke-width="1.6" opacity=".45"/>
    <path d="M100 210 L 100 236 M100 254 L 100 278" stroke="${OUTLINE}" stroke-width="1.4" opacity=".35"/>
    ${rivets(201, [60, 72, 84, 116, 128, 140])}${rivets(285, [60, 72, 84, 116, 128, 140])}${rivets(112, [70, 82, 118, 130])}
    <path d="M70 40 C 66 70, 62 130, 64 290" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".28"/>
  </g>
  <path d="${HULL}" fill="none" stroke="${OUTLINE}" stroke-width="4" stroke-linejoin="round"/>
  <!-- porthole: chrome ring, bolts, glass with reflections -->
  <circle cx="100" cy="160" r="26" fill="${OUTLINE}"/>
  <circle cx="100" cy="160" r="24" fill="url(#chrome)"/>
  ${bolts}
  <circle cx="100" cy="160" r="17" fill="url(#glass)" stroke="${OUTLINE}" stroke-width="2.5"/>
  <path d="M88 154 A 13 13 0 0 1 103 146" stroke="#fff" stroke-width="3.5" stroke-linecap="round" fill="none" opacity=".75"/>
  <circle cx="108" cy="168" r="2.5" fill="#fff" opacity=".35"/>
  <!-- front fin, seen edge-on -->
  <path d="M96 258 L 104 258 L 107 318 L 93 318 Z" fill="${ACCENT}" stroke="${OUTLINE}" stroke-width="3.5" stroke-linejoin="round"/>
  <path d="M100 262 L 100 314" stroke="#fff" stroke-width="1.5" opacity=".35"/>
</svg>`;
const flame = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="72 318 56 100" width="112" height="200">
  <defs>
    <linearGradient id="f" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset=".16" stop-color="#ffe7a3"/><stop offset=".38" stop-color="#ff9f45"/><stop offset=".66" stop-color="${ACCENT}" stop-opacity=".85"/><stop offset="1" stop-color="${ACCENT}" stop-opacity="0"/></linearGradient>
    <linearGradient id="core" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset=".5" stop-color="#fff6d6"/><stop offset="1" stop-color="#ffd27a" stop-opacity="0"/></linearGradient>
  </defs>
  <path d="M75 318 C 70 356, 90 398, 100 418 C 110 398, 130 356, 125 318 Z" fill="url(#f)"/>
  <path d="M86 318 C 84 344, 95 366, 100 382 C 105 366, 116 344, 114 318 Z" fill="url(#core)"/>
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
