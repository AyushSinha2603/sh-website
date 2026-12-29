import { studio } from "@/content/studio";
import { theme } from "@/theme";

export default function manifest() {
  return {
    name: studio.name, short_name: "SleepyHead", description: studio.line, start_url: "/", display: "browser", background_color: theme.colors.night, theme_color: theme.colors.night,
    icons: [{ src: "/icon.png", sizes: "512x512", type: "image/png" }],
  };
}
