"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { useRef, type CSSProperties } from "react";
import { projectDomain, projectImage, type Project } from "@/lib/portfolio";
import { useScrollVars } from "./use-scroll-vars";
import s from "./showcase.module.css";

/** Projects as coloured panels. The website inside each one scrolls while the panel crosses the screen. */
export default function ProjectPanels({
  id,
  title,
  description,
  projects,
  more = [],
}: {
  id?: string;
  title: string;
  description: string;
  projects: Project[];
  more?: { href: string; label: string }[];
}) {
  const root = useRef<HTMLElement>(null);
  useScrollVars(root);
  const layout = projects.length === 5 ? s.fives : projects.length === 3 ? s.threes : s.twos;

  return (
    <section ref={root} id={id} className="scroll-mt-24 overflow-hidden border-t border-stone-200 bg-white py-14 sm:py-20 lg:py-24">
      <div className="container-site">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <h2 className="font-display text-3xl font-bold tracking-tight text-ink sm:text-5xl">{title}</h2>
            <p className="mt-3 text-sm leading-relaxed text-ink/80 sm:text-base">{description}</p>
          </div>
          <div className="flex shrink-0 flex-wrap gap-2.5">
            {more.map((m, i) => (
              <Link
                key={m.href}
                href={m.href}
                className={`pressable rounded-full px-5 py-2.5 text-sm font-bold transition-colors ${i ? "border border-stone-300 bg-white text-ink hover:border-accent hover:text-accent" : "bg-ink text-white hover:bg-accent"}`}
              >
                {m.label}
              </Link>
            ))}
          </div>
        </div>
        <div className={`mt-8 lg:mt-10 ${s.panels} ${layout}`}>
          {projects.map((p) => (
            <div key={p.slug} className={s.panelSlot} data-track="view">
              <a
                href={p.url}
                target="_blank"
                rel="noopener"
                className={s.panel}
                style={{ "--bg": p.theme.bg, "--ink": p.theme.ink, "--accent": p.theme.accent } as CSSProperties}
              >
                <p className={s.panelKind}>{p.kind}</p>
                <h3 className="font-display">{p.name}</h3>
                <span className={s.panelLink}>
                  {projectDomain(p)}
                  <ArrowUpRight className="h-4 w-4" aria-hidden />
                </span>
                <div className={`${s.peek} ${p.pieces ? s.peekSoft : ""}`}>
                  <Image
                    className={s.long}
                    src={projectImage(p)}
                    width={p.pieces ? 1600 : 1200}
                    height={p.pieces ? 1000 : 4500}
                    unoptimized
                    alt={`${p.name}: ${p.kind}`}
                    style={{ "--travel": p.pieces ? "-9%" : "-62%" } as CSSProperties}
                  />
                </div>
              </a>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
