// Frame-rate check: scrolls the whole page with real wheel input while moving the mouse,
// records every frame interval plus main-thread time.
// Usage: npm run build && npm start   (in another terminal)   then   node scripts/perf.mjs
import { chromium } from "playwright-core";

const URL = process.argv[2] || "http://localhost:3000/";
const CHROME = "C:/Program Files/Google/Chrome/Application/chrome.exe";

const browser = await chromium.launch({
  executablePath: CHROME,
  headless: true,
  args: ["--headless=new", "--enable-gpu", "--ignore-gpu-blocklist", "--use-angle=d3d11", "--enable-gpu-rasterization"],
});
const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
const cdp = await page.context().newCDPSession(page);
await cdp.send("Performance.enable");

await page.goto(URL, { waitUntil: "load" });
await page.waitForFunction(() => document.documentElement.classList.contains("is-loaded")); // preloader
await page.waitForTimeout(1200);

const gpu = await page.evaluate(() => {
  const gl = document.createElement("canvas").getContext("webgl");
  const ext = gl && gl.getExtension("WEBGL_debug_renderer_info");
  return ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : "unknown";
});

const metrics = async () => Object.fromEntries((await cdp.send("Performance.getMetrics")).metrics.map(m => [m.name, m.value]));

async function run(label, action) {
  await page.evaluate(() => {
    window.__f = []; window.__run = true; let last = performance.now();
    window.__long = [];
    const tick = t => { const d = t - last; window.__f.push(d); if (d > 50) window.__long.push(Math.round(d) + "ms@" + Math.round(scrollY)); last = t; if (window.__run) requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
  });
  const m0 = await metrics();
  const t0 = Date.now();
  await action();
  const secs = (Date.now() - t0) / 1000;
  const m1 = await metrics();
  const f = await page.evaluate(() => { window.__run = false; return window.__f.slice(2); });
  const longs = await page.evaluate(() => window.__long.slice(1));
  if (longs.length) console.log("   long frames:", longs.join(" "));
  f.sort((a, b) => a - b);
  const avg = f.reduce((a, b) => a + b, 0) / f.length;
  const pct = q => f[Math.min(f.length - 1, Math.floor(f.length * q))];
  const over = f.filter(x => x > 20).length;
  const ms = k => (((m1[k] - m0[k]) * 1000) / f.length).toFixed(2);
  console.log(
    `${label.padEnd(16)} fps≈${(1000 / avg).toFixed(1).padStart(5)}  p95 ${pct(0.95).toFixed(1)}ms  p99 ${pct(0.99).toFixed(1)}ms  max ${f[f.length - 1].toFixed(0)}ms  dropped(>20ms) ${over}/${f.length}` +
      `  | per frame: script ${ms("ScriptDuration")}ms  style ${ms("RecalcStyleDuration")}ms  layout ${ms("LayoutDuration")}ms  task ${ms("TaskDuration")}ms  (${secs.toFixed(1)}s)`
  );
}

const wiggle = async n => { for (let i = 0; i < n; i++) { await page.mouse.move(300 + (i * 37) % 900, 250 + (i * 53) % 450, { steps: 4 }); } };

console.log("GPU:", gpu);
await run("hero idle", async () => { await page.waitForTimeout(3000); });
await run("hero hover", async () => { await wiggle(60); });
const total = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight);
await run("full scroll", async () => {
  for (let y = 0; y < total; y += 120) { await page.mouse.wheel(0, 120); await page.mouse.move(400 + (y % 600), 300 + (y % 300)); await page.waitForTimeout(16); }
  await page.waitForTimeout(800);
});
// second pass in the same browser (GPU shader cache warm), fresh page state
await page.reload({ waitUntil: "load" });
await page.waitForTimeout(5000);
await run("full scroll #2", async () => {
  for (let y = 0; y < total; y += 120) { await page.mouse.wheel(0, 120); await page.mouse.move(400 + (y % 600), 300 + (y % 300)); await page.waitForTimeout(16); }
  await page.waitForTimeout(800);
});
console.log("   reached scrollY", await page.evaluate(() => Math.round(scrollY)), "of", total);
await page.evaluate(() => window.scrollTo(0, document.getElementById("work").offsetTop + innerHeight * 3));
await page.waitForTimeout(800);
await run("work hover", async () => { await wiggle(60); });
await browser.close();
