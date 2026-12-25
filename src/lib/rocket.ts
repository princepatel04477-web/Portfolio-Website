import type { RocketMessage } from "./rocket.worker";
import type { RocketScene, RocketState } from "./rocketScene";

export type RocketHandle = { state(s: RocketState): void; size(w: number, h: number): void; run(on: boolean): void; dispose(): void };

/** Mounts the 3D rocket in `host`: in a worker where supported, on the main thread otherwise. */
export function mountRocket(host: HTMLElement, still: boolean): RocketHandle {
  const canvas = document.createElement("canvas"), dpr = window.devicePixelRatio || 1;
  host.append(canvas);
  const w = Math.max(1, host.clientWidth), h = Math.max(1, host.clientHeight);

  if ("transferControlToOffscreen" in canvas && typeof Worker !== "undefined") {
    const worker = new Worker(new URL("./rocket.worker.ts", import.meta.url), { type: "module" });
    const send = (m: RocketMessage, transfer: Transferable[] = []) => worker.postMessage(m, transfer);
    worker.onmessage = () => { canvas.classList.add("is-ready"); window.dispatchEvent(new Event("rocket:ready")); };
    const off = canvas.transferControlToOffscreen();
    send({ type: "init", canvas: off, w, h, dpr, still }, [off]);
    return {
      state: state => send({ type: "state", state }),
      size: (sw, sh) => { if (sw && sh) send({ type: "size", w: sw, h: sh }); },
      run: on => send({ type: "run", on }),
      dispose: () => { worker.terminate(); canvas.remove(); },
    };
  }

  let scene: RocketScene | null = null, now: RocketState = { open: 1, ignition: 0, lift: 0 }, on = false, raf = 0, alive = true, size: [number, number] = [w, h];
  const loop = (t: number) => { raf = 0; if (!on || !scene) return; scene.render(now, t / 1000, still); if (!still) raf = requestAnimationFrame(loop); };
  const kick = () => { if (on && scene && !raf) raf = requestAnimationFrame(loop); };
  import("./rocketScene").then(async m => {
    if (!alive) return;
    const s = new m.RocketScene(canvas, dpr);
    s.resize(...size);
    await s.warm();
    scene = s;
    canvas.classList.add("is-ready");
    kick();
  }).catch(() => { canvas.remove(); /* the poster still works without the rocket */ });
  return {
    state: s => { now = s; if (still) kick(); },
    size: (sw, sh) => { size = [sw, sh]; if (sw && sh) scene?.resize(sw, sh); kick(); },
    run: v => { on = v; kick(); },
    dispose: () => { alive = false; cancelAnimationFrame(raf); scene?.dispose(); canvas.remove(); },
  };
}
