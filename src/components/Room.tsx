"use client";

/* eslint-disable @next/next/no-img-element */
import { useEffect, useRef } from "react";
import { fullName, site } from "@/content/site";
import { HeroScene } from "@/lib/heroScene";
import { absTop, useScrollFrame } from "@/lib/scroll";
import { canHover, clamp, prefersReducedMotion } from "@/lib/utils";
import { fitAll } from "./fit";

const Fit = ({ text, className = "" }: { text: string; className?: string }) => (
  <span className={`fit ${className}`} data-fit={text}><span>{text}</span></span>
);

/**
 * The hero is a box seen from its open side. Scrolling flies the camera to the back
 * wall (which holds the real nav, scaled down), then a ribbon of cards winds around the words.
 */
export function Room() {
  const roomRef = useRef<HTMLElement>(null);
  const sceneRef = useRef<HTMLDivElement>(null);
  const cubeRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const live = useRef({ y: 0, W: 1, H: 1, top: 0, zoom: 1, ring: 1, P: 1, depth: 1, s: 0.43, navH: 74, sized: false });
  const resizeScene = useRef<(() => void) | null>(null);
  const wake = useRef<(() => void) | null>(null);

  useScrollFrame(f => {
    const g = live.current, room = roomRef.current!;
    g.y = f.y;
    if (f.resized) {
      const { W, H } = f, ratio = W / H, still = prefersReducedMotion();
      g.W = W; g.H = H;
      g.zoom = H * (ratio < 1 && W <= 680 ? 0.79 : 1.06);
      g.ring = Math.max(1.9 * H, 1.2 * W);
      g.s = W <= 767 ? 0.44 : ratio <= 0.84 ? 0.53 : 0.43;
      g.P = Math.min(W, H) * 0.95;
      g.depth = g.P * (1 / g.s - 1);
      g.navH = document.getElementById("nav")?.offsetHeight ?? 74;
      room.style.height = still ? `${H}px` : `${Math.round(H + g.zoom + g.ring)}px`;
      g.top = absTop(room);
      const st = sceneRef.current!.style;
      st.perspective = `${g.P}px`;
      st.setProperty("--depth", `${g.depth}px`);
      st.setProperty("--u", `${Math.min(g.depth / 1133, H / 900)}px`);
      st.setProperty("--uc", `${Math.min(W / 1600, g.depth / 1133)}px`);
      g.sized = true;
      fitAll(sceneRef.current!);
      resizeScene.current?.();
    }
    wake.current?.();
  });

  useEffect(() => {
    const nav = document.getElementById("nav"), body = document.body, canvas = canvasRef.current!, scene = sceneRef.current!, cube = cubeRef.current!;
    const still = prefersReducedMotion(), hover = canHover();
    let hero: HeroScene | null = null;
    try { hero = new HeroScene(canvas, site.heroStack, site.ringCards, hover && !still); } catch { canvas.classList.add("is-off"); }
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    resizeScene.current = () => { const g = live.current; hero?.resize(g.W, g.H, dpr, g.navH); };
    if (live.current.sized) resizeScene.current();

    let alive = true, raf = 0, last = 0, o = -1, ring = 0, mx = 0, my = 0, tx = 0, ty = 0, parked = false, skip = false;
    if (hero && !still) {
      const start = () => { hero.load(() => alive).catch(() => { /* the hero works without the ribbon */ }); };
      if (document.readyState === "complete") start(); else window.addEventListener("load", start, { once: true });
    }

    const dockNav = (a: number, ox: number, oy: number) => {
      if (!nav) return;
      const docked = a < 0.9995;
      nav.style.transform = docked ? `translate(${(ox * (1 - a)).toFixed(2)}px, ${(oy * (1 - a)).toFixed(2)}px) scale(${a.toFixed(5)})` : "";
      body.classList.toggle("nav-docked", docked);
    };

    const loop = (now: number) => {
      raf = 0;
      const g = live.current;
      if (!g.sized) { raf = requestAnimationFrame(loop); return; }
      if (g.y > g.top + g.zoom + g.ring + g.H) {
        if (!parked) { parked = true; o = 1; ring = 1; dockNav(1, 0, 0); scene.style.visibility = "hidden"; }
        return; // off-screen: sleep until the next scroll frame
      }
      raf = requestAnimationFrame(loop);
      parked = false;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const to = still ? 1 : clamp((g.y - g.top) / g.zoom), tr = still ? 0 : clamp((g.y - g.top - g.zoom) / g.ring);
      o = o < 0 || Math.abs(to - o) < 0.0004 ? to : o + (to - o) * (1 - Math.exp(-dt / 0.12));
      ring += (tr - ring) * (1 - Math.exp(-dt / 0.11));
      if (Math.abs(tr - ring) < 0.0002) ring = tr;
      const k = 1 - Math.pow(1 - 0.085, dt * 60);
      mx += (tx - mx) * k; my += (ty - my) * k;

      const X = o * (0.88 + 0.12 * o), Q = clamp((o - 0.8) / 0.2);
      const a = g.s + (1 - g.s) * (X + (1 - X) * Q * Q);
      const ox = g.W * (0.5 + mx * 0.14), oy = g.H * (0.5 + my * 0.14);
      const open = a < 0.9995;
      scene.style.visibility = open ? "" : "hidden";
      if (open) {
        scene.style.perspectiveOrigin = `${ox.toFixed(1)}px ${oy.toFixed(1)}px`;
        cube.style.transform = `translateZ(${(g.depth - g.P * (1 / a - 1)).toFixed(2)}px)`;
      }
      dockNav(a, ox, oy);
      if (!hero || (!hover && !open && ring === tr && (skip = !skip))) return;
      hero.draw({ t: still ? 0.2 : now / 1000, dt, scale: open ? a : 1, origin: open ? [ox, oy] : [g.W / 2, g.H / 2], ring, mx, my });
    };
    wake.current = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(loop); } };
    wake.current();

    const onMove = (e: PointerEvent) => {
      const g = live.current;
      if (parked) return;
      tx = clamp(e.clientX / g.W) - 0.5; ty = clamp(e.clientY / g.H) - 0.5;
      const y = e.clientY - Math.min(0, g.top + g.zoom + g.ring - g.y);
      const a = o >= 1 ? 1 : g.s + (1 - g.s) * Math.max(0, o), cx = g.W / 2, cy = g.H / 2;
      hero?.dots.point(cx + (e.clientX - cx) / a, cy + (y - cy) / a);
    };
    const onLeave = () => { tx = 0; ty = 0; hero?.dots.leave(); };
    if (hover && !still) {
      window.addEventListener("pointermove", onMove, { passive: true });
      document.documentElement.addEventListener("pointerleave", onLeave);
    }
    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      resizeScene.current = wake.current = null;
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  const R = site.room;
  return (
    <section className="room" id="home" ref={roomRef}>
      <h1 className="sr-only">{fullName} — {site.role}, working worldwide</h1>
      <div className="room__stage" aria-hidden="true">
        <canvas className="room__canvas" ref={canvasRef} />
        <div className="room__scene" ref={sceneRef}>
          <div className="room__cube" ref={cubeRef}>
            <div className="wall wall--ceiling">
              <div className="tile">
                <span className="cap cap--l">{site.logoText}</span><span className="cap cap--r">{site.studio}</span>
                <div className="ceil__name"><Fit text={R.ceiling} /></div>
              </div>
              <div className="tile tile--accent">
                <span className="cap cap--l">What</span><span className="cap cap--r">{fullName}</span>
                <div className="ceil__what">{R.ceilingFar.map(t => <Fit key={t} text={t} />)}</div>
              </div>
            </div>
            <div className="wall wall--left">
              <div className="tile">
                <span className="cap cap--l">(01) {site.firstName}</span><span className="cap cap--r">Worldwide</span>
                <div className="left__words">{R.leftWall.map(t => <Fit key={t} text={t} />)}</div>
              </div>
            </div>
            <div className="wall wall--right">
              <div className="right__stack">
                {R.rightBadges.map((b, i) => (
                  <div className={`tile badge${i ? " tile--accent" : ""}`} key={b.kicker}>
                    <span className="cap badge__cap">{b.kicker}</span>
                    <div className="badge__lines">{b.lines.map(l => <Fit key={l} text={l} />)}</div>
                  </div>
                ))}
              </div>
              <div className="tile tile--paper poster">
                <span className="cap cap--l">{fullName}</span><span className="cap cap--r">Ch. 01</span>
                <img className="poster__me" src={site.images.print} alt="" draggable={false} />
                <div className="poster__words">{R.rightPoster.map((t, i) => <Fit key={i} text={t} className={i === 1 ? "is-hot" : ""} />)}</div>
              </div>
            </div>
            <div className="wall wall--floor">
              {R.floor.map((t, i) => <div className={`band band--${i}`} key={t}><Fit text={t.toUpperCase()} /></div>)}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
