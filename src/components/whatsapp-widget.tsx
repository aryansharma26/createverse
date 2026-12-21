"use client";

import React, { useEffect, useRef, useState } from "react";
import { MessageCircle, Phone, Mail, X } from "lucide-react";
import { site } from "@/lib/site";
import { WhatsAppIcon } from "@/components/whatsapp-icon";

/**
 * The floating contact button, bottom right of every page. Tapping it opens three ways to reach
 * us: WhatsApp, a phone call and email. Closes on a second tap, on Escape and on a tap elsewhere.
 */
const options = [
  {
    key: "whatsapp",
    label: "WhatsApp",
    sub: site.phone,
    href: site.whatsappUrl,
    external: true,
    icon: <WhatsAppIcon className="h-5 w-5" />,
    tone: "bg-[#25D366] text-white",
  },
  {
    key: "call",
    label: "Call us",
    sub: site.phone,
    href: `tel:${site.phoneRaw}`,
    external: false,
    icon: <Phone className="h-[18px] w-[18px]" />,
    tone: "bg-[#0B63CE] text-white",
  },
  {
    key: "email",
    label: "Email",
    sub: site.email,
    href: `mailto:${site.email}`,
    external: false,
    icon: <Mail className="h-[18px] w-[18px]" />,
    tone: "bg-[#EA580C] text-white",
  },
];

export default function WhatsAppWidget() {
  const [open, setOpen] = useState(false);
  const [showTooltip, setShowTooltip] = useState(true);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    const onDown = (e: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDown);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onDown);
    };
  }, [open]);

  const toggle = () => {
    setOpen((o) => !o);
    setShowTooltip(false);
  };

  return (
    <div ref={rootRef} className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-40 flex flex-col items-end gap-2">
      {open && (
        <ul id="contact-options" aria-label="Contact CreateVerse" className="mb-1 flex flex-col items-end gap-2">
          {options.map((o) => (
            <li key={o.key}>
              <a
                href={o.href}
                {...(o.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                onClick={() => setOpen(false)}
                className="group flex items-center gap-3 rounded-full border border-black/[0.08] bg-white py-1.5 pl-4 pr-1.5 shadow-xl transition-transform hover:-translate-x-0.5"
              >
                <span className="text-right leading-tight">
                  <span className="block text-sm font-bold text-ink">{o.label}</span>
                  <span className="block text-[11px] font-medium text-ink/60">{o.sub}</span>
                </span>
                <span className={`flex h-10 w-10 items-center justify-center rounded-full ${o.tone}`}>{o.icon}</span>
              </a>
            </li>
          ))}
        </ul>
      )}

      {!open && showTooltip && (
        <div className="hidden sm:flex items-center gap-2 rounded-2xl border border-black/[0.12] bg-white px-3.5 py-2 shadow-xl">
          <button type="button" onClick={toggle} className="flex items-center gap-2 cursor-pointer group text-left">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
            </span>
            <span className="text-xs">
              <span className="block font-bold text-ink group-hover:text-emerald-600 transition-colors">Talk to us</span>
              <span className="block text-[11px] font-medium text-ink/80">Call, WhatsApp or email</span>
            </span>
          </button>
          <button
            type="button"
            onClick={() => setShowTooltip(false)}
            className="ml-1 text-ink/50 hover:text-ink cursor-pointer p-0.5"
            aria-label="Dismiss tooltip"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      <button
        type="button"
        onClick={toggle}
        aria-expanded={open}
        aria-controls="contact-options"
        aria-label={open ? "Close contact options" : "Contact CreateVerse: call, WhatsApp or email"}
        className={`group relative flex h-12 w-12 sm:h-14 sm:w-14 items-center justify-center rounded-full text-white transition-all duration-300 hover:scale-105 cursor-pointer ${
          open ? "bg-ink shadow-xl" : "bg-[#25D366] shadow-[0_6px_20px_rgba(37,211,102,0.35)] hover:shadow-[0_12px_32px_rgba(37,211,102,0.5)]"
        }`}
      >
        {open ? (
          <X className="h-6 w-6 sm:h-7 sm:w-7" />
        ) : (
          <MessageCircle className="h-6 w-6 sm:h-7 sm:w-7" />
        )}
      </button>
    </div>
  );
}
