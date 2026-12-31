"use client";

import { useEffect, useState } from "react";
import { ChevronDown, Plus, X } from "lucide-react";
import { CARD, FIELD, LABEL, PRIMARY } from "@/lib/reviews/look";
import { ALL_INDIA, autoBestLine, DEFAULT_PICK_QUESTION, MAX_LANGUAGES, REVIEW_LANGUAGES, googleReviewUrl, isAllIndia, hasReviewQr, slugify, type Plan, type ReviewBusiness, type Service } from "@/lib/reviews/types";
import { Dialog, DialogButtons, Problem, useAction } from "../ui";
import { ServicePlanPicker } from "./service-plan";

export type BusinessForm = {
  name: string;
  sold: Service[];
  slug: string;
  category: string;
  city: string;
  tagline: string;
  services: string;
  pickQuestion: string;
  serviceNotes: Record<string, string>;
  reviewBrief: string;
  bestLine: boolean;
  ownerName: string;
  languages: string[];
  placeId: string;
  reviewUrl: string;
  contactName: string;
  phone: string;
  email: string;
  planId: string;
};

/**
 * Which fields the form shows: everything needed to add a client, the business's own details
 * (Details tab), or what the reviews say (Review QR tab). A part saves only its own fields.
 */
type Part = "new" | "business" | "reviews";
const PART_FIELDS: Record<Exclude<Part, "new">, (keyof BusinessForm)[]> = {
  business: ["name", "category", "city", "tagline", "contactName", "phone", "email"],
  reviews: ["city", "services", "serviceNotes", "pickQuestion", "bestLine", "ownerName", "reviewBrief", "languages", "placeId", "reviewUrl"],
};
const MAX_BUTTONS = 20;

const testUrl = (f: { placeId: string; reviewUrl: string }) => googleReviewUrl(f);

export const formFrom = (b: Partial<ReviewBusiness>): BusinessForm => ({
  name: b.name ?? "",
  sold: b.sold?.length ? b.sold : ["qr"],
  slug: b.slug ?? slugify(b.name ?? ""),
  category: b.category ?? "",
  city: b.city ?? "Karnal",
  tagline: b.tagline ?? "",
  services: b.services ?? "",
  pickQuestion: b.pickQuestion ?? "",
  serviceNotes: b.serviceNotes ?? {},
  reviewBrief: b.reviewBrief ?? "",
  bestLine: b.bestLine ?? autoBestLine(b.city),
  ownerName: b.ownerName ?? "",
  languages: b.languages?.length ? b.languages : ["English"],
  placeId: b.placeId ?? "",
  reviewUrl: b.reviewUrl ?? "",
  contactName: b.contactName ?? "",
  phone: b.phone ?? "",
  email: b.email ?? "",
  planId: b.planId ?? "",
});

