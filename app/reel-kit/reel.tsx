"use client";

import { useEffect, useRef, useState, type Ref } from "react";
import { art } from "./art";
import type { Skill } from "./skills";

type ReelProps = {
  skill: Skill;
  artKey: string;
  playWhenVisible?: boolean;
  labelled?: boolean;
  videoRef?: Ref<HTMLVideoElement>;
  onLive?: () => void;
  /** Override the clip. The hero uses short silent loops so first paint stays cheap. */
  src?: string;
};

export function Reel({ skill, artKey, playWhenVisible = true, labelled = false, videoRef, onLive, src }: ReelProps) {
  const box = useRef<HTMLDivElement>(null);
  const [live, setLive] = useState(false);
  const [missing, setMissing] = useState(false);

  useEffect(() => {
    const el = box.current;
    const v = el?.querySelector("video");
    if (!el || !v) return;
    // A 404 can fire "error" before hydration attaches onError.
    if (v.error) {
      setMissing(true);
      return;
    }
    if (v.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA) setLive(true);
    // Opening the dialog is an explicit request to watch, so it plays even under
    // reduced motion. Autoplaying in the grid is not, so that one is gated.
    if (!playWhenVisible) {
      v.play().catch(() => {});
      return;
    }
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const io = new IntersectionObserver(
      ([e]) => {
        // Pauses the looping SVG art too. `stroke-dashoffset` in the `sketch`,
        // `curve` and `body` art repaints every frame and is not composited, so
        // off-screen cards were burning paint forever.
        el.toggleAttribute("data-off", !e.isIntersecting);
        if (e.isIntersecting && !reduced) v.play().catch(() => {});
        else v.pause();
      },
      { threshold: 0.25 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [playWhenVisible]);

  useEffect(() => {
    if (live) onLive?.();
  }, [live, onLive]);

  return (
    <div className="reel" ref={box} data-live={live ? "" : undefined} data-wide={skill.wide ? "" : undefined}>
      <span dangerouslySetInnerHTML={{ __html: art(skill, artKey) }} />
      <div className="cap" lang={skill.capLang}>{skill.cap}</div>
      <span className="badge">Style preview</span>
      {!missing && (
        <video
          ref={videoRef}
          muted
          loop
          playsInline
          preload="none"
          src={src ?? `/reels/${skill.id}.mp4`}
          lang={skill.lang}
          aria-hidden={labelled ? undefined : true}
          aria-label={labelled ? `${skill.name} sample reel` : undefined}
          controls={labelled && live}
          onLoadedData={() => setLive(true)}
          onError={() => setMissing(true)}
        />
      )}
    </div>
  );
}
