import Image from "next/image";
import { theme } from "@/theme";
import { news } from "@/content/news";
import PageTop from "@/components/PageTop";
import Scene from "@/components/Scene";
import { page } from "@/lib/seo";

export const metadata = page({ title: "News", path: "/news", description: "Awards, launches, game jams and events from SleepyHead Studios, from our first jam in 2023 to the IGDC Indie 40." });

export default function News() {
  const years = [...new Set(news.map((n) => n.date.split(" ")[1]))];
  return (
    <>
      <PageTop world={theme.scenes.news} title="News"><p>Everything that kept us awake, newest first.</p></PageTop>
      <Scene plain cut="down" className="log">
        <div className="wrap">
          {years.map((year) => (
            <section key={year} className="year">
              <h2>{year}</h2>
              <ol>
                {news.filter((n) => n.date.endsWith(year)).map((n) => (
                  <li key={n.title} className={n.image ? "with-image" : ""}>
                    <div><time>{n.date}</time><h3>{n.title}</h3><p>{n.text}</p>{n.href && <a href={n.href} target="_blank" rel="noopener noreferrer">{n.link}</a>}</div>
                    {n.image && <span className="frame"><Image src={n.image} alt="" fill sizes="(max-width: 700px) 92vw, 360px" /></span>}
                  </li>
                ))}
              </ol>
            </section>
          ))}
        </div>
      </Scene>
    </>
  );
}
