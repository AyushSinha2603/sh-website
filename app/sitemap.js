import { SITE } from "@/lib/seo";
import { theme } from "@/theme";

export default function sitemap() {
  return ["", "/games", theme.game.href, "/news", "/team", "/contact"].map((path) => ({ url: SITE + path }));
}
