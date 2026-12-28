"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { useRef, useState, type CSSProperties } from "react";
import { projectDomain, projectImage, software, websites, type Project } from "@/lib/portfolio";
import { useScrollVars } from "./use-scroll-vars";
import s from "./showcase.module.css";

type Vars = CSSProperties & Record<`--${string}`, string | number>;

/** Tall picture sizes: computer 1200 x 4500, phone 600 x 7788 (six phone screens). They are already small webp files,
    so they are served as they are: resizing such tall pictures on request kept the windows blank for seconds. */
const COMPUTER = { width: 1200, height: 4500 };
const PHONE = { width: 600, height: 7788 };

const themeVars = (p: Project): Vars => ({ "--bg": p.theme.bg, "--ink": p.theme.ink, "--accent": p.theme.accent });
const travel = (view: number, picture: { width: number; height: number }) => `${-(1 - (view * picture.width) / picture.height) * 100}%`;

/** Where the two cut-out pieces float around the browser: place, size, tilt, how far they drift, corner. */
const BITS: Record<string, [Vars, Vars]> = {
  reliant: [
    { right: "-2%", top: "-9%", width: "33%", "--turn": "5deg", "--depth": "170px" },
    { left: "14%", bottom: "-7%", width: "27%", "--turn": "-6deg", "--depth": "-70px" },
  ],
  "shivam-communication": [
    { left: "-5%", top: "-12%", width: "21%", "--turn": "-8deg", "--depth": "190px", "--round": "22px" },
    { left: "20%", bottom: "-7%", width: "29%", "--turn": "5deg", "--depth": "-70px", "--round": "18px" },
  ],
  "presence-badhao": [
    { right: "-3%", top: "-13%", width: "25%", "--turn": "7deg", "--depth": "200px", "--round": "50%" },
    { left: "16%", bottom: "-6%", width: "28%", "--turn": "-4deg", "--depth": "-70px" },
  ],
  ghargharana: [
    { left: "-6%", top: "-13%", width: "25%", "--turn": "-6deg", "--depth": "180px" },
    { left: "17%", bottom: "-7%", width: "27%", "--turn": "6deg", "--depth": "-70px", "--round": "18px" },
  ],
  "ravensaa-interior": [
    { right: "-2%", top: "-11%", width: "31%", "--turn": "5deg", "--depth": "180px", "--round": "4px" },
    { left: "17%", bottom: "-8%", width: "18%", "--turn": "-5deg", "--depth": "-70px", "--round": "4px" },
  ],
};

function Words({ project }: { project: Project }) {
  return (
    <div className={s.words}>
      <p className={s.kind}>{project.kind}</p>
      <h2 className={`font-display ${s.name}`}>{project.name}</h2>
      <p className={s.desc}>{project.desc}</p>
      <ul className={s.points}>
        {project.points.map((x) => (
          <li key={x}>{x}</li>
        ))}
      </ul>
      <a className={s.visit} href={project.url} target="_blank" rel="noopener">
        Open {projectDomain(project)}
        <ArrowUpRight className="h-4 w-4" aria-hidden />
      </a>
    </div>
  );
}

function WebsiteStage({ project }: { project: Project }) {
  const src = projectImage(project);
  return (
    <>
      <Words project={project} />
      <div className={s.media}>
        <div className={s.browser}>
          <div className={s.bar} aria-hidden>
            <i /><i /><i />
            <div className={s.address}><span>{projectDomain(project)}</span></div>
          </div>
          <div className={s.page}>
            <Image unoptimized className={s.long} src={src} {...COMPUTER} alt={`${project.name} website on a computer`} style={{ "--travel": travel(10 / 16, COMPUTER) } as Vars} />
            <span className={s.thumb} aria-hidden />
          </div>
        </div>
        {BITS[project.slug].map((place, i) => (
          <div key={i} className={`${s.bit} hidden lg:block`} style={place} aria-hidden>
            <Image unoptimized src={`/portfolio/${project.slug}-${i + 1}.webp`} width={600} height={600} alt="" />
          </div>
        ))}
        <div className={s.phone}>
          <div className={s.phonePage}>
            <Image unoptimized className={s.long} src={`/portfolio/${project.slug}-phone.webp`} {...PHONE} alt={`${project.name} website on a phone`} style={{ "--travel": "-78%" } as Vars} />
          </div>
        </div>
      </div>
      <div className={s.map} aria-hidden>
        <Image unoptimized src={`/portfolio/${project.slug}-strip.webp`} {...COMPUTER} alt="" />
        <b />
      </div>
    </>
  );
}

