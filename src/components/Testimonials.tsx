"use client";

/* eslint-disable @next/next/no-img-element */
import { useEffect, useRef, useState } from "react";
import { site } from "@/content/site";
import { absTop, scrollToEl, useScrollFrame } from "@/lib/scroll";
import { clamp, pad } from "@/lib/utils";
import { Marquee, RollText } from "./fx";
import { Icon, Stars } from "./icons";
import { Torn } from "./Photo";

type Item = (typeof site.testimonials)[number];

function Cover({ t, wide = false }: { t: Item; wide?: boolean }) {
  const lines = t.company.split(" "), longest = Math.max(...lines.map(l => l.length));
  const size = Math.min(wide ? 10.5 : 12.2, (wide ? 38 : 66) / (longest * 0.47));
  return (
    <span className={`cover${wide ? " cover--wide" : ""}`}>
      <img className="cover__plate" src="/art/plate.webp" alt="" loading="lazy" decoding="async" />
      <img className="cover__palm" src="/art/palm.webp" alt="" loading="lazy" decoding="async" />
      <span className="cover__print"><img src={t.image} alt="" loading="lazy" decoding="async" /></span>
      <span className="cover__type">
        <span className="cover__kicker">{t.quote ? "Client story" : "Client project"}</span>
        <span className="cover__title" style={{ fontSize: `${size.toFixed(2)}cqw` }}>{lines.map(l => <span key={l}>{l}</span>)}</span>
        <span className="cover__name">{t.name}</span>
      </span>
    </span>
  );
}

