/* ══ KALVO ICON inline — reutilizable en header/footer/login ══ */
export default function KalvoIcon({ size = 28, className = '' }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 680 680"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect x="40" y="40" width="600" height="600" rx="120" fill="#0D0D0D"/>
      <rect x="40" y="40" width="600" height="600" rx="120" fill="none" stroke="#C9A84C" strokeWidth="2.5"/>
      <line x1="290" y1="200" x2="290" y2="480" stroke="#C9A84C" strokeWidth="14" strokeLinecap="round"/>
      <line x1="290" y1="200" x2="420" y2="320" stroke="#C9A84C" strokeWidth="14" strokeLinecap="round"/>
      <line x1="290" y1="340" x2="420" y2="480" stroke="#C9A84C" strokeWidth="14" strokeLinecap="round"/>
      <line x1="290" y1="320" x2="380" y2="320" stroke="#C9A84C" strokeWidth="8" strokeLinecap="round"/>
      <circle cx="290" cy="200" r="10" fill="#C9A84C"/>
      <circle cx="290" cy="480" r="10" fill="#C9A84C"/>
      <circle cx="420" cy="320" r="10" fill="#C9A84C"/>
      <circle cx="420" cy="480" r="10" fill="#C9A84C"/>
      <circle cx="290" cy="340" r="7" fill="#C9A84C"/>
    </svg>
  )
}
