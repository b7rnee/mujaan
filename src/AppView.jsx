import { useEffect, useState } from 'react'
import { TypeIcon } from './components/icons.jsx'
import { Sheet } from './components/sheet.jsx'
import { formatMnt } from './pricing.js'

const DESKTOP = '(min-width: 1024px)'
function useIsDesktop() {
  const [desktop, setDesktop] = useState(() => matchMedia(DESKTOP).matches)
  useEffect(() => {
    const mq = matchMedia(DESKTOP)
    const onChange = () => setDesktop(mq.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])
  return desktop
}

// Утас: толгой ба доод товч тогтмол, 3D болон алхмын мэдээлэл ХАМТ гүйлгэгдэнэ
// (дээш гүйлгэхэд 3D гарч, мэдээлэл бүтэн дэлгэцээр харагдана).
// Компьютер: 3D зүүн баганад тогтмол, бусад нь баруун баганад. 3D-г нэг л газар зурна.
export function Shell({ header, scene, sceneTools, panel, actionBar, toast, scrollRef }) {
  const desktop = useIsDesktop()
  const stage = (
    <>
      {scene}
      <span className="pointer-events-none absolute bottom-3 left-3.5 select-none font-display text-[11px] font-bold text-ink/25 lg:bottom-5 lg:left-5 lg:text-[13px]">
        mujaan.hoola.mn
      </span>
      <div className="absolute bottom-2.5 right-2.5 flex gap-1.5 lg:bottom-5 lg:right-5">{sceneTools}</div>
    </>
  )
  return (
    <div className="flex h-dvh flex-col overflow-hidden bg-stone lg:grid lg:grid-cols-[1fr_440px] lg:grid-rows-[auto_1fr]">
      <div className="shrink-0 lg:col-start-2 lg:row-start-1 lg:border-l lg:border-rule">{header}</div>

      {desktop && <div className="relative col-start-1 row-span-2 row-start-1 h-full overflow-hidden bg-[#efefef]">{stage}</div>}

      <aside className="flex min-h-0 flex-1 flex-col lg:col-start-2 lg:row-start-2 lg:border-l lg:border-rule">
        <div ref={scrollRef} className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
          {!desktop && <div className="scene-touch relative mx-2 h-[44dvh] overflow-hidden rounded-2xl bg-[#efefef]">{stage}</div>}
          {panel}
        </div>
        {actionBar}
      </aside>

      {toast && (
        <div role="status" className="fixed left-1/2 top-[max(16px,env(safe-area-inset-top))] z-50 -translate-x-1/2 rounded-lg bg-pine px-4 py-2.5 text-[15px] text-white shadow-xl">
          {toast}
        </div>
      )}
    </div>
  )
}

// Толгой: зүүн талд лого, баруун талд жижиг үнэ (дарахад задаргаа) ба төрөл солих дугуй товч
export function TopBar({ price, typeId, onPrice, onType }) {
  return (
    <header className="flex items-center gap-2 px-3 pb-2 pt-[max(8px,env(safe-area-inset-top))] lg:px-5 lg:py-4">
      <a href="./" className="flex min-w-0 items-center gap-2">
        <Logo className="size-8 shrink-0" />
        <span className="font-display text-[14px] font-bold">Мужаан</span>
      </a>
      <button type="button" onClick={onPrice} className="ml-auto min-w-0 rounded-lg px-2 py-1 text-right active:bg-mist">
        <span className="block text-[11px] leading-tight text-dust">Ойролцоо үнэ</span>
        <span key={price.total} className="block animate-[settle_.25s_ease] whitespace-nowrap font-display text-[13px] font-bold leading-tight tabular-nums text-pine lg:text-[15px]">
          {formatMnt(price.low)} – {formatMnt(price.high)} ₮
        </span>
      </button>
      <button type="button" onClick={onType} aria-label="Тавилгын төрөл солих" className="grid size-10 shrink-0 place-items-center rounded-full bg-pine text-brass-light shadow-sm active:scale-95">
        <TypeIcon id={typeId} className="size-5" />
      </button>
    </header>
  )
}

export function TypeSheet({ open, types, value, onPick, onClose }) {
  return (
    <Sheet open={open} title="Юу хийлгэх вэ?" onClose={onClose}>
      <div className="grid grid-cols-2 gap-2">
        {types.map((t) => {
          const on = t.id === value
          return (
            <button
              key={t.id}
              type="button"
              aria-pressed={on}
              onClick={() => onPick(t.id)}
              className={`flex flex-col items-start gap-2 rounded-xl border p-3.5 text-left ${on ? 'border-pine bg-pine text-white' : 'border-rule bg-sheet text-ink'}`}
            >
              <TypeIcon id={t.id} className={`size-7 ${on ? 'text-brass-light' : 'text-pine'}`} />
              <span className="font-semibold">{t.label}</span>
            </button>
          )
        })}
      </div>
    </Sheet>
  )
}

export function SceneButton({ children, onClick, active = false }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`rounded-full px-3.5 py-2 text-[13px] font-semibold shadow-sm backdrop-blur transition active:scale-95 lg:px-4 lg:py-2.5 lg:text-[15px] ${
        active ? 'bg-pine text-white' : 'bg-sheet/90 text-ink'
      }`}
    >
      {children}
    </button>
  )
}

