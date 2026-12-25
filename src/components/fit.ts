import { getViewport } from "@/lib/scroll";

/* Stretches a line of display type to fill a box exactly, cap height to box height. */

const CAP = 0.859;   // Antonio cap height / em
const OFFSET = 0.0785; // gap between line box (set to cap height) and the caps
let ctx: CanvasRenderingContext2D | null = null;

export function textWidth(text: string, weight = 700) {
  ctx ??= document.createElement("canvas").getContext("2d");
  if (!ctx) return text.length * 45;
  ctx.font = `${weight} 100px ${getComputedStyle(document.body).getPropertyValue("--ff-display").split(",")[0]}`;
  return ctx.measureText(text).width / 100;
}

/** Fills every [data-fit] line inside `root`. Sizes are read first, then written. */
export function fitAll(root: HTMLElement) {
  if (!getViewport().W) return;
  const jobs = [...root.querySelectorAll<HTMLElement>("[data-fit]")].map(el => ({ el, w: el.offsetWidth, h: el.offsetHeight, k: textWidth(el.dataset.fit ?? "") }));
  for (const { el, w, h, k } of jobs) {
    const t = el.firstElementChild as HTMLElement, fs = h / CAP;
    t.style.fontSize = `${fs.toFixed(2)}px`;
    t.style.lineHeight = `${CAP}`;
    t.style.transform = `translateY(${(-OFFSET * fs).toFixed(2)}px) scaleX(${(w / (k * fs)).toFixed(4)})`;
  }
}
