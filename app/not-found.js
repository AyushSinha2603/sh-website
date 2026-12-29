import Link from "next/link";
import { theme } from "@/theme";
import PageTop from "@/components/PageTop";

export default function NotFound() {
  return <PageTop world={theme.scenes.news} title="Lost in space"><p>There is nothing at this address.</p><Link className="button big" href="/">Fly home</Link></PageTop>;
}
