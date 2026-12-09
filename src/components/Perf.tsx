"use client";

import { useEffect } from "react";
import { requestFrame } from "@/lib/scroll";

/**
 * Performance helpers (no visual change):
 *  - content-visibility: auto on every section (the hero too, once you scroll past it), so the browser skips
 *    style, paint and animations for sections that are off-screen. Each section's real
 *    height is measured first and pinned as its intrinsic size, so scroll positions,
 *    the nav counter and anchor links stay exact.
 *  - warms the image decode cache during idle time so screenshots don't decode mid-scroll.
 */
export function Perf() {
  useEffect(() => {
    const els = [...document.querySelectorAll<HTMLElement>("main > section, footer")];
    if (!("contentVisibility" in document.documentElement.style)) return;

    const pin = () => {
      els.forEach(e => { e.style.contentVisibility = "visible"; });
      const heights = els.map(e => e.getBoundingClientRect().height); // one layout pass
      els.forEach((e, i) => {
        e.style.containIntrinsicSize = `auto ${Math.round(heights[i])}px`;
        e.style.contentVisibility = "auto";
      });
      requestFrame();
    };

    let timer: ReturnType<typeof setTimeout> | undefined;
    const schedule = (ms = 250) => { clearTimeout(timer); timer = setTimeout(pin, ms); };
    let lastW = window.innerWidth;
    const onResize = () => { if (window.innerWidth !== lastW) { lastW = window.innerWidth; schedule(); } };

    // after fonts + JS-sized sections settle
    (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => schedule(400));
    window.addEventListener("load", () => schedule(400), { once: true });
    window.addEventListener("resize", onResize);

    // decode images ahead of time while the browser is idle
    const idle = (cb: () => void) => ("requestIdleCallback" in window ? window.requestIdleCallback(cb, { timeout: 4000 }) : setTimeout(cb, 2500));
    idle(() => {
      const srcs = [...new Set([...document.images].map(i => i.currentSrc || i.src).filter(Boolean))];
      let k = 0;
      const next = () => {
        if (k >= srcs.length) return;
        const img = new Image();
        img.decoding = "async";
        img.src = srcs[k++];
        img.decode().catch(() => {}).finally(() => idle(next));
      };
      next();
    });

    return () => { clearTimeout(timer); window.removeEventListener("resize", onResize); };
  }, []);
  return null;
}
