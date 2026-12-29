import Scene from "./Scene";
import FlightCanvas from "./FlightCanvas";

/** The top of an inner page: one world, one pilot on their way through it. */
export default function PageTop({ world, title, children, tone, pilot, className = "" }) {
  return (
    <Scene world={world} cut="none" tone={tone} layers={false} className={`top ${className}`}>
      <FlightCanvas world={world} pilot={pilot} quiet={0.46} steer high={8.6} home={[3.6, -0.2]} phoneHome={[0.6, -2.6]} />
      <div className="wrap top-text"><h1>{title}</h1>{children}</div>
    </Scene>
  );
}
