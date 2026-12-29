import Link from "next/link";
import { theme } from "@/theme";
import { games } from "@/content/games";
import PageTop from "@/components/PageTop";
import Scene from "@/components/Scene";
import Boards from "@/components/Boards";
import GameTitle from "@/components/GameTitle";
import Teaser from "@/components/Teaser";
import Facts from "@/components/Facts";
import { gameListFacts, page } from "@/lib/seo";

export const metadata = page({ title: "Our games", path: "/games", description: `Every game by SleepyHead Studios: ${[theme.game.name, ...games.map((g) => g.title.split(":")[0])].join(", ")}.` });

export default function Games() {
  const { game } = theme;
  return (
    <>
      <Facts of={gameListFacts} />
      <PageTop world={theme.scenes.games} title="Our games"><p>One big one in the works, and six you can play right now.</p></PageTop>
      <Scene plain cut="up" className="now">
        <div className="wrap now-grid">
          <Teaser />
          <div className="now-text">
            <GameTitle as="h2" />
            <p>{game.line}</p>
            <Link className="button" href={game.href}>Meet {game.name}</Link>
            <p className="status">{game.status}</p>
          </div>
        </div>
      </Scene>
      <Scene world={theme.scenes.games} cut="down" className="games all">
        <div className="wrap"><h2>Play today</h2><Boards games={games} detail /></div>
      </Scene>
    </>
  );
}
