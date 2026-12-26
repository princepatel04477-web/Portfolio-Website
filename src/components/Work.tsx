"use client";

/* eslint-disable @next/next/no-img-element */
import gsap from "gsap";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { site } from "@/content/site";
import { RailScene } from "@/lib/railScene";
import { absTop, progressAt, scrollToY, useScrollFrame } from "@/lib/scroll";
import { canHover, clamp, pad, prefersReducedMotion, small } from "@/lib/utils";
import { Icon } from "./icons";
import { textWidth } from "./fit";

type Project = { title: string; owner?: string; headline: string; features?: string[]; tags: string; year: number; url: string; image: string; video: string; colors: string[] };

const PER_PROJECT = 172;

/** Scroll recording of a live site (scripts/record.mjs); fades in over the screenshot once it plays. */
function ShotVideo({ src, poster }: { src: string; poster: string }) {
  const [on, setOn] = useState(false);
  return <video className={on ? "is-on" : ""} src={src} poster={poster} muted loop playsInline autoPlay preload="auto" aria-hidden="true" onPlaying={() => setOn(true)} />;
}

/** Selected work: scroll picks the project, the frame wipes to it, the drum of tiles turns with it. */
export function Work() {
  const P: Project[] = site.projects, N = P.length;
  const [idx, setIdx] = useState(0);
  const [video, setVideo] = useState(-1);
  const [near, setNear] = useState(false);
  const secRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const shots = useRef<(HTMLDivElement | null)[]>([]);
  const titleRef = useRef<HTMLDivElement>(null);
  const live = useRef({ top: 0, h: 1, W: 1, H: 1, at: 0, y: 0, idx: 0, sized: false });
  const shown = useRef(0);
  const resizeScene = useRef<(() => void) | null>(null);

  useScrollFrame(f => {
    const g = live.current, sec = secRef.current!;
    if (f.resized) {
      sec.style.height = `${f.H + N * PER_PROJECT}px`;
      Object.assign(g, { top: absTop(sec), h: sec.offsetHeight, W: f.W, H: f.H, sized: true });
      resizeScene.current?.();
    }
    g.y = f.y;
    if (f.y + f.H < g.top || f.y > g.top + g.h) return;
    g.at = clamp(progressAt(f.y, g.top, g.h, f.H) * N - 0.5, 0, N - 1);
    const i = Math.round(g.at);
    if (i !== g.idx) { g.idx = i; setIdx(i); }
  });

  // frame wipe + title roll
  useLayoutEffect(() => {
    const from = shown.current, title = titleRef.current!;
    const box = title.clientWidth, name = P[idx].title.toUpperCase(), max = parseFloat(getComputedStyle(title).getPropertyValue("--max"));
    const row = document.createElement("span");
    row.className = "work__name";
    row.style.fontSize = `${Math.min(max, box / textWidth(name)).toFixed(1)}px`;
    [...name].forEach(c => { const s = document.createElement("span"); s.textContent = c === " " ? "\u00a0" : c; row.append(s); });
    const old = [...title.children] as HTMLElement[];
    title.append(row);
    const still = prefersReducedMotion();
    if (from === idx || still) {
      old.forEach(o => o.remove());
      shots.current.forEach((s, i) => { if (s) s.style.visibility = i === idx ? "visible" : "hidden"; });
      shown.current = idx;
      if (still) return;
    } else {
      const next = shots.current[idx]!, prev = shots.current[from]!, down = idx > from;
      shots.current.forEach((s, i) => { if (s && i !== idx && i !== from) gsap.set(s, { visibility: "hidden", zIndex: 0 }); });
      gsap.killTweensOf([next, prev, next.firstElementChild]);
      gsap.set(prev, { visibility: "visible", zIndex: 1, clipPath: "inset(0% 0% 0% 0%)" });
      gsap.set(next, { visibility: "visible", zIndex: 2 });
      gsap.fromTo(next, { clipPath: down ? "inset(100% 0% 0% 0%)" : "inset(0% 0% 100% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.75, ease: "power3.out", onComplete: () => { gsap.set(prev, { visibility: "hidden" }); } });
      gsap.fromTo(next.firstElementChild, { scale: 1.12 }, { scale: 1, duration: 0.75, ease: "power3.out" });
      old.forEach(o => { gsap.killTweensOf(o.children); gsap.to(o.children, { yPercent: -105, duration: 0.36, ease: "power2.inOut", stagger: { amount: 0.1 }, onComplete: () => o.remove() }); });
      gsap.fromTo(row.children, { yPercent: 105 }, { yPercent: 0, duration: 0.6, ease: "power3.out", stagger: { amount: 0.2 }, delay: 0.18 });
      shown.current = idx;
    }
    const id = setTimeout(() => setVideo(idx), 260);
    return () => clearTimeout(id);
  }, [idx, P]);

  useEffect(() => {
    const refit = () => {
      const title = titleRef.current!, row = title.lastElementChild as HTMLElement | null;
      if (row) row.style.fontSize = `${Math.min(parseFloat(getComputedStyle(title).getPropertyValue("--max")), title.clientWidth / textWidth(P[live.current.idx].title.toUpperCase())).toFixed(1)}px`;
    };
    document.fonts.ready.then(refit);
    window.addEventListener("resize", refit);
    return () => window.removeEventListener("resize", refit);
  }, [P]);

  useEffect(() => {
    const cv = canvasRef.current!, stage = stageRef.current!, sec = secRef.current!, hover = canHover(), still = prefersReducedMotion();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let scene: RailScene | null = null, raf = 0, visible = false, last = 0, at = -1, hot = -1, alive = true, loaded = false, skip = false;
    try { scene = new RailScene(cv, P.map(p => small(p.image) ?? p.image), hover && !still); } catch { cv.classList.add("is-off"); }
    resizeScene.current = () => {
      const { W, H } = live.current;
      if (W < 768) {
        const w = Math.min(W * 0.46, 260);
        scene?.resize(W, H, dpr, { horizontal: true, tile: [w, w / 1.6], pitch: w * 1.13, radius: W * 0.62, axes: [[W / 2, H * 0.81]] });
      } else {
        const w = Math.min(W * 0.1545, 300), col = (W - 2 * Math.min(32, W * 0.0225)) / 4;
        scene?.resize(W, H, dpr, { horizontal: false, tile: [w, w / 1.6], pitch: (w / 1.6) * 1.2, radius: (H - 74) / 2, axes: [[W / 2 - 1.5 * col, H / 2], [W / 2 + 1.5 * col, H / 2]] });
      }
    };
    if (live.current.sized) resizeScene.current();
    const loop = (now: number) => {
      raf = 0;
      if (!visible || !scene) return;
      raf = requestAnimationFrame(loop);
      const g = live.current, dt = Math.min(0.05, (now - last) / 1000);
      const settled = Math.abs(g.at - at) < 0.002;
      if (!hover && settled && (skip = !skip)) return;
      last = now;
      at = at < 0 || still || settled ? g.at : at + (g.at - at) * (1 - Math.exp(-dt / 0.09));
      scene.draw(still ? 0 : now / 1000, dt, at, g.idx, hot);
    };
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible && !raf) { last = performance.now(); raf = requestAnimationFrame(loop); }
    });
    const pre = new IntersectionObserver(([e]) => {
      setNear(e.isIntersecting && !still);
      if (e.isIntersecting && !loaded && scene) { loaded = true; scene.load(() => alive).catch(() => { loaded = false; }); }
    }, { rootMargin: "120% 0px" });
    io.observe(sec);
    pre.observe(sec);
    const local = (e: PointerEvent | MouseEvent): [number, number] => { const g = live.current; return [e.clientX, e.clientY - (clamp(g.y, g.top, g.top + g.h - g.H) - g.y)]; };
    const move = (e: PointerEvent) => { const [x, y] = local(e); scene?.dots.point(x, y); hot = scene?.hit(x, y, at) ?? -1; stage.style.cursor = hot >= 0 ? "pointer" : ""; };
    const leave = () => { hot = -1; scene?.dots.leave(); };
    const click = (e: MouseEvent) => {
      if ((e.target as HTMLElement).closest("a, button")) return;
      const [x, y] = local(e), i = scene?.hit(x, y, at) ?? -1;
      if (i >= 0) jump(i);
    };
    if (hover) { stage.addEventListener("pointermove", move, { passive: true }); stage.addEventListener("pointerleave", leave); }
    stage.addEventListener("click", click);
    return () => {
      alive = false;
      cancelAnimationFrame(raf); io.disconnect(); pre.disconnect();
      resizeScene.current = null;
      stage.removeEventListener("pointermove", move); stage.removeEventListener("pointerleave", leave); stage.removeEventListener("click", click);
    };
  }, [P]);

  const jump = (i: number) => { const g = live.current; scrollToY(g.top + ((i + 0.5) / N) * (g.h - g.H)); };
  const p = P[idx], open = !p.url.startsWith("#");
  return (
    <section className="work" id="work" ref={secRef} data-scene="0.75">
      <div className="work__stage" ref={stageRef}>
        <canvas className="work__canvas" ref={canvasRef} aria-hidden="true" data-rv="fade" data-step="1" />
        <div className="work__center">
          <div className="work__head">
            <h2 className="label" data-rv="label"><Icon id="ast" className="ast" /><b>(03)</b> Selected work</h2>
            <p className="work__count pixel" data-rv="label"><b>{pad(idx + 1)}</b>/{pad(N)}</p>
          </div>
          <div className="work__ticks" data-rv="rule" data-step="1">
            {P.map((x, i) => <button type="button" key={x.title} className={i === idx ? "is-on" : ""} onClick={() => jump(i)} aria-label={`Show ${x.title}`} />)}
          </div>
          <a className="work__frame" data-rv="media" data-step="2" href={p.url} target={open ? "_blank" : undefined} rel={open ? "noopener" : undefined} aria-label={`${p.title}: ${p.headline}`}>
            {P.map((x, i) => (
              <div className="shot" key={x.title} ref={el => { shots.current[i] = el; }}>
                <div className="shot__in">
                  <img src={x.image} alt="" loading="lazy" decoding="async" draggable={false} />
                  {near && i === video && i === idx && x.video && <ShotVideo src={x.video} poster={x.image} />}
                </div>
              </div>
            ))}
            <span className="corners" aria-hidden="true"><i /><i /><i /><i /></span>
            <span className="work__tag label" aria-hidden="true">{open ? "Visit site" : "In development"} <Icon id="arrow" /></span>
          </a>
          <div data-rv="flat" data-step="2"><div className="work__title" ref={titleRef} aria-hidden="true" /></div>
          <div data-rv="text" data-step="3" aria-hidden="true">
            <div className={`work__about${p.features ? " has-features" : ""}`} key={p.title}>
              {p.owner && <p className="work__owner label"><span className="muted">Owner</span> {p.owner}</p>}
              <p className="serif">{p.headline}</p>
              {p.features && <ul className="label">{p.features.map(x => <li key={x}>{x}</li>)}</ul>}
            </div>
          </div>
          <p className="sr-only" aria-live="polite">{p.title}. {p.owner && `Owner: ${p.owner}. `}{p.headline} {p.features?.join(", ")} {p.tags}</p>
        </div>
      </div>
    </section>
  );
}
