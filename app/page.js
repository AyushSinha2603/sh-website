import Image from "next/image";
import Link from "next/link";
import { theme } from "@/theme";
import { studio } from "@/content/studio";
import { games } from "@/content/games";
import { news } from "@/content/news";
import { team } from "@/content/team";
import Scene from "@/components/Scene";
import FlightCanvas from "@/components/FlightCanvas";
import Crew from "@/components/Crew";
import Teaser from "@/components/Teaser";
import GameTitle from "@/components/GameTitle";
import Boards from "@/components/Boards";
import { Icon } from "@/components/Social";
import { page } from "@/lib/seo";

export const metadata = page({
  path: "/",
  description: `${studio.name} is a small indie game studio from India. Meet our next game, ${theme.game.name}, play the games we have made and join the community.`,
});

export default function Home() {
  const { game, scenes } = theme;
  return (
    <>
      <Scene world={scenes.home} cut="none" layers={false} className="hero">
        <FlightCanvas world={scenes.home} pilot={theme.hero.pilot} steer quiet={0.5} high={8} home={[3.4, 0.2]} phoneHome={[0.4, -3]} />
        <div className="wrap hero-text">
          <h1>SleepyHead <span>Studios</span></h1>
          <p>{studio.line}</p>
          <div className="buttons">
            <a className="button big" href={studio.discord} target="_blank" rel="noopener noreferrer"><Icon name="Discord" />Join Discord</a>
            <Link className="button big quiet" href="/games">See our games</Link>
          </div>
        </div>
      </Scene>

      <Scene plain cut="up" className="now crewed">
        <div className="wrap now-grid">
          <Teaser />
          <div className="now-text">
            <p className="tag">What we&rsquo;re making now</p>
            <GameTitle as="h2" />
            <p>{game.line}</p>
            <ul className="facts">{game.facts.map(([n, what]) => <li key={what}><b>{n}</b>{what}</li>)}</ul>
            <Link className="button" href={game.href}>Meet {game.name}</Link>
            <p className="status">{game.status}</p>
          </div>
        </div>
      </Scene>

      <Scene world={scenes.games} cut="down" className="games">
        <div className="crew-row"><Crew slope pilots={theme.crew} label={`Pilots from ${game.name}: ${theme.pilots.filter((p) => theme.crew.includes(p.id)).map((p) => p.name).join(", ")}`} /></div>
        <div className="wrap">
          <div className="head-row"><h2>Games you can play today</h2><Link className="button quiet" href="/games">All our games</Link></div>
          <Boards games={games} />
        </div>
      </Scene>

      <Scene world={scenes.studio} cut="up" tone="light" className="studio">
        <div className="wrap studio-grid">
          <div>
            <h2>It started in a dimly lit room, with too much coffee</h2>
            <p>{studio.story}</p>
            <p>{studio.mission}</p>
            <Link className="button" href="/team">Meet the team</Link>
          </div>
          <figure className="photo"><Image src="/images/igdc25_cover.webp" alt="The four of us pointing at our logo on the wall of studios at IGDC 2025" width={1280} height={808} sizes="(max-width: 900px) 92vw, 560px" /><figcaption>Finding our logo on the wall at IGDC 2025</figcaption></figure>
        </div>
        <div className="wrap">
          <ul className="awards">{studio.awards.map((a) => <li key={a.where}><b>{a.what}</b><span>{a.where}</span><i>{a.when}</i></li>)}</ul>
          <div className="skills">
            <h2>What we do</h2>
            <dl>{studio.services.map((s) => <div key={s.name}><dt>{s.name}</dt><dd>{s.text}</dd></div>)}</dl>
            <Crew className="giant" pilots={["boulder"]} room={3.4} label="Boulder, a pilot made of stone" />
          </div>
        </div>
      </Scene>

      <Scene world={scenes.news} cut="down" className="people">
        <div className="wrap">
          <h2>The sleepyheads</h2>
          <ul className="faces">{team.map((m) => (
            <li key={m.name}><Link href="/team"><span className="frame"><Image src={m.image} alt="" width={796} height={1280} sizes="(max-width: 700px) 46vw, 290px" /></span><strong>{m.name}</strong><small>{m.role}</small></Link></li>
          ))}</ul>
          <div className="head-row"><h2>Latest news</h2><Link className="button quiet" href="/news">All news</Link></div>
          <ol className="brief">{news.slice(0, 3).map((n) => <li key={n.title}><time>{n.date}</time><h3>{n.title}</h3><p>{n.text}</p></li>)}</ol>
        </div>
      </Scene>
    </>
  );
}
