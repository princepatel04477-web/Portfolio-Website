// Takes a still from every project recording, used as its screenshot (frame, tiles, covers).
// Usage: npm run shots   → writes public/work/shots/<slug>.webp and public/work/shots/{sm,bw}/<slug>.webp
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import sharp from "sharp";

const AT = { conception: 1 }; // second to grab when the opening frame is not representative
for (const d of ["sm", "bw"]) fs.mkdirSync(`public/work/shots/${d}`, { recursive: true });
await Promise.all(fs.readdirSync("public/work/video").filter(f => f.endsWith(".mp4")).map(async f => {
  const slug = f.replace(".mp4", "");
  const png = execFileSync("ffmpeg", ["-v", "error", "-ss", String(AT[slug] ?? 0.05), "-i", `public/work/video/${f}`, "-frames:v", "1", "-f", "image2pipe", "-vcodec", "png", "-"], { maxBuffer: 1 << 27 });
  await sharp(png).webp({ quality: 82 }).toFile(`public/work/shots/${slug}.webp`);
  await sharp(png).resize(640).webp({ quality: 78 }).toFile(`public/work/shots/sm/${slug}.webp`);
  // black-and-white print for the testimonial covers (baked: a live CSS filter costs GPU time)
  await sharp(png).resize(640).grayscale().linear(1.22, -22).webp({ quality: 78 }).toFile(`public/work/shots/bw/${slug}.webp`);
}));
