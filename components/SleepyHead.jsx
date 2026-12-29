// The studio's logo as a living thing: it blinks and dozes off. Its eyes never open wider than in the logo.
export default function SleepyHead({ className = "", asleep = false, title }) {
  return (
    <svg className={`head ${asleep ? "asleep" : ""} ${className}`} viewBox="430 262 1210 1100" role={title ? "img" : undefined} aria-label={title} aria-hidden={title ? undefined : true}>
      <path className="skull" d="M437 345C437 308 661 278 937 278S1437 308 1437 345V654A162 171 0 1 1 1437 991V1320Q1434 1343 1418 1349H775C578 1330 426 1160 437 952Z" />
      <g className="eyes">
        <path d="M540 699H814C814 767 753 822 677 822S540 767 540 699Z" />
        <path d="M961 699H1235C1235 767 1174 820 1098 820S961 767 961 699Z" />
      </g>
    </svg>
  );
}