function SoftwareStage({ project }: { project: Project }) {
  const src = projectImage(project);
  return (
    <>
      <Words project={project} />
      <div className={`${s.media} ${s.softMedia}`}>
        <div className={s.screen} style={{ "--screen": project.screen! } as Vars}>
          {project.pieces!.map((c, i) => (
            <div
              key={i}
              className={s.piece}
              aria-hidden
              style={{
                left: `${(c.x / 960) * 100}%`,
                top: `${(c.y / 600) * 100}%`,
                width: `${(c.w / 960) * 100}%`,
                height: `${(c.h / 600) * 100}%`,
                backgroundImage: `url(${src})`,
                backgroundSize: `${(960 / c.w) * 100}% ${(600 / c.h) * 100}%`,
                backgroundPosition: `${c.w === 960 ? 0 : (c.x / (960 - c.w)) * 100}% ${c.h === 600 ? 0 : (c.y / (600 - c.h)) * 100}%`,
                "--dx": `${c.from[0]}vw`,
                "--dy": `${c.from[1]}vh`,
                "--turn": `${c.from[2]}deg`,
                "--delay": c.from[3],
              } as Vars}
            />
          ))}
          <div className={s.whole}>
            <Image unoptimized src={src} width={1600} height={1000} alt={`${project.name} home screen, with practice data`} />
          </div>
        </div>
      </div>
    </>
  );
}

const projects = [...websites, ...software];
/** Four strips of real websites; the order puts light and dark next to each other. */
const WALL = [
  ["ghargharana", "reliant"],
  ["ravensaa-interior", "shivam-communication"],
  ["reliant", "presence-badhao"],
];
const SHIFT = ["-22%", "16%", "-30%"];

export default function Showcase() {
  const root = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(-1);
  useScrollVars(root, setActive);

  const jump = (i: number) => root.current?.querySelectorAll("[data-track=scene]")[i]?.scrollIntoView({ behavior: "smooth" });

  return (
    <div ref={root}>
      <section className={s.hero} data-track="hero">
        <div className={`container-site ${s.heroInner}`}>
          <div className={s.heroText}>
            <h1 className="font-display text-[2.6rem] font-bold leading-[0.98] tracking-[-0.045em] text-ink [text-wrap:balance] sm:text-6xl lg:text-[4.5rem]">Websites and software we have built</h1>
            <p className="mt-5 max-w-lg text-base leading-relaxed text-ink/80 sm:text-lg">
              These are the real websites, top to bottom. Keep scrolling and they scroll with you.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link href="/services/web-development" className="pressable rounded-full bg-ink px-6 py-3 text-sm font-bold text-white transition-colors hover:bg-accent">Get a website made</Link>
              <Link href="/services/crm-erp-software-development" className="pressable rounded-full border border-stone-300 bg-white px-6 py-3 text-sm font-bold text-ink transition-colors hover:border-accent hover:text-accent">Get software made</Link>
            </div>
          </div>
        </div>
        <div className={s.wall} aria-hidden>
          {WALL.map((names, i) => (
            <div key={i} className={s.column} style={{ "--shift": SHIFT[i] } as Vars}>
              <div className={s.drift}>
                {names.map((n) => (
                  <div key={n} className={s.strip}>
                    <Image unoptimized src={`/portfolio/${n}-strip.webp`} {...COMPUTER} alt="" priority />
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
        <div className={s.fade} />
      </section>

      <div>
        {projects.map((p, i) => (
          <section
            key={p.slug}
            id={p.slug}
            data-track="scene"
            data-step="0"
            className={[s.scene, i % 2 ? s.flip : "", p.pieces ? s.soft : "", i === projects.length - 1 ? s.last : ""].join(" ")}
            style={{ ...themeVars(p), "--side": i % 2 ? -1 : 1 } as Vars}
          >
            <div className={s.stage}>
              <div className={s.set}>{p.pieces ? <SoftwareStage project={p} /> : <WebsiteStage project={p} />}</div>
            </div>
          </section>
        ))}
        <nav className={s.dock} data-on={active >= 0} aria-label="Projects on this page">
          <ul>
            {projects.map((p, i) => (
              <li key={p.slug}>
                <button type="button" onClick={() => jump(i)} aria-current={i === active} aria-label={p.name}>{p.short}</button>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </div>
  );
}