export function Testimonials() {
  const T = site.testimonials, N = T.length;
  const [idx, setIdx] = useState(0);
  const [playing, setPlaying] = useState(false);
  const gridRef = useRef<HTMLDivElement>(null);
  const deckRef = useRef<HTMLDivElement>(null);
  const top = useRef(0);
  const cued = useRef(0);

  // scrolling through the section cues the next name
  useScrollFrame(f => {
    if (f.resized) top.current = absTop(gridRef.current!);
    const k = (f.y - (top.current - f.H * 0.4)) / (f.H * 0.8);
    if (k < -0.2 || k > 1.2) return;
    const i = Math.min(N - 1, Math.floor(clamp(k) * N));
    if (i !== cued.current) { cued.current = i; if (!playing) setIdx(i); }
  });
  useEffect(() => {
    if (!playing) return;
    const id = setTimeout(() => setIdx(i => (i + 1) % N), 4000);
    return () => clearTimeout(id);
  }, [playing, idx, N]);

  const t = T[idx], step = (d: number) => setIdx(i => (i + d + N) % N);
  return (
    <section className="testimonials" id="testimonials">
      <h2 className="sr-only">Testimonials: what my clients say about me</h2>
      <div data-scene>
        <div className="band-marquee" data-rv="flat" aria-hidden="true"><Marquee items={site.testimonialsMarquee} /></div>
        <div className="container bar bar--2">
          <p className="label" data-rv="label" data-step="1"><b>(02)</b> Testimonials</p>
          <p className="label" data-rv="label" data-step="1">Click a name to cue</p>
        </div>
      </div>

      <div className="container tst" ref={gridRef} data-scene="0.8">
        <div className="tst__deck" ref={deckRef}>
          <div className="tst__screen" data-rv="media" data-step="1">
            {T.map((x, i) => <div key={x.name} className={`tst__cover${i === idx ? " is-on" : ""}`}><Cover t={x} /></div>)}
            <p className="tst__count pixel"><b>{pad(idx + 1)}</b>/{pad(N)}</p>
            <p className="tst__rec label"><i />Rec</p>
          </div>
          <div className="tst__now" data-rv="text" data-step="1">
            <p className="label muted">Now cued</p>
            <h3><RollText text={t.name} /></h3>
            <p className="label muted"><RollText text={t.role} /></p>
            <p className="serif"><RollText text={`${t.company} · ${t.quote ? "Client story" : "Client project"}`} /></p>
          </div>
          <div className="tst__transport" data-rv="cta" data-step="3">
            <button className="round" type="button" onClick={() => step(-1)} aria-label="Previous testimonial"><Icon id="prev" /></button>
            <button className="round round--play" type="button" onClick={() => setPlaying(p => !p)} aria-label={playing ? "Pause" : "Play through testimonials"}><Icon id={playing ? "pause" : "play"} /></button>
            <button className="round" type="button" onClick={() => step(1)} aria-label="Next testimonial"><Icon id="next" /></button>
            <span className="tst__eq" aria-hidden="true">{Array.from({ length: 9 }, (_, i) => <i key={i} />)}</span>
          </div>
        </div>

        <div className="tst__side">
          <p className="tst__cols label muted" data-rv="label"><span>No.</span><span>Client</span><span>Company</span><span>Rating</span><span>Cue</span><span>Site</span></p>
          <ol>
            {T.map((x, i) => (
              <li key={x.name} data-rv="item" data-step="2">
                <div className={`trow${i === idx ? " is-on" : ""}`} onPointerEnter={e => { if (e.pointerType === "mouse") setIdx(i); }}>
                  <span className="trow__no pixel">{pad(i + 1)}</span>
                  <button className="trow__name" type="button" onClick={() => setIdx(i)}>{x.name}</button>
                  <span className="trow__co label">{x.company}</span>
                  {x.rating ? <Stars n={x.rating} /> : <span className="stars" aria-hidden="true">—</span>}
                  <button className="round trow__play" type="button" onClick={() => { setIdx(i); setPlaying(true); }} aria-label={`Play from ${x.name}`}><Icon id="play" /></button>
                  <a className="trow__link" href={x.link} target="_blank" rel="noopener" aria-label={`Visit ${x.company}`}><Icon id="arrow" /></a>
                </div>
              </li>
            ))}
          </ol>
          <div className="notes" data-scene="0.85">
            <p className="label notes__h" data-rv="label">Liner notes <span className="muted">· in their words</span></p>
            {T.filter(x => x.quote).map(x => (
              <figure key={x.name} data-rv="item" data-step="1">
                <blockquote className="serif">“{x.quote}”</blockquote>
                <figcaption className="label muted">{x.name} · {x.company} <Stars n={x.rating} /></figcaption>
              </figure>
            ))}
            <figure data-rv="item" data-step="1">
              <blockquote className="serif">“{site.notes[0].quote}”</blockquote>
              <figcaption className="label muted">{site.notesTitle} · {site.notes[0].source}</figcaption>
            </figure>
          </div>
        </div>
      </div>

      <div className="container rail" data-scene="0.85">
        <p className="label" data-rv="label">On record · {N} clients</p>
        <div className="rail__track">
          {T.map((x, i) => (
            <article className="vcard" key={x.name} data-rv="item" data-step="1">
              <button className="vcard__media" type="button" aria-label={`Cue ${x.name}`} onClick={() => { setIdx(i); if (deckRef.current) scrollToEl(deckRef.current, -94); }}>
                <Cover t={x} wide /><span className="vcard__play"><Icon id="play" /></span>
              </button>
              <h3>{x.name}</h3>
              <p><span>{x.company}</span><a className="label" href={x.link} target="_blank" rel="noopener">Website <Icon id="arrow" /></a></p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Credentials() {
  const C = site.credentials;
  const track = useRef<HTMLDivElement>(null);
  const [page, setPage] = useState({ at: 0, of: 2 });
  useEffect(() => {
    const el = track.current!;
    const read = () => {
      const of = Math.max(1, Math.ceil(el.scrollWidth / el.clientWidth - 0.05)), room = el.scrollWidth - el.clientWidth;
      const at = room > 0 ? Math.round((el.scrollLeft / room) * (of - 1)) : 0;
      setPage(p => (p.at === at && p.of === of ? p : { at, of }));
    };
    const ro = new ResizeObserver(read);
    ro.observe(el);
    el.addEventListener("scroll", read, { passive: true });
    return () => { ro.disconnect(); el.removeEventListener("scroll", read); };
  }, []);
  const go = (to: number) => { const el = track.current!; el.scrollTo({ left: (to / Math.max(1, page.of - 1)) * (el.scrollWidth - el.clientWidth), behavior: "smooth" }); };
  return (
    <section className="reviews" id="credentials" data-scene>
      <Torn className="torn--up" seed={2} />
      <div className="container">
        <header className="reviews__head"><h2 data-rv="heading">{C.title}</h2><a className="label" data-rv="label" data-step="1" href={C.link} download>{C.linkLabel} <Icon id="arrow" /></a></header>
        <div className="reviews__panel" data-rv="media" data-step="2">
          <div className="reviews__sum"><p className="reviews__name">{site.firstName} {site.lastName} · Credentials</p><p className="reviews__n">{C.items.length} certificates</p><p className="reviews__intro">{C.intro}</p></div>
          <div className="reviews__row">
            <button type="button" aria-label="Previous certificates" disabled={page.at === 0} onClick={() => go(page.at - 1)}><Icon id="chev" className="is-flip" /></button>
            <div className="reviews__track" ref={track} data-lenis-prevent-touch>
              {C.items.map((c, i) => (
                <article className="rcard" key={c.title}>
                  <p className="rcard__n"><b>{pad(i + 1)}</b> Certificate</p>
                  <h3>{c.title}</h3>
                  <p className="rcard__by">{c.issuer}</p>
                  <p className="rcard__ok"><Icon id="check" /> Completed</p>
                </article>
              ))}
            </div>
            <button type="button" aria-label="Next certificates" disabled={page.at >= page.of - 1} onClick={() => go(page.at + 1)}><Icon id="chev" /></button>
          </div>
          <div className="reviews__dots">{Array.from({ length: page.of }, (_, i) => <button key={i} type="button" aria-label={`Page ${i + 1}`} aria-current={i === page.at} onClick={() => go(i)} />)}</div>
        </div>
      </div>
      <Torn className="torn--down" seed={9} />
    </section>
  );
}
