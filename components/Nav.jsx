"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import SleepyHead from "./SleepyHead";
import Social from "./Social";
import { studio } from "@/content/studio";

const LINKS = [["Games", "/games"], ["News", "/news"], ["Team", "/team"], ["Contact", "/contact"]];
const JOIN = studio.social.filter((s) => s.href === studio.discord || s.href === studio.whatsapp);

export default function Nav() {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const [low, setLow] = useState(false);
  useEffect(() => { setOpen(false); }, [path]);
  useEffect(() => {
    const look = () => setLow(scrollY > 40);
    look();
    addEventListener("scroll", look, { passive: true });
    const key = (e) => e.key === "Escape" && setOpen(false);
    addEventListener("keydown", key);
    return () => { removeEventListener("scroll", look); removeEventListener("keydown", key); };
  }, []);
  return (
    <header className={`nav ${low || open ? "low" : ""}`}>
      <Link href="/" className="nav-home" aria-label="SleepyHead Studios, home"><SleepyHead /><span>SleepyHead <span>Studios</span></span></Link>
      <button className="nav-more" aria-expanded={open} aria-controls="menu" onClick={() => setOpen(!open)}>{open ? "Close" : "Menu"}</button>
      <nav id="menu" className={open ? "open" : ""} aria-label="Main">
        {LINKS.map(([name, href]) => <Link key={href} href={href} aria-current={path.startsWith(href) ? "page" : undefined}>{name}</Link>)}
        <Social links={JOIN} className="join" />
      </nav>
    </header>
  );
}
