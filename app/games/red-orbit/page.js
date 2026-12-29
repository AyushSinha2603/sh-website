import Image from "next/image";
import { theme } from "@/theme";
import { studio } from "@/content/studio";
import Scene from "@/components/Scene";
import FlightCanvas from "@/components/FlightCanvas";
import GameTitle from "@/components/GameTitle";
import Teaser from "@/components/Teaser";
import Worlds from "@/components/Worlds";
import PilotPicker from "@/components/PilotPicker";

export const metadata = { title: theme.game.name, description: `${theme.game.line} ${theme.game.status}.` };

export default function Game() {
  const { game } = theme;
  const shots = [theme.worlds[2], theme.worlds[3], theme.worlds[4], theme.worlds[0]];
  return (
    <>
      <Scene world={4} cut="none" layers={false} className="hero game">
        <FlightCanvas world={4} pilot="juno" steer quiet={0.45} high={8} home={[3.6, 0]} phoneHome={[0.4, -3]} />
        <div className="wrap hero-text">
          <GameTitle as="h1" />
          <p>{game.line}</p>
          <div className="buttons"><a className="button big" href={studio.discord} target="_blank" rel="noopener noreferrer">Join Discord for launch news</a></div>
          <p className="status">{game.status}</p>
        </div>
      </Scene>
      <Scene plain cut="up" className="show"><div className="wrap"><Teaser /></div></Scene>
      <Scene world={1} cut="down" className="explore"><div className="wrap"><h2>Five worlds, and each one flies differently</h2><Worlds /></div></Scene>
      <Scene plain cut="up" className="choose"><div className="wrap"><h2>Choose who flies</h2><PilotPicker /></div></Scene>
      <Scene world={3} cut="down" className="shots">
        <div className="wrap"><h2>From the game</h2>
          <ul>{shots.map((w) => <li key={w.id} className="frame"><Image src={w.shot} alt={`Gameplay in ${w.name}`} width={1280} height={720} sizes="(max-width: 800px) 92vw, 600px" /></li>)}</ul></div>
      </Scene>
    </>
  );
}
