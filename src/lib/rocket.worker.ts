import { RocketScene, type RocketState } from "./rocketScene";

/* Runs the rocket on its own thread, so building and drawing it never blocks scrolling. */
export type RocketMessage =
  | { type: "init"; canvas: OffscreenCanvas; w: number; h: number; dpr: number; still: boolean }
  | { type: "state"; state: RocketState }
  | { type: "size"; w: number; h: number }
  | { type: "run"; on: boolean };

let scene: RocketScene | null = null, state: RocketState = { open: 1, ignition: 0, lift: 0 };
let on = false, still = false, ready = false, raf = 0;

const loop = (t: number) => {
  raf = 0;
  if (!scene || !ready || !on) return;
  scene.render(state, t / 1000, still);
  if (!still) raf = requestAnimationFrame(loop);
};
const kick = () => { if (!raf && on && ready) raf = requestAnimationFrame(loop); };

self.onmessage = async (e: MessageEvent<RocketMessage>) => {
  const m = e.data;
  if (m.type === "init") {
    still = m.still;
    scene = new RocketScene(m.canvas, m.dpr);
    scene.resize(m.w, m.h);
    await scene.warm();
    ready = true;
    self.postMessage("ready");
  } else if (m.type === "state") state = m.state;
  else if (m.type === "size") scene?.resize(m.w, m.h);
  else on = m.on;
  kick();
};