/** Add / edit a review client. Also used to turn a sign-up into a client. */
export default function BusinessDialog({
  title,
  initial,
  plans,
  url,
  method,
  submitLabel,
  note,
  initialLink,
  inline,
  part = "new",
  onClose,
}: {
  title: string;
  initial: BusinessForm;
  plans: Plan[];
  url: string;
  method: "POST" | "PATCH";
  submitLabel: string;
  note?: React.ReactNode;
  /** A Google link from a sign-up form, read automatically when the dialog opens */
  initialLink?: string;
  /** Laid on a page (the client's Details tab) instead of in a popup. Saving keeps the form open. */
  inline?: boolean;
  part?: Part;
  onClose: () => void;
}) {
  const [f, setF] = useState(initial);
  const [slugTouched, setSlugTouched] = useState(false);
  const { run, busy, error } = useAction();
  const [saved, setSaved] = useState(false);
  const qrEnabled = hasReviewQr(f);
  // The review buttons, one row each: its name and what a customer who taps it would say.
  const [rows, setRows] = useState(() =>
    initial.services.split(",").map((x) => x.trim()).filter(Boolean).map((name) => ({ name, note: initial.serviceNotes[name] ?? "" })),
  );

  const [glink, setGlink] = useState(
    initialLink || initial.reviewUrl || (initial.placeId ? `https://search.google.com/local/writereview?placeid=${initial.placeId}` : ""),
  );
  const [linkState, setLinkState] = useState<"idle" | "checking" | "bad">("idle");
  const [linkError, setLinkError] = useState("");
  // The link text the saved Place ID came from, and the business name Google gave for it.
  const [checkedLink, setCheckedLink] = useState(!initialLink && (initial.placeId || initial.reviewUrl) ? glink.trim() : "");
  const [foundName, setFoundName] = useState("");

  type Found = { placeId: string; reviewUrl: string };
  // Reads the pasted link on the server and fills the Place ID / review link from it.
  async function checkLink(link: string): Promise<Found | null> {
    const value = link.trim();
    if (!value) return null;
    if (value === checkedLink) return { placeId: f.placeId, reviewUrl: f.reviewUrl };
    setLinkState("checking");
    const res = await fetch("/api/admin/google-link", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ link: value }),
    }).catch(() => null);
    const data = res ? await res.json().catch(() => ({})) : {};
    if (!res?.ok) {
      setLinkState("bad");
      setLinkError(data.error || "Couldn't read that link.");
      setF((p) => ({ ...p, placeId: "", reviewUrl: "" }));
      setFoundName("");
      return null;
    }
    const found = { placeId: data.placeId ?? "", reviewUrl: data.reviewUrl ?? "" };
    setLinkState("idle");
    setCheckedLink(value);
    setFoundName(data.name ?? "");
    setF((p) => ({ ...p, ...found }));
    return found;
  }

  useEffect(() => {
    if (initialLink) checkLink(initialLink);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Suggestions while typing the business type. Any other type can be typed as it is.
  const [categories, setCategories] = useState<string[]>([]);
  useEffect(() => {
    fetch("/api/admin/categories")
      .then((r) => r.json())
      .then((d) => setCategories(((d.categories ?? []) as string[]).filter((c) => c !== "Other")))
      .catch(() => setCategories([]));
  }, []);

  const [otherLang, setOtherLang] = useState("");
  function toggleLang(l: string) {
    setF((p) => {
      if (p.languages.includes(l)) return p.languages.length > 1 ? { ...p, languages: p.languages.filter((x) => x !== l) } : p;
      return p.languages.length < MAX_LANGUAGES ? { ...p, languages: [...p.languages, l] } : p;
    });
  }
  function addOther() {
    const l = otherLang.trim().replace(/\b\w/g, (c) => c.toUpperCase());
    if (l && !f.languages.includes(l)) toggleLang(l);
    setOtherLang("");
  }

  const set = (k: Exclude<keyof BusinessForm, "languages" | "sold" | "planId" | "serviceNotes" | "bestLine">) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const v = e.target.value;
    setF((p) => ({ ...p, [k]: v, ...(k === "name" && !slugTouched ? { slug: slugify(v) } : {}) }));
  };

  async function save(e: React.FormEvent) {
    e.preventDefault();
    // A link pasted or changed just before pressing Save is read first, so the new listing is
    // what gets saved (not the old Place ID still in the form).
    let link: Found | null = null;
    if (qrEnabled && part !== "business" && glink.trim() && glink.trim() !== checkedLink) {
      link = await checkLink(glink);
      if (!link) return;
    }
    const clean = rows.map((x) => ({ name: x.name.trim().replace(/\s+/g, " "), note: x.note.trim() })).filter((x) => x.name);
    const form: BusinessForm = { ...f, services: clean.map((x) => x.name).join(", "), serviceNotes: Object.fromEntries(clean.filter((x) => x.note).map((x) => [x.name, x.note])) };
    // Editing sends only this screen's fields. The QR link is never one of them, so a printed code can't change here.
    const keys = part === "new" ? null : [...PART_FIELDS[part], ...(part === "business" && !qrEnabled ? (["languages"] as const) : [])];
    const payload = keys ? Object.fromEntries(keys.map((k) => [k, form[k]])) : { ...form, ...(!qrEnabled ? { slug: "" } : {}) };
    setSaved(false);
    if (await run(url, method, { ...payload, ...(link ?? {}) })) {
      setSaved(true);
      onClose();
    }
  }

  const hint = "mt-1 text-xs text-slate-500";
  const allIndia = isAllIndia(f.city);
  const setRow = (i: number, v: Partial<{ name: string; note: string }>) => setRows((p) => p.map((x, n) => (n === i ? { ...x, ...v } : x)));
  // Removing or adding a row is not an input change, so the form's "Saved." note is cleared here.
  const editRows = (fn: (p: typeof rows) => typeof rows) => {
    setSaved(false);
    setRows(fn);
  };
  const named = rows.map((x) => x.name.trim()).filter(Boolean);
  const place = allIndia ? "their city" : f.city.trim();
  const what = f.category && f.category !== "Other" ? f.category.toLowerCase() : "shop";
  const group = "rounded-2xl bg-white/70 p-4 ring-1 ring-[#102A43]/[0.06] sm:col-span-2";
  const groupTitle = "text-sm font-semibold text-[#102A43]";

  const languages = (
        <div className="sm:col-span-2">
          {!qrEnabled && <span className={LABEL}>Default AI reply language</span>}
          <div className="flex flex-wrap gap-1.5">
            {[...new Set([...f.languages, ...REVIEW_LANGUAGES])].map((l) => {
              const on = f.languages.includes(l);
              const first = f.languages[0] === l;
              return (
                <button
                  type="button"
                  key={l}
                  onClick={() => toggleLang(l)}
                  aria-pressed={on}
                  className={`h-8 rounded-full border px-3 text-xs font-semibold transition-colors ${
                    on ? "border-accent bg-sky-50 text-accent-dim" : "border-slate-200 bg-white text-slate-600 hover:border-slate-300"
                  }`}
                >
                  {l}
                  {first && <span className="ml-1 font-normal text-slate-500">(main)</span>}
                </button>
              );
            })}
          </div>
          <div className="mt-2 flex gap-2">
            <input
              value={otherLang}
              onChange={(e) => setOtherLang(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addOther())}
              className={`${FIELD} !w-56`}
              placeholder="Another language"
              aria-label="Add another language"
            />
            <button type="button" onClick={addOther} className="h-10 rounded-[10px] px-3 text-sm font-semibold text-accent-dim hover:bg-sky-50">
              Add
            </button>
          </div>
          <p className={hint}>
            {qrEnabled ? `The customer chooses one on the review page. Up to ${MAX_LANGUAGES}.` : "AI uses the main language for star-only reviews."}
          </p>
        </div>
  );
  const google = (
    <>
          <label className={LABEL} htmlFor="b-glink">Google Maps link of the business</label>
          <input
            id="b-glink"
            value={glink}
            onChange={(e) => setGlink(e.target.value)}
            onBlur={() => checkLink(glink)}
            onPaste={(e) => checkLink(e.clipboardData.getData("text"))}
            className={FIELD}
            placeholder="Paste any Google Maps link or review link"
          />
          <p className={hint}>
            Open the business on Google Maps, tap Share, copy the link and paste it here. No owner access needed.
          </p>
          {linkState === "checking" && <p className="mt-2 text-xs font-medium text-slate-500">Checking link…</p>}
          {linkState === "bad" && <p className="mt-2 text-xs font-medium text-rose-700">{linkError}</p>}
          {(f.placeId || f.reviewUrl) && linkState !== "checking" && (
            <p className="mt-2 flex flex-wrap items-center gap-2 text-xs font-medium text-[#3a6729]">
              {foundName ? `✓ Found: ${foundName}.` : "✓ Google listing found."}
              <a href={testUrl(f)} target="_blank" rel="noreferrer" className="text-accent-dim underline">
                Open the review page to check it
              </a>
            </p>
          )}
    </>
  );

  const cityField = (
        <div>
          <label className={LABEL} htmlFor="b-city">City</label>
          {allIndia ? (
            <p id="b-city" className="flex min-h-10 items-center rounded-lg border border-dashed border-slate-300 bg-slate-50 px-3 text-[14px] text-slate-500">
              Each customer types their own city
            </p>
          ) : (
            <input id="b-city" value={f.city} onChange={set("city")} className={FIELD} placeholder="Karnal" />
          )}
          <label className="mt-2 flex items-center gap-2 text-xs font-medium text-slate-700">
            <input
              type="checkbox"
              checked={allIndia}
              onChange={(e) => {
                const city = e.target.checked ? ALL_INDIA : "";
                setF((p) => ({ ...p, city, bestLine: autoBestLine(city) }));
              }}
              className="h-4 w-4 accent-[#0b6fa4]"
            />
            Works all over India: ask each customer their city
          </label>
        </div>
  );

  const businessFields = (
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label className={LABEL} htmlFor="b-name">Business name</label>
          <input id="b-name" required autoFocus={!inline} value={f.name} onChange={set("name")} className={FIELD} placeholder="Sharma Sweets" />
        </div>
        {part === "new" && <div className={group}>
          <ServicePlanPicker sold={f.sold} planId={f.planId} plans={plans} onChange={(v) => setF((p) => ({ ...p, ...v }))} />
          {qrEnabled && <p className={hint}>The QR goes live once you record a payment.</p>}
        </div>}
        <div>
          <label className={LABEL} htmlFor="b-cat">Type of business</label>
          <input id="b-cat" list="b-cat-list" required={part === "new"} maxLength={60} autoComplete="off" value={f.category === "Other" ? "" : f.category} onChange={set("category")} className={FIELD} placeholder="e.g. car dealer, bakery, clinic" />
          <datalist id="b-cat-list">{categories.map((c) => <option key={c} value={c} />)}</datalist>
          <p className={hint}>Pick from the list or type it in plain words.</p>
        </div>
        {cityField}
        {qrEnabled && <div className="sm:col-span-2">
          <label className={LABEL} htmlFor="b-tag">Line under the name (optional)</label>
          <input id="b-tag" value={f.tagline} onChange={set("tagline")} className={FIELD} placeholder="Sweets & Namkeen since 1985" maxLength={60} />
          <p className={hint}>Shows on the poster and the review page.</p>
        </div>}
        <div className={group}>
          <p className={groupTitle}>Contact</p>
          <div className="mt-3 grid gap-4 sm:grid-cols-3">
            <div>
              <label className={LABEL} htmlFor="b-cn">Name</label>
              <input id="b-cn" value={f.contactName} onChange={set("contactName")} className={FIELD} />
            </div>
            <div>
              <label className={LABEL} htmlFor="b-ph">Phone / WhatsApp</label>
              <input id="b-ph" type="tel" value={f.phone} onChange={set("phone")} className={FIELD} />
            </div>
            <div>
              <label className={LABEL} htmlFor="b-em">Email</label>
              <input id="b-em" type="email" value={f.email} onChange={set("email")} className={FIELD} />
            </div>
          </div>
        </div>
        {!qrEnabled && languages}
        {part === "new" && qrEnabled && <>
          <div className={group}>
            <p className={groupTitle}>Google listing</p>
            <div className="mt-3">{google}</div>
          </div>
          <div className="sm:col-span-2">
            <label className={LABEL} htmlFor="b-slug">QR link</label>
            <div className="flex min-h-10 items-center rounded-lg border border-slate-300 bg-white text-[14px] focus-within:border-accent focus-within:ring-2 focus-within:ring-sky-100">
              <span className="pl-3 text-slate-400">/r/</span>
              <input
                id="b-slug"
                value={f.slug}
                onChange={(e) => {
                  setSlugTouched(true);
                  setF((p) => ({ ...p, slug: slugify(e.target.value) }));
                }}
                className="w-full rounded-lg bg-transparent px-1 py-2 outline-none"
              />
            </div>
            <p className={hint}>Fixed once the client is created, so the printed QR never changes. What the reviews say is set next, in the client&apos;s Review QR tab.</p>
          </div>
        </>}
      </div>
  );

  const reviewFields = (
    <ol className="divide-y divide-[#102A43]/[0.06]">
      <Step n={1} title="Best in the city">
        <div className="sm:max-w-sm">{cityField}</div>
        <label className={`mt-3 flex items-start gap-3 rounded-xl p-3.5 ring-1 ${place ? "cursor-pointer" : "opacity-60"} ${place && f.bestLine ? "bg-sky-50 ring-accent/40" : "bg-white ring-[#102A43]/10"}`}>
          <input type="checkbox" disabled={!place} checked={Boolean(place) && f.bestLine} onChange={(e) => setF((p) => ({ ...p, bestLine: e.target.checked }))} className="mt-0.5 size-4 accent-[#0284C7]" />
          <span>
            <span className="block text-sm font-semibold text-[#102A43]">{place ? `Say “best ${what} in ${place}” in every 4 and 5 star review` : "Type the city to say “best … in your city”"}</span>
            {place && <span className="mt-0.5 block text-[13px] text-slate-500">{allIndia ? "Uses the city each customer types." : "Uses the city above."} Google can remove reviews that look alike.</span>}
          </span>
        </label>
      </Step>

      <Step n={2} title="Owner’s name" sub="About 3 in 10 happy reviews say the owner was polite. Leave blank to never name the owner.">
        <input id="b-owner" aria-label="Owner's name" value={f.ownerName} onChange={set("ownerName")} maxLength={60} className={`${FIELD} sm:max-w-sm`} />
      </Step>

      <Step n={3} title="What do customers buy or come for?" sub="Customers tap one of these after the stars, and their review is about it.">
        {rows.length === 0 && <p className="mb-3 rounded-xl bg-[#F3F6FA] px-3.5 py-3 text-[13px] text-slate-600">None added, so the list saved for “{f.category}” in Business types is used, if it has one.</p>}
        {rows.length > 0 && <div className="mb-1.5 hidden gap-2 text-xs font-medium text-slate-500 sm:grid sm:grid-cols-[11rem_1fr_2.25rem]"><span>Product or service</span><span>Good points to mention</span></div>}
        <ul className="grid gap-2">
          {rows.map((row, i) => (
            <li key={i} className="grid grid-cols-[1fr_2.25rem] gap-2 sm:grid-cols-[11rem_1fr_2.25rem]">
              <input value={row.name} onChange={(e) => setRow(i, { name: e.target.value.replace(/,/g, "") })} aria-label={`Product or service ${i + 1}`} maxLength={40} className={`${FIELD} font-medium`} placeholder="Name" />
              <button type="button" onClick={() => editRows((p) => p.filter((_, n) => n !== i))} aria-label={`Remove ${row.name || "this one"}`} title="Remove" className="flex h-11 items-center justify-center rounded-lg text-slate-400 hover:bg-rose-50 hover:text-rose-700 sm:order-last"><X size={16} /></button>
              <input value={row.note} onChange={(e) => setRow(i, { note: e.target.value })} aria-label={`Good points of ${row.name || "this one"} to mention`} maxLength={400} className={`${FIELD} col-span-2 sm:col-span-1`} placeholder="Leave blank and AI decides" />
            </li>
          ))}
        </ul>
        <button type="button" disabled={rows.length >= MAX_BUTTONS} onClick={() => editRows((p) => [...p, { name: "", note: "" }])} className="mt-2 inline-flex h-9 items-center gap-1.5 rounded-lg px-2.5 text-sm font-semibold text-accent-dim hover:bg-sky-50 disabled:opacity-50"><Plus size={15} /> Add another</button>
        {named.length > 0 && <div className="mt-3 sm:max-w-sm">
          <label className={LABEL} htmlFor="b-ask">Question customers see above these</label>
          <input id="b-ask" value={f.pickQuestion} onChange={set("pickQuestion")} maxLength={80} className={FIELD} placeholder={DEFAULT_PICK_QUESTION} />
        </div>}
        <details className="group mt-4 rounded-xl ring-1 ring-[#102A43]/10">
          <summary className="flex cursor-pointer items-center gap-2 rounded-xl px-3.5 py-3 text-sm font-semibold text-[#102A43]">
            <span className="flex-1">Notes for the AI <span className="font-normal text-slate-500">({f.reviewBrief.trim() ? "added" : "none, not needed"})</span></span>
            <ChevronDown size={16} className="text-slate-400 transition-transform group-open:rotate-180" />
          </summary>
          <div className="px-3.5 pb-3.5">
            <p className="mb-2 text-[13px] text-slate-500">Used for all reviews of this client. Customers never see this.</p>
            <textarea id="b-brief" aria-label="Notes for the AI" rows={4} maxLength={800} value={f.reviewBrief} onChange={set("reviewBrief")} className={`${FIELD} resize-y`} placeholder="Big collection, fair prices" />
          </div>
        </details>
      </Step>

      <Step n={4} title="Languages" sub="The first one is what customers see when the page opens.">
        {languages}
      </Step>

      <Step n={5} title="Google listing" sub="Where the review gets posted.">
        {google}
      </Step>
    </ol>
  );

  const fields = (
    <>
      {note}
      {part === "reviews" ? reviewFields : businessFields}
      <Problem message={error} />
    </>
  );

  if (inline) {
    return (
      <form onSubmit={save} onChange={() => setSaved(false)} aria-label={title} className={`${CARD} p-5`}>
        <h2 className="mb-1 text-base font-semibold tracking-tight text-[#102A43]">{title}</h2>
        {fields}
        <div className="mt-5 flex flex-wrap items-center justify-end gap-3 border-t border-[#102A43]/[0.06] pt-4">
          {saved && <p role="status" className="text-sm font-medium text-[#3a6729]">Saved.</p>}
          <button disabled={busy} className={PRIMARY}>{busy ? "Saving…" : submitLabel}</button>
        </div>
      </form>
    );
  }
  return (
    <Dialog title={title} onClose={onClose} onSubmit={save} wide footer={<DialogButtons onClose={onClose} busy={busy} label={submitLabel} />}>
      {fields}
    </Dialog>
  );
}

/** One numbered question of the review setup. */
function Step({ n, title, sub, children }: { n: number; title: string; sub?: string; children: React.ReactNode }) {
  return (
    <li className="grid gap-x-4 py-5 first:pt-4 last:pb-1 sm:grid-cols-[1.75rem_1fr]">
      <span aria-hidden className="mb-2 flex size-7 items-center justify-center rounded-full bg-[#102A43] text-xs font-semibold text-white">{n}</span>
      <div className="min-w-0">
        <h3 className="text-[15px] font-semibold leading-7 text-[#102A43]">{title}</h3>
        {sub && <p className="text-[13px] text-slate-500">{sub}</p>}
        <div className="mt-3">{children}</div>
      </div>
    </li>
  );
}
