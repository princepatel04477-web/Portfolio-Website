// Builds the poster art used across the site (cut-out portraits, distressed accent plates, palms, wear overlay).
// Source photo: assets/portrait-cutout.png (transparent background). Usage: npm run art
import fs from "node:fs";
import sharp from "sharp";

const OUT = "public/art";
fs.mkdirSync(OUT, { recursive: true });
const css = fs.readFileSync("src/app/globals.css", "utf8");
const token = (name, fallback) => (css.match(new RegExp(`--${name}:\\s*(#[0-9a-fA-F]{6})`)) || [, fallback])[1];
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const ACCENT = rgb(token("accent", "#670e10")), INK = rgb(token("ink", "#0d0d0d")), PAPER = [243, 241, 236];

function rng(seed) { let s = seed >>> 0; return () => { s = (s + 0x6d2b79f5) >>> 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };

/** Tileable-ish value noise, several octaves, 0..1 */
function fbm(seed, w, h, scale, octaves = 4) {
  const out = new Float32Array(w * h); let amp = 1, total = 0;
  for (let o = 0; o < octaves; o++) {
    const r = rng(seed + o * 101), s = scale / 2 ** o, gw = Math.ceil(w / s) + 2, gh = Math.ceil(h / s) + 2;
    const g = Float32Array.from({ length: gw * gh }, r);
    for (let y = 0; y < h; y++) { const fy = y / s, iy = fy | 0, ty = (fy - iy) ** 2 * (3 - 2 * (fy - iy));
      for (let x = 0; x < w; x++) { const fx = x / s, ix = fx | 0, tx = (fx - ix) ** 2 * (3 - 2 * (fx - ix)), k = iy * gw + ix;
        out[y * w + x] += amp * ((g[k] * (1 - tx) + g[k + 1] * tx) * (1 - ty) + (g[k + gw] * (1 - tx) + g[k + gw + 1] * tx) * ty); } }
    total += amp; amp *= 0.5;
  }
  for (let i = 0; i < out.length; i++) out[i] /= total;
  return out;
}
const save = (px, w, h, name, q = 82) => sharp(Buffer.from(px.buffer), { raw: { width: w, height: h, channels: 4 } }).webp({ quality: q, alphaQuality: 90, effort: 5 }).toFile(`${OUT}/${name}.webp`);

/* ---- portrait: silver-print grain, plus a hand-cut paper edge ---- */
const PAD = 26, W0 = 1160;
const src = await sharp("assets/portrait-cutout.png").resize({ width: W0, kernel: "lanczos3" }).extend({ top: PAD, left: PAD, right: PAD, bottom: 0, background: { r: 0, g: 0, b: 0, alpha: 0 } }).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
{
  const { data, info: { width: w, height: h } } = src, r = rng(9), n = w * h;
  const grain = new Float32Array(n); for (let i = 0; i < n; i++) grain[i] = (r() + r() + r() - 1.5) / 1.5;
  const rough = fbm(5, w, h, 46, 4), mottled = fbm(12, w, h, 9, 2);
  const print = new Uint8ClampedArray(n * 4);
  for (let i = 0; i < n; i++) {
    const l = (0.35 * data[i * 4] + 0.5 * data[i * 4 + 1] + 0.15 * data[i * 4 + 2]) / 255;
    let v = clamp((l - 0.05) * 1.12) ** 0.86; v = v * 0.45 + smooth(0, 1, v) * 0.55;
    const x = i % w, g = (grain[i] + grain[x > 0 ? i - 1 : i] + grain[i >= w ? i - w : i]) / 2.1;
    v = clamp(v + g * (0.12 + 0.13 * (1 - Math.abs(v - 0.45))) + (mottled[i] - 0.5) * 0.09);
    for (let c = 0; c < 3; c++) print[i * 4 + c] = INK[c] + (PAPER[c] - INK[c]) * v;
    print[i * 4 + 3] = data[i * 4 + 3];
  }
  await save(print, w, h, "me-print");
  // distance to the figure (two-pass chamfer) → uneven white border like scissors on paper
  const d = new Float32Array(n).fill(1e4); for (let i = 0; i < n; i++) if (data[i * 4 + 3] > 127) d[i] = 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x; if (x) d[i] = Math.min(d[i], d[i - 1] + 1); if (y) { d[i] = Math.min(d[i], d[i - w] + 1); if (x) d[i] = Math.min(d[i], d[i - w - 1] + 1.414); if (x < w - 1) d[i] = Math.min(d[i], d[i - w + 1] + 1.414); } }
  for (let y = h - 1; y >= 0; y--) for (let x = w - 1; x >= 0; x--) { const i = y * w + x; if (x < w - 1) d[i] = Math.min(d[i], d[i + 1] + 1); if (y < h - 1) { d[i] = Math.min(d[i], d[i + w] + 1); if (x) d[i] = Math.min(d[i], d[i + w - 1] + 1.414); if (x < w - 1) d[i] = Math.min(d[i], d[i + w + 1] + 1.414); } }
  const st = new Uint8ClampedArray(n * 4);
  for (let i = 0; i < n; i++) {
    const a = print[i * 4 + 3] / 255, edge = 4 + rough[i] * 15, e = clamp(edge - d[i]);
    const tone = 0.95 + (mottled[i] - 0.5) * 0.12;
    for (let c = 0; c < 3; c++) st[i * 4 + c] = print[i * 4 + c] * a + PAPER[c] * tone * (1 - a);
    st[i * 4 + 3] = 255 * Math.max(a, e);
  }
  await save(st, w, h, "me-sticker");
  const small = await sharp(`${OUT}/me-sticker.webp`).resize({ width: 520 }).webp({ quality: 80 }).toBuffer();
  fs.writeFileSync(`${OUT}/me-sticker-sm.webp`, small);
}

