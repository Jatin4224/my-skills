"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { Dialog, DialogBackdrop, DialogClose, DialogContent, DialogDescription, DialogTitle } from "@ui-sdk/react/dialog";
import { Switch, SwitchThumb } from "@ui-sdk/react/switch";
import { pad } from "./art";
import { Marked } from "./marked";
import { Reel } from "./reel";
import { byId, SECTIONS } from "./skills";

const OpenSkill = createContext<(id: string) => boolean>(() => false);

export const useOpenSkill = () => useContext(OpenSkill);

export function SkillDialogProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const [id, setId] = useState<string | null>(null);

  const openSkill = useCallback((next: string) => {
    if (!byId[next]) return false;
    setId(next);
    setOpen(true);
    return true;
  }, []);

  useEffect(() => {
    openSkill(location.hash.slice(1));
  }, [openSkill]);

  return (
    <OpenSkill.Provider value={openSkill}>
      {children}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogBackdrop />
        <DialogContent>{id && <SkillDetail key={id} id={id} />}</DialogContent>
      </Dialog>
    </OpenSkill.Provider>
  );
}

function SkillDetail({ id }: { id: string }) {
  const { s, i } = byId[id];
  const video = useRef<HTMLVideoElement>(null);
  const [live, setLive] = useState(false);
  const [sound, setSound] = useState(false);
  const [copied, setCopied] = useState<"idle" | "done" | "failed">("idle");
  const onLive = useCallback(() => setLive(true), []);

  useEffect(() => {
    const v = video.current;
    if (!v || !live) return;
    const sync = () => setSound(!v.muted);
    v.addEventListener("volumechange", sync);
    return () => v.removeEventListener("volumechange", sync);
  }, [live]);

  const toggleSound = (on: boolean) => {
    setSound(on);
    const v = video.current;
    if (!v) return;
    v.muted = !on;
    if (on) v.play().catch(() => {});
  };

  const copy = () =>
    navigator.clipboard?.writeText(`/${s.id}`).then(
      () => {
        setCopied("done");
        setTimeout(() => setCopied("idle"), 1600);
      },
      () => setCopied("failed"),
    );

  return (
    <>
      <div className="dlg">
        <div>
          <div className="bezel screen">
            <span className="print">Reel {pad(i)}</span>
            <Reel skill={s} artKey={`d${i}`} playWhenVisible={false} labelled videoRef={video} onLive={onLive} />
          </div>
          <label className="sound">
            <span className="legend">Sound</span>
            <Switch className="fr-switch" disabled={!live} checked={sound} onCheckedChange={toggleSound}>
              <SwitchThumb className="fr-thumb" />
            </Switch>
            <span className="ends" aria-hidden="true">
              <span>Off</span>
              <span>On</span>
            </span>
          </label>
          <p className="note">{live ? "Flip it on to hear the voiceover." : "Sound turns on once this reel is added."}</p>
        </div>
        <div>
          <p className="kicker">
            {pad(i)} / {SECTIONS.length} · {s.kicker}
          </p>
          <DialogTitle>
            <Marked html={s.h} />
          </DialogTitle>
          <DialogDescription>{s.d}</DialogDescription>
          <dl className="bezel facts">
            <span className="print">Spec</span>
            <div className="lcd">
              <div><dt>You give it</dt><dd>{s.in}</dd></div>
              <div><dt>Voice and sound</dt><dd>{s.voice}</dd></div>
              <div><dt>You get</dt><dd>{s.out}</dd></div>
              <div><dt>Best for</dt><dd>{s.best}</dd></div>
            </div>
          </dl>
          <p className="row">
            <code>/{s.id}</code>
            <button className="btn" type="button" onClick={copy}>
              {copied === "done" ? "Copied" : copied === "failed" ? "Select and copy" : "Copy command"}
            </button>
            {s.guide && (
              <a className="btn" href={s.guide} target="_blank" rel="noopener">
                Read the guide (PDF)
              </a>
            )}
          </p>
        </div>
      </div>
      <DialogClose className="btn x" aria-label="Close">
        ✕
      </DialogClose>
    </>
  );
}

export function SkillLink({ id, children }: { id: string; children: ReactNode }) {
  const openSkill = useOpenSkill();
  return (
    <a href={`#${id}`} onClick={(e) => openSkill(id) && e.preventDefault()}>
      {children}
    </a>
  );
}
