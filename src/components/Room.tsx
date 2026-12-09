"use client";

import { useEffect, useRef } from "react";
import { fullName, initials, site } from "@/content/site";
import { absTop, progressAt, useScrollFrame } from "@/lib/scroll";
import { canHover, clamp, ease, easeOut, lerp, prefersReducedMotion, small } from "@/lib/utils";
import { Icon } from "./icons";
import { NavBar } from "./Nav";
import { Photo } from "./Photo";
import { PixelField } from "./PixelField";

const ZOOM_END = 0.36;

function Stack() {
  return (
    <div className="stack">
      {site.heroStack.map((w, i) => {
        const num = /^\d+$/.test(w);
        return (
          <span className={`stack__ln${num ? " stack__ln--num" : ""}`} key={i} style={{ ["--i" as string]: i }}>
            <span className="stack__ghost">{w}</span>
            <span className="stack__main">{w}</span>
          </span>
        );
      })}
    </div>
  );
}

type Card = (typeof site.ringCards)[number];

/* eslint-disable @next/next/no-img-element */
function RingCard({ c }: { c: Card }) {
  const tone = c.tone ?? "ink";
  if (c.type === "work")
    return (
      <div className="rc rc--work">
        <img className="rc__shot" src={small(c.image)} decoding="async" alt="" loading="eager" draggable={false} />
        <span className="rc__chip">{c.kicker}</span>
        <div className="rc__bar"><span className="rc__bar-t">{c.title}</span><span className="rc__bar-s">{c.sub}</span></div>
      </div>
    );
  if (c.type === "photo")
    return (
      <div className={`rc rc--photo rc--${tone}`}>
        <div className="rc__portrait tex-scratch">
          <img src={small(c.image)} alt="" decoding="async" draggable={false} />
        </div>
        <div className="rc__text">
          <span className="rc__kicker">{c.kicker}</span>
          <span className="rc__title">{c.title}</span>
          <span className="rc__sub">{c.sub}</span>
        </div>
      </div>
    );
  if (c.type === "stat")
    return (
      <div className={`rc rc--stat rc--${tone} tex-scratch`}>
        <span className="rc__kicker">{c.kicker}</span>
        <span className="rc__big pixel">{c.big}</span>
        <span className="rc__title">{c.title}</span>
        <span className="rc__sub">{c.sub}</span>
      </div>
    );
  return (
    <div className={`rc rc--text rc--${tone} tex-scratch`}>
      <span className="rc__kicker">{c.kicker}</span>
      <span className="rc__title">{c.title}</span>
      <span className="rc__sub">{c.sub}</span>
      <span className="rc__mono">{initials}</span>
    </div>
  );
}

type Ghost = { g: HTMLElement; mw: number; gw: number; last: string; anim?: Animation };

const GHOST_LOOP = 5200;