// Алхмууд: нэг мөрөнд бүгд харагдана (гүйлгэхгүй). Дээд зураас нь явц, доор нь нэр.
export function StepNav({ titles, current, onPick }) {
  return (
    <nav aria-label="Алхмууд">
      <ol className="grid gap-1.5" style={{ gridTemplateColumns: `repeat(${titles.length}, minmax(0, 1fr))` }}>
        {titles.map((title, i) => {
          const on = i === current
          const done = i < current
          return (
            <li key={title}>
              <button
                type="button"
                onClick={() => onPick(i)}
                aria-current={on ? 'step' : undefined}
                className="flex w-full flex-col items-stretch gap-1.5 pb-1 pt-2 text-left"
              >
                <span className={`h-[5px] rounded-full transition-colors ${on || done ? 'bg-ink' : 'bg-rule'}`} />
                <span className={`truncate text-[12.5px] leading-tight lg:text-[13.5px] ${on ? 'font-bold text-ink' : done ? 'font-medium text-ink/70' : 'text-dust'}`}>
                  {title}
                </span>
              </button>
            </li>
          )
        })}
      </ol>
    </nav>
  )
}

// Доод мөр: өмнөх алхам ба дараагийн алхам (нэрээр нь). Хэзээ ч юмаар дарагдахгүй.
export function ActionBar({ canBack, atSummary, last, nextTitle, busy, onBack, onNext, onPdf }) {
  return (
    <div className="flex shrink-0 gap-2 bg-sheet px-3 pb-[max(10px,env(safe-area-inset-bottom))] pt-2.5 shadow-[0_-1px_0_rgb(0_0_0/0.06)] lg:px-5 lg:pb-5 lg:pt-4">
      {canBack && (
        <button type="button" onClick={onBack} aria-label="Өмнөх алхам" className="grid size-14 shrink-0 place-items-center rounded-full bg-mist text-ink active:scale-95">
          <svg viewBox="0 0 20 20" className="size-5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="m12 4-6 6 6 6" />
          </svg>
        </button>
      )}
      <button
        type="button"
        disabled={busy}
        onClick={atSummary ? onPdf : onNext}
        className="h-14 flex-1 rounded-full bg-ink px-5 text-[16px] font-semibold text-white active:scale-[0.99] disabled:opacity-60"
      >
        {atSummary ? (busy ? 'PDF бэлдэж байна…' : 'PDF татах') : last ? 'Үнийг харах' : `Дараах: ${nextTitle}`}
      </button>
    </div>
  )
}

