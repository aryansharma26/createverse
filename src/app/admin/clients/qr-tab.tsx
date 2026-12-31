"use client";

import { useEffect, useState } from "react";
import QRCode from "qrcode";
import { Check, Copy, Download, ExternalLink, FileImage, Lock, Pause, Pencil, Play, QrCode, RefreshCw, Shuffle, Star } from "lucide-react";
import { CARD, FIELD, PRIMARY } from "@/lib/reviews/look";
import { DEFAULT_PICK_QUESTION, isAllIndia, subscriptionOf, type Plan, type ReviewBusiness, type ReviewStats } from "@/lib/reviews/types";
import { Pill, Problem, useAction } from "../ui";
import { downloadPoster, downloadQr } from "./downloads";
import BusinessDialog, { formFrom } from "./business-dialog";
import { OUTLINE, SUB_TONE, ServiceStrip, subWord } from "./parts";

function useOrigin() {
  const [origin, setOrigin] = useState("");
  useEffect(() => setOrigin(window.location.origin), []);
  return origin;
}

function useQr(link: string, width: number) {
  const [qr, setQr] = useState("");
  useEffect(() => {
    if (link.startsWith("http")) QRCode.toDataURL(link, { width, margin: 1 }).then(setQr);
  }, [link, width]);
  return qr;
}

const HEAD = "text-base font-semibold tracking-tight text-[#102A43]";

/** Everything about a client's review QR: the code and poster, what customers rated, and the suggestions they pick from. */
export default function QrTab({ b, plan, stats: s, services }: { b: ReviewBusiness; plan?: Plan; stats: ReviewStats; services: string[] }) {
  const [copied, setCopied] = useState(false);
  const act = useAction();
  const origin = useOrigin();
  const link = `${origin}/r/${b.slug}`;
  const qr = useQr(link, 320);
  const sub = subscriptionOf(b);
  const maxBar = Math.max(1, ...Object.values(s.byRating));

  async function copy() {
    await navigator.clipboard.writeText(link);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }
  async function toggle() {
    await act.run(`/api/admin/businesses/${b.id}`, "PATCH", { active: !b.active });
  }

  return (
    <>
      <ServiceStrip icon={QrCode} title="Review QR" status={<Pill tone={SUB_TONE[sub]}>{subWord(b)}</Pill>} b={b} plan={plan}>
        <button type="button" onClick={toggle} disabled={act.busy} className={OUTLINE}>
          {b.active ? <Pause size={15} /> : <Play size={15} />} {b.active ? "Pause QR" : "Resume QR"}
        </button>
      </ServiceStrip>
      {(sub === "Unpaid" || sub === "Expired") && <p className="rounded-xl bg-amber-50 px-3.5 py-3 text-sm text-amber-900 ring-1 ring-amber-200">Customers who scan the QR see “not active” until a payment is recorded.</p>}
      {sub === "Paused" && <p className="rounded-xl bg-amber-50 px-3.5 py-3 text-sm text-amber-900 ring-1 ring-amber-200">The QR is paused. Customers who scan it see “not active” until you press Resume QR.</p>}
      <Problem message={act.error} />

      <div className="grid gap-4 lg:grid-cols-3 lg:items-start">
        <div className="space-y-4 lg:col-span-2">
          <section className={`${CARD} flex flex-col gap-5 p-5 sm:flex-row`}>
            {qr ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={qr} alt={`QR code for ${b.name}`} className="size-44 shrink-0 self-center rounded-xl border border-slate-200 sm:self-start" />
            ) : (
              <div className="size-44 shrink-0 animate-pulse self-center rounded-xl bg-slate-100" />
            )}
            <div className="min-w-0 flex-1">
              <h2 className={HEAD}>QR code and link</h2>
              <p className="mt-1 text-[13px] text-slate-500">Customers scan it, tap the stars, pick a ready review and post it on Google.</p>
              <div className="mt-3 flex max-w-full items-center gap-1 rounded-xl bg-[#F3F6FA] px-3 py-1.5">
                <button type="button" onClick={copy} className="min-w-0 flex-1 break-all text-left text-sm font-medium text-accent-dim hover:underline">
                  {origin ? link : `/r/${b.slug}`}
                </button>
                <button type="button" onClick={copy} aria-label="Copy QR link" title="Copy link"
                  className="inline-flex h-8 shrink-0 items-center gap-1 rounded-lg px-2 text-xs font-semibold text-slate-500 hover:bg-white hover:text-slate-900">
                  {copied ? <><Check size={15} className="text-[#3a6729]" /> <span className="text-[#3a6729]">Copied</span></> : <Copy size={15} />}
                </button>
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                <button type="button" onClick={() => downloadPoster(b, link)} className={PRIMARY} disabled={!origin}><FileImage size={16} /> Download poster</button>
                <button type="button" onClick={() => downloadQr(b, link)} className={OUTLINE} disabled={!origin}><Download size={16} /> QR only</button>
                <a href={`/r/${b.slug}`} target="_blank" rel="noreferrer" className={OUTLINE}><ExternalLink size={16} /> Open page</a>
              </div>
              <p className="mt-3 flex items-start gap-1.5 text-[13px] font-medium text-[#3a6729]"><Lock size={14} className="mt-0.5 shrink-0" /> This QR never changes. Edit anything below and the printed one keeps working.</p>
            </div>
          </section>

          <ReviewPreview b={b} services={services} />
          <BusinessDialog inline part="reviews" title="What the reviews say" initial={formFrom(b)} plans={[]} url={`/api/admin/businesses/${b.id}`} method="PATCH" submitLabel="Save" onClose={() => {}} />
        </div>

        <div className="space-y-4">
          <section className={`${CARD} p-5`}>
            <h2 className={HEAD}>Ratings from the QR</h2>
            <div className="mt-3 flex gap-7">
              <div><div className="text-2xl font-semibold leading-tight text-[#102A43]">{s.scans}</div><div className="text-xs text-slate-500">{s.scans === 1 ? "customer rated" : "customers rated"}</div></div>
              <div><div className="text-2xl font-semibold leading-tight text-[#102A43]">{s.copied}</div><div className="text-xs text-slate-500">sent to Google{s.scans ? `, ${Math.round((s.copied / s.scans) * 100)}%` : ""}</div></div>
            </div>
            <ul className="mt-4 space-y-2" aria-label="Ratings by stars">
              {([5, 4, 3, 2, 1] as const).map((n) => (
                <li key={n} className="flex items-center gap-2.5 text-[13px]">
                  <span className="w-7 font-semibold text-[#102A43]">{n}★</span>
                  <span className="h-2.5 flex-1 rounded-full bg-slate-100">
                    <span className={`block h-2.5 rounded-full ${n >= 4 ? "bg-[#61a644]" : n === 3 ? "bg-amber-400" : "bg-rose-400"}`} style={{ width: `${(s.byRating[n] / maxBar) * 100}%` }} />
                  </span>
                  <span className="w-7 text-right font-semibold text-slate-700">{s.byRating[n]}</span>
                </li>
              ))}
            </ul>
          </section>

        </div>
      </div>
    </>
  );
}

