import { site } from "@/lib/site";
import { services } from "@/lib/services";

/**
 * Server only: tells the team on WhatsApp about a new form, through Meta's WhatsApp Cloud API (paid per message).
 * Off until WHATSAPP_TOKEN and WHATSAPP_PHONE_NUMBER_ID are set. The template and its text are in .env.example.
 */

export type LeadAlert = {
  name: string;
  phone: string;
  service: string;
  /** Everything else worth reading, e.g. ["Email", "a@b.in"]. Empty ones are left out. */
  details: [label: string, value: string][];
};

// Meta refuses template values that are empty or have line breaks, tabs or long runs of spaces.
const clean = (v: string, max: number) => v.replace(/\s+/g, " ").trim().slice(0, max) || "-";

/** Never throws: the form is already saved, so a failed alert is only logged. */
export async function sendLeadAlert(lead: LeadAlert): Promise<void> {
  const token = process.env.WHATSAPP_TOKEN;
  const from = process.env.WHATSAPP_PHONE_NUMBER_ID;
  if (!token || !from) return;

  const service = services.find((s) => s.slug === lead.service)?.name ?? (lead.service === "other" ? "General / Custom Growth Project" : lead.service);
  const details = lead.details.filter(([, v]) => v.trim()).map(([l, v]) => `${l}: ${v}`).join(" | ");
  const values = [clean(lead.name, 100), clean(lead.phone, 30), clean(service, 120), clean(details, 600)];

  try {
    const res = await fetch(`https://graph.facebook.com/${process.env.META_GRAPH_VERSION || "v26.0"}/${from}/messages`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        messaging_product: "whatsapp",
        to: (process.env.WHATSAPP_ALERT_TO || site.whatsapp).replace(/\D/g, ""),
        type: "template",
        template: {
          name: process.env.WHATSAPP_TEMPLATE || "website_enquiry",
          language: { code: process.env.WHATSAPP_TEMPLATE_LANG || "en" },
          components: [{ type: "body", parameters: values.map((text) => ({ type: "text", text })) }],
        },
      }),
      cache: "no-store",
      signal: AbortSignal.timeout(10_000),
    });
    if (!res.ok) {
      const { error } = (await res.json().catch(() => ({}))) as { error?: { code?: number; message?: string } };
      console.error("[whatsapp-alert] Not sent:", res.status, error?.code, error?.message);
    }
  } catch (e) {
    console.error("[whatsapp-alert] Not sent:", e instanceof Error ? e.message : e);
  }
}
