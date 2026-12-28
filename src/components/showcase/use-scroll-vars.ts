"use client";

import { useEffect, type RefObject } from "react";

const clamp = (n: number) => Math.min(1, Math.max(0, n));

interface Tracked {
  el: HTMLElement;
  kind: string;
  /** The next scene slides over this one. */
  covered: boolean;
  top: number;
  height: number;
  now: Record<string, number>;
}

/**
 * Turns scrolling into numbers that CSS reads. One listener for everything inside `root`:
 *
 *   data-track="hero"   --p  0 to 1 while it leaves the screen
 *   data-track="view"   --p  0 to 1 from entering at the bottom to leaving at the top
 *   data-track="scene"  --e  0 to 1 while it slides in, --p 0 to 1 while it is pinned, --x 0 to 1 while the next one covers it
 *
 * The numbers ease towards the scroll position, so a mouse wheel's jumps become one smooth movement.
 * A pinned scene also gets data-step 0, 1 or 2. `onScene` hears which scene is on screen (-1 for none).
 * With "reduce motion" on nothing is written and the CSS shows each project still.
 */
export function useScrollVars(root: RefObject<HTMLElement | null>, onScene?: (index: number) => void) {
  useEffect(() => {
    const host = root.current;
    if (!host || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const els = [...host.querySelectorAll<HTMLElement>("[data-track]")];
    const scenes = els.filter((el) => el.dataset.track === "scene");
    const items: Tracked[] = els.map((el) => ({
      el,
      kind: el.dataset.track!,
      covered: scenes.includes(el) && scenes.indexOf(el) < scenes.length - 1,
      top: 0,
      height: 0,
      now: {},
    }));

    let vh = window.innerHeight;
    let frame = 0;
    let active = -2;
    let first = true;

    const measure = () => {
      vh = window.innerHeight;
      for (const it of items) {
        const r = it.el.getBoundingClientRect();
        it.top = r.top + window.scrollY;
        it.height = r.height;
      }
      wake();
    };

    const write = (it: Tracked, name: string, target: number) => {
      const was = it.now[name];
      let next = was === undefined || first ? target : was + (target - was) * 0.16;
      if (Math.abs(target - next) < 0.0006) next = target;
      if (next !== was) {
        it.now[name] = next;
        it.el.style.setProperty(name, next.toFixed(4));
      }
      return next === target;
    };

    const tick = () => {
      frame = 0;
      const y = window.scrollY;
      let settled = true;
      let seen = -1;
      for (const it of items) {
        const top = it.top - y;
        if (it.kind === "hero") {
          settled = write(it, "--p", clamp(-top / it.height)) && settled;
        } else if (it.kind === "view") {
          settled = write(it, "--p", clamp((vh - top) / (vh + it.height))) && settled;
        } else {
          const pinned = it.height - vh - (it.covered ? vh : 0);
          const p = clamp(-top / pinned);
          settled = write(it, "--e", clamp((vh - top) / vh)) && settled;
          settled = write(it, "--p", p) && settled;
          settled = write(it, "--x", it.covered ? clamp((-top - pinned) / vh) : 0) && settled;
          it.el.dataset.step = String(Math.min(2, Math.floor(p * 3)));
          if (top < vh * 0.5 && top + it.height > vh * 0.5) seen = scenes.indexOf(it.el);
        }
      }
      first = false;
      if (seen !== active) {
        active = seen;
        onScene?.(seen);
      }
      if (!settled) wake();
    };

    const wake = () => {
      if (!frame) frame = requestAnimationFrame(tick);
    };

    // Fetch the pictures further down as soon as the page itself is ready, so no window is ever blank.
    const fetchRest = () => host.querySelectorAll<HTMLImageElement>('img[loading="lazy"]').forEach((img) => img.offsetParent && (img.loading = "eager"));
    if (document.readyState === "complete") fetchRest();
    else window.addEventListener("load", fetchRest, { once: true });

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(document.body);
    window.addEventListener("scroll", wake, { passive: true });
    window.addEventListener("resize", measure);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("load", fetchRest);
      ro.disconnect();
      window.removeEventListener("scroll", wake);
      window.removeEventListener("resize", measure);
    };
  }, [root, onScene]);
}
