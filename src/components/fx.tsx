"use client";

import gsap from "gsap";
import { createElement, useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { getLenis } from "@/lib/scroll";
import { canHover, clamp, prefersReducedMotion } from "@/lib/utils";
import { Icon } from "./icons";

/* --------------------------------------------------------------------------
   useInView — true once the element enters the viewport
   -------------------------------------------------------------------------- */
export function useInView<T extends Element>(opts: { once?: boolean; threshold?: number; rootMargin?: string } = {}) {
  const ref = useRef<T>(null);
  const [inView, setInView] = useState(false);
  const { once = true, threshold = 0.18, rootMargin = "0px 0px -6% 0px" } = opts;
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { setInView(true); if (once) io.disconnect(); }
      else if (!once) setInView(false);
    }, { threshold, rootMargin });
    io.observe(el);
    return () => io.disconnect();
  }, [once, threshold, rootMargin]);
  return [ref, inView] as const;
}

/* --------------------------------------------------------------------------
   Reveal — fades/slides children in when visible
   -------------------------------------------------------------------------- */
type RevealProps = {
  as?: keyof React.JSX.IntrinsicElements;
  variant?: "up" | "left" | "right" | "scale" | "wipe" | "line";
  delay?: number;
  className?: string;
  style?: CSSProperties;
  children?: ReactNode;
  [k: string]: unknown;
};
export function Reveal({ as = "div", variant = "up", delay = 0, className = "", style, children, ...rest }: RevealProps) {
  const [ref, inView] = useInView<HTMLElement>({ threshold: 0.05 });
  return createElement(
    as,
    { ref, className: `rv rv--${variant}${inView ? " in" : ""} ${className}`, style: { ...style, ["--rv-d" as string]: `${delay}ms` }, ...rest },
    children
  );
}

/* --------------------------------------------------------------------------
   SplitText — each character rises out of a mask, staggered
   -------------------------------------------------------------------------- */
export function SplitText({ text, as = "span", className = "", stagger = 28, delay = 0 }: { text: string; as?: keyof React.JSX.IntrinsicElements; className?: string; stagger?: number; delay?: number }) {
  const [ref, inView] = useInView<HTMLElement>({ threshold: 0.25 });
  let i = 0;
  const words = text.split(" ");
  return createElement(
    as,
    { ref, className: `split${inView ? " in" : ""} ${className}`, "aria-label": text },
    words.map((w, wi) => (
      <span className="split__w" aria-hidden="true" key={wi}>
        {[...w].map((c, ci) => (
          <span className="split__c" key={ci} style={{ transitionDelay: `${delay + i++ * stagger}ms` }}>{c}</span>
        ))}
        {wi < words.length - 1 ? " " : null}
      </span>
    ))
  );
}

/* --------------------------------------------------------------------------
   Scramble — letters shuffle and settle when the link/button is hovered
   -------------------------------------------------------------------------- */
const GLYPHS = "!<>-_\\/[]{}=+*^?#01ABCDEFXYZ";
export function Scramble({ text, className = "" }: { text: string; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || !canHover() || prefersReducedMotion()) return;
    const host = el.closest("a, button, [data-scramble]") ?? el;
    let raf = 0;
    const run = () => {
      cancelAnimationFrame(raf);
      const t0 = performance.now();
      const dur = Math.min(650, 220 + text.length * 26);
      const step = (t: number) => {
        const k = (t - t0) / dur;
        let out = "";
        for (let i = 0; i < text.length; i++) {
          const c = text[i];
          out += c === " " || k > (i + 1) / text.length ? c : GLYPHS[(Math.random() * GLYPHS.length) | 0];
        }
        el.textContent = out;
        if (k < 1) raf = requestAnimationFrame(step);
        else el.textContent = text;
      };
      raf = requestAnimationFrame(step);
    };
    host.addEventListener("mouseenter", run);
    return () => { host.removeEventListener("mouseenter", run); cancelAnimationFrame(raf); };
  }, [text]);
  return <span ref={ref} className={`scr ${className}`}>{text}</span>;
}

/* --------------------------------------------------------------------------
   useMagnetic — element leans toward the pointer
   -------------------------------------------------------------------------- */
export function useMagnetic<T extends HTMLElement>(strength = 0.3) {
  const ref = useRef<T>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || !canHover() || prefersReducedMotion()) return;
    const xTo = gsap.quickTo(el, "x", { duration: 0.6, ease: "power3" });
    const yTo = gsap.quickTo(el, "y", { duration: 0.6, ease: "power3" });
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      xTo((e.clientX - (r.left + r.width / 2)) * strength);
      yTo((e.clientY - (r.top + r.height / 2)) * strength);
    };
    const leave = () => { xTo(0); yTo(0); };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    return () => { el.removeEventListener("pointermove", move); el.removeEventListener("pointerleave", leave); };
  }, [strength]);
  return ref;
}

/* --------------------------------------------------------------------------
   Marquee — endless strip that speeds up and skews with scroll velocity
   -------------------------------------------------------------------------- */
export function Marquee({ items, outline = false, speed = 70, className = "" }: { items: string[]; outline?: boolean; speed?: number; className?: string }) {
  const wrap = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = track.current!;
    if (prefersReducedMotion()) return;
    let x = 0, skew = 0, dir = 1, last = performance.now(), raf = 0, visible = true, half = el.scrollWidth / 2;
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; }, { rootMargin: "100px" });
    io.observe(wrap.current!);
    // width measured on resize only (reading scrollWidth per frame forces layout)
    const ro = new ResizeObserver(() => { half = el.scrollWidth / 2; });
    ro.observe(el);
    const loop = (t: number) => {
      const dt = Math.min(64, t - last) / 1000;
      last = t;
      if (visible) {
        const v = getLenis()?.velocity ?? 0;
        if (Math.abs(v) > 0.4) dir = v > 0 ? 1 : -1;
        x -= dir * (speed + Math.min(Math.abs(v) * 28, 900)) * dt;
        if (half > 0) { if (x <= -half) x += half; if (x > 0) x -= half; }
        skew += (clamp(-v * 0.35, -9, 9) - skew) * 0.12;
        el.style.transform = `translate3d(${x.toFixed(2)}px,0,0) skewX(${skew.toFixed(2)}deg)`;
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); };
  }, [speed]);

  const group = (k: number) => (
    <span className="marquee__group" key={k} aria-hidden={k > 0 ? true : undefined}>
      {[0, 1].flatMap(r => items.map((t, i) => (
        <span className={`marquee__item${outline && i % 2 ? " is-outline" : ""}`} key={`${r}-${i}`}>
          {t}<Icon id="ast" className="ast" />
        </span>
      )))}
    </span>
  );
  return (
    <div className={`marquee ${className}`} ref={wrap}>
      <div className="marquee__track" ref={track}>{group(0)}{group(1)}</div>
    </div>
  );
}

/* --------------------------------------------------------------------------
   HoverRoll — text that rolls up to a copy of itself on hover
   -------------------------------------------------------------------------- */
export function HoverRoll({ text, className = "" }: { text: string; className?: string }) {
  return (
    <span className={`hroll ${className}`} aria-label={text}>
      <span className="hroll__a" aria-hidden="true">{text}</span>
      <span className="hroll__b" aria-hidden="true">{text}</span>
    </span>
  );
}
