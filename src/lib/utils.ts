export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
export const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);
export const pad = (n: number | string, l = 2) => String(n).padStart(l, "0");

/** Deterministic pseudo-random generator (same output on server and client). */
export function seeded(seed: number) {
  let s = seed % 233280;
  return () => (s = (s * 9301 + 49297) % 233280) / 233280;
}

export const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Small (720px) variant of a project image, for thumbnails, rails and the hero ribbon. */
export const small = (src?: string) =>
  src ? src.replace(/^\/work\/([^/]+)\.(jpg|png|svg)$/, "/work/sm/$1.jpg").replace(/^\/me(-md)?\.jpg$/, "/me-sm.jpg") : src;

export const canHover = () => typeof window !== "undefined" && window.matchMedia("(hover: hover) and (pointer: fine)").matches;
