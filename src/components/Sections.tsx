"use client";

/* eslint-disable @next/next/no-img-element */
import { useEffect, useLayoutEffect, useRef, useState, type FormEvent } from "react";
import { fullName, sections, site } from "@/content/site";
import { clamp, easeOut, pad, prefersReducedMotion } from "@/lib/utils";
import { textWidth } from "./fit";
import { Btn, Marquee, useInView } from "./fx";
import { Icon } from "./icons";
import { Collage, Torn } from "./Photo";

/* 05 · SERVICES — fight poster and tale of the tape */
export function Services() {
  const S = site.pricing;
  const [side, setSide] = useState<"" | "left" | "right">("");
  const pick = (k: "left" | "right") => { setSide(k); window.dispatchEvent(new CustomEvent("brief:pick", { detail: S[k].budget })); };
  const corner = (k: "left" | "right") => (
    <button type="button" className={`corner corner--${k}`} aria-pressed={side === k} onClick={() => pick(k)}>
      <span className="label muted" data-rv="label" data-step="2">{k} corner</span>
      <span className="corner__name">{S[k].name.map(l => <span key={l} data-rv="heading" data-step="3">{l}</span>)}</span>
      <span className="serif" data-rv="text" data-step="4">“{S[k].quote}”</span>
      <span className="pill label" data-rv="text" data-step="4">{side === k ? "In your brief" : "Pick this corner"}</span>
    </button>
  );
  return (
    <section className={`pricing${side ? ` is-${side}` : ""}`} id="services">
      <div className="container" data-scene>
        <div className="pricing__pre label"><span data-rv="label">(04) {S.sectionName}</span><span data-rv="label">{fullName} presents</span><span data-rv="label">Live, worldwide</span></div>
        <h2 className="pricing__kicker" data-rv="text" data-step="1">{S.eventLine[0]} <i>·</i> {S.eventLine[1]} <i>·</i> <span>{S.eventLine[2]} <b>you</b></span></h2>
        <div className="ring">
          {corner("left")}
          <figure className="ring__mid">
            <div className="ring__fig" data-rv="media" data-step="5"><Collage plate="plate-tall" alt={fullName} /></div>
            <span className="ring__vs" data-rv="cta" data-step="7"><span>VS</span></span>
            <figcaption className="cap10 muted" data-rv="label" data-step="6">Ring announcer: {fullName}<br />{site.location} · Worldwide</figcaption>
          </figure>
          {corner("right")}
        </div>
      </div>
      <div className="container" data-scene="0.85">
        <div className="tape">
          <span className="tape__ruler" data-rv="ruleY" />
          <h3 className="tape__h" data-rv="label">Compare disciplines</h3>
          <dl>
            <div className="trow2 trow2--led" data-rv="item" data-step="1"><dt>Discipline</dt><dd className="pixel">{S.left.price}</dd><dd className="pixel">{S.right.price}</dd></div>
            {S.rows.map(r => <div className="trow2" key={r.label} data-rv="item" data-step="1"><dt>{r.label}</dt><dd>{r.left}</dd><dd>{r.right}</dd></div>)}
            <div className="trow2 trow2--both" data-rv="item" data-step="1"><dt>Both include</dt><dd>{S.both.map(b => <span className="pill label" key={b}>{b}</span>)}</dd></div>
          </dl>
          <div className="pricing__foot">
            <p className="label" data-rv="cta" data-step="2"><span className="boxed">Undercard</span> {S.undercard} <b>On request</b></p>
            <p className="serif" data-rv="cta" data-step="2">“{S.quote}”</p>
            <Btn href="#contact" label="Check availability" tone="accent" />
          </div>
        </div>
      </div>
    </section>
  );
}

/* 07 · CAREER — one giant word, the figure standing in it, and the scoreboard */
function Led({ value, run }: { value: string; run: boolean }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const el = ref.current, n = parseInt(value, 10);
    if (!el || !run || Number.isNaN(n) || prefersReducedMotion()) return;
    const digits = value.match(/\d+/)![0].length, t0 = performance.now();
    let raf = 0;
    const tick = (t: number) => {
      const k = clamp((t - t0) / 1400);
      el.textContent = value.replace(/\d+/, pad(Math.round(n * easeOut(k)), digits));
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(raf); el.textContent = value; };
  }, [value, run]);
  return <span ref={ref}>{value}</span>;
}

