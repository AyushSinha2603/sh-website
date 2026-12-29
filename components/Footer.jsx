import Link from "next/link";
import Image from "next/image";
import Scene from "./Scene";
import SleepyHead from "./SleepyHead";
import { studio } from "@/content/studio";
import { theme } from "@/theme";

export default function Footer() {
  return (
    <footer>
      <Scene world={theme.scenes.contact} cut="up" className="sleep">
        <div className="sleep-head">
          <div className="sleep-sun"><Image src={theme.art.sun} alt="" width={656} height={656} sizes="1000px" /></div>
          <SleepyHead asleep />
          <span className="zzz" aria-hidden="true"><i>Z</i><i>z</i><i>z</i></span>
        </div>
        <h2>Don&rsquo;t sleep on us</h2>
        <p>Talk to the team, see what we&rsquo;re working on, and be there when {theme.game.name} launches.</p>
        <a className="button big" href={studio.discord} target="_blank" rel="noopener noreferrer">Join our Discord</a>
      </Scene>
      <div className="foot">
        <p>&copy; {new Date().getFullYear()} {studio.name}</p>
        <ul>
          {studio.social.map((s) => <li key={s.name}><a href={s.href} target="_blank" rel="noopener noreferrer">{s.name}</a></li>)}
          <li><Link href="/contact">Contact</Link></li>
        </ul>
      </div>
    </footer>
  );
}
