import localFont from "next/font/local";
import { Baloo_2, Slackey } from "next/font/google";
import "./globals.css";
import { theme } from "@/theme";
import { page, SITE, studioFacts } from "@/lib/seo";
import { studio } from "@/content/studio";
import Facts from "@/components/Facts";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";

// Headings. The old site used the demo of "Zolla" (fgstudios.net), which is for personal use only.
// With a bought licence, load that file here with localFont and nothing else has to change.
const brand = Slackey({ weight: "400", subsets: ["latin"], variable: "--brand", display: "swap" });
const block = localFont({ src: "./fonts/LilitaOne-Regular.ttf", variable: "--block", display: "swap" });
const text = Baloo_2({ subsets: ["latin"], weight: ["500", "600", "700"], variable: "--text", display: "swap" });

// Every page has its own, made with page(). This one is only seen where there is no page.
export const metadata = { metadataBase: new URL(SITE), ...page({ description: studio.line }) };

export const viewport = { themeColor: theme.colors.night, colorScheme: "dark" };

export default function RootLayout({ children }) {
  const colors = Object.fromEntries(Object.entries(theme.colors).map(([k, v]) => [`--${k}`, v]));
  return (
    <html lang="en" className={`${brand.variable} ${block.variable} ${text.variable}`} style={colors}>
      <body>
        <Facts of={studioFacts} />
        <a className="skip" href="#main">Skip to content</a>
        <Nav />
        <main id="main">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
