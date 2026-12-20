import type { Metadata } from "next";
import LegalPage, { type LegalSection } from "@/components/legal-page";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Terms of use",
  description: `The terms for using the ${site.name} website.`,
  alternates: { canonical: `${site.url}/terms` },
};

const sections: LegalSection[] = [
  {
    heading: "About these terms",
    body: [
      `These terms apply to your use of ${site.url.replace("https://", "")}, run by ${site.legalName}. By using the site you agree to them. Work we do for clients is governed by the proposal or agreement signed for that work.`,
    ],
  },
  {
    heading: "Information on the site",
    body: [
      "Content on this site is general information about our services. Results, figures and case studies describe past work and are not a promise of the same results for you. Prices and plans shown can change until confirmed in writing.",
    ],
  },
  {
    heading: "Your use of the site",
    body: [
      "Give accurate details in our forms and use the site lawfully. Do not attempt to disrupt the site, access areas not meant for you, or send spam or automated requests through our forms.",
    ],
  },
  {
    heading: "Our content",
    body: [
      `Text, designs, logos and other material on this site belong to ${site.legalName} or the clients who allowed us to show them. Do not copy or reuse them without written permission. Client names and logos are shown with their permission and remain their property.`,
    ],
  },
  {
    heading: "Review QR and Google review service",
    body: [
      "Businesses that use our review QR codes or Google review reply service also agree to the Google review service terms linked below.",
    ],
  },
  {
    heading: "Links to other sites",
    body: ["The site links to other services such as Google, WhatsApp and Instagram. We are not responsible for their content or practices."],
  },
  {
    heading: "Liability",
    body: [
      "We work to keep the site accurate and available but provide it as it is. To the extent the law allows, we are not liable for losses arising from use of the site or reliance on its general information.",
    ],
  },
  {
    heading: "Governing law",
    body: ["These terms are governed by the laws of India. Courts in Karnal, Haryana have jurisdiction over any dispute about them."],
  },
  {
    heading: "Changes and contact",
    body: [`We may update these terms; the date at the top shows the latest version. Questions: ${site.email}.`],
  },
];

export default function TermsPage() {
  return (
    <LegalPage
      title="Terms of use"
      updated="20 December 2026"
      intro={`Please read these terms before using the ${site.name} website.`}
      sections={sections}
    />
  );
}
