import { theme } from "@/theme";
import { studio } from "@/content/studio";
import Scene from "@/components/Scene";
import FlightCanvas from "@/components/FlightCanvas";
import ContactForm from "@/components/ContactForm";

export const metadata = { title: "Contact", description: "Write to SleepyHead Studios." };

export default function Contact() {
  return (
    <Scene world={theme.scenes.news} cut="none" layers={false} className="contact">
      <FlightCanvas world={theme.scenes.news} pilot="zip" hazards={false} steer high={10} lane={0.35} home={[-5, -2.1]} phoneHome={[0, 4.4]} />
      <div className="wrap contact-grid">
        <div><h1>Wake us up</h1><p>Press, publishers, players, future teammates: we&rsquo;d love to hear from you.</p>
          <ul>{studio.social.map((s) => <li key={s.name}><a href={s.href} target="_blank" rel="noopener noreferrer">{s.name}</a></li>)}</ul></div>
        <ContactForm />
      </div>
    </Scene>
  );
}
