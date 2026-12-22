"use client";

import { FormEvent, useState } from "react";
import { Check, CheckCircle2 } from "lucide-react";
import { autoAlert, openWhatsApp, whatsappFormUrl } from "@/lib/whatsapp";
import { WhatsAppIcon } from "@/components/whatsapp-icon";
import { SERVICE_FORM, inr, offeredServices, period, startPlan, type PublicPlan, type Service } from "./plan-format";
import ServiceSwitch from "./service-switch";

const field =
  "w-full rounded-2xl border border-[#102A43]/10 bg-white px-4 py-3 text-base text-[#102A43] placeholder:text-[#102A43]/35 outline-none transition focus:border-[#0284C7] focus:ring-4 focus:ring-[#0284C7]/10 sm:text-[15px]";
// Native dropdown arrows sit at the very edge; hide it and draw our own, inset like the text.
const label = "mb-1.5 block text-sm font-semibold text-[#102A43]";

export default function SignupForm({
  plans,
  categories,
  service,
  onServiceChange,
  planId,
  onPlanChange,
}: {
  /** All plans on sale; the form shows the chosen service's */
  plans: PublicPlan[];
  categories: string[];
  service: Service;
  onServiceChange: (s: Service) => void;
  planId: string;
  onPlanChange: (id: string) => void;
}) {
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  const [whatsapp, setWhatsapp] = useState("");

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    const data = Object.fromEntries(new FormData(e.currentTarget).entries());
    const answer = (key: string) => String(data[key] ?? "");
    // The server checks this too, but WhatsApp has to open before its answer comes back.
    if (answer("phone").replace(/\D/g, "").length < 10) {
      setError("Please enter a valid phone number.");
      return;
    }
    setSending(true);
    const plan = plans.find((p) => p.id === planId);
    const url = whatsappFormUrl(`Hi CreateVerse, I want to sign up for ${SERVICE_FORM[service].signedUpFor}.`, [
      ["Plan", plan ? `${plan.name}, ${inr(plan.priceInr)} / ${period(plan.months)}` : "Not decided yet"],
      ["Business", answer("businessName")],
      ["Type", answer("category")],
      ["City", answer("city")],
      ["Name", answer("contactName")],
      ["Phone", answer("phone")],
      ["Email", answer("email")],
      ["Google Maps", answer("mapsLink")],
      ["Message", answer("message")],
    ]);
    setWhatsapp(url);
    if (!answer("website")) openWhatsApp(url);
    try {
      const res = await fetch("/api/reviews/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, offering: service, planId }),
        keepalive: true, // still sent when WhatsApp opens over the page
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error || "Couldn't send the form. Try again, or message us on WhatsApp.");
      setDone(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Couldn't send the form. Try again, or message us on WhatsApp.");
    } finally {
      setSending(false);
    }
  }

  const form = SERVICE_FORM[service];
  // Every choice is offered even without a plan: that one is priced on the call.
  const services = offeredServices(plans);
  const shown = plans.filter((p) => p.offering === service);
  const pickService = (s: Service) => {
    onServiceChange(s);
    onPlanChange(startPlan(plans, s));
  };

  if (done) {
    return (
      <div className="flex flex-col items-start p-8 sm:p-10">
        <CheckCircle2 className="h-10 w-10 text-[#0284C7]" />
        <h3 className="mt-4 font-display text-3xl font-bold tracking-[-0.02em] text-[#102A43]">{autoAlert ? "Form sent. We'll call you soon." : "One last step: press Send on WhatsApp."}</h3>
        <p className="mt-2 max-w-md text-[#102A43]/70">
          {autoAlert
            ? "We usually call back the same working day to confirm your plan."
            : "Your details are already typed in the chat. Press Send there and we'll confirm your plan with you, usually the same working day."} Once you&apos;ve paid, {form.after}.
        </p>
        {!autoAlert && <a href={whatsapp} target="_blank" rel="noopener noreferrer" className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#25D366] px-6 py-3 text-sm font-bold text-white hover:bg-[#1EBE5D]">
          <WhatsAppIcon className="h-4 w-4" />
          Open WhatsApp
        </a>}
      </div>
    );
  }

  const chosen = shown.find((p) => p.id === planId);

  return (
    <form onSubmit={onSubmit} className="p-6 pt-8 sm:p-9">
      <h2 className="font-display text-3xl font-bold tracking-[-0.03em] text-[#102A43]">{form.title}</h2>
      <p className="mb-6 mt-1.5 text-sm text-[#102A43]/65">No payment now. We call you, you pay by UPI or bank transfer, and {form.after}.</p>
      <div className="mb-5">
        <p className={label}>What you need</p>
        <ServiceSwitch services={services} value={service} onChange={pickService} small />
      </div>
      {shown.length > 0 && (
        <fieldset>
          <legend className={label}>Your plan</legend>
          <div className="grid gap-2 sm:grid-cols-2">
            {shown.map((p) => {
              const on = p.id === planId;
              return (
                <button
                  type="button"
                  key={p.id}
                  onClick={() => onPlanChange(on ? "" : p.id)}
                  aria-pressed={on}
                  className={`relative rounded-2xl px-4 py-3 text-left transition ${
                    on ? "bg-[#102A43] text-white shadow-[0_10px_24px_-12px_rgba(16,42,67,0.7)]" : "bg-white text-[#102A43] ring-1 ring-[#102A43]/10 hover:ring-[#102A43]/25"
                  }`}
                >
                  <span className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold">{p.name}</span>
                    {on && (
                      <span className="flex size-5 items-center justify-center rounded-full bg-white text-[#102A43]">
                        <Check className="size-3" strokeWidth={3} />
                      </span>
                    )}
                  </span>
                  <span className="mt-0.5 block font-display text-xl font-bold">
                    {inr(p.priceInr)}
                    <span className={`text-xs font-medium ${on ? "text-white/60" : "text-[#102A43]/50"}`}> / {period(p.months)}</span>
                  </span>
                </button>
              );
            })}
          </div>
          <p className="mt-2 text-sm text-[#102A43]/60">
            {chosen ? `Nothing to pay now. We confirm ${chosen.name} with you on the call.` : "Not sure? Send the form and we'll help you choose."}
          </p>
        </fieldset>
      )}
      {plans.length > 0 && shown.length === 0 && <p className="text-sm text-[#102A43]/60">Send the form and we&apos;ll share pricing for this on the call.</p>}

      <div className={`grid gap-4 sm:grid-cols-2 ${shown.length ? "mt-6" : ""}`}>
        <div className="sm:col-span-2">
          <label htmlFor="su-biz" className={label}>Business name</label>
          <input id="su-biz" name="businessName" required className={field} placeholder="Sharma Sweets" />
        </div>
        <div>
          <label htmlFor="su-cat" className={label}>Type of business</label>
          <input id="su-cat" name="category" list="su-cat-list" maxLength={60} autoComplete="off" className={field} placeholder="Bakery, car dealer, clinic…" />
          <datalist id="su-cat-list">{categories.filter((c) => c !== "Other").map((c) => <option key={c} value={c} />)}</datalist>
        </div>
        <div>
          <label htmlFor="su-city" className={label}>City</label>
          <input id="su-city" name="city" className={field} placeholder="Karnal" />
        </div>
        <div>
          <label htmlFor="su-name" className={label}>Your name</label>
          <input id="su-name" name="contactName" required className={field} autoComplete="name" />
        </div>
        <div>
          <label htmlFor="su-phone" className={label}>Mobile / WhatsApp</label>
          <input id="su-phone" name="phone" required type="tel" inputMode="tel" className={field} autoComplete="tel" placeholder="98xxxxxxxx" />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="su-email" className={label}>Email <span className="font-normal text-[#102A43]/45">(optional)</span></label>
          <input id="su-email" name="email" type="email" className={field} autoComplete="email" />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="su-maps" className={label}>Google Maps link <span className="font-normal text-[#102A43]/45">(optional)</span></label>
          <input id="su-maps" name="mapsLink" type="url" className={field} placeholder="Google Maps → your business → Share → Copy link" />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="su-msg" className={label}>Anything else? <span className="font-normal text-[#102A43]/45">(optional)</span></label>
          <textarea id="su-msg" name="message" rows={3} className={`${field} resize-none`} placeholder="Best time to call, questions" />
        </div>
        {/* Hidden from people; bots fill it */}
        <input name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
      </div>

      {error && <p className="mt-5 rounded-2xl bg-rose-50 px-4 py-3 text-sm text-rose-700 ring-1 ring-rose-200">{error}</p>}

      <button
        type="submit"
        disabled={sending}
        className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#0284C7] py-4 text-[15px] font-bold text-white shadow-[0_10px_24px_-10px_rgba(2,132,199,0.7)] transition hover:bg-[#0369A1] disabled:opacity-60"
      >
        {!autoAlert && <WhatsAppIcon className="h-4 w-4" />}
        {autoAlert ? (sending ? "Sending…" : "Send and get a call back") : sending ? "Opening WhatsApp…" : "Send on WhatsApp"}
      </button>
    </form>
  );
}
