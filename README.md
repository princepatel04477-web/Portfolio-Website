# Prince Patel — Portfolio (Next.js)

Next.js 16 + React 19 + TypeScript. Smooth scroll with Lenis, micro-interactions with GSAP.

## Run it

```bash
npm install        # first time only
npm run dev        # http://localhost:3000 (live reload while editing)
npm run build && npm start   # production build
```

## Where to edit

| What | File |
| --- | --- |
| All text, projects, testimonials, links, stats | `src/content/site.ts` |
| Colors (accent, background, paper) | top of `src/app/globals.css` (`:root`) |
| Fonts | `src/app/layout.tsx` (Google Fonts via `next/font`) |
| Photos and project thumbnails | `public/` (`me.jpg`, `work/*`), `public/cv.pdf` |

## Sections

1. **Home**: 3D room. Scrolling flies the camera into the back wall; a spinning card ring then sweeps across the headline. The dot grid lights up under the cursor.
2. **Testimonials**: speed-reactive marquee, wipe-in cover deck, play/next transport, highlighted client list.
3. **Credentials**: torn-paper light section with certification cards.
4. **Selected work**: scroll-driven project reel, tilted 3D side rails, mouse-tilt frame, pixel cursor trail.
5. **Services**: fight-poster layout + comparison table.
6. **Process**: launch countdown (T-04 → liftoff) with rocket.
7. **Career**: giant split-letter word, duotone portrait, scramble/count-up stats.
8. **Contact**: six-line brief form (opens the visitor's mail app, or posts to `formEndpoint`).
9. **Footer**: outline/solid marquee.

Global details: pixel preloader, live film grain, scratch/speck textures, scramble-on-hover links, magnetic buttons, rolling nav section counter and scroll % ruler. `prefers-reduced-motion` turns motion off.

## Performance (60fps)

Measured with `npm run perf` (real wheel scrolling plus mouse movement in Chrome, on the GPU):
hero ~5ms per frame, hero hover ~9ms, work section ~4ms, full-page scroll ~8ms average.
All are inside the 16.7ms budget for 60fps.

Rules that keep it there. Please keep them when you edit:
- **Animate only `transform` and `opacity`.** Use Web Animations or CSS keyframes with plain values (no `var()` inside keyframes; that forces the browser to recompute styles every frame).
- **No layout reads during scroll.** Geometry is cached on resize (`absTop` / `progressAt` in `src/lib/scroll.tsx`).
- **No tiny repeating gradients, live SVG filters or blend modes in moving layers.** Dot grids, rulers, scanlines, grain and the rocket are pre-rendered PNGs in `public/tex/`. Regenerate them with `npm run textures` (it reads `--accent` from `globals.css`, so run it after changing the accent color).
- **Small images where things are small:** the ribbon and side rails use `public/work/sm/*` (720px). Add a project screenshot at full size in `public/work/` and a 720px copy in `public/work/sm/` with the same name.
- Off-screen sections use `content-visibility: auto` (`src/components/Perf.tsx`), so the browser skips them entirely.

## Deploy

Push to GitHub and import it in Vercel (no config needed), or run `npx vercel`.

`static-version/` holds the earlier plain HTML/CSS/JS build, kept for reference. Safe to delete.
