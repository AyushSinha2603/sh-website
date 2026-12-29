import Image from "next/image";
import { theme } from "@/theme";

// A band of the page set in one world of the current game. The top edge is cut at a slant
// and inked, like the panels of a comic. What stands inside may poke out over the edge.
export default function Scene({ world, plain = false, cut = "up", tone = "dark", id, className = "", children, layers = true }) {
  const w = world === undefined ? null : theme.worlds[world];
  return (
    <section id={id} className={`scene cut-${cut} tone-${tone} ${className}`}>
      <div className="scene-bg" aria-hidden="true" style={{ backgroundColor: plain ? undefined : w?.base }}>
        {w && !plain && <Image src={w.sky} alt="" fill sizes="100vw" quality={85} priority={cut === "none"} className="scene-sky" />}
        {w && !plain && layers && w.near.map((n, i) => (
          // eslint-disable-next-line @next/next/no-img-element
          <div key={n.src} className={`scene-near near-${i}`} style={{ backgroundImage: `url(${n.src})`, "--size": n.size, opacity: n.light ?? 1 }} />
        ))}
      </div>
      {cut !== "none" && (
        <svg className="ink" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <path d={cut === "up" ? "M0 100 100 0V13L71 40 44 66 18 95 0 115Z" : "M0 0 100 100V115L80 92 52 64 27 38 0 12Z"} />
        </svg>
      )}
      <div className="scene-body">{children}</div>
    </section>
  );
}
