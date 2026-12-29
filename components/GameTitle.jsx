import { theme } from "@/theme";

/** The name of the current game, the way the game writes it. */
export default function GameTitle({ as: Tag = "span", className = "" }) {
  const [first, ...rest] = theme.game.words;
  return (
    <Tag className={`game-title ${className}`}>
      <span className="ring" aria-hidden="true"><i /></span>
      <span className="word" data-word={first}>{first}</span> <b className="word" data-word={rest.join(" ")}>{rest.join(" ")}</b>
    </Tag>
  );
}
