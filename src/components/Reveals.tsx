"use client";

import gsap from "gsap";
import { useEffect, useRef } from "react";
import { absTop, requestFrame, useScrollFrame } from "@/lib/scroll";
import { prefersReducedMotion } from "@/lib/utils";

/* --------------------------------------------------------------------------
   One reveal language for the whole page.
   <x data-scene="0.78"> plays once its top passes 78% of the viewport.
   Parts inside carry data-rv="<role>" and data-step="<n>" (0.1s apart).
   -------------------------------------------------------------------------- */
type Role = { from: gsap.TweenVars; to: gsap.TweenVars; stagger: number | ((n: number) => gsap.StaggerVars) };
const MASK = "inset(130% -30% -30% -30%)", OPEN = "inset(-30% -30% -30% -30%)";

const ROLES: Record<string, Role> = {
  label: { from: { opacity: 0, y: 12 }, to: { opacity: 1, y: 0, duration: 0.6, ease: "power3.out" }, stagger: 0.05 },
  heading: { from: { clipPath: MASK, y: 28 }, to: { clipPath: OPEN, y: 0, duration: 0.95, ease: "expo.out" }, stagger: 0.08 },
  flat: { from: { clipPath: MASK }, to: { clipPath: OPEN, duration: 0.95, ease: "expo.out" }, stagger: 0.08 },
  rule: { from: { scaleX: 0, transformOrigin: "0 50%" }, to: { scaleX: 1, duration: 0.9, ease: "expo.inOut" }, stagger: 0.06 },
  ruleY: { from: { scaleY: 0, transformOrigin: "50% 0" }, to: { scaleY: 1, duration: 1.1, ease: "expo.inOut" }, stagger: 0.06 },
  text: { from: { opacity: 0, y: 18 }, to: { opacity: 1, y: 0, duration: 0.7, ease: "power3.out" }, stagger: 0.06 },
  item: { from: { opacity: 0, y: 18 }, to: { opacity: 1, y: 0, duration: 0.7, ease: "power3.out" }, stagger: n => ({ amount: Math.min(0.6, n * 0.07) }) },
  media: { from: { clipPath: MASK, y: 36 }, to: { clipPath: OPEN, y: 0, duration: 1.1, ease: "expo.out" }, stagger: 0.1 },
  mediaFlat: { from: { clipPath: MASK }, to: { clipPath: OPEN, duration: 1.1, ease: "expo.out" }, stagger: 0.1 },
  fade: { from: { opacity: 0 }, to: { opacity: 1, duration: 0.9, ease: "power2.out" }, stagger: 0 },
  cta: { from: { opacity: 0, y: 14 }, to: { opacity: 1, y: 0, duration: 0.6, ease: "power3.out" }, stagger: 0.06 },
};

type Scene = { el: HTMLElement; at: number; top: number; parts: HTMLElement[] };

function play(scene: Scene) {
  const tl = gsap.timeline();
  const groups = new Map<string, HTMLElement[]>();
  scene.parts.forEach(p => { const key = `${p.dataset.step ?? 0}|${p.dataset.rv}`; groups.set(key, [...(groups.get(key) ?? []), p]); });
  groups.forEach((els, key) => {
    const [step, name] = key.split("|"), r = ROLES[name];
    tl.to(els, { ...r.to, stagger: typeof r.stagger === "function" ? r.stagger(els.length) : r.stagger, clearProps: "transform,clipPath,opacity,willChange" }, Number(step) * 0.1);
  });
  scene.el.classList.add("is-seen");
}

export function Reveals() {
  const scenes = useRef<Scene[]>([]);
  useEffect(() => {
    const still = prefersReducedMotion();
    const ctx = gsap.context(() => {});
    const arm = () => ctx.add(() => {
      scenes.current = [...document.querySelectorAll<HTMLElement>("[data-scene]")].map(el => ({
        el, at: Number(el.dataset.scene) || 0.78, top: absTop(el),
        parts: [...el.querySelectorAll<HTMLElement>("[data-rv]")].filter(p => p.closest("[data-scene]") === el && ROLES[p.dataset.rv ?? ""]),
      }));
      if (still) { scenes.current.forEach(s => s.el.classList.add("is-seen")); scenes.current = []; return; }
      scenes.current.forEach(s => s.parts.forEach(p => gsap.set(p, ROLES[p.dataset.rv!].from)));
      requestFrame();
    });
    // hidden states are set right before the loader leaves, after its warm-up pass has drawn everything
    if (document.documentElement.classList.contains("is-loading")) window.addEventListener("site:loaded", arm, { once: true }); else arm();
    requestFrame();
    return () => { window.removeEventListener("site:loaded", arm); ctx.revert(); };
  }, []);

  useScrollFrame(f => {
    if (!scenes.current.length) return;
    if (f.resized) scenes.current.forEach(s => { s.top = absTop(s.el); });
    const end = f.y + f.H >= document.documentElement.scrollHeight - 4; // nothing may stay hidden at the bottom
    const due = scenes.current.filter(s => end || f.y + f.H * s.at >= s.top);
    if (!due.length) return;
    scenes.current = scenes.current.filter(s => !due.includes(s));
    due.forEach(play);
  });
  return null;
}
