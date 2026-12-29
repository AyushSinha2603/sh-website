import { theme } from "@/theme";

/** The name of the current game, the way the game writes it. */
export default function GameTitle({ as: Tag = "span", className = "" }) {
  const [first, ...rest] = theme.game.words;
  return (
    <Tag className={`game-title ${className}`}>
      <span className="ring" aria-hidden="true"><i /></span>
      <span>{first}</span> <b>{rest.join(" ")}</b>
    </Tag>
  );
}
