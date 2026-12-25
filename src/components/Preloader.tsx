"use client";

import { useEffect, useRef, useState } from "react";
import { site } from "@/content/site";
import { getLenis } from "@/lib/scroll";
import { clamp, easeOut, pad, prefersReducedMotion } from "@/lib/utils";

const STOPS: [id: string, screens: number][] = [["testimonials", 0], ["testimonials", 0.8], ["credentials", -0.2], ["work", 0.1], ["services", 0], ["services", 0.9], ["process", 0.1], ["career", 0], ["career", 0.7], ["contact", 0], ["contact", 0.5], ["footer", 0]];

/**
 * Visits every section once while the loader covers the page, so the GPU has already
 * compiled each effect before the visitor scrolls (otherwise the first scroll stutters).
 */
async function warmUp(alive: () => boolean, budget: number, onStep: (k: number) => void) {
  const t0 = performance.now(), frame = () => new Promise<void>(r => { requestAnimationFrame(() => r()); });
  for (let i = 0; i < STOPS.length && alive() && performance.now() - t0 < budget; i++) {
    const el = document.getElementById(STOPS[i][0]);
    if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY + STOPS[i][1] * window.innerHeight, behavior: "instant" });
    for (let k = 0; k < 4; k++) await frame();
    onStep((i + 1) / STOPS.length);
  }
  const target = location.hash.length > 1 ? document.getElementById(decodeURIComponent(location.hash.slice(1))) : null;
  window.scrollTo({ top: target ? target.getBoundingClientRect().top + window.scrollY - 73 : 0, behavior: "instant" });
  onStep(1);
}

/** 3 × 3 pixel loader with a live percentage; scroll stays locked until it leaves. */
export function Preloader() {
  const [phase, setPhase] = useState<"in" | "out" | "gone">("in");
  const count = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const root = document.documentElement;
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
    if (!location.hash) window.scrollTo(0, 0);
    root.classList.add("is-loading");
    const stop = setTimeout(() => getLenis()?.stop(), 0);
    const min = prefersReducedMotion() ? 150 : 1500;
    let warmed = 0, alive = true, ready = false, raf = 0, shown = 0, out: ReturnType<typeof setTimeout> | undefined;
    const loaded = document.readyState === "complete" ? Promise.resolve() : new Promise<void>(r => window.addEventListener("load", () => r(), { once: true }));
    Promise.all([document.fonts?.ready, loaded]).then(() => warmUp(() => alive, 2600, k => { warmed = k; })).then(() => { ready = true; });
    const failsafe = setTimeout(() => { ready = true; }, 7000);
    const t0 = performance.now();
    const tick = (t: number) => {
      const k = easeOut(clamp((t - t0) / min)) * 100, target = ready ? k : Math.min(30 + warmed * 65, k);
      shown += (target - shown) * 0.25;
      const n = Math.min(100, Math.round(shown + (target >= 100 ? 0.5 : 0)));
      if (count.current) count.current.textContent = pad(n, 3);
      if (n < 100) { raf = requestAnimationFrame(tick); return; }
      setPhase("out");
      root.classList.remove("is-loading");
      root.classList.add("is-loaded");
      window.dispatchEvent(new Event("site:loaded"));
      getLenis()?.start();
      out = setTimeout(() => setPhase("gone"), 850);
    };
    raf = requestAnimationFrame(tick);
    return () => { alive = false; cancelAnimationFrame(raf); clearTimeout(stop); clearTimeout(failsafe); clearTimeout(out); };
  }, []);

  if (phase === "gone") return null;
  return (
    <div className={`loader${phase === "out" ? " is-out" : ""}`} role="status" aria-label="Loading">
      <div className="loader__grid" aria-hidden="true">{Array.from({ length: 9 }, (_, i) => <i key={i} />)}</div>
      <p className="label" aria-hidden="true"><span ref={count}>000</span> / 100 — {site.firstName} {site.lastName}, loading</p>
    </div>
  );
}
