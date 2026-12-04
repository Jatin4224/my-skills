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
          }, 700);
        }),
      { rootMargin: "0px 0px -80px 0px" },
    );
    document.querySelectorAll(".grid, .feats, .steps, .prices").forEach((g) =>
      [...g.children].forEach((c, k) => {
        const el = c as HTMLElement;
        el.classList.add("reveal");
        el.style.transitionDelay = `${DELAYS[k % 4]}ms`;
        io.observe(el);
      }),
    );
    return () => io.disconnect();
  }, []);
  return null;
}
