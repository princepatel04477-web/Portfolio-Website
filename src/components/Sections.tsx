"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { fullName, sections, site } from "@/content/site";
import { absTop, progressAt, useScrollFrame } from "@/lib/scroll";
import { clamp, easeOut, pad, prefersReducedMotion } from "@/lib/utils";
import { Icon } from "./icons";
import { Marquee, Reveal, Scramble, SplitText, useInView, useMagnetic } from "./fx";
import { Photo, Torn } from "./Photo";

/* ==========================================================================
   05 · SERVICES — fight-poster layout + comparison table
   ========================================================================== */
export function Services() {
  const PR = site.pricing;
  const pick = (side: "left" | "right") => window.dispatchEvent(new CustomEvent("brief:pick", { detail: PR[side].budget }));
  return (
    <section className="pricing" id="services">
      <div className="container">
        <Reveal className="sec-bar sec-bar--3" variant="line">
          <p className="label"><span className="k">(04)</span> {PR.sectionName}</p>
          <p className="label">{fullName.toUpperCase()} presents</p>
          <p className="label">Live, worldwide</p>
        </Reveal>

        <Reveal as="p" className="pricing__event">
          {PR.eventLine[0]} <i>·</i> {PR.eventLine[1]} <i>·</i> {PR.eventLine[2]} <em>you</em>
        </Reveal>

        <div className="pricing__poster">
          <Reveal className="corner-card corner-card--left" variant="left">
            <p className="label muted">Left corner</p>
            <h3 className="corner-card__name">{PR.left.name.map(t => <span key={t}>{t}</span>)}</h3>
            <p className="corner-card__quote serif">“{PR.left.quote}”</p>
            <a className="pill" href="#contact" onClick={() => pick("left")}><Scramble text="Pick this corner" /></a>
          </Reveal>
          <Reveal as="figure" className="pricing__photo" variant="wipe">
            <div className="pricing__photo-art"><Photo src={site.images.pricing} tone="duo" /></div>
            <span className="vs">VS</span>
            <figcaption className="label">Ring announcer: {fullName.toUpperCase()}<br /><span className="muted">{site.location} · worldwide</span></figcaption>
          </Reveal>
          <Reveal className="corner-card corner-card--right" variant="right">
            <p className="label muted">Right corner</p>
            <h3 className="corner-card__name accent">{PR.right.name.map(t => <span key={t}>{t}</span>)}</h3>
            <p className="corner-card__quote serif">“{PR.right.quote}”</p>
            <a className="pill" href="#contact" onClick={() => pick("right")}><Scramble text="Pick this corner" /></a>
          </Reveal>
        </div>

        <div className="compare">
          <h2 className="compare__badge mono">Compare disciplines</h2>
          <div className="compare__rows">
            <Reveal className="crow crow--price">
              <span className="crow__l">{PR.left.price}</span><span className="crow__label label">Discipline</span><span className="crow__r">{PR.right.price}</span>
            </Reveal>
            {PR.rows.map((r, i) => (
              <Reveal className="crow" key={r.label} delay={(i + 1) * 70}>
                <span className="crow__l">{r.left}</span><span className="crow__label label"><Scramble text={r.label} /></span><span className="crow__r">{r.right}</span>
              </Reveal>
            ))}
          </div>
          <p className="label compare__both-label">Both include</p>
          <ul className="compare__chips">{PR.both.map((c, i) => <Reveal as="li" key={c} delay={i * 60} variant="scale">{c}</Reveal>)}</ul>
        </div>

        <div className="pricing__foot">
          <p className="label"><span className="boxed">Undercard</span> {PR.undercard} <span className="accent-t">on request</span></p>
          <p className="pricing__quote serif">“{PR.quote}”</p>
          <a className="btn btn--accent" href="#contact"><Scramble text="Check availability" /> <Icon id="arrow" /></a>
        </div>
      </div>
    </section>
  );
}

/* ==========================================================================
   06 · PROCESS — launch sequence
   ========================================================================== */
