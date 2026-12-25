import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import Analytics from "@/components/Analytics";
import { site } from "@/content/site";

// Fonts are kept in src/fonts (latin subset from Google Fonts, see scripts/fetch-fonts.py),
// so a build never depends on reaching Google.
const display = localFont({
  src: "../fonts/cormorant-garamond-var.woff2",
  weight: "500 700",
  variable: "--font-cormorant",
  display: "swap",
  fallback: ["Georgia", "serif"],
});
const sans = localFont({
  src: "../fonts/ibm-plex-sans-var.woff2",
  weight: "300 600",
  variable: "--font-plex",
  display: "swap",
  fallback: ["ui-sans-serif", "system-ui", "sans-serif"],
});
const mono = localFont({
  src: [
    { path: "../fonts/ibm-plex-mono-400.woff2", weight: "400" },
    { path: "../fonts/ibm-plex-mono-500.woff2", weight: "500" },
  ],
  variable: "--font-plex-mono",
  display: "swap",
  fallback: ["ui-monospace", "monospace"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://indiaaustrals.github.io"),
  keywords: ["Australs 2027", "Australasian Intervarsity Debating Championship", "India Australs", "debating", "IIT Delhi", "New Delhi"],
  title: { default: `${site.name}. ${site.longName}`, template: `%s · ${site.name}` },
  description: `The Australasian Intervarsity Debating Championship comes to India. ${site.datesLabel}, at ${site.venue}, ${site.city}.`,
  openGraph: {
    title: site.name,
    description: `${site.longName}. ${site.datesLabel}, ${site.venue}, ${site.city}.`,
    type: "website",
    url: "/",
    siteName: site.name,
    images: [{ url: "/img/photos/iitd-main-building-2.webp", width: 1400, height: 1050, alt: "IIT Delhi, the venue for Australs 2027" }],
  },
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${sans.variable} ${mono.variable}`}>
      <head>
        <meta name="theme-color" content="#1f3969" />
      </head>
      <body className="flex min-h-dvh flex-col">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:absolute focus:left-3 focus:top-3 focus:z-50 focus:bg-navy focus:px-4 focus:py-2 focus:text-cream"
        >
          Skip to content
        </a>
        <Nav />
        <main id="main" className="flex-1">{children}</main>
        <Footer />
        <Analytics />
      </body>
    </html>
  );
}
