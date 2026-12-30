import { useState } from 'react'

// Талбарууд: хүрээгүй зөөлөн саарал дэвсгэр, сонгосон нь цагаан + хар хүрээ (нүүрний сегменттэй ижил)
export function Section({ title, hint, children }) {
  return (
    <section className="space-y-3">
      <div>
        <h3 className="text-[18px] font-bold leading-snug tracking-[-0.01em]">{title}</h3>
        {hint && <p className="mt-0.5 text-[14px] leading-snug text-dust">{hint}</p>}
      </div>
      {children}
    </section>
  )
}

const roundBtn =
  'grid size-11 shrink-0 place-items-center rounded-full text-[22px] leading-none transition active:scale-90 disabled:opacity-30'

// Хэмжээ: нэг мөрөнд нэр, − утга +. Утга дээр дарж гараар бичиж болно.
export function Stepper({ label, value, onChange, min, max, step = 10, unit = 'см' }) {
  const [draft, setDraft] = useState(null)
  const clamp = (v) => Math.min(max, Math.max(min, Math.round(v)))
  const commit = () => {
    if (draft != null && draft !== '') onChange(clamp(Number(draft)))
    setDraft(null)
  }
  return (
    <div className="flex items-center gap-2 rounded-2xl bg-mist py-2.5 pl-4 pr-2.5">
      <span className="min-w-0 flex-1">
        <span className="block text-[16px] font-semibold leading-tight">{label}</span>
        <span className="block text-[12.5px] text-dust">
          {min}–{max} {unit}
        </span>
      </span>
      <button type="button" aria-label={`${label}: ${step} см хасах`} onClick={() => onChange(clamp(value - step))} disabled={value <= min} className={`${roundBtn} bg-white text-ink`}>
        −
      </button>
      <label className="flex w-[5.8rem] items-baseline justify-center gap-1">
        <span className="sr-only">{label}</span>
        <input
          type="number"
          inputMode="numeric"
          value={draft ?? value}
          onChange={(e) => setDraft(e.target.value)}
          onBlur={commit}
          onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
          className="w-[3.6rem] bg-transparent text-right font-display text-[1.45rem] font-extrabold tabular-nums tracking-[-0.02em] text-ink outline-none"
        />
        <span className="text-[13px] text-dust">{unit}</span>
      </label>
      <button type="button" aria-label={`${label}: ${step} см нэмэх`} onClick={() => onChange(clamp(value + step))} disabled={value >= max} className={`${roundBtn} bg-ink text-white`}>
        +
      </button>
    </div>
  )
}

export const choiceClass = (on) =>
  `border-2 transition-colors ${on ? 'border-ink bg-white' : 'border-transparent bg-mist'}`

export function Choice({ options, value, onChange, cols = 2, icon }) {
  const grid = cols === 3 ? 'grid-cols-3' : cols === 1 ? 'grid-cols-1' : 'grid-cols-2'
  return (
    <div className={`grid gap-2 ${grid}`}>
      {options.map((o) => {
        const on = o.id === value
        return (
          <button
            key={o.id}
            type="button"
            onClick={() => onChange(o.id)}
            aria-pressed={on}
            className={`relative flex flex-col items-start gap-0.5 rounded-2xl px-3 py-3 text-left ${choiceClass(on)}`}
          >
            {icon && <span className="mb-1.5">{icon(o.id, on)}</span>}
            <span className="text-[15px] font-bold leading-tight">{o.label}</span>
            {o.hint && <span className="text-[13px] leading-snug text-dust">{o.hint}</span>}
          </button>
        )
      })}
    </div>
  )
}

export function swatchBackground(o) {
  // Бодит чулуу: жижиг зургийг нь харуулна
  if (o.img) return `url(/stones/${o.img}-s.jpg) center / cover, ${o.hex}`
  return o.wood
    ? `repeating-linear-gradient(97deg, ${o.hex} 0 5px, color-mix(in srgb, ${o.hex} 80%, #000) 5px 6.5px, ${o.hex} 6.5px 11px)`
    : o.hex
}

// iPhone-ий тохиргоо шиг шилжүүлэгч
export function Toggle({ label, hint, checked, onChange }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="flex w-full items-center gap-3 rounded-2xl bg-mist px-4 py-3.5 text-left"
    >
      <span className="min-w-0 flex-1">
        <span className="block text-[16px] font-semibold leading-tight">{label}</span>
        {hint && <span className="mt-0.5 block text-[13px] leading-snug text-dust">{hint}</span>}
      </span>
      <span className={`relative h-[30px] w-[50px] shrink-0 rounded-full transition-colors ${checked ? 'bg-ink' : 'bg-[#cfcfcf]'}`}>
        <span className={`absolute top-[3px] size-6 rounded-full bg-white shadow transition-all ${checked ? 'left-[23px]' : 'left-[3px]'}`} />
      </span>
    </button>
  )
}

export function Counter({ label, hint, value, onChange, min = 0, max = 12 }) {
  return (
    <div className="flex items-center gap-2 rounded-2xl bg-mist py-2.5 pl-4 pr-2.5">
      <span className="min-w-0 flex-1">
        <span className="block text-[16px] font-semibold leading-tight">{label}</span>
        {hint && <span className="block text-[12.5px] text-dust">{hint}</span>}
      </span>
      <button type="button" aria-label={`${label} хасах`} onClick={() => onChange(Math.max(min, value - 1))} disabled={value <= min} className={`${roundBtn} bg-white text-ink`}>
        −
      </button>
      <span className="w-9 text-center font-display text-[1.4rem] font-extrabold tabular-nums">{value}</span>
      <button type="button" aria-label={`${label} нэмэх`} onClick={() => onChange(Math.min(max, value + 1))} disabled={value >= max} className={`${roundBtn} bg-ink text-white`}>
        +
      </button>
    </div>
  )
}

export function ChevronRight({ className = 'size-5' }) {
  return (
    <svg viewBox="0 0 20 20" className={className} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="m8 4 6 6-6 6" />
    </svg>
  )
}
