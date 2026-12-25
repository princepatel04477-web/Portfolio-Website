"use client";

import { useEffect, useRef, useState } from "react";
import { getLenis } from "@/lib/scroll";
import { prefersReducedMotion } from "@/lib/utils";
import { Icon, type IconId } from "./icons";

/** true while (or once) the element is on screen */
export function useInView<T extends Element>(opts: { once?: boolean; rootMargin?: string } = {}) {
  const ref = useRef<T>(null);
  const [inView, setInView] = useState(false);
  const { once = true, rootMargin = "0px 0px -12% 0px" } = opts;
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => {
      setInView(e.isIntersecting);
      if (e.isIntersecting && once) io.disconnect();
    }, { rootMargin });
    // the loader visits every section once: start watching only after it has left
    const start = () => io.observe(el);
    if (document.documentElement.classList.contains("is-loading")) window.addEventListener("site:loaded", start, { once: true }); else start();
    return () => { io.disconnect(); window.removeEventListener("site:loaded", start); };
  }, [once, rootMargin]);
  return [ref, inView] as const;
}

/** Text whose letters roll upwards one after another whenever it changes. */
export function RollText({ text, className = "" }: { text: string; className?: string }) {
  const [pair, setPair] = useState({ now: text, was: "" });
  if (pair.now !== text) setPair({ now: text, was: pair.now });
  const layer = (t: string, cls: string) => (
    <span className={`roll__row ${cls}`} key={`${cls}-${t}`} aria-hidden="true">
      {[...t].map((c, i) => <span className="roll__c" key={i} style={{ animationDelay: `${Math.min(i * 14, 380)}ms` }}>{c}</span>)}
    </span>
  );
  return (
    <span className={`roll ${className}`}>
      <span className="sr-only">{text}</span>
      {pair.was && layer(pair.was, "is-out")}
      {layer(pair.now, pair.was ? "is-in" : "")}
    </span>
  );
}

/** Button whose fill rises from the bottom on hover. */
export function Btn({ href, label, tone = "line", icon = "arrow", download, onClick, size = "" }: { href: string; label: string; tone?: "line" | "accent"; icon?: IconId; download?: boolean; onClick?: () => void; size?: "" | "sm" }) {
  return (
    <a className={`btn btn--${tone}${size ? ` btn--${size}` : ""}`} href={href} download={download} onClick={onClick} data-rv={size ? undefined : "cta"} data-step="6">
      <span>{label}</span><Icon id={icon} />
    </a>
  );
}

/** Endless strip that leans into the scroll. */
export function Marquee({ items, outline = false, speed = 70 }: { items: readonly string[]; outline?: boolean; speed?: number }) {
  const wrap = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = track.current!, box = wrap.current!;
    if (prefersReducedMotion()) return;
    let x = 0, last = 0, raf = 0, visible = false, half = 0;
    const loop = (t: number) => {
      raf = 0;
      if (!visible) return;
      const dt = Math.min(64, t - last) / 1000;
      last = t;
      const v = Math.min(Math.abs(getLenis()?.velocity ?? 0) * 6, 260);
      x -= (speed + v) * dt;
      if (half > 0 && x <= -half) x += half;
      el.style.transform = `translate3d(${x.toFixed(2)}px,0,0)`;
      raf = requestAnimationFrame(loop);
    };
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible && !raf) { last = performance.now(); raf = requestAnimationFrame(loop); }
    }, { rootMargin: "80px" });
    const ro = new ResizeObserver(([e]) => { half = e.borderBoxSize[0].inlineSize / 2; });
    io.observe(box);
    ro.observe(el);
    return () => { cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); };
  }, [speed]);
  return (
    <div className="marquee" ref={wrap}>
      <div className="marquee__track" ref={track}>
        {[0, 1, 2, 3].map(k => (
          <span className="marquee__group" key={k} aria-hidden={k > 0 || undefined}>
            {items.map((t, i) => <span className={`marquee__item${outline && i % 2 ? " is-outline" : ""}`} key={i}>{t}<Icon id="ast" /></span>)}
          </span>
        ))}
      </div>
    </div>
  );
}
