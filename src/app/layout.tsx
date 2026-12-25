import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import Nav from "@/components/Nav";
import RegisterBar from "@/components/RegisterBar";
import Footer from "@/components/Footer";
import Analytics from "@/components/Analytics";
import { site } from "@/content/site";

// Fonts are kept in src/fonts, the same files as the DCA portal, so a build never depends on Google.
const display = localFont({
  src: [
    { path: "../fonts/cinzel-latin-400-normal.woff2", weight: "400" },
    { path: "../fonts/cinzel-latin-600-normal.woff2", weight: "600" },
    { path: "../fonts/cinzel-latin-700-normal.woff2", weight: "700" },
  ],
  variable: "--font-cinzel",
  display: "swap",
  fallback: ["Trajan Pro", "Georgia", "serif"],
});
const body = localFont({
  src: [
    { path: "../fonts/inria-serif-latin-400-normal.woff2", weight: "400", style: "normal" },
    { path: "../fonts/inria-serif-latin-400-italic.woff2", weight: "400", style: "italic" },
    { path: "../fonts/inria-serif-latin-700-normal.woff2", weight: "700", style: "normal" },
  ],
  variable: "--font-inria",
  display: "swap",
  fallback: ["Georgia", "Times New Roman", "serif"],
});
const deva = localFont({
  src: "../fonts/tiro-devanagari-hindi-devanagari-400-normal.woff2",
  variable: "--font-deva",
  display: "swap",
  preload: false,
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
    images: [{ url: "/img/brand/share.jpg", width: 1200, height: 630, alt: "India Australs 2027" }],
  },
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-GB" className={`${display.variable} ${body.variable} ${deva.variable}`}>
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
        <RegisterBar />
        <Analytics />
      </body>
    </html>
  );
}
