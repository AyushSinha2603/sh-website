"use client";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { FaPause, FaPlay } from "react-icons/fa6";
import { calm } from "@/lib/stage/loop";

/**
 * A picture of the game that comes alive. With a mouse it plays while it is pointed at. On a phone it plays
 * while it is in the middle of the screen. A click, tap or key press starts and stops it everywhere.
 * Nothing of the film is loaded before it is wanted.
 */
export default function Shot({ name, still, film }) {
  const box = useRef(null), video = useRef(null);
  const [wanted, setWanted] = useState(false), [shown, setShown] = useState(false);
  const stopped = useRef(false);

  useEffect(() => {
    const v = video.current;
    if (!v) return;
    if (wanted) v.play().catch(() => setWanted(false));
    else v.pause();
  }, [wanted]);

  useEffect(() => {
    if (calm() || !matchMedia("(hover: none)").matches || navigator.connection?.saveData) return;
    const eye = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) { stopped.current = false; setWanted(false); }
      else if (!stopped.current) setWanted(true);
    }, { rootMargin: "-32% 0px -32% 0px", threshold: 0.6 });
    eye.observe(box.current);
    return () => eye.disconnect();
  }, []);

  const mouse = (on) => (e) => { if (e.pointerType === "mouse" && !calm()) setWanted(on); };
  return (
    <button ref={box} type="button" className={`shot frame ${shown ? "on" : ""}`} aria-label={`${wanted ? "Pause" : "Play"} gameplay from ${name}`}
      onPointerEnter={mouse(true)} onPointerLeave={mouse(false)} onClick={() => { stopped.current = wanted; setWanted(!wanted); }}>
      <Image src={still} alt={`Gameplay in ${name}`} width={1280} height={720} sizes="(max-width: 640px) 92vw, 580px" />
      <video ref={video} src={film} muted loop playsInline preload="none" tabIndex={-1} aria-hidden="true" onPlaying={() => setShown(true)} onPause={() => setShown(false)} />
      <span className="shot-name">{wanted ? <FaPause aria-hidden="true" /> : <FaPlay aria-hidden="true" />}{name}</span>
    </button>
  );
}