/* ---- accent plates: screen-printed ink on rough paper ---- */
function plate(w, h, seed, { torn = 0, rough = 5 } = {}) {
  const px = new Uint8ClampedArray(w * h * 4), r = rng(seed);
  const edge = fbm(seed, w, h, 26, 4), wear = fbm(seed + 7, w, h, 130, 5), fine = fbm(seed + 3, w, h, 5, 2), tear = fbm(seed + 20, w, 1, 90, 5);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x, j = (edge[i] - 0.5) * rough * 4 + rough;
    const top = torn ? y - torn * tear[x] - j * 0.6 : y - j;
    const a = clamp(Math.min(top, x - j, w - 1 - x - j, h - 1 - y - (torn ? -9 : j)));
    const lip = torn ? 1 - smooth(5, 13, top + (fine[i] - 0.5) * 7) : 0; // torn paper core
    const shade = 0.86 + wear[i] * 0.34 + (fine[i] - 0.5) * 0.16 + (r() - 0.5) * 0.12;
    const worn = smooth(0.66, 0.74, wear[i] * 0.55 + fine[i] * 0.45) * 0.5;
    for (let c = 0; c < 3; c++) { const ink = ACCENT[c] * shade; px[i * 4 + c] = (ink + (PAPER[c] - ink) * worn * 0.45) * (1 - lip) + PAPER[c] * lip; }
    px[i * 4 + 3] = a * 255;
  }
  // creases and scratches
  for (let k = 0; k < (w * h) / 24000; k++) {
    let x = r() * w, y = r() * h, ang = r() * 6.28; const len = 20 + r() * 170, al = 0.12 + r() * 0.42;
    for (let s = 0; s < len; s++) { ang += (r() - 0.5) * 0.22; x += Math.cos(ang); y += Math.sin(ang); const i = ((y | 0) * w + (x | 0)); if (x < 0 || y < 0 || x >= w || y >= h || r() < 0.18) continue; for (let c = 0; c < 3; c++) px[i * 4 + c] += (PAPER[c] - px[i * 4 + c]) * al; }
  }
  return px;
}
await save(plate(760, 820, 31), 760, 820, "plate", 78);
await save(plate(1000, 620, 57, { torn: 110, rough: 4 }), 1000, 620, "plate-torn", 78);
await save(plate(1100, 1000, 83, { torn: 60, rough: 9 }), 1100, 1000, "plate-tall", 78);

