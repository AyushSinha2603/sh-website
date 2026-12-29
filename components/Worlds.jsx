"use client";
import { useState } from "react";
import { theme } from "@/theme";
import FlightCanvas from "./FlightCanvas";

export default function Worlds() {
  const [on, setOn] = useState(1);
  const w = theme.worlds[on];
  return (
    <div className="worlds">
      <div className="window frame">
        <FlightCanvas key={w.id} world={on} sky steer high={10} />
        <p aria-live="polite"><strong>{w.name}</strong>{w.line}</p>
      </div>
      <div className="world-keys" role="group" aria-label="Choose a world">
        {theme.worlds.map((x, i) => <button key={x.id} type="button" aria-pressed={i === on} onClick={() => setOn(i)} style={{ backgroundImage: `url(${(x.far[0] || x.near[0]).src}), url(${x.sky})` }}><span>{x.name}</span></button>)}
      </div>
    </div>
  );
}
