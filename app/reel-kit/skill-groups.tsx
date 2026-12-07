"use client";

import { pad } from "./art";
import { GROUPS } from "./content";
import { plain } from "./marked";
import { Reel } from "./reel";
import { useOpenSkill } from "./skill-dialog";
import { byId } from "./skills";

export function SkillGroups() {
  const openSkill = useOpenSkill();
  return GROUPS.map(([title, ids]) => (
    <div className="group" key={title}>
      <h3>
        {title}
        <span>
          {ids.length} {ids.length > 1 ? "skills" : "skill"}
        </span>
      </h3>
      <div className="grid">
        {ids.map((id) => {
          const { s, i } = byId[id];
          return (
            <button key={id} className="card" type="button" onClick={() => openSkill(id)}>
              <div className="bezel screen" aria-hidden="true">
                <span className="print">Reel {pad(i)}</span>
                <span className="print r">● Loop</span>
                <Reel skill={s} artKey={`c${i}`} />
              </div>
              <div className="body">
                <span className="pill" aria-hidden="true">/{s.id}</span>
                <h4>{plain(s.h)}</h4>
                <p className="desc">{s.sd || s.d}</p>
                <p className="best">
                  <b>Best for</b>
                  {s.best}
                </p>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  ));
}
