import Image from "next/image";
import { theme } from "@/theme";
import { team, albums } from "@/content/team";
import PageTop from "@/components/PageTop";
import Scene from "@/components/Scene";
import Albums from "@/components/Albums";
import Social from "@/components/Social";
import { page } from "@/lib/seo";

export const metadata = page({ title: "Team", path: "/team", description: `The people behind SleepyHead Studios: ${team.map((m) => m.name).join(", ")}.` });

export default function Team() {
  return (
    <>
      <PageTop world={theme.scenes.studio} tone="light" title="The team"><p>Four people, one sleepy logo, and a lot of late nights.</p></PageTop>
      <Scene plain cut="up" className="roster">
        <ul className="wrap members">
          {team.map((m) => (
            <li key={m.name}>
              <span className="frame"><Image src={m.image} alt={m.name} width={796} height={1280} sizes="(max-width: 700px) 92vw, 380px" /></span>
              <div><h2>{m.name}</h2><p className="tag">{m.role}</p><p>{m.bio}</p>
                <Social links={[{ name: "LinkedIn", label: `${m.name} on LinkedIn`, href: m.linkedin }, { name: "GitHub", label: `${m.name} on GitHub`, href: m.github }]} /></div>
            </li>
          ))}
        </ul>
      </Scene>
      <Scene world={theme.scenes.news} cut="down" className="album-scene">
        <div className="wrap"><h2>Out in the wild</h2><Albums albums={albums} /></div>
      </Scene>
    </>
  );
}
