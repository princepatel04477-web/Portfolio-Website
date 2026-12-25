"use client";

import { useEffect, useRef, useState } from "react";
import { menu, sections, site } from "@/content/site";
import { absTop, lockScroll, useScrollFrame } from "@/lib/scroll";
import { clamp, pad } from "@/lib/utils";
import { Icon } from "./icons";

const NAV_LINE = 74;

export function Nav() {
  const [open, setOpen] = useState(false);
  const [idx, setIdx] = useState(0);
  const cur = useRef(0);
  const fill = useRef<HTMLDivElement>(null);
  const pct = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const geo = useRef({ tops: [] as number[], max: 0 });
  const last = useRef("");

  useScrollFrame(f => {
    if (f.resized) {
      geo.current.tops = sections.map(s => { const el = document.getElementById(s.id); return el ? absTop(el) : 0; });
      geo.current.max = document.documentElement.scrollHeight - f.H;
    }
    const { tops, max } = geo.current;
    const p = max > 0 ? clamp(f.y / max) : 0;
    fill.current!.style.transform = `scaleX(${p.toFixed(4)})`;
    const text = `${pad(Math.round(p * 100), 3)}%`;
    if (text !== last.current) { pct.current!.textContent = text; last.current = text; }
    let i = 0;
    tops.forEach((top, k) => { if (top - f.y <= f.H * 0.5) i = k; });
    if (max > 0 && f.y >= max - 4) i = sections.length - 1;
    if (i !== cur.current) { cur.current = i; setIdx(i); }
  });

  useEffect(() => {
    document.body.classList.toggle("menu-open", open);
    lockScroll(open);
    const el = menuRef.current;
    if (el) el.inert = !open;
    if (!open) return;
    const id = setTimeout(() => el?.querySelector<HTMLElement>("a")?.focus({ preventScroll: true }), 350);
    return () => clearTimeout(id);
  }, [open]);

  useEffect(() => {
    const close = () => setOpen(false);
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    window.addEventListener("menu:close", close);
    document.addEventListener("keydown", onKey);
    return () => { window.removeEventListener("menu:close", close); document.removeEventListener("keydown", onKey); };
  }, []);

  return (
    <>
      <header className="nav" id="nav" data-height={NAV_LINE}>
        <div className="nav__bar">
          <div className="nav__start">
            <a className="nav__logo" href="#home" aria-label={`${site.firstName} ${site.lastName}, home`}><span>{site.logoText}</span></a>
            <div className="nav__meta"><div>{site.studio}</div><div className="muted">{site.tagline}</div></div>
          </div>
          <div className="nav__now">
            <div className="nav__index pixel" key={`i${idx}`}>{pad(idx + 1)}</div>
            <div className="nav__count">/ {pad(sections.length)}</div>
            <div className="nav__section"><div className="nav__section-name" key={`n${idx}`}>{sections[idx].name}</div></div>
          </div>
          <div className="nav__end">
            <a className="nav__cta" href={site.bookingUrl} data-call>Book a call</a>
            <div className="nav__percent pixel" ref={pct}>000%</div>
            <button className="nav__burger" type="button" aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} aria-controls="menu" onClick={() => setOpen(o => !o)}>
              <span /><span />
            </button>
          </div>
        </div>
        <div className="nav__ruler"><div className="nav__fill" ref={fill} /><div className="nav__ticks" /></div>
      </header>
      <div className="menu" id="menu" ref={menuRef} aria-hidden={!open} data-lenis-prevent>
        <ol className="menu__list">
          {menu.map((m, i) => (
            <li key={m.id} style={{ ["--i" as string]: i }}>
              <a className="menu__link" href={`#${m.id}`}>
                <span className="menu__i">{pad(i + 1)}</span>
                <span className="menu__word"><span>{m.name}</span></span>
                <span className="menu__meta">{m.meta}</span>
                <Icon id="right" className="menu__arrow" />
              </a>
            </li>
          ))}
        </ol>
        <div className="menu__foot">
          <p className="label"><span className="live-dot" />Available for projects · Let’s talk</p>
          <a className="menu__cta serif" href={site.bookingUrl} data-call>Book a call</a>
          <ul className="menu__socials label">{site.socials.map(s => <li key={s.label}><a href={s.url} target="_blank" rel="noopener">{s.label}</a></li>)}</ul>
        </div>
      </div>
    </>
  );
}
