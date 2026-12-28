import type { Metadata } from "next";
import Showcase from "@/components/showcase/showcase";
import FinalCTA from "@/components/final-cta";
import { getPortfolioJsonLd } from "@/lib/seo";

const url = "https://www.createverse.in/portfolio";
const title = "Website & Software Portfolio";
const description =
  "Websites and software made by CreateVerse, Karnal: business websites, a mobile store, a property site, a furniture brand, CRM and GST billing. Scroll through each one.";

export const metadata: Metadata = {
  title,
  description,
  keywords: [
    "website development portfolio",
    "web development portfolio India",
    "website designer portfolio Karnal",
    "websites made by CreateVerse",
    "CRM software portfolio",
  ],
  alternates: { canonical: url },
  openGraph: {
    title: `${title} — CreateVerse`,
    description,
    url,
    siteName: "CreateVerse",
    locale: "en_IN",
    type: "website",
    images: [{ url: "/logo.png", width: 1200, height: 630, alt: "CreateVerse portfolio" }],
  },
  twitter: { card: "summary_large_image", title: `${title} — CreateVerse`, description, images: ["/logo.png"] },
};

export default function PortfolioPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(getPortfolioJsonLd()) }} />
      <Showcase />
      <FinalCTA />
    </>
  );
}
