// Records a smooth 60fps scroll-through video of every live project in src/content/site.ts.
// Frame-by-frame: the page's clock (rAF, performance.now, Date.now, CSS animations) is frozen
// and advanced by exactly 1/60 s per captured frame, so heavy sites that render slowly still
// come out perfectly smooth. Each frame: scroll a small step, advance the clock, screenshot.
// Usage: node scripts/record.mjs            → all live projects (sites behind a login make poor videos: pass slugs)
//        node scripts/record.mjs ste varunya → only these (slug = video file name)
// Output: public/work/video/<slug>.mp4 (1280x800, 60fps, H.264, no audio)
import { chromium } from "playwright-core";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const CHROME = "C:/Program Files/Google/Chrome/Application/chrome.exe";
const OUT = "public/work/video";
const FPS = 60;
const HOLD_S = 1;      // still frames on the hero before scrolling, and at the end
const SCROLL_S = 12;   // time spent scrolling
const MAX_SCROLL = 7000; // px; long pages are cut off here
// Longer takes for sites whose best parts sit further down the page; dismiss: button that closes a welcome pop-up
const TAKE = { conception: { scroll: 24, max: 13000, crf: 27 }, dharmashree: { scroll: 22, max: 11000, crf: 27 }, schoolstore: { scroll: 14, crf: 27, dismiss: "Let’s begin" } };

const src = fs.readFileSync("src/content/site.ts", "utf8");
const only = process.argv.slice(2);
const projects = [...src.matchAll(/\{ title: "([^"]+)",[^\n]*?url: "([^"]+)"[^\n]*?video: "\/work\/video\/([^".]+)\.mp4"/g)]
  .map(m => ({ title: m[1], url: m[2], slug: m[3] }))
  .filter(p => p.url.startsWith("http") && (!only.length || only.includes(p.slug)));
if (!projects.length) throw new Error(`No live project matches: ${only.join(", ") || "(all)"}`);

// Runs before any page script. Time passes normally until __freeze(); after that it only
// moves when __step(ms) is called, which also runs the queued animation-frame callbacks.
const clock = () => {
  const realNow = performance.now.bind(performance), realDate = Date.now, realRAF = requestAnimationFrame.bind(window), realCAF = cancelAnimationFrame.bind(window);
  let frozen = false, t = 0, t0 = 0, d0 = 0, id = 1e6;
  const q = new Map();
  performance.now = () => (frozen ? t : realNow());
  Date.now = () => (frozen ? d0 + (t - t0) : realDate());
  window.requestAnimationFrame = cb => { if (!frozen) return realRAF(cb); q.set(++id, cb); return id; };
  window.cancelAnimationFrame = n => { q.delete(n); realCAF(n); };
  window.__freeze = () => { t = t0 = realNow(); d0 = realDate(); frozen = true; };
  window.__step = ms => {
    t += ms;
    const cbs = [...q.values()]; q.clear();
    for (const cb of cbs) { try { cb(t); } catch {} }
  };
};

fs.mkdirSync(OUT, { recursive: true });
const browser = await chromium.launch({
  executablePath: CHROME,
  headless: true,
  args: ["--headless=new", "--enable-gpu", "--ignore-gpu-blocklist", "--use-angle=d3d11", "--enable-gpu-rasterization", "--hide-scrollbars", "--mute-audio"],
});

for (const p of projects) {
  const take = { scroll: SCROLL_S, max: MAX_SCROLL, crf: 30, ...TAKE[p.slug] };
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), `rec-${p.slug}-`));
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(clock);
  const page = await ctx.newPage();
  const cdp = await ctx.newCDPSession(page);

  let loaded = false;
  for (let a = 1; a <= 3 && !loaded; a++) {
    try { await page.goto(p.url, { waitUntil: "load", timeout: 60000 }); loaded = true; }
    catch (e) { console.log(`${p.slug}: load failed (try ${a}): ${e.message.split("\n")[0]}`); }
  }
  if (!loaded) { await ctx.close(); continue; }

  const dismiss = async () => { if (take.dismiss) await page.getByRole("button", { name: take.dismiss }).click({ timeout: 6000 }).catch(() => {}); };
  await dismiss();
  // first pass in real time: caches every image, model and shader, so nothing loads on camera
  for (let y = 0, end = await page.evaluate(() => document.documentElement.scrollHeight); y < end; y += 500) { await page.mouse.wheel(0, 500); await page.waitForTimeout(260); }
  await page.waitForTimeout(1500);
  await page.evaluate(() => { history.scrollRestoration = "manual"; scrollTo(0, 0); });
  await page.reload({ waitUntil: "load", timeout: 60000 }).catch(() => {});
  await dismiss();

  await page.mouse.move(720, 450);
  await page.waitForTimeout(8000); // preloaders and intro animations, in real time
  const total = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight);
  const dist = total > 800 ? Math.min(total, take.max) : 3000; // scroll-jacked pages still get wheel input

  await page.evaluate(() => window.__freeze());
  await cdp.send("Animation.enable");
  const hold = HOLD_S * FPS, scroll = take.scroll * FPS, n = hold * 2 + scroll;
  let done = 0, rate = 0.15, t0 = Date.now();
  await cdp.send("Animation.setPlaybackRate", { playbackRate: rate });
  for (let i = 0; i < n; i++) {
    const k = Math.min(1, Math.max(0, (i - hold) / scroll));
    const target = (dist * (1 - Math.cos(Math.PI * k))) / 2; // ease in and out
    if (target - done >= 0.5) { await page.mouse.wheel(0, target - done); done = target; }
    await page.evaluate(ms => window.__step(ms), 1000 / FPS);
    await page.screenshot({ path: path.join(tmp, `${String(i).padStart(5, "0")}.jpg`), type: "jpeg", quality: 90 });
    // CSS animations run on the real clock: slow them to match the real time each frame takes
    if (i % 30 === 29) {
      const msPerFrame = (Date.now() - t0) / 30; t0 = Date.now();
      const r = Math.min(1, Math.max(0.02, 1000 / FPS / msPerFrame));
      if (Math.abs(r - rate) > 0.01) { rate = r; await cdp.send("Animation.setPlaybackRate", { playbackRate: rate }).catch(() => {}); }
    }
  }
  await ctx.close();

  const out = `${OUT}/${p.slug}.mp4`;
  execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-framerate", String(FPS), "-i", path.join(tmp, "%05d.jpg"),
    "-vf", "scale=1280:800:flags=lanczos,format=yuv420p", "-c:v", "libx264", "-preset", "slow", "-crf", String(take.crf),
    "-movflags", "+faststart", "-an", out]);
  fs.rmSync(tmp, { recursive: true, force: true });
  console.log(`${p.slug}: ${n} frames → ${out} (${(fs.statSync(out).size / 1e6).toFixed(2)} MB)`);
}
await browser.close();
