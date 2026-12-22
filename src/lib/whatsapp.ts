import { site } from "@/lib/site";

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
  window.open(url, "_blank", "noopener,noreferrer");
}
