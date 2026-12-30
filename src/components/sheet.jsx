import { useEffect, useRef } from 'react'
import { swatchBackground } from './ui.jsx'

// Доороос гарч ирдэг цонх (утсан дээр), компьютер дээр голд нээгдэнэ.
// Esc, дэвсгэр, × товчоор хаагдана; нээлттэй үед хуудас scroll хийгдэхгүй.
export function Sheet({ open, title, onClose, children }) {
  const panelRef = useRef(null)
  useEffect(() => {
    if (!open) return
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    panelRef.current?.focus()
    return () => {
      document.body.style.overflow = prevOverflow
      window.removeEventListener('keydown', onKey)
    }
  }, [open, onClose])
  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-6">
      <button type="button" aria-label="Хаах" onClick={onClose} className="absolute inset-0 bg-ink/45 animate-[fade_.2s_ease]" />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        tabIndex={-1}
        className="relative flex max-h-[82dvh] w-full flex-col rounded-t-2xl bg-sheet shadow-2xl outline-none animate-[sheet-up_.25s_ease] sm:max-w-lg sm:rounded-2xl"
      >
        <div className="flex items-center justify-between gap-3 border-b border-rule px-5 py-4">
          <h2 className="text-[1.1rem] font-semibold">{title}</h2>
          <button type="button" onClick={onClose} aria-label="Хаах" className="grid size-10 place-items-center rounded-full bg-stone text-xl text-ink">
            ×
          </button>
        </div>
        <div className="overflow-y-auto px-5 pb-[max(20px,env(safe-area-inset-bottom))] pt-4">{children}</div>
      </div>
    </div>
  )
}

// Нэг мөр: зүүн талд жижиг дээж, сонгосон утга, баруун талд «›»
export function PickRow({ label, value, swatch, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex w-full items-center gap-3 rounded-xl border border-rule bg-sheet px-3.5 py-3 text-left transition-colors hover:border-pine/40"
    >
      {swatch && <span className="size-11 shrink-0 rounded-lg border border-black/10" style={{ background: swatchBackground(swatch) }} />}
      <span className="min-w-0 flex-1">
        <span className="block text-[14px] text-dust">{label}</span>
        <span className="block truncate font-semibold leading-snug">{value}</span>
      </span>
      <span className="text-2xl leading-none text-dust" aria-hidden="true">
        ›
      </span>
    </button>
  )
}

// Цонхны дотор: жижиг товчнуудын мөр (хавтан, тавцангийн материал)
export function OptionChips({ options, value, onChange }) {
  return (
    <div className="grid gap-2">
      {options.map((o) => {
        const on = o.id === value
        return (
          <button
            key={o.id}
            type="button"
            aria-pressed={on}
            onClick={() => onChange(o.id)}
            className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left transition-colors ${
              on ? 'border-pine bg-mist ring-1 ring-pine' : 'border-rule bg-sheet'
            }`}
          >
            <span>
              <span className="block font-semibold leading-tight">{o.label}</span>
              {o.hint && <span className="mt-0.5 block text-[14px] text-dust">{o.hint}</span>}
            </span>
            {o.tier && <span className="shrink-0 font-display text-[12px] font-bold text-brass-deep">{'₮'.repeat(o.tier)}</span>}
          </button>
        )
      })}
    </div>
  )
}

// Цонхны дотор: өнгөний дээжүүд, дармагц onPick
export function ColorGrid({ options, value, onPick }) {
  return (
    <div className="grid grid-cols-3 gap-2.5">
      {options.map((o) => {
        const on = o.id === value
        return (
          <button key={o.id} type="button" aria-pressed={on} onClick={() => onPick(o.id)} className="flex flex-col items-stretch gap-1.5 text-left">
            <span
              className={`block h-16 rounded-xl border border-black/10 ${on ? 'ring-[3px] ring-pine ring-offset-2' : ''}`}
              style={{ background: swatchBackground(o) }}
            />
            <span className={`text-[13px] leading-tight ${on ? 'font-semibold text-ink' : 'text-dust'}`}>{o.label}</span>
          </button>
        )
      })}
    </div>
  )
}
