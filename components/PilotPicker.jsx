"use client";
import { useState } from "react";
import { theme } from "@/theme";
import Crew from "./Crew";

export default function PilotPicker() {
  const [id, setId] = useState(theme.pilots[1].id);
  const p = theme.pilots.find((x) => x.id === id);
  return (
    <div className="picker" style={{ "--own": p.color }}>
      <div className="picker-stage"><Crew key={id} pilots={[id]} hover room={4.3} label={`${p.name}, ${p.title.toLowerCase()}`} /></div>
      <div className="picker-text" aria-live="polite"><h3>{p.name}</h3><p>{p.title}</p><p className="ability"><b>{p.ability}</b>{p.does}</p></div>
      <div className="picker-keys" role="group" aria-label="Choose a pilot">
        {theme.pilots.map((x) => (
          // eslint-disable-next-line @next/next/no-img-element
          <button key={x.id} type="button" aria-pressed={x.id === id} onClick={() => setId(x.id)}><img src={theme.pilotStill(x.id)} alt="" loading="lazy" /><span>{x.name}</span></button>
        ))}
      </div>
    </div>
  );
}