// Үнийн задаргаа + PDF. Үнийн яг доор: энэ бол барагцаа тооцоо гэсэн сануулга.
export function Summary({ price, title, busy, onPdf, onShare }) {
  return (
    <>
      <div className="rounded-[24px] bg-mist px-4 pb-5 pt-5 text-center">
        <p className="text-[15px] text-dust">{title}</p>
        <div key={price.total} className="measure mt-3 flex items-center gap-2">
          <span className="measure-end" aria-hidden="true" />
          <span className="measure-line" aria-hidden="true" />
          <span className="shrink-0 font-display text-[1.6rem] font-extrabold leading-none tracking-[-0.03em] tabular-nums">
            {formatMnt(price.low)} – {formatMnt(price.high)} ₮
          </span>
          <span className="measure-line" aria-hidden="true" />
          <span className="measure-end" aria-hidden="true" />
        </div>
        <p className="mt-3 text-[14px] text-dust">Дунджаар {formatMnt(price.total)} ₮ орчим</p>
        <p className="mt-3 inline-block rounded-full bg-ink px-3.5 py-1.5 text-[13px] font-semibold text-white">Бодит үнэ биш, барагцаа тооцоо</p>
      </div>

      <div role="note" className="flex gap-3 rounded-2xl border-2 border-ink px-4 py-3.5">
        <svg viewBox="0 0 24 24" className="mt-0.5 size-5 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
          <circle cx="12" cy="12" r="9.5" />
          <path d="M12 11v6M12 7.5v.01" />
        </svg>
        <p className="text-[15px] leading-relaxed">
          <b>Энэ бол бодит үнэ биш, барагцаа тооцоо.</b> Жинхэнэ үнэ цех, хавтан, хэмжилтээс хамаарна. Захиалахаасаа өмнө 2–3 цехээс үнэ асуугаарай.
        </p>
      </div>

      <section>
        <h3 className="mb-3 text-[18px] font-bold tracking-[-0.01em]">Юунд хэд орох вэ</h3>
        <ul className="divide-y divide-white overflow-hidden rounded-2xl bg-mist text-[15px]">
          {price.items.map((i) => (
            <li key={i.id} className="flex items-baseline justify-between gap-4 px-4 py-3">
              <span className="leading-snug">{i.label}</span>
              <span className="shrink-0 font-semibold tabular-nums">{formatMnt(i.amount)} ₮</span>
            </li>
          ))}
        </ul>
      </section>
      <button
        type="button"
        disabled={busy}
        onClick={onPdf}
        className="flex w-full items-center gap-3.5 rounded-2xl bg-mist p-3 text-left active:bg-[#e6e6e6] disabled:opacity-60"
      >
        <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-ink font-display text-[12px] font-bold text-white">PDF</span>
        <span className="min-w-0">
          <span className="block text-[16px] font-bold leading-tight">{busy ? 'Бэлдэж байна…' : 'Үнийн задаргаа, 3D зураг татах'}</span>
          <span className="mt-0.5 block text-[13px] text-dust">4 талаас харагдах зураг, хэмжээ, материал, үнэ</span>
        </span>
      </button>
      <button type="button" onClick={onShare} className="w-full rounded-full bg-mist px-4 py-3.5 text-[15px] font-semibold active:bg-[#e6e6e6]">
        Холбоос хуваалцах
      </button>
    </>
  )
}

export function SceneLoading() {
  return (
    <div className="grid h-full place-items-center">
      <div className="flex flex-col items-center gap-3 text-dust">
        <div className="ruler h-3 w-40 animate-pulse rounded-sm bg-pine" />
        <span className="text-[14px]">3D зургийг ачаалж байна</span>
      </div>
    </div>
  )
}

export function Logo({ className }) {
  return <img src="/icon-192.png" alt="" aria-hidden="true" className={`rounded-lg ${className}`} />
}
