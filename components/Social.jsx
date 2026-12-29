import { FaDiscord, FaGithub, FaInstagram, FaItchIo, FaLinkedinIn, FaWhatsapp, FaYoutube } from "react-icons/fa6";

const ICONS = { Discord: FaDiscord, WhatsApp: FaWhatsapp, "itch.io": FaItchIo, Instagram: FaInstagram, YouTube: FaYoutube, LinkedIn: FaLinkedinIn, GitHub: FaGithub };

export function Icon({ name }) {
  const Drawn = ICONS[name];
  return <Drawn aria-hidden="true" focusable="false" />;
}

/** One icon that is a link. The label is what a screen reader says and what shows when the mouse rests on it. */
export function IconLink({ name, href, label = name, className = "" }) {
  return (
    <a className={`icon ${className}`} data-net={name} href={href} title={label} aria-label={`${label} (opens in a new tab)`} target="_blank" rel="noopener noreferrer">
      <Icon name={name} />
    </a>
  );
}

/** A row of icons: [{ name, href, label }]. */
export default function Social({ links, className = "" }) {
  return <ul className={`social ${className}`}>{links.map((l) => <li key={l.name}><IconLink {...l} /></li>)}</ul>;
}
