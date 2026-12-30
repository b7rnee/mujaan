// Ухаалаг тоноглолын дүрслэл: сайтын палитраар зурсан энгийн зураг (дэлгүүрийн зураг биш)
const P = '#111111'
const B = '#e60023'
const L = '#efefef'

const art = {
  sink: (
    <>
      <rect x="8" y="30" width="64" height="8" rx="2" fill={L} stroke={P} strokeWidth="2" />
      <rect x="18" y="32" width="44" height="4" rx="2" fill={P} opacity=".25" />
      <path d="M40 30V14a6 6 0 0 1 6-6h4" fill="none" stroke={B} strokeWidth="3" strokeLinecap="round" />
      <path d="M50 8v6" stroke={B} strokeWidth="3" strokeLinecap="round" />
    </>
  ),
  trash: (
    <>
      <rect x="10" y="10" width="60" height="36" rx="3" fill={L} stroke={P} strokeWidth="2" />
      <rect x="16" y="18" width="22" height="24" rx="2" fill="#fff" stroke={P} strokeWidth="2" />
      <rect x="42" y="18" width="22" height="24" rx="2" fill="#fff" stroke={P} strokeWidth="2" />
      <path d="M20 18v-3h14v3M46 18v-3h14v3" fill="none" stroke={B} strokeWidth="2" />
      <path d="M10 10h60" stroke={B} strokeWidth="3" />
    </>
  ),
  dryer: (
    <>
      <rect x="8" y="8" width="64" height="38" rx="3" fill={L} stroke={P} strokeWidth="2" />
      <path d="M14 22h52M14 38h52" stroke={P} strokeWidth="2" />
      {[20, 28, 36, 44, 52, 60].map((x) => (
        <ellipse key={x} cx={x} cy="16" rx="2.2" ry="7" fill="#fff" stroke={B} strokeWidth="1.6" />
      ))}
      {[22, 32, 42, 52].map((x) => (
        <rect key={x} x={x} y="28" width="6" height="9" rx="1.5" fill="#fff" stroke={B} strokeWidth="1.6" />
      ))}
    </>
  ),
  cutlery: (
    <>
      <rect x="8" y="12" width="64" height="30" rx="3" fill={L} stroke={P} strokeWidth="2" />
      <path d="M28 12v30M48 12v30" stroke={P} strokeWidth="2" />
      <path d="M18 18v18M15 18v6a3 3 0 0 0 6 0v-6" fill="none" stroke={B} strokeWidth="2" strokeLinecap="round" />
      <path d="M38 18c3 0 3 6 0 8v10" fill="none" stroke={B} strokeWidth="2" strokeLinecap="round" />
      <ellipse cx="58" cy="22" rx="3" ry="4.5" fill="none" stroke={B} strokeWidth="2" />
      <path d="M58 26.5V36" stroke={B} strokeWidth="2" strokeLinecap="round" />
    </>
  ),
  lift: (
    <>
      <rect x="10" y="26" width="60" height="20" rx="2" fill={L} stroke={P} strokeWidth="2" />
      <path d="M10 26 L22 6 H70 L70 26" fill="#fff" stroke={P} strokeWidth="2" strokeLinejoin="round" />
      <path d="M18 26 L26 14" stroke={B} strokeWidth="3" strokeLinecap="round" />
      <path d="M52 10l6-4 6 4M58 6v10" fill="none" stroke={B} strokeWidth="2" strokeLinecap="round" />
    </>
  ),
  corner: (
    <>
      <path d="M10 8h60v38H10z" fill={L} stroke={P} strokeWidth="2" />
      <path d="M38 8v38" stroke={P} strokeWidth="2" />
      <rect x="14" y="14" width="20" height="10" rx="2" fill="#fff" stroke={B} strokeWidth="2" />
      <rect x="14" y="30" width="20" height="10" rx="2" fill="#fff" stroke={B} strokeWidth="2" />
      <path d="M44 19h18M44 35h18" stroke={B} strokeWidth="2" strokeDasharray="3 3" />
      <path d="M58 15l4 4-4 4M58 31l4 4-4 4" fill="none" stroke={B} strokeWidth="2" strokeLinecap="round" />
    </>
  ),
  led: (
    <>
      <rect x="8" y="8" width="64" height="16" rx="2" fill={L} stroke={P} strokeWidth="2" />
      <rect x="12" y="24" width="56" height="3" rx="1.5" fill={B} />
      <path d="M14 30l-6 14M28 30l-2 14M40 30v14M52 30l2 14M66 30l6 14" stroke={B} strokeWidth="1.6" opacity=".55" strokeLinecap="round" />
    </>
  ),
}

export function AccessoryArt({ id, className = 'h-12 w-20' }) {
  return (
    <svg viewBox="0 0 80 52" className={className} aria-hidden="true">
      {art[id]}
    </svg>
  )
}