/** The reviews a customer would be offered right now, for any product, language and star rating. Trying it is not counted as a customer. */
function ReviewPreview({ b, services }: { b: ReviewBusiness; services: string[] }) {
  const [rating, setRating] = useState(5);
  const [picked, setPicked] = useState("");
  const [pickedLang, setPickedLang] = useState(b.languages[0]);
  const [list, setList] = useState<string[] | null>(null);
  const [problem, setProblem] = useState("");
  const [round, setRound] = useState(0);
  const [editing, setEditing] = useState(false);
  const [note, setNote] = useState("");
  const act = useAction();
  // A button or language can be removed below while it is the one shown here.
  const service = services.includes(picked) ? picked : "";
  const lang = b.languages.includes(pickedLang) ? pickedLang : b.languages[0];
  // Saving the settings below changes what is written, so the reviews are read again.
  const settings = JSON.stringify([b.category, b.city, b.reviewBrief, b.serviceNotes, b.pickQuestion, b.bestLine, b.ownerName]);

  useEffect(() => {
    let current = true;
    setList(null);
    setProblem("");
    fetch("/api/reviews/suggest", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ slug: b.slug, rating, language: lang, service }) })
      .then((r) => r.json())
      .then((d) => current && (d.suggestions ? setList(d.suggestions) : setProblem(d.error || "Could not load the reviews.")))
      .catch(() => current && setProblem("Could not load the reviews. Try again."));
    return () => {
      current = false;
    };
  }, [b.slug, rating, lang, service, settings, round]);

  async function rewrite() {
    setNote("Writing new reviews, this can take a minute…");
    const res = await act.run(`/api/admin/businesses/${b.id}/suggestions`, "POST");
    const by = res ? [...new Set(Object.values(res.sources as Record<string, string>))].join(", ") : "";
    setNote(res ? `New ${b.languages[0]} reviews are ready (${by === "Manual" ? "your own were kept" : by}).` : "");
    if (res) setRound((n) => n + 1);
  }

  const chip = (on: boolean) => `h-8 rounded-full px-3 text-xs font-semibold ring-1 transition-colors ${on ? "bg-accent text-white ring-accent" : "bg-white text-slate-600 ring-slate-200 hover:ring-slate-300"}`;

  return (
    <section className={`${CARD} p-5`} aria-label="What customers see">
      <div className="flex flex-wrap items-center gap-2">
        <div className="min-w-0 flex-1 basis-60">
          <h2 className={HEAD}>What customers see</h2>
          <p className="mt-0.5 text-[13px] text-slate-500">Real reviews they are offered now. Looking here is not counted.</p>
        </div>
        <button type="button" onClick={() => setRound((n) => n + 1)} disabled={!list && !problem} className={OUTLINE}><Shuffle size={15} /> Show others</button>
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2">
        <div role="group" aria-label="Star rating" className="flex gap-1.5">
          {[5, 4, 3, 2, 1].map((r) => <button key={r} type="button" aria-pressed={rating === r} onClick={() => setRating(r)} className={chip(rating === r)}>{r}★</button>)}
        </div>
        {b.languages.length > 1 && <div role="group" aria-label="Language" className="flex flex-wrap gap-1.5">
          {b.languages.map((l) => <button key={l} type="button" aria-pressed={lang === l} onClick={() => setPickedLang(l)} className={chip(lang === l)}>{l}</button>)}
        </div>}
      </div>
      {services.length > 0 && <div role="group" aria-label={b.pickQuestion || DEFAULT_PICK_QUESTION} className="mt-3 flex flex-wrap items-center gap-1.5">
        <span className="mr-1 text-[13px] text-slate-500">{b.pickQuestion || DEFAULT_PICK_QUESTION}</span>
        {["", ...services].map((x) => <button key={x} type="button" aria-pressed={service === x} onClick={() => setPicked(x)} className={chip(service === x)}>{x || "Skipped"}</button>)}
      </div>}

      <div aria-live="polite" className="mt-4">
        {problem ? <Problem message={problem} /> : !list ? (
          <p className="rounded-xl bg-[#F3F6FA] px-3.5 py-6 text-center text-sm text-slate-500">Getting reviews, new ones can take up to 20 seconds…</p>
        ) : (
          <ul className="grid gap-2.5 sm:grid-cols-2">
            {list.map((t) => <li key={t} className="rounded-xl bg-[#F3F6FA] px-3.5 py-3 text-[13px] leading-relaxed text-slate-700">{isAllIndia(b.city) ? t.replace(/\{city\}/gi, "India") : t}</li>)}
          </ul>
        )}
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[#102A43]/[0.06] pt-4">
        <button type="button" onClick={rewrite} disabled={act.busy} className={OUTLINE}><RefreshCw size={15} className={act.busy ? "animate-pulse text-accent" : ""} /> Write new with AI</button>
        <button type="button" onClick={() => setEditing(!editing)} aria-expanded={editing} className={OUTLINE}><Pencil size={15} /> {editing ? "Close" : "Write them myself"}</button>
        {note && <p role="status" className="text-[13px] text-slate-500">{note}</p>}
      </div>
      <Problem message={act.error} />
      {editing && <SuggestionsEditor b={b} onSaved={() => setRound((n) => n + 1)} />}
    </section>
  );
}