export function Process() {
  const PS = site.process;
  const n = PS.length;
  const secRef = useRef<HTMLElement>(null);
  const [go, setGo] = useState(0);
  const [launched, setLaunched] = useState(false);
  const clockRef = useRef<HTMLSpanElement>(null);
  const barRef = useRef<HTMLSpanElement>(null);
  const altRef = useRef<HTMLSpanElement>(null);
  const goRef = useRef(0);
  const lRef = useRef(false);

  const geo = useRef({ top: 0, h: 1 });
  const lastTxt = useRef({ clock: "", alt: "", bar: "" });
  useScrollFrame(f => {
    const sec = secRef.current!;
    if (f.resized) geo.current = { top: absTop(sec), h: sec.offsetHeight };
    const { top, h } = geo.current;
    if (f.y + f.H < top || f.y > top + h) return;
    const p = progressAt(f.y, top, h, f.H);
    let g = 0;
    for (let i = 0; i < n; i++) if (p >= 0.08 + i * 0.18) g = i + 1;
    const l = p >= 0.84;
    if (g !== goRef.current) { goRef.current = g; setGo(g); }
    if (l !== lRef.current) { lRef.current = l; setLaunched(l); }
    const L = lastTxt.current;
    const clock = `T−00:${pad(Math.max(0, Math.round(10 * (1 - p / 0.84))))}`;
    if (clock !== L.clock) { clockRef.current!.textContent = clock; L.clock = clock; }
    const bar = `scaleX(${clamp(p / 0.84).toFixed(3)})`;
    if (bar !== L.bar) { barRef.current!.style.transform = bar; L.bar = bar; }
    const alt = pad(Math.round(clamp((p - 0.84) / 0.14) * 999), 3);
    if (alt !== L.alt) { altRef.current!.textContent = alt; L.alt = alt; }
  });

  const status = launched ? "Liftoff · We have a website" : go ? PS[go - 1].status : "Standing by · Mechanism open";
  const cls = ["process", go > 0 && "is-live is-go", go >= n && "is-armed", launched && "is-launched"].filter(Boolean).join(" ");
  return (
    <section className={cls} id="process" ref={secRef}>
      <div className="process__stage">
        <div className="container process__container">
          <div className="process__bar">
            <p className="label"><span className="k">(05)</span> Process <Icon id="ast" className="ast ast--sm ast--spin" /> Launch sequence</p>
            <p className="label muted">Mission control · {site.location} <span className="process__clock pixel accent-t" ref={clockRef}>T−00:10</span></p>
            <p className="label process__status"><span className="process__status-dot" /><span key={status} className="flipin">{status}</span></p>
          </div>

          <div className="process__grid">
            <div className="process__go tex-paper">
              <p className="label"><span>Flight director</span><span>Ch. 06</span></p>
              <div className="process__go-word">GO</div>
              <div className="process__go-photo"><Photo src={site.images.process} tone="duo" position="50% 15%" /></div>
              <div className="process__go-quote">
                <p className="label accent-t">{site.firstName[0]}. {site.lastName.toUpperCase()}</p>
                <p className="serif">“{site.processQuote}”</p>
              </div>
            </div>

            <div className="process__panel">
              <div className="process__t pixel" key={go}><span className="process__t-pre">T−</span><span className="process__t-num">{pad(n - go)}</span></div>
              <h2 className="process__h">Four checks.<br />Then <em>liftoff.</em></h2>
              <ol className="process__steps">
                {PS.map((s, i) => (
                  <li className={`pstep${i < go ? " is-go" : ""}${i === go ? " is-next" : ""}`} key={s.name}>
                    <span className="pstep__dot" /><span className="pstep__code">T−{pad(n - i)}</span>
                    <span className="pstep__name">{s.name}</span>
                    <span className="pstep__badge" key={i < go ? "go" : "wait"}>{i < go ? "Go" : "Wait"}</span>
                    <p className="pstep__text">{s.text}</p>
                  </li>
                ))}
              </ol>
              <div className="process__progress"><span ref={barRef} /></div>
              <div className="process__panel-foot">
                <p className="label"><Icon id="down" className="i-sm accent-t" /> Scroll to launch</p>
                <a className="btn btn--line btn--sm" href="#contact"><Scramble text="Check availability" /> <Icon id="arrow" /></a>
              </div>
            </div>

            <div className="process__pad tex-paper">
              <p className="process__alt label">Alt <span className="pixel accent-deep-t" ref={altRef}>000</span></p>
              <div className="process__ruler" />
              <div className="process__launch-word">LAUNCH</div>
              <div className="rocket">
                {/* pre-rendered art (node scripts/textures.mjs): vector paths were slow to rasterize */}
                <img className="rocket__body" src="/tex/rocket.png" alt="" draggable={false} />
                <img className="rocket__flame" src="/tex/rocket-flame.png" alt="" draggable={false} />
                <div className="rocket__smoke" aria-hidden="true">{Array.from({ length: 10 }, (_, i) => <i key={i} />)}</div>
              </div>
              <p className="process__pad-label label">Pad 06 · {site.location}</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ==========================================================================
   07 · CAREER — giant word + portrait + stats strip
   ========================================================================== */
function StatValue({ value, run, pixel = true }: { value: string; run: boolean; pixel?: boolean }) {
  const ref = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || !run || prefersReducedMotion()) return;
    let f = 0;
    const id = setInterval(() => {
      f++;
      el.textContent = [...value].map((c, i) => (/\d/.test(c) && f < 14 + i * 4 ? String((Math.random() * 10) | 0) : c)).join("");
      if (f > 14 + value.length * 4) { clearInterval(id); el.textContent = value; }
    }, 45);
    return () => clearInterval(id);
  }, [run, value]);
  return <p className={`rstat__v${pixel ? " pixel" : ""}`} ref={ref}>{value}</p>;
}

