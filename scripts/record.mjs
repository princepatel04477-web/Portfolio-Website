// Records a scroll-through video of every live project in src/content/site.ts.
// Each site is opened in Chrome (GPU on), left to finish its preloader, then scrolled
// with real wheel input while the frames are captured. ffmpeg turns them into an mp4.
// Usage: node scripts/record.mjs            → all live projects (sites behind a login make poor videos: pass slugs)
//        node scripts/record.mjs ste tradex → only these (slug = image name without _thumbnail)
// Output: public/work/video/<slug>.mp4 (1280x800, H.264, no audio)
import { chromium } from "playwright-core";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const CHROME = "C:/Program Files/Google/Chrome/Application/chrome.exe";
const OUT = "public/work/video";
const SCROLL_MS = 11000; // time spent scrolling
const MAX_SCROLL = 7000; // px; long pages are cut off here

const src = fs.readFileSync("src/content/site.ts", "utf8");
const only = process.argv.slice(2);
const projects = [...src.matchAll(/\{ title: "([^"]+)",[^\n]*?url: "([^"]+)", image: "\/work\/([^".]+)\.\w+"/g)]
  .map(m => ({ title: m[1], url: m[2], slug: m[3].replace(/_thumbnail$/, "") }))
  .filter(p => p.url.startsWith("http") && (!only.length || only.includes(p.slug)));

fs.mkdirSync(OUT, { recursive: true });
const browser = await chromium.launch({
  executablePath: CHROME,
  headless: true,
  args: ["--headless=new", "--enable-gpu", "--ignore-gpu-blocklist", "--use-angle=d3d11", "--enable-gpu-rasterization", "--hide-scrollbars", "--mute-audio"],
});

for (const p of projects) {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), `rec-${p.slug}-`));
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  const cdp = await ctx.newCDPSession(page);
  const frames = [];
  let recording = false;
  cdp.on("Page.screencastFrame", f => {
    cdp.send("Page.screencastFrameAck", { sessionId: f.sessionId }).catch(() => {});
    if (!recording) return;
    const file = path.join(tmp, `${String(frames.length).padStart(5, "0")}.jpg`);
    fs.writeFileSync(file, Buffer.from(f.data, "base64"));
    frames.push({ file, t: f.metadata.timestamp });
  });

  let loaded = false;
  for (let a = 1; a <= 3 && !loaded; a++) {
    try { await page.goto(p.url, { waitUntil: "load", timeout: 60000 }); loaded = true; }
    catch (e) { console.log(`${p.slug}: load failed (try ${a}): ${e.message.split("\n")[0]}`); }
  }
  if (!loaded) { await ctx.close(); continue; }

  await page.mouse.move(720, 450);
  await page.waitForTimeout(4500); // preloaders and intro animations
  await cdp.send("Page.startScreencast", { format: "jpeg", quality: 88, maxWidth: 1440, maxHeight: 900, everyNthFrame: 1 });
  recording = true;
  await page.waitForTimeout(1200); // hold on the hero

  const total = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight);
  const dist = total > 800 ? Math.min(total, MAX_SCROLL) : 3000; // scroll-jacked pages still get wheel input
  // time-based: heavy pages make each wheel call slow, so scroll toward where we should be by now
  const t0 = Date.now();
  let done = 0;
  for (;;) {
    const k = Math.min(1, (Date.now() - t0) / SCROLL_MS);
    const target = (dist * (1 - Math.cos(Math.PI * k))) / 2; // ease in and out
    if (target - done >= 1) { await page.mouse.wheel(0, target - done); done = target; }
    if (k >= 1) break;
    await page.waitForTimeout(16);
  }
  await page.waitForTimeout(1500);
  recording = false;
  await cdp.send("Page.stopScreencast").catch(() => {});
  await ctx.close();

  if (frames.length < 10) { console.log(`${p.slug}: only ${frames.length} frames, skipped`); continue; }
  // frames arrive only when the page repaints, so each one is held until the next
  const list = ["ffconcat version 1.0"];
  frames.forEach((f, i) => {
    const d = i < frames.length - 1 ? Math.max(0.001, frames[i + 1].t - f.t) : 0.5;
    list.push(`file '${f.file.replace(/\\/g, "/")}'`, `duration ${d.toFixed(4)}`);
  });
  list.push(`file '${frames.at(-1).file.replace(/\\/g, "/")}'`);
  fs.writeFileSync(path.join(tmp, "list.txt"), list.join("\n"));
  const out = `${OUT}/${p.slug}.mp4`;
  execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", path.join(tmp, "list.txt"),
    "-vf", "fps=30,scale=1280:800:flags=lanczos,format=yuv420p", "-c:v", "libx264", "-preset", "slow", "-crf", "30",
    "-movflags", "+faststart", "-an", out]);
  fs.rmSync(tmp, { recursive: true, force: true });
  console.log(`${p.slug}: ${frames.length} frames → ${out} (${(fs.statSync(out).size / 1e6).toFixed(2)} MB)`);
}
await browser.close();
