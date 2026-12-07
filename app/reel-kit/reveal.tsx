"use client";

import { useEffect } from "react";

const DELAYS = [0, 50, 90, 120];

export function Reveal() {
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (!e.isIntersecting) return;
          const t = e.target as HTMLElement;
          t.setAttribute("data-in", "");
          io.unobserve(t);
          setTimeout(() => {
            t.classList.remove("reveal");
            t.removeAttribute("data-in");
            t.style.transitionDelay = "";
          }, 600);
        }),
      { rootMargin: "0px 0px -80px 0px" },
    );
    document.querySelectorAll(".grid, .feats, .steps, .prices").forEach((g) => {
      // Stagger has to follow the visual row, not a hardcoded column count.
      // `.group .grid` is a flex wrap and the others change columns at three
      // breakpoints, so group by offsetTop and index within the row. Read the
      // offsets before adding `.reveal`, while the layout is still settled.
      const items = [...g.children] as HTMLElement[];
      const seen = new Map<number, number>();
      const column = items.map((el) => {
        const top = Math.round(el.offsetTop);
        const k = seen.get(top) ?? 0;
        seen.set(top, k + 1);
        return Math.min(k, DELAYS.length - 1);
      });
      items.forEach((el, i) => {
        el.classList.add("reveal");
        el.style.transitionDelay = `${DELAYS[column[i]]}ms`;
        io.observe(el);
      });
    });
    return () => io.disconnect();
  }, []);
  return null;
}
