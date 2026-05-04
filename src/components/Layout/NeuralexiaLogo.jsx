/* ══ LOGO D1 NEURALEXIA — Ser Neural ══
   Mismo SVG que CLAUDE.md global. ViewBox 0 0 72 90. Fondo transparente. */
export default function NeuralexiaLogo({ width = 22, height = 28, className = '' }) {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 72 90"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <ellipse cx="36" cy="26" rx="18" ry="22" fill="#111111" stroke="#C9A84C" strokeWidth="1.3" />
      <path d="M29 46 L29 54 Q36 57 43 54 L43 46" fill="#111111" stroke="#C9A84C" strokeWidth="1.1" />
      <path d="M18 60 Q22 56 29 54 Q36 57 43 54 Q50 56 54 60" fill="none" stroke="#C9A84C" strokeWidth="1.1" />
      <line x1="36" y1="8" x2="36" y2="80" stroke="#E8C87A" strokeWidth="1.2" opacity="0.6" />
      <circle cx="36" cy="8" r="3" fill="#E8C87A" />
      <circle cx="36" cy="8" r="6" fill="#E8C87A" opacity="0.15" />
      <circle cx="28" cy="24" r="2.5" fill="#E8C87A" />
      <circle cx="28" cy="24" r="5" fill="#E8C87A" opacity="0.12" />
      <circle cx="44" cy="24" r="2.5" fill="#E8C87A" />
      <circle cx="44" cy="24" r="5" fill="#E8C87A" opacity="0.12" />
      <circle cx="36" cy="62" r="3.5" fill="#C9A84C" />
      <circle cx="36" cy="62" r="7" fill="#C9A84C" opacity="0.12" />
      <line x1="36" y1="55" x2="18" y2="48" stroke="#C9A84C" strokeWidth="0.7" opacity="0.45" />
      <line x1="36" y1="55" x2="54" y2="48" stroke="#C9A84C" strokeWidth="0.7" opacity="0.45" />
      <line x1="36" y1="62" x2="14" y2="62" stroke="#C9A84C" strokeWidth="0.7" opacity="0.35" />
      <line x1="36" y1="62" x2="58" y2="62" stroke="#C9A84C" strokeWidth="0.7" opacity="0.35" />
      <line x1="36" y1="68" x2="20" y2="76" stroke="#C9A84C" strokeWidth="0.7" opacity="0.3" />
      <line x1="36" y1="68" x2="52" y2="76" stroke="#C9A84C" strokeWidth="0.7" opacity="0.3" />
      <circle cx="18" cy="48" r="1.5" fill="#C9A84C" opacity="0.7" />
      <circle cx="54" cy="48" r="1.5" fill="#C9A84C" opacity="0.7" />
      <circle cx="14" cy="62" r="1.5" fill="#C9A84C" opacity="0.5" />
      <circle cx="58" cy="62" r="1.5" fill="#C9A84C" opacity="0.5" />
    </svg>
  )
}
