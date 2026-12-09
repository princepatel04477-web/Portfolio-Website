/* eslint-disable @next/next/no-img-element */
"use client";

import gsap from "gsap";
import { useEffect, useRef, useState } from "react";
import { site } from "@/content/site";
import { absTop, progressAt, scrollToY, useScrollFrame } from "@/lib/scroll";
import { canHover, clamp, lerp, pad, small } from "@/lib/utils";
import { Icon } from "./icons";
import { PixelField } from "./PixelField";

type P = (typeof site.projects)[number];

/** Scroll-through recording of a live site (scripts/record.mjs). Fades in over the screenshot once it plays. */
function ShotVideo({ src, poster }: { src: string; poster: string }) {
  const [playing, setPlaying] = useState(false);
  return (
    <video className={`mock-video${playing ? " is-playing" : ""}`} src={src} poster={poster} muted loop playsInline autoPlay preload="auto"
      aria-hidden="true" onPlaying={() => setPlaying(true)} />
  );
}

export function Mock({ p, sm = false }: { p: P; sm?: boolean }) {
  if (p.image) return <img className="mock-img" src={sm ? small(p.image) : p.image} alt={`${p.title} website`} loading="lazy" decoding="async" draggable={false} />;
  return (
    <div className="mock" style={{ ["--c1" as string]: p.colors[0], ["--c2" as string]: p.colors[1] }}>
      <div className="mock__nav"><span className="mock__brand">{p.title}</span><span>Home</span><span>About</span><span>Work</span><span className="mock__btn">Get in touch</span></div>
      <p className="mock__h">{p.headline}</p>
      <div className="mock__p"><i /><i /><i /></div>
      <div className="mock__cta"><b>Explore</b><b>Book a call</b></div>
      <div className="mock__art" />
    </div>
  );
}

/**
 * Selected work.
 * A tall sticky section: scroll progress picks the active project. The centre frame
 * wipes to the new screenshot and the title rolls. Two side rails act like the inside
 * of a drum: they glide so the active thumbnail lines up with the centre, and tiles bend,
 * grow, darken and blur the further they are from the middle.
 */
