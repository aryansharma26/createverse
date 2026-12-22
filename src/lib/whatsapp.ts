import { site } from "@/lib/site";

/**
 * True when the server sends the team's WhatsApp alert itself (next.config.mjs sets it from the WHATSAPP_ keys at build).
 * Then visitors stay on the page; otherwise the forms open WhatsApp for them.
 */
export const autoAlert = process.env.WHATSAPP_AUTO_ALERT === "1";

/** A WhatsApp chat with the team, with the form's answers already typed in. Empty answers are left out. */
export function whatsappFormUrl(intro: string, fields: [label: string, value: string][]): string {
  const lines = fields.filter(([, value]) => value.trim()).map(([label, value]) => `${label}: ${value.trim()}`);
  return `https://wa.me/${site.whatsapp}?text=${encodeURIComponent([intro, "", ...lines].join("\n"))}`;
}

/**
 * Opens the chat in a new tab (the app on phones). Call it directly in the submit handler, before any await:
 * browsers block windows that open later. If it is blocked anyway, the thank-you screen has the same link.
 */
export function openWhatsApp(url: string) {
  if (autoAlert) return;
  window.open(url, "_blank", "noopener,noreferrer");
}