type PoolView = { rating: number; language: string; reviews: string[]; used: number; source: string; manual: boolean };

/**
 * The team's view of a client's suggestions: one tab per star rating, one suggestion per line.
 * Saving makes that list the client's own ("manual"): AI never rewrites it, only tops it up
 * when customers have used most of it.
 */
function SuggestionsEditor({ b, onSaved }: { b: ReviewBusiness; onSaved: () => void }) {
  const [pools, setPools] = useState<PoolView[] | null>(null);
  const [rating, setRating] = useState(5);
  const [lang, setLang] = useState(b.languages[0]);
  const [text, setText] = useState("");
  const [note, setNote] = useState("");
  const { run, busy, error } = useAction();
  // The "Saved" note is about the list it was saved from, so it goes when another list is opened.
  useEffect(() => setNote(""), [rating, lang]);

  const current = pools?.find((p) => p.rating === rating && p.language === lang);

  useEffect(() => {
    fetch(`/api/admin/businesses/${b.id}/suggestions`)
      .then((r) => r.json())
      .then((d) => setPools(d.pools ?? []))
      .catch(() => setPools([]));
  }, [b.id]);
  useEffect(() => {
    setText((current?.reviews ?? []).join("\n"));
  }, [current]);

  async function save() {
    const reviews = text.split("\n").map((l) => l.trim()).filter(Boolean);
    const res = await run(`/api/admin/businesses/${b.id}/suggestions`, "PUT", { rating, language: lang, reviews });
    if (!res) return;
    setPools((ps) =>
      (ps ?? [])
        .filter((p) => !(p.rating === rating && p.language === lang))
        .concat({ rating, language: lang, reviews: reviews.slice(0, Number(res.saved)), used: current?.used ?? 0, source: "Manual", manual: true }),
    );
    onSaved();
    setNote(`Saved ${res.saved} suggestions${Number(res.skipped) ? `. ${res.skipped} skipped: already posted or repeated.` : "."}`);
  }

  const lines = text.split("\n").filter((l) => l.trim()).length;

  return (
    <div className="mt-4 border-t border-[#102A43]/[0.06] pt-4">
      <div className="flex flex-wrap items-center gap-2">
        <div role="tablist" aria-label="Star rating" className="flex gap-1 rounded-2xl bg-[#F3F6FA] p-1">
          {[5, 4, 3, 2, 1].map((r) => (
            <button key={r} type="button" role="tab" aria-selected={rating === r} onClick={() => setRating(r)}
              className={`flex items-center gap-1 rounded-xl px-3 py-1.5 text-sm font-semibold ${rating === r ? "bg-accent text-white" : "text-[#102A43]/70 hover:text-[#102A43]"}`}>
              {r}
              <Star size={13} className={rating === r ? "fill-white" : "fill-amber-400 text-amber-400"} />
            </button>
          ))}
        </div>
        {b.languages.length > 1 && (
          <select value={lang} onChange={(e) => setLang(e.target.value)} className={`${FIELD} !w-auto`} aria-label="Language">
            {b.languages.map((l) => <option key={l}>{l}</option>)}
          </select>
        )}
      </div>

      {pools === null ? (
        <p className="mt-4 text-sm text-slate-500">Loading suggestions… (writing any that are missing)</p>
      ) : (
        <>
          <p className="mt-4 text-xs text-slate-500">
            {lines} suggestions{current ? `, ${current.used} already posted by customers` : ""}
            {current ? `. Written by ${current.manual ? "your team" : current.source}.` : "."} One suggestion per line.
            {b.services ? " Customers who skip the question above see these; a tapped button has its own reviews." : ""}
          </p>
          <textarea value={text} onChange={(e) => setText(e.target.value)} rows={14} aria-label={`${rating} star suggestions`} className={`${FIELD} mt-2 resize-y font-normal leading-relaxed`}
            placeholder={"Best {keyword} in {city}. The sweets are always fresh.\nLoved the service at {name}. Will come again."} />
          <p className="mt-2 rounded-xl bg-[#F3F6FA] px-3.5 py-3 text-xs leading-relaxed text-slate-600">
            You can use <b>{"{name}"}</b>, <b>{"{city}"}</b> and <b>{"{keyword}"}</b> (what the business is, or one of its search words when its type is in
            Business types). So &quot;Best {"{keyword}"} in {"{city}"}&quot; shows as something like &quot;Best {b.category === "Sweet Shop" ? "sweet shop" : b.category.toLowerCase()} in {b.city || "Karnal"}&quot;. A
            sentence is left out if its value is empty. Each suggestion is shown until a customer posts it, then never again. Once you save, AI only adds
            more when fewer than 6 are left.
          </p>
          <div className="mt-3 flex flex-wrap items-center justify-end gap-3">
            {note && <p role="status" className="mr-auto text-xs font-medium text-[#3a6729]">{note}</p>}
            <button type="button" onClick={save} disabled={busy} className={PRIMARY}>{busy ? "Saving…" : `Save ${rating}★ suggestions`}</button>
          </div>
        </>
      )}
      <Problem message={error} />
    </div>
  );
}
