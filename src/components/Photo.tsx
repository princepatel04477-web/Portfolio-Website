/* eslint-disable @next/next/no-img-element */
import { site } from "@/content/site";
import { seeded } from "@/lib/utils";

/** The collage used wherever the portrait appears: accent plate, palm, cut-out figure. */
export function Collage({ className = "", palm = false, plate = "plate", tone = "sticker", alt = "" }: { className?: string; palm?: boolean; plate?: "plate" | "plate-torn" | "plate-tall"; tone?: "sticker" | "print"; alt?: string }) {
  return (
    <div className={`collage ${className}`}>
      <img className="collage__plate" src={`/art/${plate}.webp`} alt="" loading="lazy" decoding="async" draggable={false} />
      {palm && <img className="collage__palm" src="/art/palm.webp" alt="" loading="lazy" decoding="async" draggable={false} />}
      <img className="collage__me" src={site.images[tone]} alt={alt} loading="lazy" decoding="async" draggable={false} />
    </div>
  );
}

/** A torn paper edge, drawn as one jagged strip in the current colour. */
export function Torn({ className = "", seed = 3 }: { className?: string; seed?: number }) {
  const r = seeded(seed * 97 + 13);
  let d = "M0 40V16", x = 0, y = 16;
  while (x < 1440) {
    x = Math.min(1440, x + 4 + r() * 9);
    // wanders around the middle, with the odd sharper tooth
    y = 16 + (y - 16) * 0.62 + (r() - 0.5) * (r() > 0.86 ? 26 : 11);
    d += `L${x.toFixed(1)} ${y.toFixed(1)}`;
  }
  return <svg className={`torn ${className}`} viewBox="0 0 1440 40" preserveAspectRatio="none" aria-hidden="true"><path d={`${d}L1440 40Z`} /></svg>;
}
