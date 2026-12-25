import type { Metadata, Viewport } from "next";
import { Hanken_Grotesk, Instrument_Serif, Red_Hat_Mono } from "next/font/google";
import localFont from "next/font/local";
import { IconSprite } from "@/components/icons";
import { Preloader } from "@/components/Preloader";
import { ScrollEngine } from "@/lib/scroll";
import "./globals.css";

/* Fonts — swap any of these to change the typography */
// Antonio and Doto are static instances (cut from the variable fonts with fonttools):
// huge variable-font glyphs are slow for the GPU to rasterize, static ones are not.
const display = localFont({
  src: [
    { path: "../fonts/Antonio-500.woff2", weight: "500" },
    { path: "../fonts/Antonio-600.woff2", weight: "600" },
    { path: "../fonts/Antonio-700.woff2", weight: "700" },
  ],
  variable: "--ff-display",
  display: "swap",
  fallback: ["Impact", "Arial Narrow", "sans-serif"],
});
const pixel = localFont({
  src: [
    { path: "../fonts/Doto-700.woff2", weight: "700" },
    { path: "../fonts/Doto-800.woff2", weight: "800" },
    { path: "../fonts/Doto-900.woff2", weight: "900" },
  ],
  variable: "--ff-pixel",
  display: "swap",
  fallback: ["monospace"],
});
const text = Hanken_Grotesk({ subsets: ["latin"], variable: "--ff-text", display: "swap" });
const mono = Red_Hat_Mono({ subsets: ["latin"], variable: "--ff-mono", display: "swap" });
const serif = Instrument_Serif({ subsets: ["latin"], weight: "400", style: ["italic"], variable: "--ff-serif", display: "swap" });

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

export const viewport: Viewport = { themeColor: "#0d0d0d" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${text.variable} ${mono.variable} ${pixel.variable} ${serif.variable}`}>
      <body>
        <IconSprite />
        <a className="skip-link" href="#main">Skip to content</a>
        <ScrollEngine />
        <Preloader />
        {children}
      </body>
    </html>
  );
}
