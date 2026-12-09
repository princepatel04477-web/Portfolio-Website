"use client";

import { useEffect, useRef } from "react";
import { canHover, prefersReducedMotion } from "@/lib/utils";

/**
 * Dot-matrix canvas that reacts to the pointer:
 *  - spotlight: a soft, dithered halo of brighter dots that follows the cursor
 *  - trail: square pixels light up in the accent color and fade out
 * Works inside 3D-transformed parents (maps screen → local coordinates).
 */
export function PixelField({
  cell = 8,
  radius = 64,
  fade = 900,
  spotlight = 0,
  isActive,
  className = "",
}: { cell?: number; radius?: number; fade?: number; spotlight?: number; isActive?: () => boolean; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const activeRef = useRef(isActive);
  activeRef.current = isActive;

  useEffect(() => {
    const cv = ref.current;
    if (!cv || !canHover() || prefersReducedMotion()) return;
    const ctx = cv.getContext("2d");
    if (!ctx) return;

    // rendered at 1 CSS px per canvas px: the art is 8px squares, so it stays crisp
    // (image-rendering: pixelated) at a quarter of the fill cost on retina screens
    let w = 0, h = 0, cols = 0, rows = 0;
    const dpr = 1;
    let sprite: HTMLCanvasElement | null = null;
    let prevBox: [number, number, number, number] | null = null;
    let I = new Float32Array(0);
    const active = new Set<number>();
    let accent = "#670e10";
    let paper = "#e9ecf1";

    const size = () => {
      w = cv.offsetWidth; h = cv.offsetHeight;
      cv.width = Math.max(1, Math.round(w * dpr));
      cv.height = Math.max(1, Math.round(h * dpr));
      cols = Math.ceil(w / cell); rows = Math.ceil(h / cell);
      I = new Float32Array(cols * rows);
      active.clear();
      const cs = getComputedStyle(cv);
      accent = cs.getPropertyValue("--accent").trim() || accent;
      paper = cs.getPropertyValue("--paper").trim() || paper;
      sprite = spotlight ? makeSprite() : null;
      prevBox = null;
    };

    // spotlight halo pre-rendered once (one drawImage per frame instead of ~3000 rects)
    const makeSprite = () => {
      const R = spotlight, n = Math.ceil(R / cell) * 2 + 1, size = n * cell;
      const c = document.createElement("canvas");
      c.width = c.height = size;
      const g = c.getContext("2d")!;
      g.fillStyle = paper;
      const mid = size / 2;
      for (let ry = 0; ry < n; ry++) {
        for (let cx = 0; cx < n; cx++) {
          const x = cx * cell + cell / 2, y = ry * cell + cell / 2;
          const d = Math.hypot(x - mid, y - mid) / R;
          if (d >= 1) continue;
          const bayer = ((cx & 1) * 2 + (ry & 1) * 3 + ((cx >> 1) & 1)) / 6; // ordered dither toward the edge
          const v = (1 - d) * (1 - d);
          if (v < bayer * 0.35) continue;
          const sz = Math.max(1, Math.round((cell - 3) * (0.35 + v * 0.65)));
          g.globalAlpha = 0.05 + v * 0.22;
          g.fillRect(Math.round(x - sz / 2), Math.round(y - sz / 2), sz, sz);
        }
      }
      return c;
    };
    const ro = new ResizeObserver(size);
    ro.observe(cv);
    size();

    // pointer → local canvas coordinates (handles scale from 3D transforms)
    const local = (cx: number, cy: number) => {
      const r = cv.getBoundingClientRect();
      if (!r.width || !r.height) return null;
      return { x: ((cx - r.left) / r.width) * w, y: ((cy - r.top) / r.height) * h, k: w / r.width };
    };

    const stamp = (x: number, y: number, rad: number) => {
      const c0 = Math.max(0, Math.floor((x - rad) / cell)), c1 = Math.min(cols - 1, Math.floor((x + rad) / cell));
      const r0 = Math.max(0, Math.floor((y - rad) / cell)), r1 = Math.min(rows - 1, Math.floor((y + rad) / cell));
      for (let ry = r0; ry <= r1; ry++) {
        for (let cx = c0; cx <= c1; cx++) {
          const d = Math.hypot(cx * cell + cell / 2 - x, ry * cell + cell / 2 - y);
          if (d >= rad) continue;
          let v = 1 - d / rad;
          v = v > 0.55 ? 1 : v * (0.6 + Math.random() * 0.9); // solid core, broken edge
          if (v < 0.12) continue;
          const i = ry * cols + cx;
          if (v > I[i]) { I[i] = Math.min(1, v); active.add(i); }
        }
      }
    };

    // spotlight follows the pointer with easing
    const spot = { x: -9999, y: -9999, tx: -9999, ty: -9999, a: 0, ta: 0 };
    let px = -1, py = -1, running = false, raf = 0, last = 0;

    const LEVELS = 8;
    const buckets: number[][] = Array.from({ length: LEVELS }, () => []);

    const draw = (t: number) => {
      const dt = last ? Math.min(64, t - last) : 16;
      last = t;

      spot.x += (spot.tx - spot.x) * 0.12;
      spot.y += (spot.ty - spot.y) * 0.12;
      spot.a += (spot.ta - spot.a) * 0.08;

      // pass 1: fade trail cells, bucket them by brightness, find the dirty box
      let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
      for (const bkt of buckets) bkt.length = 0;
      const decay = dt / fade;
      for (const i of active) {
        const v = I[i] - decay;
        if (v <= 0.03) { I[i] = 0; active.delete(i); continue; }
        I[i] = v;
        buckets[Math.min(LEVELS - 1, (v * LEVELS) | 0)].push(i);
        const x = (i % cols) * cell, y = ((i / cols) | 0) * cell;
        if (x < x0) x0 = x; if (y < y0) y0 = y; if (x + cell > x1) x1 = x + cell; if (y + cell > y1) y1 = y + cell;
      }
      const showSpot = sprite && spot.a > 0.01;
      let sx = 0, sy = 0;
      if (showSpot) {
        const half = (sprite!.width / 2) | 0;
        sx = Math.round(spot.x / cell) * cell - half; // snapped to the dot grid
        sy = Math.round(spot.y / cell) * cell - half;
        x0 = Math.min(x0, sx); y0 = Math.min(y0, sy); x1 = Math.max(x1, sx + sprite!.width); y1 = Math.max(y1, sy + sprite!.height);
      }
      const box: [number, number, number, number] | null = x1 > x0 ? [x0, y0, x1, y1] : null;

      // clear only what changed (last frame's box + this frame's box)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      for (const r of [prevBox, box]) if (r) ctx.clearRect(r[0] - 1, r[1] - 1, r[2] - r[0] + 2, r[3] - r[1] + 2);
      prevBox = box;

      if (showSpot) { ctx.globalAlpha = spot.a; ctx.drawImage(sprite!, sx, sy); }

      // pass 2: one path per brightness level
      ctx.fillStyle = accent;
      for (let l = 0; l < LEVELS; l++) {
        const bkt = buckets[l];
        if (!bkt.length) continue;
        const v = (l + 0.5) / LEVELS;
        const sz = Math.max(1, Math.round((cell - 1.5) * Math.min(1, v * 1.35)));
        const off = (cell - sz) / 2;
        ctx.globalAlpha = Math.min(1, v * 1.25);
        ctx.beginPath();
        for (const i of bkt) ctx.rect((i % cols) * cell + off, ((i / cols) | 0) * cell + off, sz, sz);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      const spotBusy = spotlight && (spot.a > 0.01 || spot.ta > 0) && (Math.abs(spot.tx - spot.x) > 0.5 || Math.abs(spot.ty - spot.y) > 0.5 || Math.abs(spot.ta - spot.a) > 0.01);
      if (active.size || spotBusy) raf = requestAnimationFrame(draw);
      else { running = false; last = 0; }
    };
    const start = () => { if (!running) { running = true; raf = requestAnimationFrame(draw); } };

    // on-screen tracking without per-event layout reads
    let onScreen = false;
    const io = new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; }, { rootMargin: "60px" });
    io.observe(cv);

    // pointer events only record the position; work happens once per frame
    let ptrX = 0, ptrY = 0, pending = false, pumping = false, pumpRaf = 0;
    const consume = () => {
      pumping = false;
      if (!pending) return;
      pending = false;
      const ok = onScreen && (activeRef.current ? activeRef.current() : true);
      if (!ok) { px = -1; if (spot.ta) { spot.ta = 0; start(); } return; }
      const p = local(ptrX, ptrY);
      if (!p) return;
      const inside = p.x > -radius && p.y > -radius && p.x < w + radius && p.y < h + radius;
      if (!inside) { px = -1; spot.ta = 0; start(); return; }
      const rad = radius * Math.min(1.6, Math.max(1, p.k * 0.8)); // keep the trail visible when shrunk by perspective
      if (px >= 0) {
        const dx = p.x - px, dy = p.y - py;
        const steps = Math.max(1, Math.ceil(Math.hypot(dx, dy) / (cell * 1.5)));
        for (let s = 1; s <= steps; s++) stamp(px + (dx * s) / steps, py + (dy * s) / steps, rad);
      } else stamp(p.x, p.y, rad);
      px = p.x; py = p.y;
      if (spotlight) {
        if (spot.a < 0.02) { spot.x = p.x; spot.y = p.y; }
        spot.tx = p.x; spot.ty = p.y; spot.ta = 1;
      }
      start();
    };
    const onMove = (e: PointerEvent) => {
      ptrX = e.clientX; ptrY = e.clientY; pending = true;
      if (!onScreen) return;
      if (!pumping) { pumping = true; pumpRaf = requestAnimationFrame(consume); }
    };
    const onLeave = () => { px = -1; spot.ta = 0; start(); };
    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(raf);
      cancelAnimationFrame(pumpRaf);
      io.disconnect();
      ro.disconnect();
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
    };
  }, [cell, radius, fade, spotlight]);

  return <canvas ref={ref} className={`pixel-field ${className}`} aria-hidden="true" />;
}
