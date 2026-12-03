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
};

export function Reel({ skill, artKey, playWhenVisible = true, labelled = false, videoRef, onLive }: ReelProps) {
  const box = useRef<HTMLDivElement>(null);
  const [live, setLive] = useState(false);
  const [missing, setMissing] = useState(false);

  useEffect(() => {
    const v = box.current?.querySelector("video");
    if (!v) return;
    // A 404 can fire "error" before hydration attaches onError.
    if (v.error || v.networkState === HTMLMediaElement.NETWORK_NO_SOURCE) {
      setMissing(true);
      return;
    }
    if (v.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA) setLive(true);
    if (!playWhenVisible) {
      v.play().catch(() => {});
      return;
    }
    const io = new IntersectionObserver(
      ([e]) => (e.isIntersecting ? v.play().catch(() => {}) : v.pause()),
      { threshold: 0.35 },
    );
    io.observe(box.current!);
    return () => io.disconnect();
  }, [playWhenVisible]);

  useEffect(() => {
    if (live) onLive?.();
  }, [live, onLive]);

  return (
    <div className="reel" ref={box} data-live={live ? "" : undefined}>
      <span dangerouslySetInnerHTML={{ __html: art(skill, artKey) }} />
      <div className="cap">{skill.cap}</div>
      <span className="badge">Style preview</span>
      {!missing && (
        <video
          ref={videoRef}
          muted
          loop
          playsInline
          preload="metadata"
          src={`/reels/${skill.id}.mp4`}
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
