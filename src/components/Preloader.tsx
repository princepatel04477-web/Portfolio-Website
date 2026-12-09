"use client";

import { useEffect, useRef, useState } from "react";
import { site } from "@/content/site";
import { getLenis } from "@/lib/scroll";
import { clamp, easeOut, pad, prefersReducedMotion, seeded } from "@/lib/utils";

const COLS = 16;
const ROWS = 10;
const rnd = seeded(42);
const CELLS = Array.from({ length: COLS * ROWS }, (_, i) => {
  const cx = (i % COLS) - COLS / 2 + 0.5, cy = Math.floor(i / COLS) - ROWS / 2 + 0.5;
  const dist = Math.hypot(cx / COLS, cy / ROWS);
  return { out: Math.round(dist * 700 + rnd() * 380), blink: rnd() > 0.86, blinkDelay: Math.round(rnd() * 1200) };
});

/** Pixel preloader: a grid of squares that clears from the centre outwards. */
export function Preloader() {
  const [phase, setPhase] = useState<"in" | "out" | "gone">("in");
  const countRef = useRef<HTMLSpanElement>(null);
  const barRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const root = document.documentElement;
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
    if (!location.hash) window.scrollTo(0, 0);
    root.classList.add("is-loading");
    const stopTimer = setTimeout(() => getLenis()?.stop(), 0);

    const reduce = prefersReducedMotion();
    const minTime = reduce ? 200 : 1600;
    let ready = false;
    const fontsReady = document.fonts ? document.fonts.ready : Promise.resolve();
    const loaded = document.readyState === "complete" ? Promise.resolve() : new Promise<void>(r => window.addEventListener("load", () => r(), { once: true }));
    Promise.all([fontsReady, loaded]).then(() => { ready = true; });
    const failsafe = setTimeout(() => { ready = true; }, 3500);

    const t0 = performance.now();
    let raf = 0, shown = 0, outTimer: ReturnType<typeof setTimeout> | undefined;
    const tick = (t: number) => {
      const k = clamp((t - t0) / minTime);
      const target = ready ? Math.round(easeOut(k) * 100) : Math.min(90, Math.round(easeOut(k) * 100));
      shown += (target - shown) * 0.25;
      const n = Math.min(100, Math.round(shown + (target === 100 ? 0.5 : 0)));
      if (countRef.current) countRef.current.textContent = pad(n, 3);
      if (barRef.current) barRef.current.style.transform = `scaleX(${n / 100})`;
      if (n >= 100) {
        setPhase("out");
        root.classList.remove("is-loading");
        root.classList.add("is-loaded");
        getLenis()?.start();
        outTimer = setTimeout(() => setPhase("gone"), 1500);
        return;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(stopTimer);
      clearTimeout(failsafe);
      if (outTimer) clearTimeout(outTimer);
    };
  }, []);

  if (phase === "gone") return null;
  return (
    <div className={`loader${phase === "out" ? " is-out" : ""}`} aria-hidden="true">
      <div className="loader__grid" style={{ gridTemplateColumns: `repeat(${COLS}, 1fr)` }}>
        {CELLS.map((c, i) => (
          <i key={i} className={c.blink ? "is-blink" : undefined} style={{ transitionDelay: `${c.out}ms`, animationDelay: `${c.blinkDelay}ms` }} />
        ))}
      </div>
      {/* GPU warm-up: every expensive effect used later, drawn once under the loader */}
      <div className="gpu-warm" aria-hidden="true">
        <img src="/work/sm/ste_thumbnail.jpg" alt="" style={{ filter: "blur(1.5px)" }} />
        <img src="/work/sm/varunya_thumbnail.jpg" alt="" style={{ filter: "blur(3px)", transform: "perspective(640px) rotateX(30deg) scale(1.2)" }} />
        <div className="gpu-warm__duo"><img src="/me-sm.jpg" alt="" /><i /></div>
        <div className="gpu-warm__clip" />
        <img src="/work/sm/manasvi_thumbnail.jpg" alt="" style={{ filter: "brightness(.45)", transform: "scale(.94) translateY(-3%)", clipPath: "inset(10% 0 0 0)" }} />
        <img src="/work/sm/nifty-pulse.jpg" alt="" style={{ transform: "perspective(640px) rotateX(-40deg) scale(1.3)", opacity: 0.5 }} />
        <div className="gpu-warm__text">HEAR IT FROM THEM ✱ WHAT MY CLIENTS SAY</div>
      </div>
      <div className="loader__ui">
        <p className="loader__name mono">{site.firstName} {site.lastName} · {site.tagline}</p>
        <p className="loader__count pixel"><span ref={countRef}>000</span>%</p>
        <span className="loader__bar"><span ref={barRef} /></span>
        <p className="loader__hint mono">Loading the room</p>
      </div>
    </div>
  );
}

/** Animated film grain over the whole page. */
export function Grain() {
  return <div className="grain" aria-hidden="true" />;
}
