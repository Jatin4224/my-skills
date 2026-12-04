"use client";

import { useEffect, useRef, useState } from "react";
import { Tabs, TabsIndicator, TabsList, TabsPanel, TabsTab } from "@ui-sdk/react/tabs";
import { PREVIEWS } from "./content";
import { Reel } from "./reel";
import { byId } from "./skills";

export function LivePreview() {
  const root = useRef<HTMLDivElement>(null);
  const [value, setValue] = useState(PREVIEWS[0].id);
  const [run, setRun] = useState(0);
  const [done, setDone] = useState(-1);
  const [seen, setSeen] = useState(false);

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      setSeen(true);
      io.disconnect();
    }, { threshold: 0.3 });
    io.observe(root.current!);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!seen) return;
    setDone(-1);
    const steps = PREVIEWS.find((p) => p.id === value)!.steps.length + 1;
    const timers = Array.from({ length: steps }, (_, k) => setTimeout(() => setDone(k), 500 + k * 700));
    return () => timers.forEach(clearTimeout);
  }, [seen, value, run]);

  return (
    <Tabs ref={root} value={value} onValueChange={(v) => v && setValue(v)} style={{ marginTop: 36 }}>
      <TabsList aria-label="Preview a skill">
        {PREVIEWS.map(({ id }) => (
          <TabsTab key={id} value={id}>
            {byId[id].s.name}
          </TabsTab>
        ))}
        <TabsIndicator />
      </TabsList>
      {PREVIEWS.map(({ id, prompt, steps, out }) => {
        const { s, i } = byId[id];
        return (
          <TabsPanel key={id} value={id}>
            <div className="live">
              <div>
                <div className="bezel term">
                  <span className="print">Claude</span>
                  <span className="print r">Running</span>
                  <div className="lcd">
                    <p className="in">
                      <b>›</b>/{id} {prompt}
                    </p>
                    <ol>
                      {steps.map((t, k) => (
                        <li key={t} data-done={id === value && done >= k ? "" : undefined}>
                          {t}
                        </li>
                      ))}
                    </ol>
                    <p className="out" data-done={id === value && done >= steps.length ? "" : undefined}>
                      ✓ Done · {out}
                    </p>
                  </div>
                </div>
                <div className="liverow">
                  <button className="btn" type="button" onClick={() => setRun((r) => r + 1)}>
                    Replay
                  </button>
                  <small>A sample run of the steps this skill goes through.</small>
                </div>
              </div>
              <div className="bezel screen">
                <span className="print">Result</span>
                <span className="print r">9:16</span>
                <Reel skill={s} artKey={`p${i}`} />
              </div>
            </div>
          </TabsPanel>
        );
      })}
    </Tabs>
  );
}
