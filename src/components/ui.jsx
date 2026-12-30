import { useState } from 'react'

export function Section({ title, hint, children }) {
  return (
    <section className="space-y-3">
      <div>
        <h3 className="text-[1.05rem] font-extrabold tracking-tight">{title}</h3>
        {hint && <p className="text-sm text-muted">{hint}</p>}
      </div>
      {children}
    </section>
  )
}

// Том − / + товчтой хэмжээ оруулагч: ахмад хүмүүст гараар бичих шаардлагагүй
export function Stepper({ label, value, onChange, min, max, step = 10, unit = 'см' }) {
  const [draft, setDraft] = useState(null)
  const clamp = (v) => Math.min(max, Math.max(min, Math.round(v)))
  const commit = () => {
    if (draft != null && draft !== '') onChange(clamp(Number(draft)))
    setDraft(null)
  }
  return (
    <div className="rounded-2xl border border-line bg-paper p-3 shadow-[0_1px_0_rgba(0,0,0,0.03)]">
      <div className="mb-2 flex items-baseline justify-between px-1">
        <span className="font-bold">{label}</span>
        <span className="text-xs text-muted">
          {min}–{max} {unit}
        </span>
      </div>
      <div className="flex items-center gap-2">
        <button
          type="button"
          aria-label={`${label} багасгах`}
          onClick={() => onChange(clamp(value - step))}
          disabled={value <= min}
          className="grid size-14 shrink-0 place-items-center rounded-xl bg-cream text-3xl font-bold transition active:scale-95 disabled:opacity-30"
        >
          −
        </button>
        <label className="flex min-w-0 flex-1 items-baseline justify-center gap-1.5 rounded-xl bg-cream/60 py-2">
          <input
            type="number"
            inputMode="numeric"
            value={draft ?? value}
            onChange={(e) => setDraft(e.target.value)}
            onBlur={commit}
            onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
            className="w-24 bg-transparent text-center text-3xl font-extrabold tabular-nums outline-none"
          />
          <span className="text-lg font-bold text-muted">{unit}</span>
        </label>
        <button
          type="button"
          aria-label={`${label} нэмэх`}
          onClick={() => onChange(clamp(value + step))}
          disabled={value >= max}
          className="grid size-14 shrink-0 place-items-center rounded-xl bg-ink text-3xl font-bold text-white transition active:scale-95 disabled:opacity-30"
        >
          +
        </button>
      </div>
    </div>
  )
}

const tierMark = (tier) => '₮'.repeat(tier)

export function Choice({ options, value, onChange, cols = 2, icon }) {
  return (
    <div className={`grid gap-2.5 ${cols === 3 ? 'grid-cols-3' : cols === 1 ? 'grid-cols-1' : 'grid-cols-2'}`}>
      {options.map((o) => {
        const on = o.id === value
        return (
          <button
            key={o.id}
            type="button"
            onClick={() => onChange(o.id)}
            aria-pressed={on}
            className={`relative flex flex-col items-start gap-1 rounded-2xl border-2 p-3 text-left transition active:scale-[0.98] ${
              on ? 'border-ink bg-ink text-white shadow-lg' : 'border-line bg-paper hover:border-ink/30'
            }`}
          >
            {icon && <span className="mb-1">{icon(o.id, on)}</span>}
            <span className="font-extrabold leading-tight">{o.label}</span>
            {o.hint && <span className={`text-[13px] leading-snug ${on ? 'text-white/70' : 'text-muted'}`}>{o.hint}</span>}
            {o.tier && (
              <span className={`absolute right-3 top-3 text-xs font-extrabold ${on ? 'text-clay-light' : 'text-clay'}`}>
                {tierMark(o.tier)}
              </span>
            )}
          </button>
        )
      })}
    </div>
  )
}

export function Swatches({ options, value, onChange }) {
  return (
    <div className="flex flex-wrap gap-3">
      {options.map((o) => {
        const on = o.id === value
        return (
          <button key={o.id} type="button" onClick={() => onChange(o.id)} aria-pressed={on} className="flex w-16 flex-col items-center gap-1.5">
            <span
              className={`size-12 rounded-full border border-black/10 shadow-inner transition ${on ? 'ring-4 ring-ink ring-offset-2 ring-offset-cream' : ''}`}
              style={{
                background: o.wood
                  ? `repeating-linear-gradient(95deg, ${o.hex} 0 5px, color-mix(in srgb, ${o.hex} 82%, #000) 5px 7px, ${o.hex} 7px 11px)`
                  : o.hex,
              }}
            />
            <span className={`text-xs ${on ? 'font-extrabold' : 'text-muted'}`}>{o.label}</span>
          </button>
        )
      })}
    </div>
  )
}

export function Toggle({ label, hint, checked, onChange }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={`flex w-full items-center gap-3 rounded-2xl border-2 p-3.5 text-left transition ${
        checked ? 'border-ink bg-sage/60' : 'border-line bg-paper'
      }`}
    >
      <span className="flex-1">
        <span className="block font-extrabold">{label}</span>
        {hint && <span className="block text-[13px] text-muted">{hint}</span>}
      </span>
      <span className={`relative h-8 w-14 shrink-0 rounded-full transition ${checked ? 'bg-ink' : 'bg-line'}`}>
        <span className={`absolute top-1 size-6 rounded-full bg-white shadow transition-all ${checked ? 'left-7' : 'left-1'}`} />
      </span>
    </button>
  )
}

export function Counter({ label, hint, value, onChange, min = 0, max = 12 }) {
  return (
    <div className="flex items-center gap-3 rounded-2xl border-2 border-line bg-paper p-3.5">
      <span className="flex-1">
        <span className="block font-extrabold">{label}</span>
        {hint && <span className="block text-[13px] text-muted">{hint}</span>}
      </span>
      <button type="button" onClick={() => onChange(Math.max(min, value - 1))} className="grid size-11 place-items-center rounded-xl bg-cream text-2xl font-bold active:scale-95">
        −
      </button>
      <span className="w-6 text-center text-xl font-extrabold tabular-nums">{value}</span>
      <button type="button" onClick={() => onChange(Math.min(max, value + 1))} className="grid size-11 place-items-center rounded-xl bg-ink text-2xl font-bold text-white active:scale-95">
        +
      </button>
    </div>
  )
}