/* ---- palm silhouette ---- */
{
  const r = rng(77), cx = 470, cy = 300; let d = "";
  const trunk = "M462 300 C 486 470, 560 660, 610 900 L 652 900 C 596 650, 512 460, 486 300 Z";
  for (let k = 0; k < 13; k++) {
    const a = -Math.PI * 1.12 + (k / 12) * Math.PI * 1.24 + (r() - 0.5) * 0.12, len = 270 + r() * 130, sag = 0.9 + r() * 0.6, N = 46;
    for (let i = 3; i <= N; i++) {
      const t = i / N, at = t2 => [cx + Math.cos(a) * len * t2, cy + Math.sin(a) * len * t2 + sag * len * 0.62 * t2 * t2];
      const [x, y] = at(t), [px, py] = at(t - 0.02), dir = Math.atan2(y - py, x - px), leaf = 88 * Math.sin(Math.PI * Math.min(1, t * 0.86 + 0.12)) * (0.75 + r() * 0.4);
      for (const s of [-1, 1]) { const b = dir + s * (0.72 - t * 0.25) + (r() - 0.5) * 0.16, ex = x + Math.cos(b) * leaf, ey = y + Math.sin(b) * leaf + leaf * 0.34, wd = 3.4; d += `M${(x - Math.cos(dir) * wd).toFixed(1)} ${(y - Math.sin(dir) * wd).toFixed(1)}Q${((x + ex) / 2).toFixed(1)} ${((y + ey) / 2 - 8).toFixed(1)} ${ex.toFixed(1)} ${ey.toFixed(1)}L${(x + Math.cos(dir) * wd).toFixed(1)} ${(y + Math.sin(dir) * wd).toFixed(1)}Z`; }
    }
  }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 900" width="960" height="900"><g fill="#141413"><path d="${trunk}"/><path d="${d}"/><circle cx="474" cy="306" r="22"/><circle cx="452" cy="318" r="15"/><circle cx="496" cy="322" r="14"/></g></svg>`;
  await sharp(Buffer.from(svg)).resize({ width: 720 }).webp({ quality: 80, alphaQuality: 80 }).toFile(`${OUT}/palm.webp`);
}

/* ---- paper stock and paper-coloured wear laid over lettering ---- */
{
  const w = 700, h = 700, px = new Uint8ClampedArray(w * h * 4), a = fbm(3, w, h, 180, 5), b = fbm(8, w, h, 4, 2), r = rng(4);
  for (let i = 0; i < w * h; i++) { const v = 0.955 + (a[i] - 0.5) * 0.09 + (b[i] - 0.5) * 0.05; for (let c = 0; c < 3; c++) px[i * 4 + c] = [246, 244, 240][c] * v; px[i * 4 + 3] = 255; }
  for (let k = 0; k < 130; k++) { const x = r() * w, y = r() * h, R = r() > 0.9 ? 2.4 : 0.7 + r(); for (let yy = -3; yy <= 3; yy++) for (let xx = -3; xx <= 3; xx++) if (xx * xx + yy * yy < R * R) { const X = (x + xx) | 0, Y = (y + yy) | 0; if (X >= 0 && Y >= 0 && X < w && Y < h) for (let c = 0; c < 3; c++) px[(Y * w + X) * 4 + c] = 40; } }
  await save(px, w, h, "paper", 74);
  const m = new Uint8ClampedArray(w * h * 4), c1 = fbm(41, w, h, 14, 3), c2 = fbm(43, w, h, 90, 4);
  for (let i = 0; i < w * h; i++) { m[i * 4] = 238; m[i * 4 + 1] = 237; m[i * 4 + 2] = 232; m[i * 4 + 3] = 255 * smooth(0.6, 0.68, c1[i] * 0.62 + c2[i] * 0.38); }
  await save(m, w, h, "wear", 70);
}
