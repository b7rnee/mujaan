import { useEffect, useRef } from 'react'
import { swatchBackground, choiceClass, ChevronRight } from './ui.jsx'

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
        className="relative flex max-h-[82dvh] w-full flex-col rounded-t-[28px] bg-sheet shadow-2xl outline-none animate-[sheet-up_.25s_ease] sm:max-w-lg sm:rounded-[28px]"
      >
        <span className="mx-auto mt-2.5 h-1 w-10 rounded-full bg-rule sm:hidden" aria-hidden="true" />
        <div className="flex items-center justify-between gap-3 px-5 pb-2 pt-3">
          <h2 className="font-display text-[1.35rem] font-extrabold tracking-[-0.02em]">{title}</h2>
          <button type="button" onClick={onClose} aria-label="Хаах" className="grid size-10 place-items-center rounded-full bg-mist text-xl text-ink">
            ×
          </button>
        </div>
        <div className="overflow-y-auto px-5 pb-[max(20px,env(safe-area-inset-bottom))] pt-2">{children}</div>
      </div>
    </div>
  )
}

// Хавтан: дээр нь өнгөний дээж, доор нь нэр ба сонгосон утга (2 баганад багтана)
export function PickRow({ label, value, swatch, onClick }) {
  return (
    <button type="button" onClick={onClick} className="flex min-w-0 flex-col overflow-hidden rounded-2xl bg-mist text-left active:bg-[#e6e6e6]">
      {swatch && <span className="block h-14 w-full border-b border-black/5" style={{ background: swatchBackground(swatch) }} />}
      <span className="flex flex-1 items-end gap-1 px-3 pb-2.5 pt-2">
        <span className="min-w-0 flex-1">
          <span className="block text-[12.5px] text-dust">{label}</span>
          <span className="line-clamp-2 block text-[14.5px] font-bold leading-snug">{value}</span>
        </span>
        <ChevronRight className="mb-0.5 size-4 shrink-0 text-dust" />
      </span>
    </button>
  )
}

// Цонхны дотор: материалын сонголт (хавтан, тавцан, хормогч) — 3 бол нэг мөрөнд, 4 бол 2×2
export function OptionChips({ options, value, onChange }) {
  const cols = options.length === 3 ? 'grid-cols-3' : 'grid-cols-2'
  return (
    <div className={`grid gap-2 ${cols}`}>
      {options.map((o) => {
        const on = o.id === value
        return (
          <button
            key={o.id}
            type="button"
            aria-pressed={on}
            onClick={() => onChange(o.id)}
            className={`relative flex min-w-0 flex-col items-start gap-0.5 rounded-2xl px-3 py-2.5 text-left ${choiceClass(on)}`}
          >
            {o.tier && <span className="absolute right-2.5 top-2.5 font-display text-[11px] font-bold text-ink">{'₮'.repeat(o.tier)}</span>}
            <span className={`text-[15px] font-bold leading-tight ${o.tier ? 'pr-6' : ''}`}>{o.label}</span>
            {o.hint && <span className="line-clamp-2 text-[12px] leading-snug text-dust">{o.hint}</span>}
          </button>
        )
      })}
    </div>
  )
}

// Цонхны дотор: өнгөний дээжүүд, дармагц onPick
export function ColorGrid({ options, value, onPick }) {
  return (
    <div className="grid grid-cols-4 gap-2">
      {options.map((o) => {
        const on = o.id === value
        return (
          <button key={o.id} type="button" aria-pressed={on} onClick={() => onPick(o.id)} className="flex flex-col items-stretch gap-1.5 text-left">
            <span
              className={`block aspect-square rounded-2xl border border-black/10 ${on ? 'ring-[3px] ring-ink ring-offset-2' : ''}`}
              style={{ background: swatchBackground(o) }}
            />
            <span className={`line-clamp-2 text-[12px] leading-tight ${on ? 'font-bold text-ink' : 'text-dust'}`}>{o.label}</span>
          </button>
        )
      })}
    </div>
  )
}
