"use client";

import { useEffect, useRef, useState } from "react";
import { site } from "@/content/site";
import { scrollToEl } from "@/lib/scroll";
import { pad } from "@/lib/utils";
import { Icon, Stars } from "./icons";
import { HoverRoll, Marquee, Reveal, SplitText, useMagnetic } from "./fx";
import { Photo, Torn } from "./Photo";

type T = (typeof site.testimonials)[number];

function Cover({ t, className = "" }: { t: T; className?: string }) {
  return (
    <div className={`tcover tex-paper ${className}`}>
      <div className="tcover__type">
        <p className="tcover__kicker">Client story</p>
        <p className="tcover__co">{t.company}</p>
        <p className="tcover__name">{t.name}</p>
      </div>
      <div className="tcover__art">
        {t.photo ? <Photo src={t.photo} /> : <div className="tcover__ini tex-scratch"><span>{t.name.split(" ").map(w => w[0]).join("")}</span></div>}
      </div>
      <div className="tcover__scan" />
    </div>
  );
}

export function Testimonials() {
  const T = site.testimonials;
  const [idx, setIdx] = useState(0);
  const [prev, setPrev] = useState(-1);
  const [playing, setPlaying] = useState(false);
  const deckRef = useRef<HTMLElement>(null);
  const playBtn = useMagnetic<HTMLButtonElement>(0.35);

  const cue = (i: number) => {
    const n = (i + T.length) % T.length;
    setIdx(cur => { if (cur !== n) setPrev(cur); return n; });
  };

  useEffect(() => {
    if (!playing) return;
    const id = setInterval(() => cue(idx + 1), 4500);
    return () => clearInterval(id);
  });

  const t = T[idx];
  return (
    <section className="testimonials" id="testimonials">
      <div className="band tex-scratch" aria-hidden="true"><Marquee items={site.testimonialsMarquee} speed={80} /></div>
      <h2 className="sr-only">Testimonials: what my clients say about me</h2>

      <div className="container">
        <Reveal className="sec-bar" variant="line">
          <p className="label"><span className="k">(02)</span> Testimonials</p>
          <p className="label">Click a name to cue</p>
        </Reveal>

        <div className="tst__grid">
          <aside className={`tst__deck${playing ? " is-playing" : ""}`} ref={deckRef}>
            <Reveal className="tst__screen" variant="wipe">
              <div className="tst__covers">
                {T.map((x, i) => <Cover key={i} t={x} className={i === idx ? "is-on" : i === prev ? "is-out" : ""} />)}
              </div>
              <p className="tst__counter pixel"><b key={idx} className="flipin">{pad(idx + 1)}</b><span>/{pad(T.length)}</span></p>
              <p className="tst__rec mono"><span className="tst__rec-dot" />Rec</p>
            </Reveal>
            <div className="tst__now">
              <p className="label muted">Now cued</p>
              <h3 className="tst__now-name roll"><span key={`n${idx}`}>{t.name}</span></h3>
              <p className="tst__now-role label muted roll"><span key={`r${idx}`}>{t.role}</span></p>
              <p className="tst__now-line serif roll"><span key={`l${idx}`}>{t.company} · Client story</span></p>
              <p className="tst__now-quote" key={`q${idx}`}>“{t.quote}”</p>
            </div>
            <div className="tst__transport">
              <button className="tbtn" type="button" onClick={() => cue(idx - 1)} aria-label="Previous testimonial"><Icon id="prev" /></button>
              <button className="tbtn tbtn--play" ref={playBtn} type="button" onClick={() => setPlaying(p => !p)} aria-label={playing ? "Pause" : "Play"}>
                <Icon id={playing ? "pause" : "play"} />
              </button>
              <button className="tbtn" type="button" onClick={() => cue(idx + 1)} aria-label="Next testimonial"><Icon id="next" /></button>
              <span className="tst__eq" aria-hidden="true">{Array.from({ length: 9 }, (_, i) => <i key={i} />)}</span>
            </div>
          </aside>

          <div className="tst__side">
            <p className="tst__cols label muted"><span>No.</span><span>Client</span><span>Company</span><span className="hide-s">Rating</span><span className="hide-s">Link</span></p>
            <ol className="tst__list">
              {T.map((x, i) => (
                <Reveal as="li" key={i} delay={i * 70} className={`tst__row${i === idx ? " is-active" : ""}`} style={{ opacity: i === idx ? 1 : Math.max(0.22, 1 - Math.abs(i - idx) * 0.2) }}>
                  <span className="tst__no">{pad(i + 1)}</span>
                  <button className="tst__pick" type="button" onClick={() => cue(i)}><HoverRoll text={x.name} /></button>
                  <span className="tst__co">{x.company}</span>
                  <Stars n={x.rating} className="tst__stars hide-s" />
                  <a className="tst__link hide-s" href={x.link} target="_blank" rel="noopener" aria-label={`${x.name} profile`}><Icon id="arrow" /></a>
                </Reveal>
              ))}
            </ol>

            <div className="tst__notes">
              <Reveal className="label" variant="line">Liner notes <span className="muted">· {site.notesTitle.toLowerCase()}</span></Reveal>
              <div className="tst__notes-grid">
                {site.notes.map((n, i) => (
                  <Reveal as="figure" key={i} delay={i * 120}>
                    <blockquote className="note__q">“{n.quote}”</blockquote>
                    <figcaption className="note__c label muted">{n.source} · {site.firstName} {site.lastName}</figcaption>
                  </Reveal>
                ))}
              </div>
            </div>
          </div>
        </div>

        <p className="label tst__rail-label">On record · {T.length} client stories</p>
        <div className="tst__rail" data-lenis-prevent-wheel>
          {T.map((x, i) => (
            <Reveal as="article" className="tcard" key={i} delay={i * 80}>
              <button className="tcard__media" type="button" aria-label={`Cue ${x.name}`} onClick={() => { cue(i); if (deckRef.current) scrollToEl(deckRef.current, -120); }}>
                <Cover t={x} />
                <span className="tcard__play"><Icon id="play" /></span>
              </button>
              <div className="tcard__cap">
                <div><h3 className="tcard__name">{x.name}</h3><p className="tcard__co">{x.company}</p></div>
                <a className="tcard__a" href={x.link} target="_blank" rel="noopener">Profile <Icon id="arrow" /></a>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Credentials() {
  const C = site.credentials;
  return (
    <section className="reviews" id="credentials">
      <Torn side="bottom" seed={2} className="torn--top" />
      <div className="container">
        <header className="reviews__head">
          <SplitText as="h2" className="reviews__title" text={C.title} />
          <a className="reviews__link mono" href={C.link} download>{C.linkLabel} <Icon id="arrow" /></a>
        </header>
        <Reveal className="reviews__panel" variant="scale">
          <div className="reviews__summary">
            <p className="reviews__name">{site.firstName} {site.lastName} · Credentials</p>
            <p className="reviews__intro">{C.intro}</p>
          </div>
          <div className="reviews__cards">
            {C.items.map((c, i) => (
              <Reveal as="article" className="rcard" key={i} delay={150 + i * 90}>
                <p className="rcard__top"><span className="rcard__n pixel">{pad(i + 1)}</span><span className="rcard__issuer label">{c.issuer}</span></p>
                <p className="rcard__q">{c.title}</p>
                <p className="rcard__v"><Icon id="check" /> Verified credential</p>
              </Reveal>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
