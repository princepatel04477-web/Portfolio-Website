// Renders the eight cards that wind around the hero words → public/art/cards/*.webp
// Edit the text below, then run: npm run cards
import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright-core";
import sharp from "sharp";

const CHROME = "C:/Program Files/Google/Chrome/Application/chrome.exe";
const OUT = "public/art/cards";
fs.mkdirSync(OUT, { recursive: true });
const css = fs.readFileSync("src/app/globals.css", "utf8");
const token = (n, d) => (css.match(new RegExp(`--${n}:\\s*(#[0-9a-fA-F]{6})`)) || [, d])[1];
const data = f => `data:${f.endsWith("woff2") ? "font/woff2" : f.endsWith("webp") ? "image/webp" : "image/jpeg"};base64,${fs.readFileSync(f).toString("base64")}`;
const img = f => data(path.join("public", f));
const face = (n, f, w) => `@font-face{font-family:${n};font-weight:${w};src:url(${data(`src/fonts/${f}-${w}.woff2`)})}`;
const ast = c => `<svg viewBox="0 0 100 100" class="ast" style="color:${c}"><g stroke="currentColor" stroke-width="13"><path d="M50 2v96M8 26l84 48M8 74l84-48"/></g></svg>`;

const base = `${face("D", "Antonio", 700)}${face("D", "Antonio", 500)}${face("P", "Doto", 900)}
*{box-sizing:border-box;margin:0}body{width:1024px;height:716px;overflow:hidden;background:var(--ink);color:var(--paper);font-family:Arial,sans-serif;position:relative;--ink:${token("ink", "#0d0d0d")};--paper:${token("paper", "#eeede8")};--acc:${token("accent", "#670e10")};--hi:${token("accent-hi", "#e5484d")}}
h1{font:700 120px/.98 D;text-transform:uppercase;letter-spacing:-.01em}h2{font:700 74px/1 D;text-transform:uppercase}
.m{font:600 14px/1.4 Consolas,monospace;letter-spacing:.06em;text-transform:uppercase}.dim{opacity:.55}.hi{color:var(--hi)}
.abs{position:absolute}.acc{background-color:var(--acc);background-size:cover}.pap{background:var(--paper) url(${img("art/paper.webp")});color:var(--ink)}
.chip{display:inline-block;border:1.5px solid #ffffff55;border-radius:99px;padding:7px 14px;margin-right:6px}.ast{width:60px;height:60px;display:block}.dot{font-family:P;font-weight:900}
img{display:block}.shot{object-fit:cover;object-position:50% 0}`;
const accentBg = `background-image:url(${img("art/plate.webp")});background-size:130%;background-position:center`;

