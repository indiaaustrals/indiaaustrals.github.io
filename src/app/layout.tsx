import type { Metadata } from "next";
import { Cormorant_Garamond, IBM_Plex_Sans, IBM_Plex_Mono } from "next/font/google";
import "./globals.css";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import { site } from "@/content/site";

const display = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-cormorant",
  display: "swap",
});
const sans = IBM_Plex_Sans({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  variable: "--font-plex",
  display: "swap",
});
const mono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-plex-mono",
  display: "swap",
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
      </body>
    </html>
  );
}
