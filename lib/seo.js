import { studio } from "@/content/studio";
import { games } from "@/content/games";
import { team } from "@/content/team";
import { theme } from "@/theme";

export const SITE = "https://sleepyheadstudios.in";
const full = (path) => new URL(path, SITE).href;

/** What search engines and shared links show for one page. Use it for every page's metadata. */
export function page({ title, path, description, image = "/share.jpg" }) {
  const name = title ? `${title} | ${studio.name}` : `${studio.name} | Indie game studio`;
  return {
    title: { absolute: name },
    description,
    alternates: { canonical: path },
    openGraph: { siteName: studio.name, type: "website", locale: "en_IN", url: path, title: name, description, images: [{ url: image, width: 1200, height: 630, alt: name }] },
    twitter: { card: "summary_large_image", title: name, description, images: [image] },
  };
}

const maker = { "@id": `${SITE}/#studio` };

/** The studio itself: helps a search for its name find the site, its logo and its profiles. */
export const studioFacts = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization", "@id": maker["@id"], name: studio.name, alternateName: ["SleepyHead", "Sleepy Head Studios"], url: SITE, logo: full("/icon.png"), image: full("/share.jpg"),
      description: studio.line, foundingDate: "2023-12", sameAs: studio.social.filter((s) => s.profile).map((s) => s.href),
      member: team.map((m) => ({ "@type": "Person", name: m.name, jobTitle: m.role, sameAs: [m.linkedin, m.github] })),
      award: studio.awards.map((a) => `${a.what}: ${a.where} (${a.when})`),
    },
    { "@type": "WebSite", "@id": `${SITE}/#site`, url: SITE, name: studio.name, publisher: maker, inLanguage: "en" },
  ],
};

export const currentGameFacts = {
  "@context": "https://schema.org", "@type": "VideoGame", name: theme.game.name, url: full(theme.game.href), description: theme.game.line, image: full(theme.teaser.share),
  genre: theme.game.genre, gamePlatform: "Android", operatingSystem: "Android", applicationCategory: "Game", creativeWorkStatus: "In development", author: maker, publisher: maker,
};

export const gameListFacts = {
  "@context": "https://schema.org", "@type": "ItemList", name: `Games by ${studio.name}`,
  itemListElement: [{ name: theme.game.name, url: full(theme.game.href) }, ...games.map((g) => ({ name: g.title, url: g.href, description: g.text, genre: g.genre, image: full(g.image) }))]
    .map((g, i) => ({ "@type": "ListItem", position: i + 1, item: { "@type": "VideoGame", ...g, author: maker } })),
};
