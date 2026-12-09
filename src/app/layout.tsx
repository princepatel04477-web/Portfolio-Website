import type { Metadata, Viewport } from "next";
import { DM_Sans, Fraunces, JetBrains_Mono, Silkscreen } from "next/font/google";
import localFont from "next/font/local";
import type { CSSProperties } from "react";
import { IconSprite } from "@/components/icons";
import { Grain, Preloader } from "@/components/Preloader";
import { ScrollEngine } from "@/lib/scroll";
import "./globals.css";

/* Fonts — swap any of these to change the typography */
// Big Shoulders as static instances (made from the variable font with fonttools).
// Huge variable-font glyphs are very slow for the GPU to rasterize; static ones are not.
const display = localFont({
  src: [
    { path: "../fonts/BigShoulders-700.woff2", weight: "700" },
    { path: "../fonts/BigShoulders-800.woff2", weight: "800" },
    { path: "../fonts/BigShoulders-900.woff2", weight: "900" },
  ],
  variable: "--ff-display",
  display: "swap",
  fallback: ["Impact", "Arial Narrow", "sans-serif"],
});
const text = DM_Sans({ subsets: ["latin"], variable: "--ff-text", display: "swap" });
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--ff-mono", display: "swap" });
const pixel = Silkscreen({ subsets: ["latin"], weight: ["400", "700"], variable: "--ff-pixel", display: "swap" });
const serif = Fraunces({ subsets: ["latin"], style: ["italic"], axes: ["opsz"], variable: "--ff-serif", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL("https://princepatel.dpdns.org"),
  title: "Prince Patel — AI Engineer, Full-Stack Developer & Founder",
  description:
    "Portfolio of Prince Patel: AI Engineer, Full-Stack Developer, and Founder & CTO of Varunya Technologies. 16+ production builds across AI pipelines, fintech, e-commerce and high-performance web.",
  openGraph: {
    title: "Prince Patel — AI Engineer & Full-Stack Developer",
    description: "Engineering scalable intelligence, distributed platforms, and high-motion digital experiences.",
    images: ["/work/varunya_thumbnail.jpg"],
    type: "website",
  },
};

export const viewport: Viewport = { themeColor: "#0c0d10" };

// Pre-rendered textures (regenerate with: node scripts/textures.mjs)
const textureVars = {
  "--tex-noise": 'url("/tex/noise.png")',
  "--tex-scratch": 'url("/tex/scratches.png")',
  "--tex-specks": 'url("/tex/specks.png")',
} as CSSProperties;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${text.variable} ${mono.variable} ${pixel.variable} ${serif.variable}`} style={textureVars}>
      <body>
        <IconSprite />
        <a className="skip-link" href="#main">Skip to content</a>
        <ScrollEngine />
        <Preloader />
        {children}
        <Grain />
      </body>
    </html>
  );
}
