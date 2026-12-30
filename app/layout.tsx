import { COMPANY } from "@/data/company";
import type { Metadata, Viewport } from "next";
import "./globals.css";
import Motion from "@/components/Motion";

import { SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${COMPANY.brand} · ${COMPANY.tagline}`,
    template: "%s · Aracle",
  },
  description:
    "Du hast ein Anliegen, wir schauen, was möglich ist: Website, Branding, Video und Hosting aus Glarus. Dazu eigene Projekte wie Highside, Beer Game, Sakuto und Aracle Cloud.",
  applicationName: "Aracle",
  authors: [{ name: COMPANY.owner, url: SITE_URL }],
  creator: "Aracle",
  publisher: COMPANY.legalName,
  keywords: ["Aracle", "Glarus", "Webdesign Glarus", "Hosting Schweiz", "Content Creation", "Highside", "Swizzly", "Sakuto", "AracleSMP", "Zelda DE"],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "de_CH",
    url: SITE_URL,
    siteName: "Aracle",
    images: [{ url: "/og/aracle.jpg", width: 1200, height: 630, alt: `${COMPANY.brand}, ${COMPANY.tagline}` }],
  },
  twitter: { card: "summary_large_image", site: COMPANY.x.handle },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large" } },
  formatDetection: { telephone: false },
};

// Strukturierte Daten für Suchmaschinen: wer Aracle ist und wo.
const orgJsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": `${SITE_URL}/#org`,
      name: "Aracle",
      legalName: COMPANY.legalName,
      url: SITE_URL,
      logo: `${SITE_URL}/Brand_assets/logo/aracle-mark-white.png`,
      email: COMPANY.email,
      foundingDate: COMPANY.founded,
      founder: { "@type": "Person", name: COMPANY.owner },
      address: { "@type": "PostalAddress", addressLocality: COMPANY.city, postalCode: COMPANY.zip, addressRegion: COMPANY.region, addressCountry: COMPANY.countryCode },
      sameAs: [COMPANY.instagram.url, COMPANY.x.url, COMPANY.discord],
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      url: SITE_URL,
      name: "Aracle",
      inLanguage: "de-CH",
      publisher: { "@id": `${SITE_URL}/#org` },
    },
  ],
};

export const viewport: Viewport = {
  themeColor: "#0d0d0e",
  colorScheme: "dark",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="de-CH" className="[color-scheme:dark]" suppressHydrationWarning>
      <head>
        <link rel="preload" href="/fonts/satoshi-700.woff2" as="font" type="font/woff2" crossOrigin="" />
        <link rel="preload" href="/fonts/helvetica-neue-400.woff2" as="font" type="font/woff2" crossOrigin="" />
        <script
          dangerouslySetInnerHTML={{
            __html: "document.documentElement.classList.add('js')",
          }}
        />
      </head>
      <body id="top">
        <a
          href="#inhalt"
          className="sr-only z-[60] bg-aqua px-4 py-3 text-accent-ink focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
        >
          Zum Inhalt springen
        </a>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd) }} />
        {children}
        <Motion />
      </body>
    </html>
  );
}
