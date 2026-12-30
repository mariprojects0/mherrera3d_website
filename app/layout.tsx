import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Anton, Cormorant, Fraunces, IBM_Plex_Mono, Instrument_Sans, Nunito, Syne } from "next/font/google";
import { Passage } from "@/components/Passage";
import { retry } from "@/lib/retry";
import { share } from "@/lib/share";
import "./globals.css";

// The site speaks in Syne and Instrument Sans. Each project brings the type of its own film.
const syne = Syne({ subsets: ["latin"], weight: ["700", "800"], variable: "--syne" });
const sans = Instrument_Sans({ subsets: ["latin"], weight: ["400", "600"], variable: "--sans" });
const nunito = Nunito({ subsets: ["latin"], weight: "900", variable: "--nunito" });
const fraunces = Fraunces({ subsets: ["latin"], weight: "800", variable: "--fraunces" });
const anton = Anton({ subsets: ["latin"], weight: "400", variable: "--anton" });
const mono = IBM_Plex_Mono({ subsets: ["latin"], weight: ["400", "600"], variable: "--mono" });
const cormorant = Cormorant({ subsets: ["latin"], weight: ["500", "600"], variable: "--cormorant" });

export const metadata: Metadata = {
  // tells Google which address is the real one: the site also answers at www and at workers.dev
  metadataBase: new URL("https://marianaherreratovar.com"), alternates: { canonical: "./" },
  title: { default: "Mariana Herrera Tovar | 3D Artist & Motion Designer", template: "%s | Mariana Herrera Tovar" },
  description: "3D product animation and title sequences by Mariana Herrera Tovar, a 3D motion designer from Colombia based in Atlanta.",
  icons: { icon: [{ url: "/favicon.ico", sizes: "32x32" }, { url: "/icon.svg", type: "image/svg+xml" }], apple: "/apple-touch-icon.png" },
  ...share("home", "The logo of Mariana Herrera Tovar in metal"),
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: "#000000" };

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${syne.variable} ${sans.variable} ${nunito.variable} ${cormorant.variable} ${anton.variable} ${fraunces.variable} ${mono.variable}`}>
      <head><script dangerouslySetInnerHTML={{ __html: `(${retry})()` }} /></head>
      <body>
        {/* Cloudflare Web Analytics counts the visits: it adds its own script to every page of the domain */}
        {children}<Passage />
      </body>
    </html>
  );
}