function CountUp({ to, run }: { to: number; run: boolean }) {
  const ref = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || !run) return;
    if (prefersReducedMotion()) { el.textContent = String(to); return; }
    const t0 = performance.now();
    let raf = 0;
    const step = (t: number) => {
      const k = clamp((t - t0) / 1600);
      el.textContent = String(Math.round(to * easeOut(k)));
      if (k < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [run, to]);
  return <p className="rstat__v" ref={ref}>0</p>;
}

export function Career() {
  const RC = site.recognition;
  const [heroRef, heroIn] = useInView<HTMLDivElement>({ threshold: 0.2 });
  const [statsRef, statsIn] = useInView<HTMLDivElement>({ threshold: 0.3 });
  return (
    <section className="recognition" id="career">
      <div className="container">
        <Reveal className="sec-bar sec-bar--4 sec-bar--paper" variant="line">
          <p className="label"><span className="k">(06)</span> {RC.sectionName}</p>
          <p className="label muted">{RC.kicker}</p>
          <p className="label muted">{RC.summary}</p>
          <p className="label muted ta-r">Working worldwide<br />from {site.location}</p>
        </Reveal>
      </div>
      <div className={`rec__hero${heroIn ? " in" : ""}`} ref={heroRef}>
        <h2 className="rec__word" aria-label={RC.headline}>
          {[...RC.headline].map((c, i) => c === " "
            ? <span className="ch sp" key={i} />
            : <span className="ch" key={i} style={{ transitionDelay: `${i * 55}ms` }}>{c}</span>)}
        </h2>
        <div className="rec__photo"><Photo src={site.images.recognition} tone="duo" position="50% 12%" /></div>
        <Icon id="ast" className="ast ast--spin rec__ast" />
        <ul className="rec__badges">
          {RC.badges.map((b, i) => (
            <li className="label" key={i} style={{ transitionDelay: `${400 + i * 120}ms` }}>
              <p className="rec__badge-org">{b.org}</p><p className="rec__badge-t">{b.text}</p>
            </li>
          ))}
        </ul>
      </div>
      <Torn side="top" seed={5} className="torn--bottom" />
      <div className={`rec__stats${statsIn ? " in" : ""}`} ref={statsRef}>
        {RC.stats.map((s, i) => (
          <div className="rstat" key={s.label} style={{ transitionDelay: `${i * 90}ms` }}>
            <p className="label muted">{s.label}</p>
            <StatValue value={s.value} run={statsIn} />
            <p className="rstat__c">{s.caption}</p>
          </div>
        ))}
        <div className="rstat rstat--total tex-scratch">
          <p className="label">{RC.total.label}</p>
          <CountUp to={RC.total.value} run={statsIn} />
          <p className="rstat__c">{RC.total.caption}</p>
        </div>
      </div>
      <div className="container rec__foot">
        <Reveal as="p" className="rec__quote serif">{RC.quote}</Reveal>
        <a className="btn btn--line" href={site.cvUrl} download><Scramble text="Download CV" /> <Icon id="arrow" /></a>
      </div>
    </section>
  );
}