export function Career() {
  const R = site.recognition;
  const word = useRef<HTMLHeadingElement>(null);
  const [scores, run] = useInView<HTMLDivElement>({ rootMargin: "0px 0px -18% 0px" });
  useLayoutEffect(() => {
    const el = word.current!;
    // the word always spans the page: size sets the height, stretch closes the gap
    const fit = () => {
      const w = el.clientWidth, W = window.innerWidth, k = textWidth(R.headline) - 0.012 * R.headline.length;
      const fs = W < 768 ? w / k : Math.min(w / k, W * 0.277);
      el.parentElement!.style.setProperty("--fs", `${fs.toFixed(1)}px`);
      el.style.setProperty("--sx", (w / (k * fs)).toFixed(4));
    };
    fit();
    document.fonts.ready.then(fit);
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, [R.headline]);
  const note = (i: number) => <li key={i} data-rv="item" data-step="5"><b>{R.badges[i].org}</b>{R.badges[i].text}</li>;
  return (
    <section className="career" id="career">
      <div data-scene>
        <div className="container career__head label">
          <p data-rv="label"><b>(06)</b> {R.sectionName}</p><p data-rv="label">{R.kicker},<br />not adjectives</p><p data-rv="label">{R.summary}</p><p data-rv="label">Working worldwide<br />since 2023</p>
        </div>
        <div className="career__stage container">
          <span className="career__ruler" data-rv="ruleY" data-step="1" /><span className="career__ruler career__ruler--r" data-rv="ruleY" data-step="1" />
          <h2 className="career__word" ref={word} aria-label={R.headline}><span>{[...R.headline].map((c, i) => <span key={i} data-rv="heading" data-step="1" aria-hidden="true">{c}</span>)}</span></h2>
          <span className="career__ast" data-rv="fade" data-step="1"><Icon id="ast" /></span>
          <ul className="career__notes">{[0, 1].map(note)}</ul>
          <img className="career__plate" src="/art/plate.webp" alt="" loading="lazy" decoding="async" data-rv="media" data-step="2" />
          <img className="career__fig" src={site.images.sticker} alt={fullName} loading="lazy" decoding="async" data-rv="media" data-step="2" />
          <ul className="career__notes career__notes--r">{[2, 3].map(note)}</ul>
        </div>
      </div>
      <div className="career__floor" data-scene="0.85">
        <Torn className="torn--floor" seed={5} />
        <div className="scores" ref={scores}>
          {R.stats.map(s => <div className="score" key={s.label} data-rv="item"><p className="label muted">{s.label}</p><p className="score__led pixel"><Led value={s.value} run={run} /></p><p className="score__n">{s.caption}</p></div>)}
          <div className="score score--total" data-rv="item"><p className="label">{R.total.label}</p><p className="score__total"><Led value={String(R.total.value)} run={run} /></p><p className="score__n">{R.total.caption}</p></div>
        </div>
        <div className="container career__foot"><p className="serif" data-rv="cta" data-step="1">{R.quote}</p><Btn href={site.cvUrl} label="Download CV" download /></div>
      </div>
    </section>
  );
}

/* 08 · CONTACT — a six-line brief */
type Brief = { name: string; phone: string; email: string; location: string; budget: string; message: string };
const EMPTY: Brief = { name: "", phone: "", email: "", location: "", budget: "", message: "" };
const KEYS = Object.keys(EMPTY) as (keyof Brief)[];

const CALL = "I’d like to schedule a call. A good time for me is ";

export function Contact() {
  const [b, setB] = useState<Brief>(EMPTY);
  const [err, setErr] = useState("");
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const trap = useRef<HTMLInputElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const filled = KEYS.filter(k => b[k].trim() !== "").length;
  const set = (k: keyof Brief) => (e: { target: { value: string } }) => setB(s => ({ ...s, [k]: e.target.value }));

  useEffect(() => {
    const onPick = (e: Event) => setB(s => ({ ...s, budget: (e as CustomEvent<string>).detail }));
    // "Book a call" links start the message
    const onCall = (e: MouseEvent) => {
      if (!(e.target instanceof Element) || !e.target.closest("[data-call]")) return;
      setSent(false);
      setB(s => (s.message.trim() ? s : { ...s, message: CALL }));
    };
    window.addEventListener("brief:pick", onPick);
    document.addEventListener("click", onCall);
    return () => { window.removeEventListener("brief:pick", onPick); document.removeEventListener("click", onCall); };
  }, []);
  useLayoutEffect(() => {
    const el = title.current!;
    // line + asterisk (0.63em) fill the container exactly
    const fit = () => el.style.setProperty("--fs", `${(el.clientWidth / (textWidth("DROP ME A LINE") - 0.012 * 14 + 0.68)).toFixed(1)}px`);
    fit();
    document.fonts.ready.then(fit);
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (busy) return;
    if (!b.name.trim()) return setErr("Please add your name.");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(b.email.trim())) return setErr("Please add a valid email.");
    if (!b.message.trim()) return setErr("Please write a short message.");
    setErr("");
    setBusy(true);
    try {
      const res = await fetch(site.formEndpoint, { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify({ ...b, website: trap.current?.value ?? "" }), signal: AbortSignal.timeout(20000) });
      if (!res.ok) throw new Error(String(res.status));
    } catch {
      return setErr(`Your message was not sent. Please try again, or email ${site.email}.`);
    } finally {
      setBusy(false);
    }
    setSent(true);
  };

  const line = (n: number, k: keyof Brief, label: string, type: string, ph: string, auto: string) => (
    <label className="line" data-rv="item" data-step="4">
      <span className="line__n pixel">{pad(n)}</span><span className="line__l label">{label}</span>
      <input name={k} type={type} placeholder={ph} autoComplete={auto} value={b[k]} onChange={set(k)} />
    </label>
  );
  return (
    <section className="contact" id="contact" data-scene>
      <div className="container">
        <div className="bar bar--3 contact__bar">
          <p className="label" data-rv="label"><b>(07)</b> Contact</p><p className="label" data-rv="label">Reach out and connect</p><p className="label" data-rv="label">Available for projects</p>
        </div>
        <h2 className="contact__title" ref={title} data-rv="heading" data-step="1"><span>Drop me a line</span><Icon id="ast" /></h2>
        <div className="contact__grid">
          <figure className="contact__left">
            <div className="screen" data-rv="media" data-step="2">
              <Collage palm alt={`Portrait of ${fullName}`} />
              <span className="tag tag--tl label" data-rv="label" data-step="3">Hello, it’s me</span>
              <a className="screen__disc" href={`mailto:${site.email}`} aria-label={`Email ${fullName}`}><Icon id="arrow" /></a>
              <span className="tag tag--br label" data-rv="label" data-step="3">Say hello</span>
            </div>
            <figcaption className="label" data-rv="label" data-step="3"><span className="muted">Fig. 1 · {fullName}, {site.role}</span><a href={site.cvUrl} download>Download CV <Icon id="arrow" /></a></figcaption>
          </figure>
          <form className="brief" id="brief" noValidate onSubmit={submit}>
            <div className="brief__head label"><p data-rv="label" data-step="3">The brief · six lines</p><p className="muted" data-rv="label" data-step="3"><span className="pixel">{pad(filled)}/06</span> filled</p></div>
            {line(1, "name", "Name", "text", "Your name", "name")}
            {line(2, "phone", "Phone", "tel", "Your phone", "tel")}
            {line(3, "email", "Email", "email", "Your email", "email")}
            {line(4, "location", "Based in", "text", "Where are you based?", "country-name")}
            <div className="line line--opts" role="group" aria-label="Project type" data-rv="item" data-step="4">
              <span className="line__n pixel">05</span><span className="line__l label">Project</span>
              <div className="opts">{site.budgets.map(x => <button key={x.name} type="button" aria-pressed={b.budget === x.name} onClick={() => setB(s => ({ ...s, budget: s.budget === x.name ? "" : x.name }))}><b>{x.name}</b><span>{x.range}</span></button>)}</div>
            </div>
            <label className="line line--msg" data-rv="item" data-step="4">
              <span className="line__n pixel">06</span><span className="line__l label">Message</span>
              <textarea name="message" rows={3} placeholder="Your message" value={b.message} onChange={set("message")} />
            </label>
            <input ref={trap} className="sr-only" type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" />
            <p className="brief__err label" role="alert">{err}</p>
            <button className="big big--accent" type="submit" aria-disabled={busy} data-rv="cta" data-step="5"><span>{busy ? "Sending…" : "Send the brief"}</span><Icon id="arrow" /></button>
            <a className="big big--paper" href={site.bookingUrl} data-call data-rv="cta" data-step="5"><span>Book a call</span><Icon id="arrow" /></a>
            {sent && <div className="brief__done" role="status"><p className="label"><b>The brief · {pad(filled)}/06</b></p><p className="brief__thanks">Thank you!</p><p>Your message is on its way. I’ll get back to you by email.</p><button type="button" className="label" onClick={() => { setSent(false); setB(EMPTY); }}>Write another</button></div>}
          </form>
        </div>
      </div>
    </section>
  );
}

/* 09 · FOOTER */
export function Footer() {
  return (
    <footer className="footer" id="footer" data-scene="0.96">
      <div className="footer__marquee" data-rv="flat" aria-hidden="true"><Marquee items={site.footerMarquee} outline speed={55} /></div>
      <div className="container">
        <nav className="footer__links label" aria-label="Footer">
          {sections.filter(s => s.id !== "home" && s.id !== "footer").map(s => <a key={s.id} href={`#${s.id}`} data-rv="item" data-step="1">{s.name}</a>)}
          {site.socials.map(s => <a key={s.label} href={s.url} target="_blank" rel="noopener" data-rv="item" data-step="1">{s.label}</a>)}
        </nav>
        <div className="footer__bar label muted"><p data-rv="label" data-step="2">© {new Date().getFullYear()} {fullName}</p><p data-rv="label" data-step="2">{site.role}</p><p data-rv="label" data-step="2">{site.location} · Worldwide</p></div>
      </div>
    </footer>
  );
}
