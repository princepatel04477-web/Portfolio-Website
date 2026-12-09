/* eslint-disable @next/next/no-img-element */
import { seeded } from "@/lib/utils";

/** Placeholder portrait (shown until a real photo is set in site.ts). */
function Portrait() {
  return (
    <svg className="ph__fig" viewBox="0 0 400 500" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
      <defs>
        <linearGradient id="pp-skin" x1="0" x2="1"><stop offset="0" stopColor="#3b3e45" /><stop offset=".55" stopColor="#9aa0a8" /><stop offset="1" stopColor="#2b2e34" /></linearGradient>
        <linearGradient id="pp-coat" x1="0" x2="1"><stop offset="0" stopColor="#14161a" /><stop offset=".5" stopColor="#3a3e46" /><stop offset="1" stopColor="#121417" /></linearGradient>
      </defs>
      <path d="M30 500 C 40 410, 104 372, 166 358 L 234 358 C 296 372, 360 410, 370 500 Z" fill="url(#pp-coat)" />
      <path d="M168 300 L 232 300 L 236 372 C 220 392, 180 392, 164 372 Z" fill="#6f747c" />
      <path d="M122 182 C 118 118, 152 74, 202 72 C 254 70, 286 112, 280 182 C 286 176, 296 178, 297 192 C 298 208, 290 224, 278 226 C 272 270, 248 312, 200 316 C 152 312, 128 270, 122 226 C 110 224, 102 208, 103 192 C 104 178, 114 176, 122 182 Z" fill="url(#pp-skin)" />
      <path d="M118 176 C 108 104, 156 56, 208 58 C 262 60, 300 104, 284 178 C 272 134, 250 112, 204 110 C 160 110, 132 132, 118 176 Z" fill="#17191d" />
      <path d="M134 230 C 150 300, 250 300, 268 230 C 262 290, 236 318, 200 320 C 164 318, 140 290, 134 230 Z" fill="#1d1f24" opacity=".85" />
    </svg>
  );
}

/**
 * A photo with the poster treatment: grayscale + grain/scratches.
 * tone "duo" tints it with the accent color. fit "contain" suits cut-out PNGs.
 */
export function Photo({ src, alt = "", tone = "gray", fit = "cover", position = "50% 20%" }: { src?: string; alt?: string; tone?: "gray" | "duo"; fit?: "cover" | "contain"; position?: string }) {
  if (src)
    return (
      <div className={`photo photo--${tone}`}>
        <img className={`photo-img photo-img--${fit}`} src={src} alt={alt} loading="lazy" style={{ objectPosition: position }} />
        <div className="photo__tint" />
        <div className="photo__fx tex-scratch" />
      </div>
    );
  return (
    <div className="ph">
      <div className="ph__block tex-scratch" />
      <Portrait />
      <div className="ph__halftone" />
    </div>
  );
}

/** Torn paper edge. `side` is the jagged side of this strip. */
export function Torn({ side, seed = 3, className = "" }: { side: "top" | "bottom"; seed?: number; className?: string }) {
  const r = seeded(seed * 97 + 13);
  const pts: string[] = [];
  for (let x = 0; x <= 100; x += 0.9 + r() * 1.4) {
    const y = side === "bottom" ? 30 + r() * 60 : 10 + r() * 60;
    pts.push(`${Math.min(100, x).toFixed(2)}% ${y.toFixed(1)}%`);
  }
  pts.push(`100% ${side === "bottom" ? 60 : 40}%`);
  const poly = side === "bottom" ? ["0 0", "100% 0", ...pts.reverse(), "0 70%"] : ["0 50%", ...pts, "100% 100%", "0 100%"];
  return <div className={`torn ${className}`} aria-hidden="true" style={{ clipPath: `polygon(${poly.join(",")})` }} />;
}