/* ==========================================================================
   08 · CONTACT — six-line brief
   ========================================================================== */
function LocalTime() {
  const [t, setT] = useState("");
  useEffect(() => {
    const fmt = () => new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: site.timeZone }).format(new Date());
    setT(fmt());
    const id = setInterval(() => setT(fmt()), 15000);
    return () => clearInterval(id);
  }, []);
  return <span className="pixel accent-t">{t || "--:--"}</span>;
}

type Brief = { name: string; phone: string; email: string; location: string; budget: string; message: string };
const EMPTY: Brief = { name: "", phone: "", email: "", location: "", budget: "", message: "" };

export function Contact() {
  const [b, setB] = useState<Brief>(EMPTY);
  const [err, setErr] = useState("");
  const [sent, setSent] = useState(false);
  const play = useMagnetic<HTMLAnchorElement>(0.35);
  const filled = (Object.keys(EMPTY) as (keyof Brief)[]).filter(k => b[k].trim() !== "").length;
  const set = (k: keyof Brief) => (e: { target: { value: string } }) => setB(s => ({ ...s, [k]: e.target.value }));

  useEffect(() => {
    const onPick = (e: Event) => {
      const budget = (e as CustomEvent<string>).detail;
      setB(s => ({ ...s, budget, message: s.message || `I'm interested in ${budget.toLowerCase()} work.` }));
    };
    window.addEventListener("brief:pick", onPick);
    return () => window.removeEventListener("brief:pick", onPick);
  }, []);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!b.name.trim()) return setErr("Please add your name.");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(b.email.trim())) return setErr("Please add a valid email.");
    if (!b.message.trim()) return setErr("Please write a short message.");
    setErr("");
    if (site.formEndpoint) {
      try {
        const res = await fetch(site.formEndpoint, { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify(b) });
        if (!res.ok) throw new Error(String(res.status));
      } catch {
        return setErr(`Something went wrong. Email me directly at ${site.email}.`);
      }
    } else {
      const body = Object.entries(b).map(([k, v]) => `${k}: ${v}`).join("\n");
      window.location.href = `mailto:${site.email}?subject=${encodeURIComponent(`New project brief from ${b.name}`)}&body=${encodeURIComponent(body)}`;
    }
    setSent(true);
  };

  const line = (n: number, k: keyof Brief, label: string, type: string, ph: string, auto?: string) => (
    <label className={`brief__line${b[k].trim() ? " is-filled" : ""}`}>
      <span className="brief__n pixel">{pad(n)}</span><span className="brief__l label">{label}</span>
      <input name={k} type={type} placeholder={ph} autoComplete={auto} value={b[k]} onChange={set(k)} />
      <span className="brief__focus" />
    </label>
  );

  return (
    <section className="contact" id="contact">
      <div className="container">
        <Reveal className="sec-bar sec-bar--3" variant="line">
          <p className="label"><span className="k">(07)</span> Contact</p>
          <p className="label">{site.location} — <LocalTime /> IST</p>
          <p className="label"><span className="live-dot" /> Available for projects</p>
        </Reveal>
        <h2 className="contact__title">
          <SplitText className="contact__title-text" text="Drop me a line" stagger={35} />
          <Icon id="ast" className="ast ast--spin" />
        </h2>

        <div className="contact__grid">
          <Reveal as="figure" className="contact__media" variant="wipe">
            <div className="contact__card tex-paper">
              <span className="contact__tag mono">Hello, it&apos;s me</span>
              <div className="contact__art"><Photo src={site.images.contact} position="50% 18%" /></div>
              <a className="contact__play" ref={play} href={`mailto:${site.email}`} aria-label="Email me"><Icon id="arrow" /></a>
              <span className="contact__press mono">Say hello</span>
            </div>
            <figcaption className="label">
              <span>Fig. 1 · {fullName.toUpperCase()}, {site.role}</span>
              <a className="contact__yt" href={site.cvUrl} download>Download CV <Icon id="arrow" /></a>
            </figcaption>
            <p className="contact__intro">{site.contactIntro}</p>
          </Reveal>

          <form className={`brief${sent ? " is-sent" : ""}`} noValidate onSubmit={submit}>
            <div className="brief__head">
              <p className="label">The brief · six lines</p>
              <p className="label"><span className="brief__filled pixel" key={filled}>{pad(filled)}/06</span> <span className="muted">filled</span></p>
            </div>
            <div className="brief__progress"><span style={{ transform: `scaleX(${filled / 6})` }} /></div>

            {line(1, "name", "Name", "text", "Your name", "name")}
            {line(2, "phone", "Phone", "tel", "Your phone", "tel")}
            {line(3, "email", "Email", "email", "Your email", "email")}
            {line(4, "location", "Based in", "text", "Where are you based?", "country-name")}
            <div className={`brief__line brief__line--chips${b.budget ? " is-filled" : ""}`} role="group" aria-label="Project type">
              <span className="brief__n pixel">05</span><span className="brief__l label">Project</span>
              <div className="brief__chips">
                {site.budgets.map(x => (
                  <button key={x.name} className="chip" type="button" aria-pressed={b.budget === x.name} onClick={() => setB(s => ({ ...s, budget: s.budget === x.name ? "" : x.name }))}>
                    <b>{x.name}</b><span>{x.range}</span>
                  </button>
                ))}
              </div>
            </div>
            <label className={`brief__line brief__line--msg${b.message.trim() ? " is-filled" : ""}`}>
              <span className="brief__n pixel">06</span><span className="brief__l label">Message</span>
              <textarea name="message" rows={3} placeholder="Your message" value={b.message} onChange={set("message")} />
              <span className="brief__focus" />
            </label>

            <p className="brief__error mono" role="alert">{err}</p>
            <button className="bigbtn bigbtn--accent" type="submit"><span className="bigbtn__t">Send the brief</span> <Icon id="arrow" /></button>
            <a className="bigbtn bigbtn--paper" href={site.bookingUrl}><span className="bigbtn__t">Book a call</span> <Icon id="arrow" /></a>

            <div className="brief__done" aria-live="polite">
              <p className="label accent-t">The brief · 06/06</p>
              <p className="brief__done-title">Thank you!</p>
              <p>Your message is on its way. I&apos;ll get back to you by email.</p>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}

/* ==========================================================================
   09 · FOOTER
   ========================================================================== */
export function Footer() {
  return (
    <footer className="footer" id="footer">
      <div className="footer__marquee" aria-hidden="true"><Marquee items={site.footerMarquee} outline speed={55} /></div>
      <div className="footer__bar container">
        <nav className="footer__links mono" aria-label="Footer">
          {sections.filter(s => s.id !== "home" && s.id !== "footer").map(s => <a key={s.id} href={`#${s.id}`}><Scramble text={s.name} /></a>)}
          {site.socials.map(s => <a key={s.label} href={s.url} target="_blank" rel="noopener"><Scramble text={s.label} /></a>)}
        </nav>
        <p className="mono muted">© {new Date().getFullYear()} {fullName.toUpperCase()} · {site.location}</p>
      </div>
    </footer>
  );
}
