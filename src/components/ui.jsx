import { useState } from 'react'

export function Section({ title, hint, children }) {
  return (
    <section className="space-y-3">
      <div>
        <h3 className="text-[1.08rem] font-semibold leading-snug">{title}</h3>
        {hint && <p className="mt-0.5 text-[15px] leading-snug text-dust">{hint}</p>}
      </div>
      {children}
    </section>
  )
}

// Рулетка хэлбэртэй хэмжээ оруулагч: том − / +, гараар бичих шаардлагагүй
export function Stepper({ label, value, onChange, min, max, step = 10, unit = 'см' }) {
  const [draft, setDraft] = useState(null)
  const clamp = (v) => Math.min(max, Math.max(min, Math.round(v)))
  const commit = () => {
    if (draft != null && draft !== '') onChange(clamp(Number(draft)))
    setDraft(null)
  }
  const btn =
    'grid size-14 shrink-0 place-items-center rounded-lg bg-graphite text-3xl font-medium text-white transition active:scale-95 disabled:bg-rule disabled:text-dust'
  return (
    <div className="rounded-xl border border-rule bg-sheet p-3">
      <div className="mb-2 flex items-baseline justify-between px-0.5">
        <span className="font-semibold">{label}</span>
        <span className="text-[13px] text-dust">
          {min}–{max} {unit}
        </span>
      </div>
      <div className="flex items-stretch gap-2">
        <button type="button" aria-label={`${label}: ${step} см хасах`} onClick={() => onChange(clamp(value - step))} disabled={value <= min} className={btn}>
          −
        </button>
        <label className="tape flex min-w-0 flex-1 items-end justify-center gap-1.5 rounded-lg pb-2 pt-4">
          <span className="sr-only">{label}</span>
          <input
            type="number"
            inputMode="numeric"
            value={draft ?? value}
            onChange={(e) => setDraft(e.target.value)}
            onBlur={commit}
            onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
            className="w-28 bg-transparent text-center font-display text-[1.9rem] font-bold leading-none tabular-nums text-graphite outline-none"
          />
          <span className="pb-0.5 text-base font-semibold text-graphite/70">{unit}</span>
        </label>
        <button type="button" aria-label={`${label}: ${step} см нэмэх`} onClick={() => onChange(clamp(value + step))} disabled={value >= max} className={btn}>
          +
        </button>
      </div>
    </div>
  )
}

const tierMark = (tier) => '₮'.repeat(tier)

export function Choice({ options, value, onChange, cols = 2, icon, extra }) {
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
            className={`relative flex flex-col items-start gap-1 rounded-xl border bg-sheet py-3 pl-4 pr-3 text-left transition-colors ${
              on ? 'edge-on border-graphite ring-1 ring-graphite' : 'border-rule hover:border-dust'
            }`}
          >
            {icon && <span className="mb-1">{icon(o.id, on)}</span>}
            <span className="pr-7 font-semibold leading-tight">{o.label}</span>
            {o.hint && <span className="text-[14px] leading-snug text-dust">{o.hint}</span>}
            {extra && extra(o)}
            {o.tier && (
              <span className="absolute right-3 top-3 font-display text-[11px] font-bold text-tape-deep" aria-label={`үнийн түвшин ${o.tier}`}>
                {tierMark(o.tier)}
              </span>
            )}
          </button>
        )
      })}
    </div>
  )
}

export function swatchBackground(o) {
  return o.wood
    ? `repeating-linear-gradient(97deg, ${o.hex} 0 5px, color-mix(in srgb, ${o.hex} 80%, #000) 5px 6.5px, ${o.hex} 6.5px 11px)`
    : o.hex
}

// Өнгөний сонголт: хавтангийн дээж шиг дөрвөлжин
export function Swatches({ options, value, onChange }) {
  return (
    <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
      {options.map((o) => {
        const on = o.id === value
        return (
          <button
            key={o.id}
            type="button"
            onClick={() => onChange(o.id)}
            aria-pressed={on}
            className={`flex flex-col overflow-hidden rounded-lg border bg-sheet text-left transition-colors ${
              on ? 'border-graphite ring-2 ring-graphite' : 'border-rule'
            }`}
          >
            <span className="block h-12 w-full border-b border-black/10" style={{ background: swatchBackground(o) }} />
            <span className={`flex items-center gap-1 px-2 py-1.5 text-[13px] leading-tight ${on ? 'font-semibold' : 'text-dust'}`}>
              {on && <Check className="size-3.5 shrink-0" />}
              {o.label}
            </span>
          </button>
        )
      })}
    </div>
  )
}

function Check({ className }) {
  return (
    <svg viewBox="0 0 16 16" className={className} fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 8.5l3.2 3L13 4.5" />
    </svg>
  )
}

export function Toggle({ label, hint, checked, onChange }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={`flex w-full items-center gap-3 rounded-xl border bg-sheet py-3.5 pl-4 pr-3.5 text-left transition-colors ${
        checked ? 'edge-on border-graphite ring-1 ring-graphite' : 'border-rule'
      }`}
    >
      <span className="flex-1">
        <span className="block font-semibold leading-tight">{label}</span>
        {hint && <span className="mt-0.5 block text-[14px] leading-snug text-dust">{hint}</span>}
      </span>
      <span
        className={`grid size-8 shrink-0 place-items-center rounded-md border-2 transition-colors ${
          checked ? 'border-graphite bg-graphite text-tape' : 'border-rule bg-sheet text-transparent'
        }`}
      >
        <Check className="size-5" />
      </span>
    </button>
  )
}

export function Counter({ label, hint, value, onChange, min = 0, max = 12 }) {
  const btn = 'grid size-11 place-items-center rounded-lg text-2xl font-medium transition active:scale-95'
  return (
    <div className="flex items-center gap-3 rounded-xl border border-rule bg-sheet py-3 pl-4 pr-3">
      <span className="flex-1">
        <span className="block font-semibold leading-tight">{label}</span>
        {hint && <span className="mt-0.5 block text-[14px] leading-snug text-dust">{hint}</span>}
      </span>
      <button type="button" aria-label={`${label} хасах`} onClick={() => onChange(Math.max(min, value - 1))} className={`${btn} border border-rule bg-board`}>
        −
      </button>
      <span className="w-7 text-center font-display text-xl font-bold tabular-nums">{value}</span>
      <button type="button" aria-label={`${label} нэмэх`} onClick={() => onChange(Math.min(max, value + 1))} className={`${btn} bg-graphite text-white`}>
        +
      </button>
    </div>
  )
}
