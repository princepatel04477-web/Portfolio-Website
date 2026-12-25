"use client";

import { useEffect, useRef, useState } from "react";
import { site } from "@/content/site";
import { mountRocket, type RocketHandle } from "@/lib/rocket";
import type { RocketState } from "@/lib/rocketScene";
import { absTop, useScrollFrame } from "@/lib/scroll";
import { clamp, pad, prefersReducedMotion } from "@/lib/utils";
import { Btn } from "./fx";
import { Icon } from "./icons";
import { Collage } from "./Photo";

const CHECKS = [0.16, 0.37, 0.6, 0.82], LIFT = 0.82, SECONDS = 10;
const smooth = (a: number, b: number, v: number) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };

function phase(t: number) {
  const s = site.process.map(p => p.status);
  if (t < CHECKS[0]) return "Standing by · Mechanism open";
  if (t < CHECKS[1]) return s[0];
  if (t < CHECKS[2]) return s[1];
  if (t < 0.69) return s[2];
  if (t < LIFT) return "Engine ignition · Ready for launch";
  return t < 0.995 ? s[3] : "Launched · Support on board";
}

/** Process as a launch: four checks turn to Go while the rocket folds its legs, ignites and leaves. */
export function Process() {
  const steps = site.process;
  const secRef = useRef<HTMLElement>(null);
  const towerRef = useRef<HTMLDivElement>(null);
  const padRef = useRef<HTMLDivElement>(null);
  const handle = useRef<RocketHandle | null>(null);
  const clock = useRef<HTMLSpanElement>(null);
  const alt = useRef<HTMLSpanElement>(null);
  const bar = useRef<HTMLSpanElement>(null);
  const geo = useRef({ top: 0, h: 1 });
  const rocket = useRef<RocketState>({ open: 1, ignition: 0, lift: 0 });
  const [go, setGo] = useState(0);
  const [status, setStatus] = useState(phase(0));
  const [flags, setFlags] = useState("");

  useScrollFrame(f => {
    const sec = secRef.current!;
    if (f.resized) geo.current = { top: absTop(sec), h: sec.offsetHeight };
    const { top, h } = geo.current;
    if (f.y + f.H < top || f.y > top + h) return;
    const still = prefersReducedMotion(), nav = 74, t = still ? 1 : clamp((f.y - top + nav) / (h - f.H + nav));
    const lift = smooth(LIFT, 1, t);
    rocket.current = still ? { open: 0, ignition: 0, lift: 0 } : { open: 1 - smooth(0.08, 0.66, t), ignition: smooth(0.69, 0.8, t), lift };
    handle.current?.state(rocket.current);
    const s = t < LIFT ? Math.ceil(((LIFT - t) / LIFT) * SECONDS) : Math.floor(((t - LIFT) / (1 - LIFT)) * SECONDS);
    clock.current!.textContent = `T${t < LIFT ? "−" : "+"}00:${pad(Math.min(SECONDS, s))}`;
    alt.current!.textContent = pad(Math.round(lift * 100), 3);
    bar.current!.style.transform = `scaleX(${t.toFixed(4)})`;
    setGo(CHECKS.filter(c => t >= c).length);
    setStatus(phase(t));
    setFlags(t >= 0.995 ? "is-run is-done" : t > 0 ? "is-run" : "");
  });

  useEffect(() => {
    const box = towerRef.current!, h = mountRocket(padRef.current!, prefersReducedMotion());
    handle.current = h;
    h.state(rocket.current);
    const io = new IntersectionObserver(([e]) => { h.run(e.isIntersecting); });
    const ro = new ResizeObserver(() => { h.size(box.clientWidth, box.clientHeight); });
    io.observe(box); ro.observe(box);
    return () => { handle.current = null; io.disconnect(); ro.disconnect(); h.dispose(); };
  }, []);

  return (
    <section className={`process ${flags}`} id="process" ref={secRef} data-scene>
      <div className="process__stage container">
        <header className="process__head label">
          <h2 className="label" data-rv="label"><b>(05)</b> Process <Icon id="ast" className="ast" /> Launch sequence</h2>
          <p className="muted process__clock" data-rv="label">Mission control · Worldwide <span className="pixel" ref={clock}>T−00:10</span></p>
          <p className="process__status" data-rv="label" role="status"><i />{status}</p>
        </header>
        <div className="process__grid">
          <div className="ops" data-rv="mediaFlat" data-step="2">
            <span className="cap10 ops__l">Flight director</span><span className="cap10 ops__r">Ch. 06</span>
            <p className="ops__go" aria-hidden="true">Go</p>
            <Collage plate="plate-torn" className="ops__fig" />
            <div className="ops__name"><p className="cap10">{site.firstName[0]}. {site.lastName}</p><p className="serif">“{site.processQuote}”</p></div>
          </div>
          <div className="ctrl">
            <div className="ctrl__sum">
              <p className="ctrl__t pixel" data-rv="heading" data-step="1"><span>T−</span>{pad(steps.length - go)}</p>
              <h3 data-rv="heading" data-step="1">Four checks.<br />Then <em>liftoff.</em></h3>
            </div>
            <ol className="ctrl__list">
              {steps.map((s, i) => (
                <li key={s.name} className={`check${i < go ? " is-go" : i === go ? " is-current" : ""}`} data-rv="item" data-step="3">
                  <i className="check__light" /><span className="check__t pixel">T−{pad(steps.length - i)}</span>
                  <h4>{s.name}</h4>
                  <span className="check__go"><span aria-hidden={i < go}>Wait</span><span aria-hidden={i >= go}>Go</span></span>
                  <p>{s.text}</p>
                </li>
              ))}
            </ol>
            <div className="ctrl__bar" data-rv="rule" data-step="2"><span ref={bar} /></div>
            <div className="ctrl__foot">
              <p className="cap10 muted" data-rv="label" data-step="4"><b>↓</b> Scroll to launch</p>
              <Btn href="#contact" label="Check availability" size="sm" />
            </div>
          </div>
          <div className="tower" ref={towerRef} data-rv="mediaFlat" data-step="2">
            <span className="tower__ruler" />
            <p className="cap10 tower__alt">Alt <span className="pixel" ref={alt}>000</span></p>
            <p className="tower__word" aria-hidden="true"><span>Launch</span></p>
            <div className="tower__pad" ref={padRef} aria-hidden="true" />
            <p className="cap10 tower__cap">Pad 06 · Worldwide</p>
            <p className="tower__liftoff"><span>Liftoff</span></p>
          </div>
        </div>
      </div>
    </section>
  );
}
