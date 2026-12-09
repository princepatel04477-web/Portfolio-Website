/* ==========================================================================
   Portfolio interactions
   - 3D room hero: scroll moves the camera into the room, then a card ring
     sweeps across the stacked headline
   - Nav: section counter, rolling section name, scroll % and progress ruler
   - Testimonials deck, work reel with tilted side rails, pricing reveal,
     launch-sequence process, recognition counters, contact brief form
   Content comes from js/content.js (window.SITE).
   ========================================================================== */
(() => {
  'use strict';

  const S = window.SITE || {};
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const ease = t => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const easeOut = t => 1 - Math.pow(1 - t, 3);
  const pad = (n, l = 2) => String(n).padStart(l, '0');
  const get = path => path.split('.').reduce((o, k) => (o == null ? o : o[k]), S);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const icon = (id, cls = '') => `<svg class="${cls}" aria-hidden="true"><use href="#i-${id}"/></svg>`;
  const stars = n => Array.from({ length: n || 5 }, () => icon('star')).join('');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const root = document.documentElement;

  const fullName = `${S.firstName || ''} ${S.lastName || ''}`.trim();
  const initials = `${(S.firstName || ' ')[0]}${(S.lastName || ' ')[0]}`.trim();

  /* ------------------------------------------------------------------
     Placeholder portrait (used wherever an image is left empty)
     ------------------------------------------------------------------ */
  const PORTRAIT = `<svg viewBox="0 0 400 500" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
    <defs><linearGradient id="pp-skin" x1="0" x2="1"><stop offset="0" stop-color="#3b3e45"/><stop offset=".55" stop-color="#9aa0a8"/><stop offset="1" stop-color="#2b2e34"/></linearGradient>
    <linearGradient id="pp-coat" x1="0" x2="1"><stop offset="0" stop-color="#14161a"/><stop offset=".5" stop-color="#3a3e46"/><stop offset="1" stop-color="#121417"/></linearGradient></defs>
    <path d="M30 500 C 40 410, 104 372, 166 358 L 234 358 C 296 372, 360 410, 370 500 Z" fill="url(#pp-coat)"/>
    <path d="M168 300 L 232 300 L 236 372 C 220 392, 180 392, 164 372 Z" fill="#6f747c"/>
    <path d="M122 182 C 118 118, 152 74, 202 72 C 254 70, 286 112, 280 182 C 286 176, 296 178, 297 192 C 298 208, 290 224, 278 226 C 272 270, 248 312, 200 316 C 152 312, 128 270, 122 226 C 110 224, 102 208, 103 192 C 104 178, 114 176, 122 182 Z" fill="url(#pp-skin)"/>
    <path d="M118 176 C 108 104, 156 56, 208 58 C 262 60, 300 104, 284 178 C 272 134, 250 112, 204 110 C 160 110, 132 132, 118 176 Z" fill="#17191d"/>
    <path d="M134 230 C 150 300, 250 300, 268 230 C 262 290, 236 318, 200 320 C 164 318, 140 290, 134 230 Z" fill="#1d1f24" opacity=".85"/>
  </svg>`;

  function photo(src, cut) {
    if (src) return `<img class="photo-img${cut ? ' photo-img--cut' : ''}" src="${esc(src)}" alt="" loading="lazy">`;
    return `<div class="ph"><div class="ph__block"></div>${PORTRAIT}</div>`;
  }

  /* ------------------------------------------------------------------
     Bindings: plain text + links from content.js
     ------------------------------------------------------------------ */
  const binds = {
    fullName,
    fullNameUpper: fullName.toUpperCase(),
    monogram: (S.firstName || 'P')[0],
    initialName: `${(S.firstName || ' ')[0]}. ${S.lastName || ''}`.toUpperCase()
  };
  $$('[data-bind]').forEach(el => {
    const k = el.dataset.bind;
    const v = k in binds ? binds[k] : get(k);
    if (v != null && v !== '') el.textContent = v;
  });
  $$('[data-href]').forEach(el => {
    const k = el.dataset.href;
    const v = k === 'mailto' ? (S.email ? `mailto:${S.email}` : '') : get(k);
    if (v) {
      el.href = v;
      if (/^https?:/.test(v)) { el.target = '_blank'; el.rel = 'noopener'; }
    }
  });
  $$('[data-img]').forEach(el => { el.innerHTML = photo((S.images || {})[el.dataset.img], true); });
  $$('[data-count]').forEach(el => { el.textContent = (get(el.dataset.count) || []).length; });
  $$('[data-year]').forEach(el => { el.textContent = new Date().getFullYear(); });
  if (!S.video) $('.contact')?.classList.add('no-video');

  /* ------------------------------------------------------------------
     Marquees
     ------------------------------------------------------------------ */
  $$('[data-marquee]').forEach(track => {
    const items = get(track.dataset.marquee) || [];
    const outline = track.hasAttribute('data-outline');
    let html = '';
    for (let r = 0; r < 3; r++) {
      items.forEach((t, i) => {
        html += `<span class="marquee__item${outline && i % 2 ? ' is-outline' : ''}">${esc(t)}${icon('ast', 'ast')}</span>`;
      });
    }
    track.innerHTML = `<span class="marquee__group">${html}</span><span class="marquee__group">${html}</span>`;
  });

  /* ------------------------------------------------------------------
     Sections + menu
     ------------------------------------------------------------------ */
  const sections = $$('[data-section]');
  const total = sections.length;
  $$('.nav__count').forEach(el => { el.textContent = `/ ${pad(total)}`; });

  const menuList = $('.menu__list');
  menuList.innerHTML = sections.map((s, i) =>
    `<li><a href="#${s.id}" style="transition-delay:${(i * 45)}ms"><span class="menu__i">${pad(i + 1)}</span><span>${esc(s.dataset.section)}</span>${icon('arrow')}</a></li>`).join('');
  $('.menu__socials').innerHTML = (S.socials || []).map(s => `<li><a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.label)}</a></li>`).join('');
  $('.footer__links').innerHTML =
    sections.filter(s => !['home', 'footer'].includes(s.id)).map(s => `<a href="#${s.id}">${esc(s.dataset.section)}</a>`).join('') +
    (S.socials || []).map(s => `<a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.label)}</a>`).join('');

  /* ------------------------------------------------------------------
     Hero room content
     ------------------------------------------------------------------ */
  const R = S.room || {};
  $('.wall--floor').innerHTML = (R.floor || []).map(t => `<div class="floor__band"><span>${esc(t)}</span></div>`).join('');
  $('.left__words').innerHTML = (R.leftWall || []).map(t => `<span>${esc(t)}</span>`).join('');
  $$('.right__panel').forEach((p, i) => {
    const b = (R.rightBadges || [])[i] || {};
    $('.right__kicker', p).textContent = b.kicker || '';
    $('.right__title', p).innerHTML = esc(b.title || '').replace(/ /g, '<br>');
  });
  $('.right__words').innerHTML = (R.rightPoster || []).map(t => `<span>${esc(t)}</span>`).join('');

  const stackHTML = (S.heroStack || []).map(w => {
    const num = /^\d+$/.test(w);
    return `<span class="stack__ln${num ? ' stack__ln--num' : ''}"><span class="stack__ghost">${esc(w)}</span><span class="stack__main">${esc(w)}</span></span>`;
  }).join('');
  $$('[data-stack]').forEach(el => { el.innerHTML = stackHTML; });

  const ringCards = S.ringCards || [];
  const ringArt = [initials, '30+', '</>', '5.0', 'GO', '✱', '→', '@'];
  $('.ring').innerHTML = ringCards.map((c, i) => `
    <div class="ring__card">
      <div class="ring__face"><div class="rc rc--${esc(c.tone || 'ink')}">
        <div class="rc__text"><span class="rc__kicker">${esc(c.kicker)}</span><span class="rc__title">${esc(c.title)}</span><span class="rc__sub">${esc(c.sub)}</span></div>
        <div class="rc__art"><span class="rc__big">${esc(c.art || ringArt[i % ringArt.length])}</span></div>
      </div></div>
      <div class="ring__face ring__face--back"></div>
    </div>`).join('');

  // Clone the nav onto the back wall so it "becomes" the real nav when the camera arrives
  const nav = $('#nav');
  const navClone = nav.cloneNode(true);
  navClone.removeAttribute('id');
  navClone.classList.add('nav--clone');
  navClone.setAttribute('aria-hidden', 'true');
  $$('[id]', navClone).forEach(e => e.removeAttribute('id'));
  $$('a, button', navClone).forEach(e => e.setAttribute('tabindex', '-1'));
  $('.nav__now', navClone).removeAttribute('aria-live');
  $('.back__nav').appendChild(navClone);
  const navs = [nav, navClone].map(n => ({
    fill: $('.nav__fill', n), pct: $('.nav__percent', n), idx: $('.nav__index', n), name: $('.nav__section-name', n)
  }));

  /* ------------------------------------------------------------------
     Testimonials
     ------------------------------------------------------------------ */
  const T = S.testimonials || [];
  const cover = t => `<div class="tcover"><div class="tcover__type"><p class="tcover__kicker">Client story</p><p class="tcover__co">${esc(t.company)}</p><p class="tcover__name">${esc(t.name)}</p></div><div class="tcover__art">${photo(t.photo, true)}</div></div>`;
  $('.tst__covers').innerHTML = T.map(cover).join('');
  $('.tst__list').innerHTML = T.map((t, i) => `
    <li class="tst__row">
      <span class="tst__no">${pad(i + 1)}</span>
      <button class="tst__pick" type="button" data-i="${i}">${esc(t.name)}</button>
      <span class="tst__co">${esc(t.company)}</span>
      <span class="tst__stars hide-s" aria-label="${t.rating || 5} out of 5">${stars(t.rating)}</span>
      <a class="tst__link hide-s" href="${esc(t.link || '#')}" target="_blank" rel="noopener" aria-label="${esc(t.name)} profile">${icon('arrow')}</a>
    </li>`).join('');
  $('.tst__notes-grid').innerHTML = (S.notes || []).map(n => `
    <figure><blockquote class="note__q">“${esc(n.quote)}”</blockquote><figcaption class="note__c label muted">${esc(n.source)} <span class="stars">${stars(5)}</span></figcaption></figure>`).join('');
  $('.tst__rail').innerHTML = T.map((t, i) => `
    <article class="tcard">
      <button class="tcard__media" type="button" data-i="${i}" aria-label="Cue ${esc(t.name)}">${cover(t)}</button>
      <div class="tcard__cap"><div><h3 class="tcard__name">${esc(t.name)}</h3><p class="tcard__co">${esc(t.company)}</p></div>
      <a class="tcard__a" href="${esc(t.link || '#')}" target="_blank" rel="noopener">Profile ${icon('arrow')}</a></div>
    </article>`).join('');

  const deck = $('.tst__deck');
  const covers = $$('.tst__covers .tcover');
  const rows = $$('.tst__row');
  let tIdx = -1, tTimer = null;

  function setRoll(el, text) {
    if (!el) return;
    el.innerHTML = `<span>${esc(text)}</span>`;
    el.classList.remove('rolling'); void el.offsetWidth; el.classList.add('rolling');
  }
  function cue(i) {
    if (!T.length) return;
    i = (i + T.length) % T.length;
    if (i === tIdx) return;
    const prev = tIdx;
    tIdx = i;
    covers.forEach((c, k) => {
      c.classList.toggle('is-on', k === i);
      c.classList.toggle('is-out', k === prev);
      if (k !== i && k !== prev) c.classList.remove('is-out');
    });
    rows.forEach((r, k) => {
      r.classList.toggle('is-active', k === i);
      r.style.opacity = k === i ? 1 : Math.max(.22, 1 - Math.abs(k - i) * .2);
    });
    const t = T[i];
    $('.tst__counter').innerHTML = `<b>${pad(i + 1)}</b><span>/${pad(T.length)}</span>`;
    setRoll($('.tst__now-name'), t.name);
    setRoll($('.tst__now-role'), t.role);
    setRoll($('.tst__now-line'), `${t.company} · Client story`);
    $('.tst__now-quote').textContent = `“${t.quote}”`;
  }
  function setPlaying(on) {
    clearInterval(tTimer);
    deck.classList.toggle('is-playing', on);
    const b = $('[data-t="play"]');
    b.innerHTML = icon(on ? 'pause' : 'play');
    b.setAttribute('aria-label', on ? 'Pause' : 'Play');
    if (on) tTimer = setInterval(() => cue(tIdx + 1), 4500);
  }
  $('[data-t="prev"]').addEventListener('click', () => cue(tIdx - 1));
  $('[data-t="next"]').addEventListener('click', () => cue(tIdx + 1));
  $('[data-t="play"]').addEventListener('click', () => setPlaying(!deck.classList.contains('is-playing')));
  $$('.tst__pick, .tcard__media').forEach(b => b.addEventListener('click', () => {
    cue(+b.dataset.i);
    if (b.classList.contains('tcard__media')) scrollToEl(deck, -120);
  }));
  cue(0);

  /* ------------------------------------------------------------------
     Reviews
     ------------------------------------------------------------------ */
  const RV = S.reviews || {};
  $('.reviews__score .stars').innerHTML = stars(5);
  $('.reviews__count').textContent = `${RV.count || (RV.items || []).length} reviews`;
  $('.reviews__cards').innerHTML = (RV.items || []).map(r => `
    <article class="rcard">
      <p class="rcard__top">${esc(RV.score || '5.0')} <span class="stars">${stars(5)}</span></p>
      <p class="rcard__q">“${esc(r.quote)}”</p>
      <p class="rcard__a">${esc(r.author)}</p>
      <p class="rcard__v">${icon('check')} Verified review</p>
    </article>`).join('');

  /* ------------------------------------------------------------------
     Work
     ------------------------------------------------------------------ */
  const P = S.projects || [];
  const mock = p => p.image
    ? `<img class="mock-img" src="${esc(p.image)}" alt="${esc(p.title)} website" loading="lazy">`
    : `<div class="mock" style="--c1:${esc(p.colors?.[0] || '#222')};--c2:${esc(p.colors?.[1] || '#ccc')}">
        <div class="mock__nav"><span class="mock__brand">${esc(p.title)}</span><span>Home</span><span>About</span><span>Work</span><span class="mock__btn">Get in touch</span></div>
        <p class="mock__h">${esc(p.headline)}</p>
        <div class="mock__p"><i></i><i></i><i></i></div>
        <div class="mock__cta"><b>Explore</b><b>Book a call</b></div>
        <div class="mock__art"></div>
      </div>`;
  $('.work__shots').innerHTML = P.map(p => `<div class="wshot">${mock(p)}</div>`).join('');
  $('.work__reel').innerHTML = P.map(p => `<span>${esc(p.title)}</span>`).join('');
  $('.work__ticks').innerHTML = P.map(() => '<i></i>').join('');
  const railHTML = shift => {
    let h = '';
    for (let r = 0; r < 4; r++) P.forEach((p, i) => {
      const k = (i + shift) % P.length;
      h += `<a class="wtile" href="${esc(P[k].url || '#')}" tabindex="-1" data-i="${k}">${mock(P[k])}</a>`;
    });
    return h;
  };
  const rails = $$('.work__rail-inner');
  rails.forEach((r, i) => { r.innerHTML = railHTML(i ? 0 : 0); });
  const work = $('.work');
  const shots = $$('.wshot');
  const ticks = $$('.work__ticks i');
  const tiles = $$('.wtile');
  let wIdx = -1;

  function setWork(i) {
    if (i === wIdx || !P.length) return;
    const prev = wIdx;
    wIdx = i;
    shots.forEach((s, k) => {
      s.classList.toggle('is-on', k === i);
      s.classList.toggle('was-on', k === prev);
      if (k !== i && k !== prev) s.classList.remove('was-on');
    });
    ticks.forEach((t, k) => t.classList.toggle('is-on', k === i));
    tiles.forEach(t => t.classList.toggle('is-active', +t.dataset.i === i));
    $('.work__reel').style.transform = `translateY(calc(${-i} * clamp(52px, 6.8vw, 118px)))`;
    $('.work__count').innerHTML = `<b>${pad(i + 1)}</b><span>/${pad(P.length)}</span>`;
    $('.work__tags').textContent = P[i].tags || '';
    $('.work__year').textContent = P[i].year || '';
    const f = $('.work__frame');
    f.href = P[i].url || '#';
    f.setAttribute('aria-label', `View ${P[i].title}`);
  }
  setWork(0);

  /* ------------------------------------------------------------------
     Pricing
     ------------------------------------------------------------------ */
  const PR = S.pricing || {};
  $$('[data-pricing]').forEach(el => {
    const v = get('pricing.' + el.dataset.pricing);
    if (Array.isArray(v)) el.innerHTML = v.map(t => `<span>${esc(t)}</span>`).join('');
    else if (v != null) el.textContent = v;
  });
  $('.compare__rows').innerHTML =
    `<div class="crow crow--price"><span class="crow__l">${esc(PR.left?.price)}</span><span class="crow__label label">Price range</span><span class="crow__r">${esc(PR.right?.price)}</span></div>` +
    (PR.rows || []).map(r => `<div class="crow"><span class="crow__l">${esc(r.left)}</span><span class="crow__label label">${esc(r.label)}</span><span class="crow__r">${esc(r.right)}</span></div>`).join('');
  $('.compare__chips').innerHTML = (PR.both || []).map(c => `<li>${esc(c)}</li>`).join('');

  /* ------------------------------------------------------------------
     Process
     ------------------------------------------------------------------ */
  const PS = S.process || [];
  $('.process__steps').innerHTML = PS.map((s, i) => `
    <li class="pstep">
      <span class="pstep__dot"></span><span class="pstep__code">T−${pad(PS.length - i)}</span>
      <span class="pstep__name">${esc(s.name)}</span><span class="pstep__badge">Wait</span>
      <p class="pstep__text">${esc(s.text)}</p>
    </li>`).join('');
  const process = $('.process');
  const psteps = $$('.pstep');
  let lastGo = -1;

  /* ------------------------------------------------------------------
     Recognition
     ------------------------------------------------------------------ */
  const RC = S.recognition || {};
  $('.rec__word').innerHTML = [...(RC.headline || '')].map((c, i) =>
    c === ' ' ? '<span class="ch sp"></span>' : `<span class="ch" style="transition-delay:${i * 55}ms">${esc(c)}</span>`).join('');
  $('.rec__word').setAttribute('aria-label', RC.headline || '');
  $('.rec__badges').innerHTML = (RC.badges || []).map(b => `<li class="label"><p class="rec__badge-org">${esc(b.org)}</p><p class="rec__badge-t">${esc(b.text)}</p></li>`).join('');
  $('.rec__stats').innerHTML = (RC.stats || []).map(s => `
    <div class="rstat"><p class="label muted">${esc(s.label)}</p><p class="rstat__v pixel" data-scramble="${esc(s.value)}">${esc(s.value)}</p><p class="rstat__c">${esc(s.caption)}</p></div>`).join('') +
    (RC.total ? `<div class="rstat rstat--total"><p class="label">${esc(RC.total.label)}</p><p class="rstat__v" data-countup="${+RC.total.value || 0}">${esc(RC.total.value)}</p><p class="rstat__c">${esc(RC.total.caption)}</p></div>` : '');

  // Torn paper edges
  function tear(el, jaggedSide) {
    let seed = el.offsetTop + 7;
    const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
    const pts = [];
    for (let x = 0; x <= 100; x += 0.9 + rnd() * 1.4) {
      const y = jaggedSide === 'bottom' ? 30 + rnd() * 60 : 10 + rnd() * 60;
      pts.push(`${Math.min(100, x).toFixed(2)}% ${y.toFixed(1)}%`);
    }
    pts.push(`100% ${jaggedSide === 'bottom' ? 60 : 40}%`);
    const poly = jaggedSide === 'bottom'
      ? ['0 0', '100% 0', ...pts.reverse(), '0 70%']
      : ['0 50%', ...pts, '100% 100%', '0 100%'];
    el.style.clipPath = `polygon(${poly.join(',')})`;
  }
  $$('.torn--top').forEach(el => tear(el, 'bottom'));
  $$('.torn--bottom').forEach(el => tear(el, 'top'));

  /* ------------------------------------------------------------------
     Contact brief form
     ------------------------------------------------------------------ */
  const form = $('.brief');
  const chipsBox = $('.brief__chips');
  chipsBox.innerHTML = (S.budgets || []).map(b => `<button class="chip" type="button" aria-pressed="false" data-budget="${esc(b.name)}"><b>${esc(b.name)}</b><span>${esc(b.range)}</span></button>`).join('');
  const chips = $$('.chip', chipsBox);
  const selectBudget = name => {
    chips.forEach(c => c.setAttribute('aria-pressed', String(c.dataset.budget === name)));
    updateFilled();
  };
  chips.forEach(c => c.addEventListener('click', () => selectBudget(c.getAttribute('aria-pressed') === 'true' ? '' : c.dataset.budget)));
  $$('[data-pick]').forEach(a => a.addEventListener('click', () => {
    const side = a.dataset.pick;
    if (PR[side]?.budget) selectBudget(PR[side].budget);
    const msg = form.elements.message;
    if (!msg.value) msg.value = `I'm interested in the "${(PR[side]?.name || []).join(' ')}" package.`;
    updateFilled();
  }));
  function updateFilled() {
    const lines = $$('.brief__line', form);
    let n = 0;
    lines.forEach(line => {
      const field = $('input, textarea', line);
      const filled = field ? field.value.trim() !== '' : chips.some(c => c.getAttribute('aria-pressed') === 'true');
      line.classList.toggle('is-filled', filled);
      n += filled ? 1 : 0;
    });
    $('.brief__filled').textContent = `${pad(n)}/${pad(lines.length)}`;
    $('.brief__progress span').style.transform = `scaleX(${n / lines.length})`;
  }
  form.addEventListener('input', updateFilled);
  form.addEventListener('submit', async e => {
    e.preventDefault();
    const f = form.elements;
    const err = $('.brief__error');
    const email = f.email.value.trim();
    if (!f.name.value.trim()) { err.textContent = 'Please add your name.'; f.name.focus(); return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { err.textContent = 'Please add a valid email.'; f.email.focus(); return; }
    if (!f.message.value.trim()) { err.textContent = 'Please write a short message.'; f.message.focus(); return; }
    err.textContent = '';
    const budget = (chips.find(c => c.getAttribute('aria-pressed') === 'true') || {}).dataset?.budget || '';
    const data = { name: f.name.value, phone: f.phone.value, email, location: f.location.value, budget, message: f.message.value };
    if (S.formEndpoint) {
      try {
        const res = await fetch(S.formEndpoint, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(data) });
        if (!res.ok) throw new Error(res.status);
      } catch (_) { err.textContent = `Something went wrong. Email me directly at ${S.email}.`; return; }
    } else {
      const body = Object.entries(data).map(([k, v]) => `${k}: ${v}`).join('\n');
      window.location.href = `mailto:${S.email}?subject=${encodeURIComponent('New project brief from ' + data.name)}&body=${encodeURIComponent(body)}`;
    }
    form.classList.add('is-sent');
  });
  updateFilled();

  /* ------------------------------------------------------------------
     Menu
     ------------------------------------------------------------------ */
  const menu = $('#menu');
  const burger = $('.nav__burger', nav);
  menu.inert = true;
  function setMenu(open) {
    document.body.classList.toggle('menu-open', open);
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    menu.setAttribute('aria-hidden', String(!open));
    menu.inert = !open;
    if (lenis) open ? lenis.stop() : lenis.start();
    if (open) setTimeout(() => $('a', menu)?.focus(), 300);
  }
  burger.addEventListener('click', () => setMenu(!document.body.classList.contains('menu-open')));
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && document.body.classList.contains('menu-open')) { setMenu(false); burger.focus(); }
  });

  /* ------------------------------------------------------------------
     Smooth scrolling (Lenis, optional) + anchor links
     ------------------------------------------------------------------ */
  let lenis = null;
  if (!reduce && window.Lenis) {
    lenis = new window.Lenis({ lerp: 0.09, smoothWheel: true, wheelMultiplier: 1 });
    const raf = t => { lenis.raf(t); requestAnimationFrame(raf); };
    requestAnimationFrame(raf);
  }
  function scrollToEl(el, offset = 0) {
    const y = el.getBoundingClientRect().top + window.scrollY + offset;
    if (lenis) lenis.scrollTo(y, { duration: 1.4 });
    else window.scrollTo({ top: y, behavior: reduce ? 'auto' : 'smooth' });
  }
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const id = a.getAttribute('href').slice(1);
    const target = id ? document.getElementById(id) : null;
    if (!target) return;
    e.preventDefault();
    if (document.body.classList.contains('menu-open')) setMenu(false);
    let offset = 0;
    if (id === 'home') offset = 0;
    else if (id === 'work' || id === 'process') offset = 2;
    else offset = -(nav.offsetHeight - 1);
    if (id === 'contact') offset = -(nav.offsetHeight + 10);
    scrollToEl(target, offset);
    history.replaceState(null, '', '#' + id);
  });

  /* ------------------------------------------------------------------
     Layout measurements
     ------------------------------------------------------------------ */
  const room = $('.room');
  const camera = $('.room__camera');
  const inside = $('.room__inside');
  const mover = $('.ring-mover');
  const ringEl = $('.ring');
  const hint = $('.room__hint');
  const outerWalls = $$('.wall--left, .wall--right, .wall--floor, .wall--ceiling');
  const ghostSets = $$('[data-stack]').map(st => $$('.stack__ln', st).map(ln => ({ g: $('.stack__ghost', ln), m: $('.stack__main', ln), mw: 0, gw: 0 })));
  let W = 0, H = 0, D = 0, Pp = 0, railTravel = 0;

  function measure() {
    W = root.clientWidth;
    H = window.innerHeight;
    Pp = Math.max(W, H) * 0.72;
    D = Pp * 1.3;
    root.style.setProperty('--W', W + 'px');
    root.style.setProperty('--H', H + 'px');
    root.style.setProperty('--P', Pp + 'px');
    root.style.setProperty('--D', D + 'px');

    ghostSets.forEach(set => set.forEach(o => { o.mw = o.m.offsetWidth; o.gw = o.g.offsetWidth; }));

    // ring geometry
    const n = Math.max(ringCards.length, 3);
    const cw = W < 760 ? W * 0.6 : clamp(W * 0.27, 260, 460);
    const ch = cw * 0.6;
    const radius = cw / (2 * Math.tan(Math.PI / n)) + 16;
    const scene = $('.ring-scene');
    scene.style.setProperty('--cw', cw + 'px');
    scene.style.setProperty('--ch', ch + 'px');
    $$('.ring__card').forEach((c, i) => { c.style.transform = `rotateY(${(i * 360) / n}deg) translateZ(${radius}px)`; });

    // sticky section lengths
    if (reduce) room.style.height = H + 'px';
    work.style.height = `${H + Math.max(P.length * 0.55, 2.6) * H}px`;
    const inner = rails[0];
    railTravel = inner ? Math.max(0, inner.scrollHeight - H * 0.9) : 0;
    update();
  }

  /* ------------------------------------------------------------------
     Scroll-driven updates
     ------------------------------------------------------------------ */
  const progressOf = el => {
    const r = el.getBoundingClientRect();
    const len = r.height - H;
    return len > 0 ? clamp(-r.top / len) : (r.top <= 0 ? 1 : 0);
  };
  let curSection = -1, ringBase = 0, ringOn = false;
  const ZOOM_END = 0.36;

  function updateRoom() {
    if (reduce) {
      document.body.classList.add('nav-live');
      camera.style.transform = 'translateZ(0px)';
      return;
    }
    const r = room.getBoundingClientRect();
    if (r.bottom < 0) {
      // hero is off-screen: park it in its final state
      ringOn = false;
      document.body.classList.add('nav-live');
      inside.classList.add('is-on');
      camera.style.visibility = 'hidden';
      hint.style.opacity = 0;
      return;
    }
    const p = progressOf(room);
    const z = ease(clamp(p / ZOOM_END));
    const arrived = p >= ZOOM_END - 0.0005;
    camera.style.transform = `translateZ(${(arrived ? D : z * D).toFixed(2)}px)`;
    const fade = 1 - clamp((z - 0.84) / 0.15);
    outerWalls.forEach(w => { w.style.opacity = fade; });
    camera.style.visibility = arrived ? 'hidden' : '';
    inside.classList.toggle('is-on', arrived);
    document.body.classList.toggle('nav-live', arrived);
    hint.style.opacity = p < 0.015 ? 1 : 0;

    // echo words: ghost slides from the right of each word to the left, then collapses to a bar
    const g = clamp((p - 0.04) / 0.8);
    ghostSets.forEach(set => set.forEach(o => {
      const x0 = o.mw + 6, x1 = -o.gw - 6;
      if (g < 0.6) {
        o.g.style.transform = `translateX(${lerp(x0, x1, ease(g / 0.6)).toFixed(1)}px)`;
      } else {
        o.g.style.transform = `translateX(${x1}px) scaleX(${lerp(1, 0.05, easeOut((g - 0.6) / 0.4)).toFixed(3)})`;
      }
    }));

    // ring sweeps bottom-left → centre → top-right
    const rp = clamp((p - ZOOM_END) / (1 - ZOOM_END));
    const s = rp < 0.5 ? 0.5 - Math.pow((0.5 - rp) * 2, 1.7) / 2 : 0.5 + Math.pow((rp - 0.5) * 2, 1.7) / 2;
    const x = lerp(-0.46 * W, 0.44 * W, s);
    const y = lerp(0.62 * H, -0.5 * H, s);
    mover.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) rotateZ(-9deg) rotateX(-4deg)`;
    ringBase = rp * 300;
    ringOn = arrived;
  }

  function updateWork() {
    const r = work.getBoundingClientRect();
    if (r.bottom < 0 || r.top > H) return;
    const p = progressOf(work);
    setWork(Math.min(P.length - 1, Math.floor(p * P.length * 0.9999)));
    if (W <= 1100) return;
    const ty = -p * railTravel;
    rails.forEach(inner => {
      inner.style.transform = `translate3d(0, ${ty.toFixed(1)}px, 0)`;
      const top = inner.parentElement.getBoundingClientRect().top;
      $$('.wtile', inner).forEach(t => {
        const cy = top + t.offsetTop + t.offsetHeight / 2 + ty;
        if (cy < -300 || cy > H + 300) return;
        const d = clamp((cy - H / 2) / (H / 2), -1.4, 1.4);
        const a = Math.abs(d);
        t.style.transform = `rotateX(${(-d * 34).toFixed(2)}deg) scale(${(1 - a * 0.1).toFixed(3)})`;
        t.style.filter = a > 0.45 ? `blur(${(Math.round((a - 0.45) * 6) / 2)}px)` : 'none';
        t.style.opacity = (1 - Math.max(0, a - 0.9)).toFixed(2);
      });
    });
  }

  function updateProcess() {
    const r = process.getBoundingClientRect();
    if (r.bottom < 0 || r.top > H) return;
    const p = progressOf(process);
    const n = PS.length;
    let go = 0;
    for (let i = 0; i < n; i++) if (p >= 0.08 + i * 0.18) go = i + 1;
    const launched = p >= 0.84;
    psteps.forEach((s, i) => {
      const on = i < go;
      s.classList.toggle('is-go', on);
      s.classList.toggle('is-next', i === go);
      $('.pstep__badge', s).textContent = on ? 'Go' : 'Wait';
    });
    if (go !== lastGo) {
      lastGo = go;
      const num = $('.process__t-num');
      num.textContent = pad(n - go);
      const t = $('.process__t');
      t.classList.remove('tick'); void t.offsetWidth; t.classList.add('tick');
    }
    $('.process__clock').textContent = `T−00:${pad(Math.max(0, Math.round(10 * (1 - p / 0.84))))}`;
    $('.process__status-text').textContent = launched ? 'Liftoff · We have a website'
      : go ? PS[go - 1].status : 'Standing by · Mechanism open';
    $('.process__progress span').style.transform = `scaleX(${clamp(p / 0.84).toFixed(3)})`;
    $('.process__alt .pixel').textContent = pad(Math.round(clamp((p - 0.84) / 0.14) * 999), 3);
    process.classList.toggle('is-live', go > 0);
    process.classList.toggle('is-go', go > 0);
    process.classList.toggle('is-armed', go >= n);
    process.classList.toggle('is-launched', launched);
  }

  function updateNav() {
    const max = document.documentElement.scrollHeight - H;
    const pct = max > 0 ? clamp(window.scrollY / max) : 0;
    const pctText = pad(Math.round(pct * 100), 3) + '%';
    navs.forEach(n => {
      n.fill.style.clipPath = `inset(0 ${(100 - pct * 100).toFixed(2)}% 0 0)`;
      n.pct.textContent = pctText;
    });
    let idx = 0;
    sections.forEach((s, i) => { if (s.getBoundingClientRect().top <= H * 0.45) idx = i; });
    if (max > 0 && window.scrollY >= max - 4) idx = sections.length - 1;
    if (idx !== curSection) {
      curSection = idx;
      navs.forEach(n => {
        n.idx.textContent = pad(idx + 1);
        n.idx.classList.remove('flash'); void n.idx.offsetWidth; n.idx.classList.add('flash');
        n.name.textContent = sections[idx].dataset.section;
        n.name.classList.remove('rolling'); void n.name.offsetWidth; n.name.classList.add('rolling');
      });
      $$('.menu__list a').forEach((a, i) => a.classList.toggle('is-current', i === idx));
    }
  }

  let queued = false;
  function update() {
    queued = false;
    updateRoom();
    updateWork();
    updateProcess();
    updateNav();
  }
  const requestUpdate = () => { if (!queued) { queued = true; requestAnimationFrame(update); } };
  window.addEventListener('scroll', requestUpdate, { passive: true });
  if (lenis) lenis.on('scroll', requestUpdate);

  let lastW = 0;
  window.addEventListener('resize', () => {
    // ignore mobile URL-bar height jitter
    if (root.clientWidth === lastW && Math.abs(window.innerHeight - H) < 120) return;
    lastW = root.clientWidth;
    measure();
  });

  // Continuous ring spin on top of the scroll-driven angle
  let drift = 0, lastT = performance.now();
  function spin(t) {
    const dt = Math.min(64, t - lastT);
    lastT = t;
    if (ringOn && !reduce) {
      drift += dt * 0.006;
      ringEl.style.transform = `rotateY(${-(ringBase + drift).toFixed(2)}deg)`;
    }
    requestAnimationFrame(spin);
  }
  requestAnimationFrame(spin);

  /* ------------------------------------------------------------------
     Reveal on scroll + counters
     ------------------------------------------------------------------ */
  function scramble(el) {
    const final = el.dataset.scramble;
    let f = 0;
    const id = setInterval(() => {
      f++;
      el.textContent = [...final].map((c, i) => (/\d/.test(c) && f < 14 + i * 4 ? Math.floor(Math.random() * 10) : c)).join('');
      if (f > 14 + final.length * 4) { clearInterval(id); el.textContent = final; }
    }, 45);
  }
  function countUp(el) {
    const end = +el.dataset.countup;
    const t0 = performance.now();
    const step = t => {
      const k = clamp((t - t0) / 1600);
      el.textContent = Math.round(end * easeOut(k));
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }
  const io = new IntersectionObserver(entries => entries.forEach(e => {
    if (!e.isIntersecting) return;
    const el = e.target;
    el.classList.add('in');
    if (el.classList.contains('rec__stats') && !reduce) {
      $$('[data-scramble]', el).forEach(scramble);
      $$('[data-countup]', el).forEach(countUp);
    }
    io.unobserve(el);
  }), { threshold: 0.18, rootMargin: '0px 0px -6% 0px' });
  $$('[data-reveal], .crow, .rec__word, .rec__hero, .rec__stats').forEach((el, i) => {
    if (el.classList.contains('crow')) el.style.transitionDelay = `${(i % 7) * 70}ms`;
    io.observe(el);
  });

  /* ------------------------------------------------------------------
     Go
     ------------------------------------------------------------------ */
  lastW = root.clientWidth;
  measure();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);
  window.addEventListener('load', measure);
})();
