import type { Metadata } from "next";
import LegalPage, { type LegalSection } from "@/components/legal-page";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Privacy policy",
  description: `How ${site.name} collects, uses and protects information from visitors, enquiries and clients.`,
  alternates: { canonical: `${site.url}/privacy-policy` },
};

const sections: LegalSection[] = [
  {
    heading: "Who we are",
    body: [
      `${site.name} is operated by ${site.legalName}, ${site.address}. In this policy “we” and “us” mean ${site.legalName}. Write to ${site.email} with any question about your information.`,
    ],
  },
  {
    heading: "Information you give us",
    body: [
      "Enquiry and contact forms: your name and phone or WhatsApp number, and, if you choose to add them, your email, company, the service you are interested in, your budget and your message.",
      "When you submit a form, we save these details and use WhatsApp to pass them to our team. If WhatsApp opens with the details typed in, that message is sent only if you press Send.",
      "Review QR and Google review service sign-up: your business name, your name, your phone number and the business category you select.",
      "Review pages that a business shares with its customers: the star rating you choose, the review draft and language, the service and city you pick, and whether you copied the review to post on Google. We do not ask for your name or contact details on these pages.",
      "Messages you send us by phone, WhatsApp, email or Instagram.",
    ],
  },
  {
    heading: "Information collected automatically",
    body: [
      "We use Google Analytics, Vercel Web Analytics and Speed Insights to understand how the site is used and how fast it loads, and the Meta Pixel to measure our own advertising on Facebook and Instagram. These services may set cookies or similar identifiers and receive details such as the pages you visit, your device and browser, and your approximate location.",
      "Our servers briefly process your IP address to stop automated abuse of our forms. It is not stored with your enquiry.",
    ],
  },
  {
    heading: "How we use it",
    body: [
      "To reply to your enquiry, prepare proposals and deliver the services you engage us for.",
      "To set up and run review QR codes and reports for businesses that sign up.",
      "To keep the site secure, fix problems and improve our pages and advertising.",
      "We do not sell your personal information.",
    ],
  },
  {
    heading: "Who we share it with",
    body: [
      "Service providers who host and run the site and its database for us (including Vercel and Supabase), and the analytics and advertising providers named above, only as needed for those purposes.",
      "Google, when a business connects its Google Business Profile. That service has its own privacy policy, linked below.",
      "Authorities, if the law requires it.",
    ],
  },
  {
    heading: "Client data we handle for campaigns",
    body: [
      "When a client gives us access to their ad accounts, leads, CRM or social profiles, we use that data only to run the client’s campaigns and reports, under the client’s instructions, and keep it confidential.",
    ],
  },
  {
    heading: "How long we keep it",
    body: [
      "We keep enquiries and client records for as long as needed to respond, provide our services and meet legal and accounting duties, and then delete or anonymise them.",
    ],
  },
  {
    heading: "Your choices and rights",
    body: [
      `You can ask us to see, correct or delete the information we hold about you, or to stop contacting you, by writing to ${site.email}. We respond within 30 days.`,
      "You can block or clear cookies in your browser settings, and use your Google and Meta ad settings to limit personalised ads.",
    ],
  },
  {
    heading: "Security",
    body: [
      "Information is sent over HTTPS and stored with access limited to our team. No online service is completely secure, so please do not send passwords or payment card details through our forms.",
    ],
  },
  {
    heading: "Children",
    body: ["Our services are meant for businesses and adults. We do not knowingly collect information from children under 18."],
  },
  {
    heading: "Changes to this policy",
    body: ["We may update this policy. The date at the top shows when it last changed."],
  },
  {
    heading: "Grievance officer",
    body: [
      `For any complaint about how your information is handled, contact our grievance officer at ${site.email} or ${site.phone}, ${site.hours.label}.`,
    ],
  },
];

export default function PrivacyPolicyPage() {
  return (
    <LegalPage
      title="Privacy policy"
      updated="20 December 2026"
      intro={`This policy explains what information ${site.name} collects through ${site.url.replace("https://", "")}, our forms and our services, how we use it and the choices you have.`}
      sections={sections}
    />
  );
}
