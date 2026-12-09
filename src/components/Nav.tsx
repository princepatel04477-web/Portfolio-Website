"use client";

import { useEffect, useRef, useState } from "react";
import { sections, site } from "@/content/site";
import { absTop, lockScroll, useScrollFrame } from "@/lib/scroll";
import { clamp, pad } from "@/lib/utils";
import { Icon } from "./icons";
import { Scramble, useMagnetic } from "./fx";

/** Nav markup. Rendered twice: the real fixed nav, and a clone on the hero's back wall. */
export function NavBar({ clone = false, open = false, onBurger }: { clone?: boolean; open?: boolean; onBurger?: () => void }) {
  const burger = useMagnetic<HTMLButtonElement>(0.25);
  const tab = clone ? -1 : undefined;
  return (
    <header className={`nav${clone ? " nav--clone" : ""}`} id={clone ? undefined : "nav"} aria-hidden={clone || undefined}>
      <div className="nav__bar">
        <div className="nav__start">
          <a className="nav__logo" href="#home" tabIndex={tab} aria-label="Home">
            <span className="nav__logo-mark">{site.firstName[0]}</span>
            <span className="nav__logo-word">{site.logoText}</span>
          </a>
          <div className="nav__meta">
            <div>{site.studio}</div>
            <div className="nav__meta-sub">{site.tagline}</div>
          </div>
        </div>
        <div className="nav__now" aria-live={clone ? undefined : "polite"}>
          <div className="nav__index pixel">01</div>
          <div className="nav__count">/ {pad(sections.length)}</div>
          <div className="nav__section"><div className="nav__section-name">Home</div></div>
        </div>
        <div className="nav__end">
          <a className="nav__cta" href={site.bookingUrl} tabIndex={tab}><Scramble text="Book a call" /></a>
          <div className="nav__percent pixel">000%</div>
          <button
            ref={clone ? undefined : burger}
            className="nav__burger"
            type="button"
            tabIndex={tab}
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={clone ? undefined : open}
            aria-controls={clone ? undefined : "menu"}
            onClick={onBurger}
          >
            <span className="nav__burger-line" /><span className="nav__burger-line" />
          </button>
        </div>
      </div>
      <div className="nav__ruler"><div className="nav__fill" /></div>
    </header>
  );
}

type NavEls = { fill: HTMLElement; pct: HTMLElement; idx: HTMLElement; name: HTMLElement }[];

export function Nav() {
  const [open, setOpen] = useState(false);
  const els = useRef<NavEls>([]);
  const cur = useRef(-1);
  const menuRef = useRef<HTMLDivElement>(null);

  const collect = () => {
    els.current = [...document.querySelectorAll<HTMLElement>(".nav")].map(n => ({
      fill: n.querySelector(".nav__fill")!,
      pct: n.querySelector(".nav__percent")!,
      idx: n.querySelector(".nav__index")!,
      name: n.querySelector(".nav__section-name")!,
    }));
  };

  const geo = useRef({ tops: [] as number[], max: 0 });
  const lastPct = useRef("");

  useScrollFrame(f => {
    if (f.resized || els.current.length < 2) {
      collect();
      // geometry read only on resize (no layout reads during scroll)
      geo.current.tops = sections.map(s => { const el = document.getElementById(s.id); return el ? absTop(el) : 0; });
      geo.current.max = document.documentElement.scrollHeight - f.H;
    }
    const max = geo.current.max;
    const p = max > 0 ? clamp(f.y / max) : 0;
    const text = `${pad(Math.round(p * 100), 3)}%`;
    const clip = `inset(0 ${(100 - p * 100).toFixed(1)}% 0 0)`;
    els.current.forEach(n => {
      n.fill.style.clipPath = clip;
      if (text !== lastPct.current) n.pct.textContent = text;
    });
    lastPct.current = text;
    let idx = 0;
    geo.current.tops.forEach((top, i) => { if (top - f.y <= f.H * 0.45) idx = i; });
    if (max > 0 && f.y >= max - 4) idx = sections.length - 1;
    if (idx !== cur.current) {
      cur.current = idx;
      els.current.forEach(n => {
        n.idx.textContent = pad(idx + 1);
        n.name.textContent = sections[idx].name;
        for (const el of [n.idx, n.name]) { el.classList.remove("flip"); void el.offsetWidth; el.classList.add("flip"); }
      });
      menuRef.current?.querySelectorAll("a.menu__link").forEach((a, i) => a.classList.toggle("is-current", i === idx));
    }
  });

  useEffect(() => {
    document.body.classList.toggle("menu-open", open);
    lockScroll(open);
    const menu = menuRef.current;
    if (menu) menu.inert = !open;
    if (open) setTimeout(() => menu?.querySelector<HTMLElement>("a")?.focus(), 350);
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
      <NavBar open={open} onBurger={() => setOpen(o => !o)} />
      <div className="menu" id="menu" ref={menuRef} aria-hidden={!open} data-lenis-prevent>
        <div className="menu__inner">
          <p className="menu__title label">Index <span className="muted">· jump to a section</span></p>
          <ol className="menu__list">
            {sections.map((s, i) => (
              <li key={s.id} style={{ transitionDelay: `${open ? 120 + i * 45 : 0}ms` }}>
                <a className="menu__link" href={`#${s.id}`}>
                  <span className="menu__i">{pad(i + 1)}</span>
                  <span className="menu__name"><span className="menu__name-a">{s.name}</span><span className="menu__name-b" aria-hidden="true">{s.name}</span></span>
                  <Icon id="arrow" />
                </a>
              </li>
            ))}
          </ol>
          <div className="menu__side">
            <a className="menu__cta" href={site.bookingUrl}><Scramble text="Book a call" /> <Icon id="arrow" /></a>
            <a className="menu__mail mono" href={`mailto:${site.email}`}><Scramble text={site.email} /></a>
            <ul className="menu__socials mono">
              {site.socials.map(s => <li key={s.label}><a href={s.url} target="_blank" rel="noopener"><Scramble text={s.label} /></a></li>)}
            </ul>
            <div className="menu__pixels" aria-hidden="true">{Array.from({ length: 48 }, (_, i) => <i key={i} style={{ animationDelay: `${(i * 137) % 1900}ms` }} />)}</div>
          </div>
        </div>
      </div>
    </>
  );
}
