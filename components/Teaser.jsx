"use client";
import { useEffect, useRef, useState } from "react";
import { theme } from "@/theme";

/** Plays without sound while it is on screen. The button turns the music on. */
export default function Teaser() {
  const ref = useRef(null);
  const [sound, setSound] = useState(false);
  const [playing, setPlaying] = useState(false);
  const paused = useRef(false);
  useEffect(() => {
    const v = ref.current;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) paused.current = true;
    const eye = new IntersectionObserver(([e]) => { if (!e.isIntersecting) v.pause(); else if (!paused.current) v.play().catch(() => {}); }, { threshold: 0.35 });
    eye.observe(v);
    return () => eye.disconnect();
  }, []);
  const toggle = () => { const v = ref.current; paused.current = !v.paused; if (v.paused) v.play().catch(() => {}); else v.pause(); };
  return (
    <figure className="teaser">
      <div className="teaser-box">
        <div className="frame"><video ref={ref} src={theme.teaser.video} poster={theme.teaser.poster} muted={!sound} loop playsInline preload="none" onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} aria-label={`${theme.game.name} teaser`} /></div>
        <div className="teaser-keys">
          <button type="button" onClick={toggle}>{playing ? "Pause" : "Play"}</button>
          <button type="button" aria-pressed={sound} onClick={() => { setSound(!sound); if (!sound && ref.current.paused) toggle(); }}>{sound ? "Mute" : "Music on"}</button>
        </div>
      </div>
      <figcaption>{theme.teaser.note}</figcaption>
    </figure>
  );
}
