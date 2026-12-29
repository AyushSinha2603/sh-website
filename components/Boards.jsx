import Image from "next/image";

/** The older games as billboards over the city. */
export default function Boards({ games, detail = false }) {
  return (
    <ul className={`boards ${detail ? "detail" : ""}`}>
      {games.map((g) => (
        <li key={g.id}>
          <a href={g.href} target="_blank" rel="noopener noreferrer">
            <span className="board">
              <span className="lamps" aria-hidden="true"><i /><i /><i /></span>
              <span className="poster" style={{ backgroundColor: g.ground }}><Image src={g.image} alt="" fill sizes="(max-width: 700px) 92vw, (max-width: 1100px) 46vw, 400px" /></span>
              <span className="plate"><strong>{g.title}</strong><small>{g.genre}, {g.year}</small></span>
            </span>
            <span className="posts" aria-hidden="true" />
            {detail && <span className="about">{g.text} <u>Play on itch.io</u></span>}
          </a>
        </li>
      ))}
    </ul>
  );
}
