"use client";
import { useEffect, useRef } from "react";
import { theme, rigs } from "@/theme";
import { Puppet } from "@/lib/stage/puppet";
import { loadImage } from "@/lib/stage/assets";
import { calm, fit, rest, whenNear, whileSeen } from "@/lib/stage/loop";

/**
 * Pilots standing side by side. They breathe, look at the mouse, and cheer when touched.
 * slope: they stand along the inked line of the scene around them, which falls to the right.
 * hover: they float with burning jets instead of standing.
 */
export default function Crew({ pilots, hover = false, slope = false, room = 3.3, className = "", label }) {
  const ref = useRef(null);
  const key = pilots.join();

  useEffect(() => {
    const canvas = ref.current, ctx = canvas.getContext("2d");
    let stop = () => {}, gone = false, mouse = null;
    const move = (e) => { const b = canvas.getBoundingClientRect(); mouse = [(e.clientX - b.left) / b.width, (e.clientY - b.top) / b.height]; };
    addEventListener("pointermove", move, { passive: true });
    addEventListener("pointerdown", move, { passive: true });

    const start = () => Promise.all([Promise.all(pilots.map((id) => loadImage(theme.pilotArt(id)))), Promise.all(theme.shared.jets.map(loadImage)), loadImage(theme.shared.sack)]).then(async ([pictures, jets, sack]) => {
      if (gone) return;
      const crew = pilots.map((id, i) => ({ puppet: new Puppet(rigs[id], pictures[i], jets, i + 1, sack), touched: false }));
      let time = 0;
      const paint = (dt, show = true) => {
        const size = !gone && fit(canvas);
        if (!size) return;
        time += dt;
        const { width, height } = size, dot = canvas.width / canvas.clientWidth, sole = slope ? 26 * dot : 0, fall = slope ? Math.min(height * 0.7, dot * canvas.closest(".scene").querySelector(":scope > .ink").clientHeight) : 0;
        const u = (height - fall - sole) / room, n = crew.length;
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.clearRect(0, 0, width, height);
        ctx.imageSmoothingQuality = "high";
        crew.forEach((c, i) => {
          const share = (i + 0.5) / n, floor = hover ? 0.95 : slope ? (fall * (1 - share) + sole) / u - 0.1 : 0.12, x = (share * width) / u, tall = c.puppet.rig.tuning.height;
          const floats = hover || !c.puppet.legs, y = floor + tall / 2 + (floats ? 0.12 + 0.1 * Math.sin(time * 1.7 + i) : 0);
          const near = mouse && mouse[1] > 0 && mouse[1] < 1 && Math.abs(mouse[0] - share) < 0.42 / n;
          if (near && !c.touched) c.puppet.bump();
          c.touched = near;
          const away = mouse ? (mouse[0] - share) * n : 1;
          c.puppet.update(dt, {
            x, y, floor: hover ? undefined : floor, flying: hover, cheering: near, px: hover ? 0.1 : 0, py: hover ? 0.75 + 0.2 * Math.sin(time * 2.3) : 0,
            look: mouse ? Math.max(-1, Math.min(1, (0.35 - mouse[1]) * 1.6)) : 0, facing: Math.abs(away) > 0.35 ? Math.sign(away) : undefined,
          });
          if (!show) return;
          if (!floats) {
            ctx.setTransform(1, 0, 0, 1, 0, 0);
            ctx.fillStyle = "rgba(13,11,34,.38)";
            ctx.beginPath();
            ctx.ellipse(x * u, height - floor * u, 0.75 * u, 0.1 * u, 0, 0, 7);
            ctx.fill();
          }
          c.puppet.draw(ctx, [u, 0, 0, -u, 0, height]);
        });
      };
      // Lets the ropes, limbs and bags settle before anyone sees them.
      for (let i = 0; i < 40; i++) { paint(1 / 30, false); if (i % 10 === 9) await rest(); }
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
    return () => { gone = true; cancel(); stop(); removeEventListener("pointermove", move); removeEventListener("pointerdown", move); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, hover, room]);

  return <canvas ref={ref} className={`crew ${className}`} role="img" aria-label={label} />;
}