const cards = [
  // 1 · portrait, figure and promise
  `<div class="abs pap" style="left:0;top:0;width:440px;height:716px;overflow:hidden"><img class="abs" src="${img("art/plate-torn.webp")}" style="left:-160px;top:90px;width:860px;transform:rotate(-14deg)"><img class="abs" src="${img("art/me-print.webp")}" style="left:-70px;bottom:0;width:590px"></div>
   <div class="abs acc" style="left:440px;top:0;width:584px;height:300px;padding:26px 32px;${accentBg}"><p class="m" style="display:flex;justify-content:space-between"><span>(04) Studio</span><span>Since 2023</span></p><h1 style="font-size:170px;line-height:1.05;margin-top:10px">16+</h1><p style="font-size:21px">production builds shipped.</p></div>
   <div class="abs" style="left:440px;top:300px;width:584px;height:416px;padding:30px 32px"><p class="m dim">Prince Patel · Varunya Technologies</p><h2 style="margin-top:20px">Thoughtful products.<br><span style="opacity:.5">Built to perform.</span></h2><p class="m abs" style="left:32px;bottom:34px;font-size:13px"><span class="chip">Design</span><span class="chip">Development</span><span class="chip">AI</span></p></div>`,
  // 2 · flagship project
  `<img class="abs shot" src="${img("work/shots/ste.webp")}" style="left:0;top:0;width:1024px;height:716px;filter:grayscale(1) contrast(1.1) brightness(.3)">
   <div class="abs acc" style="inset:0;clip-path:polygon(64% 0,100% 0,100% 100%,42% 100%);${accentBg}"></div>
   <div class="abs" style="left:36px;top:34px"><p class="m"><span class="hi">(03)</span> Selected work · 2026</p><h1 style="margin-top:22px;font-size:150px">STE<br>2026</h1></div>
   <div class="abs" style="right:40px;bottom:34px;text-align:right"><p class="m">Exhibitors onboarded</p><h1 style="font-size:230px;line-height:.95">179</h1></div><div class="abs" style="right:44px;top:44px">${ast("#fff")}</div>`,
  // 3 · founder bands
  `<p class="abs m" style="left:36px;top:32px"><span class="hi">(06)</span> Career</p><p class="abs m dim" style="right:36px;top:32px">2023 – now</p>
   <p class="abs" style="left:420px;top:104px;font-size:23px;line-height:1.35;opacity:.75;width:470px">Founder &amp; CTO of Varunya Technologies, an AI and digital agency in Surat.</p>
   <div class="abs acc" style="left:0;right:0;top:210px;height:214px;${accentBg}"><h1 style="font-size:166px;line-height:214px;padding-left:32px;white-space:nowrap">Founder &amp; CTO</h1></div>
   <h1 class="abs" style="left:32px;top:450px;font-size:218px;line-height:1">Since <span class="hi">2023</span></h1>`,
  // 4 · wall of live sites
  `<div class="abs" style="left:36px;top:32px;width:330px"><p class="m"><span class="hi">(03)</span> In production</p><h1 class="dot hi" style="font:900 190px/1 P;margin:34px 0 14px;letter-spacing:-.06em">10+</h1><h2>Live<br>websites</h2><p class="m dim" style="margin-top:22px">Vercel · Cloudflare</p></div>
   <div class="abs" style="left:392px;top:0;right:0;bottom:0;display:grid;grid-template-columns:1fr 1fr;gap:8px;padding:8px 0 8px 8px">${["trivoxa", "manasvi", "civara", "varunya", "shivehswar_textiles", "sunrise"].map(n => `<img class="shot" src="${img(`work/shots/sm/${n}.webp`)}" style="width:100%;height:228px">`).join("")}</div>`,
  // 5 · current role
  `<div class="abs pap" style="inset:0"></div><img class="abs" src="${img("art/plate.webp")}" style="right:60px;top:90px;width:520px;height:560px"><img class="abs" src="${img("art/palm.webp")}" style="right:-90px;top:-10px;width:470px"><img class="abs" src="${img("art/me-sticker.webp")}" style="right:10px;bottom:0;width:560px">
   <div class="abs" style="left:36px;top:34px;color:var(--ink)"><p class="m">Now · Sept 2026</p><h1 style="font-size:140px;margin-top:26px">Chief<br>AI<br>Officer</h1><p class="m" style="margin-top:26px;font-size:17px">Colorbenz PrintSolution</p></div>`,
  // 6 · AI stack
  `<div class="abs acc" style="inset:0;${accentBg}"></div><p class="abs m" style="left:36px;top:32px">AI / ML</p><p class="abs m" style="right:36px;top:32px">Python · Ollama · Fine-tuning</p>
   <div class="abs dot" style="left:20px;top:56px;font:900 440px/1 P;letter-spacing:-.08em">AI</div><div class="abs" style="right:60px;top:180px">${ast("#0d0d0d").replace('class="ast"', 'class="ast" width="230"').replace('style="', 'style="width:230px;height:230px;')}</div>
   <h2 class="abs" style="left:36px;bottom:30px;font-size:88px">LLMs, pipelines<br>&amp; automation</h2>`,
  // 7 · fintech project
  `<img class="abs shot" src="${img("work/shots/nifty-pulse.webp")}" style="right:0;top:0;width:700px;height:716px;object-position:30% 0"><div class="abs" style="inset:0;background:linear-gradient(90deg,var(--ink) 34%,transparent 62%)"></div>
   <div class="abs" style="left:36px;top:32px"><p class="m"><span class="hi">(03)</span> Fintech · AI</p><h1 style="font-size:176px;margin-top:22px">Nifty<br><span class="hi">Pulse</span></h1></div><div class="abs acc" style="left:0;bottom:0;width:520px;height:150px;padding:28px 36px;${accentBg}"><p style="font-size:25px;line-height:1.35">Live indices, heatmaps<br>and dual LLM insights.</p></div>`,
  // 8 · name plate
  `<p class="abs m" style="left:36px;top:32px"><span class="hi">(01)</span> Portfolio</p><p class="abs m dim" style="right:36px;top:32px">Surat · Worldwide</p>
   <div class="abs" style="left:32px;top:84px;font:700 270px/1.02 D;transform:scaleX(1.36);transform-origin:0 0">PRINCE</div><div class="abs acc" style="left:0;right:0;bottom:0;height:306px;${accentBg}"><div style="font:700 270px/300px D;transform:scaleX(1.6);transform-origin:0 0;padding-left:16px">PATEL</div></div>`,
];

const browser = await chromium.launch({ executablePath: CHROME, headless: true });
await Promise.all(cards.map(async (html, i) => {
  const page = await browser.newPage({ viewport: { width: 1024, height: 716 } });
  await page.setContent(`<style>${base}</style>${html}`, { waitUntil: "load" });
  await page.evaluate(() => document.fonts.ready);
  await sharp(await page.screenshot()).webp({ quality: 84 }).toFile(`${OUT}/${i + 1}.webp`);
}));
await browser.close();
