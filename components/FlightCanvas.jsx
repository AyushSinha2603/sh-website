"use client";
import { useEffect, useRef } from "react";
import { theme, rigs, flightArt } from "@/theme";
import { Flight } from "@/lib/stage/flight";
import { loadAll, loadImage } from "@/lib/stage/assets";
import { calm, fit, rest, whenNear, whileSeen } from "@/lib/stage/loop";

/**
 * A pilot flying through a world of the game.
 * steer: the pilot follows the mouse, or a finger, anywhere over the parent element.
 */
export default function FlightCanvas({ world = 0, pilot, steer = false, quiet = 0, high = 10, home = [0, 0], phoneHome = [0, -2], sky = false, hazards = true, lane = 1, className = "" }) {
  const ref = useRef(null);
  const live = useRef(null);

  useEffect(() => {
    const canvas = ref.current, w = theme.worlds[world], id = pilot || w.pilot, area = canvas.parentElement;
    let stop = () => {}, gone = false, aim = null;

    const point = (e) => {
      const box = canvas.getBoundingClientRect(), u = box.height / (live.current?.high || high);
      aim = { x: (e.clientX - box.left - box.width / 2) / u, y: -(e.clientY - box.top - box.height / 2) / u };
    };
    const leave = () => { aim = null; };

    const start = () => Promise.all([loadAll(flightArt(w)), loadImage(theme.pilotArt(id))]).then(async ([art, picture]) => {
      if (gone) return;
      const flight = new Flight({ world: w, art, rig: rigs[id], picture, quiet, sky, high, home, hazards, lane, seed: world + 1 });
      live.current = flight;
      const shape = () => {
        const size = fit(canvas);
        if (!size) return null;
        const narrow = size.width < size.height * 0.95;
        flight.high = narrow ? high * 1.35 : high;
        flight.home = narrow ? phoneHome : home;
        flight.quiet = narrow ? 0 : quiet;
        flight.lane = narrow ? lane * 0.7 : lane;
        flight.tall = narrow;
        return size;
      };
      const paint = (dt) => {
        const size = !gone && shape();
        if (!size) return;
        const { width, height } = size, half = ((width / height) * flight.high) / 2;
        flight.update(dt, aim && { x: Math.max(half * (2 * flight.quiet - 1) + 1.4, Math.min(half - 1, aim.x)), y: aim.y }, half);
        flight.draw(canvas.getContext("2d"), width, height);
      };
      // Start in the middle of a flight, not with an empty sky.
      flight.p.x = flight.home[0] - 5;
      shape();
      for (let i = 0; i < 90; i++) { flight.update(1 / 30, null, 8); if (i % 10 === 9) await rest(); }
      if (gone) return;
      paint(0);
      canvas.dataset.ready = "true";
      if (calm()) {
        const eye = new ResizeObserver(() => paint(0));
        eye.observe(canvas);
        stop = () => eye.disconnect();
      } else stop = whileSeen(canvas, paint);
    }).catch((e) => console.warn(e.message));
    const cancel = whenNear(canvas, start);

    if (steer && !calm()) {
      area.addEventListener("pointermove", point, { passive: true });
      area.addEventListener("pointerdown", point, { passive: true });
      area.addEventListener("pointerleave", leave);
    }
    return () => {
      gone = true;
      cancel();
      stop();
      area.removeEventListener("pointermove", point);
      area.removeEventListener("pointerdown", point);
      area.removeEventListener("pointerleave", leave);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [world, pilot]);

  return <canvas ref={ref} className={`flight ${className}`} aria-hidden="true" />;
}
