const s = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round' }

export function TypeIcon({ id, className = 'size-7' }) {
  if (id === 'kitchen')
    return (
      <svg viewBox="0 0 32 32" className={className} {...s}>
        <rect x="4" y="15" width="24" height="12" rx="1.5" />
        <path d="M3 15h26M16 15v12M4 5h24v6H4zM10 20v2M22 20v2" />
      </svg>
    )
  if (id === 'wardrobe')
    return (
      <svg viewBox="0 0 32 32" className={className} {...s}>
        <rect x="6" y="3" width="20" height="25" rx="1.5" />
        <path d="M16 3v25M13.5 14v4M18.5 14v4M8 28v2M24 28v2" />
      </svg>
    )
  if (id === 'tv')
    return (
      <svg viewBox="0 0 32 32" className={className} {...s}>
        <rect x="7" y="5" width="18" height="11" rx="1" />
        <rect x="3" y="20" width="26" height="6" rx="1" />
        <path d="M16 20v6" />
      </svg>
    )
  return (
    <svg viewBox="0 0 32 32" className={className} {...s}>
      <rect x="4" y="3" width="12" height="25" rx="1.5" />
      <path d="M16 3h12v25H16M16 17h12M19 8v.01M23 8v.01M27 8v.01M13 14v4M18 22h8" />
    </svg>
  )
}

// Дээрээс харсан гал тогооны хэлбэр
export function ShapeIcon({ id, on }) {
  const c = on ? '#f0b79c' : '#c8653f'
  const wall = on ? 'rgba(255,255,255,.35)' : '#cfc5b5'
  return (
    <svg viewBox="0 0 64 44" className="h-11 w-16">
      <path d="M4 40V4h56v36" fill="none" stroke={wall} strokeWidth="2" />
      <rect x="6" y="6" width="52" height="9" rx="1.5" fill={c} />
      {id !== 'I' && <rect x="6" y="6" width="9" height="32" rx="1.5" fill={c} />}
      {id === 'U' && <rect x="49" y="6" width="9" height="32" rx="1.5" fill={c} />}
    </svg>
  )
}
