import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Plus_Jakarta_Sans } from "next/font/google";
import "@/styles/globals.css";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { DemoBanner } from "@/components/DemoBanner";
import { JsonLd } from "@/components/JsonLd";
import { DEFAULT_OG_IMAGE, site } from "@/lib/site";
import { getCatalogSafe } from "@/lib/properties";

const font = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--font-sans", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: `${site.name} – Rental Flats, PGs & Houses near SRM Potheri`,
    template: `%s – ${site.name}`,
  },
  description: site.description,
  applicationName: site.name,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    siteName: site.name,
    locale: "en_IN",
    url: "/",
    title: `${site.name} – ${site.tagline}`,
    description: site.description,
    images: [DEFAULT_OG_IMAGE],
  },
  twitter: { card: "summary_large_image", title: `${site.name} – ${site.tagline}`, description: site.description, images: [DEFAULT_OG_IMAGE.url] },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  themeColor: "#0d2140",
  width: "device-width",
  initialScale: 1,
};

export default async function RootLayout({ children }: { children: ReactNode }) {
  const { catalog } = await getCatalogSafe();
  return (
    <html lang="en-IN" className={font.variable}>
      <body className="flex min-h-screen flex-col font-sans">
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@type": "RealEstateAgent",
            name: site.name,
            url: site.url,
            description: site.description,
            areaServed: "Potheri, Chennai, Tamil Nadu, India",
            ...(site.contactPhone ? { telephone: site.contactPhone } : {}),
          }}
        />
        {catalog?.isDemo && <DemoBanner />}
        <Navbar />
        <main id="main" className="flex-1">
          {children}
        </main>
        <Footer />
      </body>
    </html>
  );
}
