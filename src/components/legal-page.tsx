import Link from "next/link";
import { site } from "@/lib/site";

export type LegalSection = { heading: string; body: string[] };

/** Plain reading layout shared by the site-wide privacy policy and terms pages. */
export default function LegalPage({
  title,
  updated,
  intro,
  sections,
}: {
  title: string;
  updated: string;
  intro: string;
  sections: LegalSection[];
}) {
  return (
    <div className="container-site pb-20 pt-28 text-[#102A43]">
      <article className="max-w-2xl">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">Last updated {updated}</p>
        <h1 className="mt-3 font-display text-4xl font-bold tracking-tight">{title}</h1>
        <p className="mt-5 leading-relaxed text-slate-600">{intro}</p>
        {sections.map((s) => (
          <section key={s.heading} className="mt-8">
            <h2 className="text-lg font-semibold">{s.heading}</h2>
            {s.body.map((p) => (
              <p key={p} className="mt-2 leading-relaxed text-slate-600">
                {p}
              </p>
            ))}
          </section>
        ))}
        <section className="mt-10 rounded-2xl border border-slate-200 p-5 text-sm leading-relaxed text-slate-600">
          <p className="font-semibold text-[#102A43]">{site.legalName}</p>
          <p className="mt-1">{site.address}</p>
          <p className="mt-1">
            <a href={`mailto:${site.email}`} className="underline underline-offset-4">{site.email}</a>
            {" · "}
            <a href={`tel:${site.phoneRaw}`} className="underline underline-offset-4">{site.phone}</a>
          </p>
        </section>
        <nav aria-label="Legal" className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-sm font-semibold">
          <Link href="/privacy-policy" className="underline underline-offset-4">Privacy policy</Link>
          <Link href="/terms" className="underline underline-offset-4">Terms of use</Link>
          <Link href="/services/google-review-qr/privacy" className="underline underline-offset-4">Google review service privacy</Link>
          <Link href="/services/google-review-qr/terms" className="underline underline-offset-4">Google review service terms</Link>
        </nav>
      </article>
    </div>
  );
}