export function Work() {
  const P = site.projects;
  const N = P.length;
  const [idx, setIdx] = useState(0);
  const [prevIdx, setPrevIdx] = useState(-1);
  const secRef = useRef<HTMLElement>(null);
  const railRefs = useRef<HTMLDivElement[]>([]);
  const frameRef = useRef<HTMLAnchorElement>(null);
  const tiltRef = useRef<HTMLDivElement>(null);
  const centers = useRef<number[]>([]);
  const geo = useRef({ top: 0, h: 1, railTop: 0 });
  const tileState = useRef(new WeakMap<HTMLElement, { blur: string; dim: string }>());
  const cur = useRef(0);
  // videos only load while the section is near the viewport, and never for reduced motion
  const [videoOk, setVideoOk] = useState(false);
  useEffect(() => {
    const sec = secRef.current;
    if (!sec || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const io = new IntersectionObserver(([e]) => setVideoOk(e.isIntersecting), { rootMargin: "50% 0px" });
    io.observe(sec);
    return () => io.disconnect();
  }, []);

  useScrollFrame(f => {
    const sec = secRef.current!;
    if (f.resized) {
      sec.style.height = `${f.H + N * 0.5 * f.H}px`;
      const inner = railRefs.current[0];
      centers.current = inner ? [...inner.children].map(t => (t as HTMLElement).offsetTop + (t as HTMLElement).offsetHeight / 2) : [];
      // rail-inner top relative to the sticky stage (offsets ignore transforms)
      const rail = inner?.parentElement;
      geo.current = { top: absTop(sec), h: sec.offsetHeight, railTop: rail ? rail.offsetTop + inner!.offsetTop : 0 };
    }
    const { top, h, railTop: railOff } = geo.current;
    if (f.y + f.H < top || f.y > top + h) return;
    const p = progressAt(f.y, top, h, f.H);
    const fi = clamp(p * N, 0, N - 0.0001);
    const i = Math.floor(fi);
    if (i !== cur.current) { setPrevIdx(cur.current); cur.current = i; setIdx(i); }
    if (f.W <= 1100 || !centers.current.length) return;

    // sticky stage's top in the viewport, from cached geometry
    const stageTop = top - f.y + clamp(f.y - top, 0, h - f.H);
    const c = centers.current;
    const k = clamp(fi - 0.5, 0, N - 1);
    const k0 = Math.floor(k), k1 = Math.min(N - 1, k0 + 1);
    const center = lerp(c[k0], c[k1], k - k0);
    const enter = (clamp(1 - (top - f.y) / f.H) * clamp(p / 0.04 + 0.35)).toFixed(2);
    const mid = f.H / 2 + 20;
    const railTop = stageTop + railOff;
    const ty = mid - railTop - center;
    const states = tileState.current;

    railRefs.current.forEach(inner => {
      if (!inner) return;
      inner.style.transform = `translate3d(0, ${ty.toFixed(1)}px, 0)`;
      const rail = inner.parentElement!;
      if (rail.style.opacity !== enter) rail.style.opacity = enter;
      const tiles = inner.children;
      for (let t = 0; t < tiles.length; t++) {
        const el = tiles[t] as HTMLElement;
        const cy = railTop + c[t] + ty;
        if (cy < -400 || cy > f.H + 400) continue;
        const d = clamp((cy - mid) / (f.H / 2), -1.5, 1.5);
        const a = Math.abs(d);
        // concave drum: outer edges come toward the viewer
        // each tile carries its own perspective (no shared 3D context = cheap hit-testing and layer updates)
        el.style.transform = `perspective(640px) rotateX(${(d * 44).toFixed(1)}deg) scale(${(1 + a * a * 0.32).toFixed(3)})`;
        // blur and dim only change in steps, so they rarely trigger a re-raster
        const blur = a > 0.6 ? (a > 1.05 ? "blur(3px)" : "blur(1.5px)") : "none";
        const dim = (Math.round(Math.min(0.82, a * 0.75 + (t === i ? 0 : 0.18)) * 20) / 20).toFixed(2);
        let s0 = states.get(el);
        if (!s0) { s0 = { blur: "", dim: "" }; states.set(el, s0); }
        if (s0.blur !== blur) { el.style.filter = blur; s0.blur = blur; }
        if (s0.dim !== dim) { el.style.opacity = (1 - +dim * 0.85).toFixed(2); s0.dim = dim; }
      }
    });
  });

  // centre frame tilts toward the pointer
  useEffect(() => {
    const frame = frameRef.current, tilt = tiltRef.current;
    if (!frame || !tilt || !canHover()) return;
    gsap.set(tilt, { transformPerspective: 1200 });
    const rx = gsap.quickTo(tilt, "rotationX", { duration: 0.8, ease: "power3" });
    const ry = gsap.quickTo(tilt, "rotationY", { duration: 0.8, ease: "power3" });
    const move = (e: PointerEvent) => {
      const r = frame.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      ry((x - 0.5) * 8);
      rx(-(y - 0.5) * 6);
      frame.style.setProperty("--gx", `${(x * 100).toFixed(1)}%`);
      frame.style.setProperty("--gy", `${(y * 100).toFixed(1)}%`);
    };
    const leave = () => { rx(0); ry(0); };
    frame.addEventListener("pointermove", move);
    frame.addEventListener("pointerleave", leave);
    return () => { frame.removeEventListener("pointermove", move); frame.removeEventListener("pointerleave", leave); };
  }, []);

  const jump = (i: number) => {
    const sec = secRef.current;
    if (!sec) return;
    const len = sec.offsetHeight - window.innerHeight;
    const y = sec.offsetTop + ((i + 0.5) / N) * len;
    scrollToY(y);
  };

  const rail = (k: number) => (
    <div className={`work__rail work__rail--${k ? "right" : "left"}`} aria-hidden="true">
      <div className="work__rail-inner" ref={el => { if (el) railRefs.current[k] = el; }}>
        {P.map((p, i) => (
          <button type="button" tabIndex={-1} className={`wtile${i === idx ? " is-active" : ""}`} key={i} onClick={() => jump(i)}>
            <Mock p={p} sm />
            <span className="wtile__no pixel">{pad(i + 1)}</span>
          </button>
        ))}
      </div>
    </div>
  );

  const p = P[idx];
  const live = p.url && !p.url.startsWith("#");
  return (
    <section className="work" id="work" ref={secRef}>
      <div className="work__stage">
        <div className="dots" />
        <PixelField spotlight={240} />
        {rail(0)}
        <div className="work__center">
          <div className="work__head">
            <h2 className="label"><Icon id="ast" className="ast ast--sm ast--spin" /> <span className="k">(03)</span> Selected work</h2>
            <p className="work__count pixel"><b key={idx} className="flipin">{pad(idx + 1)}</b><span>/{pad(N)}</span></p>
          </div>
          <div className="work__ticks">{P.map((_, i) => <button type="button" key={i} className={i === idx ? "is-on" : i < idx ? "is-past" : ""} onClick={() => jump(i)} aria-label={`Project ${i + 1}: ${P[i].title}`} />)}</div>

          <a className="work__frame" href={p.url} ref={frameRef} target={live ? "_blank" : undefined} rel={live ? "noopener" : undefined} aria-label={`View ${p.title}`}>
            <div className="work__tilt" ref={tiltRef}>
              <div className="work__shots">
                {P.map((x, i) => (
                  <div key={i} className={`wshot${i === idx ? " is-on" : i === prevIdx ? " was-on" : ""}`}>
                    <Mock p={x} />
                    {i === idx && videoOk && x.video && <ShotVideo src={x.video} poster={x.image} />}
                  </div>
                ))}
                <div className="work__glare" />
              </div>
              <span className="corner corner--tl" /><span className="corner corner--tr" /><span className="corner corner--bl" /><span className="corner corner--br" />
              <span className="work__view mono">{live ? "Visit live site" : "In development"} <Icon id="arrow" /></span>
            </div>
          </a>

          <div className="work__title" aria-live="polite">
            <div className="work__reel" style={{ transform: `translateY(calc(${-idx} * var(--reel-h)))` }}>
              {P.map((x, i) => <span key={i} className={i === idx ? "is-on" : ""}>{x.title}</span>)}
            </div>
          </div>
          <p className="work__desc" key={`d${idx}`}>{p.headline}</p>
          <p className="work__meta mono" key={`m${idx}`}><span>{p.tags}</span><span className="work__dot" /><span>{p.year}</span></p>
        </div>
        {rail(1)}
      </div>
    </section>
  );
}
