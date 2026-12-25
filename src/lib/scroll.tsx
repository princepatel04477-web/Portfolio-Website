"use client";

import Lenis from "lenis";
import { useEffect, useRef } from "react";
import { prefersReducedMotion } from "./utils";

/* --------------------------------------------------------------------------
   One rAF loop for the whole page. Sections subscribe with useScrollFrame()
   and write styles directly to the DOM — no React re-render per frame.
   -------------------------------------------------------------------------- */

export type Frame = { y: number; W: number; H: number; v: number; resized: boolean };
type Sub = (f: Frame) => void;

const subs = new Set<Sub>();
let lenis: Lenis | null = null;
let dirty = true;
let resized = true;
let W = 0;
let H = 0;

export const getLenis = () => lenis;
export const getViewport = () => ({ W, H });
export const requestFrame = () => { dirty = true; };

export function useScrollFrame(cb: Sub) {
  const ref = useRef(cb);
  useEffect(() => { ref.current = cb; });
  useEffect(() => {
    const fn: Sub = f => ref.current(f);
    subs.add(fn);
    dirty = true;
    resized = true;
    return () => { subs.delete(fn); };
  }, []);
}

export function scrollToY(y: number, immediate = false) {
  if (lenis) lenis.scrollTo(y, { duration: immediate ? 0 : 1.4, immediate });
  else window.scrollTo({ top: y, behavior: immediate || prefersReducedMotion() ? "auto" : "smooth" });
}

export function scrollToEl(el: HTMLElement, offset = 0) {
  scrollToY(el.getBoundingClientRect().top + window.scrollY + offset);
}

export function lockScroll(on: boolean) {
  if (lenis) { if (on) lenis.stop(); else lenis.start(); }
  document.documentElement.classList.toggle("is-locked", on);
}

/** Offset used when jumping to a section from a link */
function anchorOffset(id: string) {
  const nav = document.getElementById("nav");
  const h = nav ? nav.offsetHeight : 74;
  if (id === "home") return 0;
  if (id === "work" || id === "process") return 2;
  if (id === "contact") return -(h + 10);
  return -(h - 1);
}

export function ScrollEngine() {
  useEffect(() => {
    const root = document.documentElement;
    const reduce = prefersReducedMotion();

    const measure = () => {
      W = root.clientWidth;
      H = window.innerHeight;
      root.style.setProperty("--W", `${W}px`);
      root.style.setProperty("--H", `${H}px`);
      resized = true;
      dirty = true;
    };
    measure();
    let lastW = W;

    const onResize = () => {
      if (root.clientWidth === lastW && Math.abs(window.innerHeight - H) < 120) return;
      lastW = root.clientWidth;
      measure();
    };
    const onScroll = () => { dirty = true; };

    if (!reduce) {
      lenis = new Lenis({ lerp: 0.09, smoothWheel: true });
      lenis.on("scroll", onScroll);
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);

    // sections settle after fonts, fitted type and the loader: re-measure whenever the page height changes
    let pageH = 0, settle: ReturnType<typeof setTimeout> | undefined;
    const grow = new ResizeObserver(() => {
      clearTimeout(settle);
      settle = setTimeout(() => {
        const h = root.scrollHeight;
        if (Math.abs(h - pageH) < 2) return;
        pageH = h; resized = true; dirty = true;
      }, 120);
    });
    grow.observe(document.body);

    let raf = 0;
    let followUp = false;
    const loop = (t: number) => {
      lenis?.raf(t);
      if (dirty) {
        dirty = false;
        // A resize is announced on two consecutive frames so subscribers that measure
        // other sections see heights set by earlier subscribers.
        const isResize = resized || followUp;
        followUp = resized;
        if (followUp) dirty = true;
        const f: Frame = { y: window.scrollY, W, H, v: lenis ? lenis.velocity : 0, resized: isResize };
        resized = false;
        subs.forEach(s => s(f));
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    // In-page anchor links → smooth scroll
    const onClick = (e: MouseEvent) => {
      const a = (e.target as HTMLElement).closest<HTMLAnchorElement>('a[href^="#"]');
      if (!a) return;
      const id = a.getAttribute("href")!.slice(1);
      const target = id ? document.getElementById(id) : null;
      if (!target) return;
      e.preventDefault();
      window.dispatchEvent(new CustomEvent("menu:close"));
      lockScroll(false);
      scrollToEl(target, anchorOffset(id));
      history.replaceState(null, "", `#${id}`);
    };
    document.addEventListener("click", onClick);

    document.fonts?.ready.then(measure);
    window.addEventListener("load", measure);

    return () => {
      cancelAnimationFrame(raf); clearTimeout(settle); grow.disconnect();
      lenis?.destroy();
      lenis = null;
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("load", measure);
      document.removeEventListener("click", onClick);
    };
  }, []);
  return null;
}

/** Absolute document top of an element (read once on resize, not per frame). */
export function absTop(el: HTMLElement) {
  return el.getBoundingClientRect().top + window.scrollY;
}

/** 0 → 1 progress through a tall sticky section from cached geometry (no DOM reads). */
export function progressAt(y: number, top: number, height: number, H: number) {
  const len = height - H;
  return len > 0 ? Math.min(1, Math.max(0, (y - top) / len)) : y >= top ? 1 : 0;
}

/** 0 → 1 progress of a tall sticky section through the viewport */
export function progressOf(el: HTMLElement, H: number) {
  const r = el.getBoundingClientRect();
  const len = r.height - H;
  return len > 0 ? Math.min(1, Math.max(0, -r.top / len)) : r.top <= 0 ? 1 : 0;
}
