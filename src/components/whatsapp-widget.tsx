"use client";

import React, { useEffect, useRef, useState } from "react";
import { MessageSquareText, Phone, Mail, X } from "lucide-react";
import { site } from "@/lib/site";
import { WhatsAppIcon } from "@/components/whatsapp-icon";

/**
 * The floating contact button, bottom right of every page. Tapping it opens three ways to reach
 * us: WhatsApp, a phone call and email. Closes on a second tap, on Escape and on a tap elsewhere.
 *
 * In the site's own colours (accent blue, ink when open), not WhatsApp green, since it is more
 * than WhatsApp. The chat icon turns into the X and back (rotate + fade), and the options rise in
 * one after another. CSS transitions only (transform and opacity), for low-end phones; with
 * reduced motion they just appear.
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
    tone: "bg-accent text-white",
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

const EASE = "ease-[cubic-bezier(0.34,1.56,0.64,1)]"; // a small overshoot, so it feels springy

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
    <div ref={rootRef} className="pointer-events-none fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-40 flex flex-col items-end gap-2">
      {/* The box itself lets taps through, so the hidden menu never blocks the page behind it. */}
      <ul
        id="contact-options"
        aria-label="Contact CreateVerse"
        aria-hidden={!open}
        inert={!open}
        className={`mb-1 flex flex-col items-end gap-2 ${open ? "pointer-events-auto" : ""}`}
      >
        {options.map((o, i) => (
          <li
            key={o.key}
            // Opening: the lowest option comes first. Closing: all go together, quickly.
            style={{ transitionDelay: open ? `${(options.length - 1 - i) * 55}ms` : "0ms" }}
            className={`origin-bottom-right transition-[transform,opacity] motion-reduce:transition-none ${
              open ? `translate-y-0 scale-100 opacity-100 duration-300 ${EASE}` : "translate-y-3 scale-90 opacity-0 duration-150 ease-in"
            }`}
          >
            <a
              href={o.href}
              {...(o.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
              tabIndex={open ? 0 : -1}
              onClick={() => setOpen(false)}
              className="group flex items-center gap-3 rounded-full border border-black/[0.08] bg-white py-1.5 pl-4 pr-1.5 shadow-xl transition-transform duration-200 hover:-translate-x-1"
            >
              <span className="text-right leading-tight">
                <span className="block text-sm font-bold text-ink">{o.label}</span>
                <span className="block text-[11px] font-medium text-ink/60">{o.sub}</span>
              </span>
              <span className={`flex h-10 w-10 items-center justify-center rounded-full transition-transform duration-200 group-hover:scale-110 ${o.tone}`}>
                {o.icon}
              </span>
            </a>
          </li>
        ))}
      </ul>

      {!open && showTooltip && (
        <div className="pointer-events-auto hidden sm:flex items-center gap-2 rounded-2xl border border-black/[0.12] bg-white px-3.5 py-2 shadow-xl">
          <button type="button" onClick={toggle} className="flex items-center gap-2 cursor-pointer group text-left">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent/60" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-accent" />
            </span>
            <span className="text-xs">
              <span className="block font-bold text-ink group-hover:text-accent transition-colors">Talk to us</span>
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
        className={`pointer-events-auto relative flex h-12 w-12 sm:h-14 sm:w-14 items-center justify-center rounded-full text-white cursor-pointer transition-[background-color,box-shadow,transform] duration-300 active:scale-90 hover:scale-105 motion-reduce:transition-none ${
          open
            ? "bg-ink shadow-[0_6px_20px_rgba(11,15,25,0.35)]"
            : "bg-accent shadow-[0_6px_20px_rgba(2,132,199,0.35)] hover:shadow-[0_12px_32px_rgba(2,132,199,0.5)]"
        }`}
      >
        {/* Soft waves while closed, so it draws the eye (desktop only; see .contact-wave). */}
        {!open && (
          <>
            <span aria-hidden className="contact-wave pointer-events-none absolute inset-0 hidden rounded-full bg-accent sm:block" />
            <span aria-hidden className="contact-wave pointer-events-none absolute inset-0 hidden rounded-full bg-accent sm:block" style={{ animationDelay: "1.3s" }} />
          </>
        )}
        {/* The two icons sit on top of each other and swap with a turn: chat -> X and back. */}
        <MessageSquareText
          aria-hidden
          className={`absolute h-6 w-6 sm:h-[26px] sm:w-[26px] transition-[transform,opacity] duration-300 motion-reduce:transition-none ${EASE} ${
            open ? "rotate-90 scale-50 opacity-0" : "rotate-0 scale-100 opacity-100"
          }`}
        />
        <X
          aria-hidden
          className={`absolute h-6 w-6 sm:h-7 sm:w-7 transition-[transform,opacity] duration-300 motion-reduce:transition-none ${EASE} ${
            open ? "rotate-0 scale-100 opacity-100" : "-rotate-90 scale-50 opacity-0"
          }`}
        />
      </button>
    </div>
  );
}
