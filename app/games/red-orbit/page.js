import { theme } from "@/theme";
import { studio } from "@/content/studio";
import Scene from "@/components/Scene";
import FlightCanvas from "@/components/FlightCanvas";
import GameTitle from "@/components/GameTitle";
import Teaser from "@/components/Teaser";
import Worlds from "@/components/Worlds";
import PilotPicker from "@/components/PilotPicker";
import Shot from "@/components/Shot";
import Facts from "@/components/Facts";
import { Icon } from "@/components/Social";
import { currentGameFacts, page } from "@/lib/seo";

export const metadata = page({ title: theme.game.name, path: theme.game.href, description: `${theme.game.line} ${theme.game.status}.`, image: theme.teaser.share });

export default function Game() {
  const { game } = theme;
  const shots = theme.worlds.filter((w) => w.shot);
  return (
    <>
      <Facts of={currentGameFacts} />
      <Scene world={4} cut="none" layers={false} className="hero game">
        <FlightCanvas world={4} pilot="juno" steer quiet={0.45} high={8} home={[3.6, 0]} phoneHome={[0.4, -3]} />
        <div className="wrap hero-text">
          <GameTitle as="h1" />
          <p>{game.line}</p>
          <div className="buttons"><a className="button big" href={studio.discord} target="_blank" rel="noopener noreferrer"><Icon name="Discord" />Join Discord for launch news</a></div>
          <p className="status">{game.status}</p>
        </div>
      </Scene>
      <Scene plain cut="up" className="show"><div className="wrap"><Teaser /></div></Scene>
      <Scene world={1} cut="down" className="explore"><div className="wrap"><h2>Five worlds, and each one flies differently</h2><Worlds /></div></Scene>
      <Scene plain cut="up" className="choose"><div className="wrap"><h2>Choose who flies</h2><PilotPicker /></div></Scene>
      <Scene world={3} cut="down" className="shots">
        <div className="wrap"><h2>From the game</h2>
          <ul>{shots.map((w) => <li key={w.id}><Shot name={w.name} still={w.shot.still} film={w.shot.film} /></li>)}</ul></div>
      </Scene>
    </>
  );
}