export function Room() {
  const roomRef = useRef<HTMLElement>(null);
  const sceneRef = useRef<HTMLDivElement>(null);
  const camRef = useRef<HTMLDivElement>(null);
  const insideRef = useRef<HTMLDivElement>(null);
  const ringSceneRef = useRef<HTMLDivElement>(null);
  const moverRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const worldRef = useRef<HTMLDivElement>(null);
  const hintRef = useRef<HTMLDivElement>(null);
  const ghostsBack = useRef<Ghost[]>([]);
  const ghostsIn = useRef<Ghost[]>([]);
  const walls = useRef<HTMLElement[]>([]);
  const geo = useRef({ top: 0, h: 1 });
  const D = useRef(1300);
  const st = useRef({ p: 0, arrived: false, ringBase: 0, idle: true, parked: false, camZ: 0, mx: 0, my: 0, last: { cam: "", fade: "", mover: "" } });

  // camera = mouse-look tilt + scroll dolly, one composited transform
  const writeCam = () => {
    const S = st.current;
    const tf = `rotateX(${(-S.my * 4).toFixed(2)}deg) rotateY(${(S.mx * 5).toFixed(2)}deg) translateZ(${S.camZ.toFixed(1)}px)`;
    if (tf !== S.last.cam) { camRef.current!.style.transform = tf; S.last.cam = tf; }
  };

  const backActive = () => !st.current.arrived && st.current.p < 0.3;
  const insideActive = () => st.current.arrived;

  const measure = (W: number, H: number) => {
    const root = document.documentElement;
    const room = roomRef.current!;
    const P = Math.max(W, H) * 0.72;
    D.current = P * 1.3;
    root.style.setProperty("--P", `${P}px`);
    root.style.setProperty("--D", `${D.current}px`);
    if (prefersReducedMotion()) room.style.height = `${H}px`;
    geo.current = { top: absTop(room), h: room.offsetHeight };

    // echo words: measure each line; the idle loop is a Web Animation with exact pixel
    // keyframes so it runs on the compositor (no style recalc per frame)
    const n = site.heroStack.length;
    [...ghostsBack.current, ...ghostsIn.current].forEach(o => o.anim?.cancel());
    const grab = (stack: Element | null, loop: boolean) => stack ? [...stack.querySelectorAll<HTMLElement>(".stack__ln")].map((ln, k) => {
      const g = ln.querySelector<HTMLElement>(".stack__ghost")!;
      const m = ln.querySelector<HTMLElement>(".stack__main")!;
      const mw = m.offsetWidth, gw = g.offsetWidth;
      const x0 = mw + 6, x1 = -gw - 6;
      const o: Ghost = { g, mw, gw, last: "" };
      g.style.transform = `translateX(${x1}px)`;
      if (loop && !prefersReducedMotion()) {
        const tx = (x: number, sc = 1) => `translateX(${x.toFixed(1)}px) scaleX(${sc})`;
        o.anim = g.animate([
          { offset: 0, transform: tx(x1 + gw * 0.95, 0.05), opacity: 0, easing: "cubic-bezier(.2,.7,.1,1)" },
          { offset: 0.12, transform: tx(x1), opacity: 1, easing: "cubic-bezier(.65,0,.35,1)" },
          { offset: 0.55, transform: tx(x0), opacity: 1, easing: "cubic-bezier(.2,.7,.1,1)" },
          { offset: 0.72, transform: tx(x0, 0.05), opacity: 1 },
          { offset: 0.82, transform: tx(x0, 0.05), opacity: 0 },
          { offset: 1, transform: tx(x0, 0.05), opacity: 0 },
        ], { duration: GHOST_LOOP, iterations: Infinity, delay: -((n - k) * 0.032) * GHOST_LOOP });
        if (!st.current.idle) o.anim.pause();
      }
      return o;
    }) : [];
    ghostsBack.current = grab(room.querySelector(".wall--back .stack"), true);
    ghostsIn.current = grab(room.querySelector(".room__inside .stack"), false);
    walls.current = [...room.querySelectorAll<HTMLElement>(".wall--left, .wall--right, .wall--floor, .wall--ceiling")];

    // ribbon of small cards with a thin gap between them
    const cards = Math.max(site.ringCards.length, 3);
    const cw = W < 760 ? W * 0.46 : clamp(W * 0.21, 210, 380);
    const gap = Math.max(6, cw * 0.035);
    const radius = (cw + gap) / (2 * Math.tan(Math.PI / cards));
    const scene = ringSceneRef.current!;
    scene.style.setProperty("--cw", `${cw}px`);
    scene.style.setProperty("--ch", `${cw * 0.64}px`);
    ringRef.current!.querySelectorAll<HTMLElement>(".ring__card").forEach((c, i) => {
      c.style.transform = `rotateY(${(i * 360) / cards}deg) translateZ(${radius}px)`;
    });
  };

  /* Echo words, scroll-driven: sweep right → left, then collapse into a bar.
     (Before scrolling they loop with a CSS animation, no JS per frame.) */
  const sweepGhosts = (list: Ghost[], p: number) => {
    const g = clamp((p - 0.04) / 0.8);
    for (const o of list) {
      const x0 = o.mw + 6, x1 = -o.gw - 6;
      let tf: string;
      if (g < 0.6) tf = `translateX(${lerp(x0, x1, ease(g / 0.6)).toFixed(1)}px)`;
      else {
        const s = lerp(1, 0.05, easeOut((g - 0.6) / 0.4));
        tf = `translateX(${(x1 + o.gw * (1 - s)).toFixed(1)}px) scaleX(${s.toFixed(3)})`; // collapse toward the word
      }
      if (tf !== o.last) { o.g.style.transform = tf; o.last = tf; }
    }
  };

  useScrollFrame(f => {
    const room = roomRef.current!, cam = camRef.current!, inside = insideRef.current!;
    if (f.resized) measure(f.W, f.H);
    const body = document.body;
    const S = st.current;
    if (prefersReducedMotion()) { body.classList.add("nav-live"); return; }

    const { top, h } = geo.current;
    if (f.y > top + h) {
      // hero is off-screen: park it in its final state once
      if (!S.parked) {
        S.parked = true; S.arrived = false;
        body.classList.add("nav-live");
        inside.classList.add("is-on");
        cam.style.visibility = "hidden";
      }
      return;
    }
    S.parked = false;
    const p = progressAt(f.y, top, h, f.H);
    S.p = p;

    // idle CSS loop only at the very top; scrolling hands the echo words to JS
    const idle = p < 0.002;
    if (idle !== S.idle) {
      S.idle = idle;
      ghostsBack.current.forEach(o => {
        if (!o.anim) return;
        if (idle) { o.anim.play(); o.last = ""; } else o.anim.pause();
      });
      if (!idle) ghostsBack.current.forEach(o => o.anim?.cancel());
    }

    const z = ease(clamp(p / ZOOM_END));
    const arrived = p >= ZOOM_END - 0.0005;
    S.camZ = arrived ? D.current : z * D.current;
    writeCam();
    const fade = (1 - clamp((z - 0.84) / 0.15)).toFixed(3);
    if (fade !== S.last.fade) { walls.current.forEach(w => { w.style.opacity = fade; }); S.last.fade = fade; }
    cam.style.visibility = arrived ? "hidden" : "";
    inside.classList.toggle("is-on", arrived);
    body.classList.toggle("nav-live", arrived);
    hintRef.current!.style.opacity = p < 0.015 ? "1" : "0";

    if (!idle) sweepGhosts(arrived ? ghostsIn.current : ghostsBack.current, p);

    // ring sweeps bottom-left → centre → top-right
    const rp = clamp((p - ZOOM_END) / (1 - ZOOM_END));
    const s = rp < 0.5 ? 0.5 - Math.pow((0.5 - rp) * 2, 1.7) / 2 : 0.5 + Math.pow((rp - 0.5) * 2, 1.7) / 2;
    const mover = `translate3d(${lerp(-0.46 * f.W, 0.44 * f.W, s).toFixed(1)}px, ${lerp(0.62 * f.H, -0.5 * f.H, s).toFixed(1)}px, 0) rotateZ(-10deg) rotateX(-9deg)`;
    if (mover !== S.last.mover) { moverRef.current!.style.transform = mover; S.last.mover = mover; }
    S.ringBase = rp * 420;
    S.arrived = arrived;
  });

  /* Per-frame loop while the hero is on screen: mouse-look parallax and ring spin. */
  useEffect(() => {
    const room = roomRef.current!;
    const reduce = prefersReducedMotion();
    const hover = canHover();
    const m = { x: 0, y: 0, tx: 0, ty: 0 };
    let raf = 0, visible = true, last = 0, drift = 0, lastWorld = "";

    const onMove = (e: PointerEvent) => {
      m.tx = e.clientX / window.innerWidth - 0.5;
      m.ty = e.clientY / window.innerHeight - 0.5;
    };
    const onLeave = () => { m.tx = 0; m.ty = 0; };
    if (hover) {
      window.addEventListener("pointermove", onMove, { passive: true });
      document.addEventListener("pointerleave", onLeave);
    }

    const loop = (t: number) => {
      const dt = last ? Math.min(64, t - last) : 16;
      last = t;
      if (visible && !reduce) {
        const { arrived, ringBase } = st.current;
        if (hover) {
          m.x += (m.tx - m.x) * 0.06;
          m.y += (m.ty - m.y) * 0.06;
          const S = st.current;
          S.mx = m.x; S.my = m.y;
          if (!arrived) writeCam();
          else {
            const world = `rotateX(${(-m.y * 5).toFixed(2)}deg) rotateY(${(m.x * 7).toFixed(2)}deg)`;
            if (world !== lastWorld) { worldRef.current!.style.transform = world; lastWorld = world; }
          }
        }
        if (arrived) {
          drift += dt * 0.009;
          ringRef.current!.style.transform = `rotateY(${-(ringBase + drift).toFixed(2)}deg) rotateX(${(m.y * -6).toFixed(2)}deg)`;
        }
      }
      raf = requestAnimationFrame(loop);
    };
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; }, { rootMargin: "50px" });
    io.observe(room.querySelector(".room__stage")!);
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  const R = site.room;
  return (
    <section className="room" id="home" ref={roomRef}>
      <h1 className="sr-only">{fullName} — {site.role}, working worldwide</h1>
      <div className="room__stage">
        <div className="room__scene" ref={sceneRef}>
          <div className="room__camera" ref={camRef}>
            <div className="wall wall--back">
              <div className="dots" />
              <PixelField cell={8} radius={46} spotlight={230} isActive={backActive} />
              <div className="back__nav"><NavBar clone /></div>
              <div className="stack-wrap" aria-hidden="true"><Stack /></div>
            </div>

            <div className="wall wall--ceiling" aria-hidden="true">
              <div className="ceil__near">
                <span className="wall-tag wall-tag--tl">{site.logoText}</span>
                <span className="wall-tag wall-tag--tr">{site.studio}</span>
                <div className="ceil__name">{R.ceiling}</div>
              </div>
              <div className="ceil__far tex-scratch">
                <span className="wall-tag wall-tag--tl ink">Vol. 1</span>
                <span className="wall-tag wall-tag--tr ink">{fullName.toUpperCase()}</span>
                <div className="ceil__far-text">{R.ceilingFar}</div>
              </div>
            </div>

            <div className="wall wall--floor" aria-hidden="true">
              {R.floor.map((t, i) => <div className={`floor__band${i === 0 ? " tex-scratch" : ""}`} key={i}><span>{t}</span></div>)}
            </div>

            <div className="wall wall--left" aria-hidden="true">
              <span className="wall-tag wall-tag--rot">(01) {site.logoText}</span>
              <span className="wall-tag wall-tag--rot2">Worldwide</span>
              <div className="left__words">{R.leftWall.map(t => <span key={t}>{t}</span>)}</div>
            </div>

            <div className="wall wall--right" aria-hidden="true">
              {R.rightBadges.map((b, i) => (
                <div className={`right__panel ${i ? "right__panel--accent tex-scratch" : "right__panel--ink"}`} key={i}>
                  <span className="right__kicker">{b.kicker}</span>
                  <span className="right__title">{b.title.split(" ").map((w, k) => <span key={k}>{w}</span>)}</span>
                </div>
              ))}
              <div className="right__poster tex-paper">
                <span className="wall-tag wall-tag--tl ink">{fullName.toUpperCase()}</span>
                <span className="wall-tag wall-tag--tr ink">Ch. 01</span>
                <div className="right__words">{R.rightPoster.map((t, i) => <span key={i}>{t}</span>)}</div>
                <div className="right__photo"><Photo src={site.images.hero} /></div>
              </div>
            </div>
          </div>
        </div>

        <div className="room__inside" ref={insideRef} aria-hidden="true">
          <div className="dots" />
          <PixelField cell={8} radius={64} spotlight={260} isActive={insideActive} />
          <div className="ring-scene" ref={ringSceneRef}>
            <div className="ring-world" ref={worldRef}>
              <div className="stack-wrap"><Stack /></div>
              <div className="ring-mover" ref={moverRef}>
                <div className="ring" ref={ringRef}>
                  {site.ringCards.map((c, i) => (
                    <div className="ring__card" key={i}>
                      <div className="ring__face"><RingCard c={c} /></div>
                      <div className="ring__face ring__face--back" />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="room__hint mono" ref={hintRef}>Scroll to enter <Icon id="down" /></div>
      </div>
    </section>
  );
}
