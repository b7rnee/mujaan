import { useEffect, useRef, useState } from 'react'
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
        mujaan.vercel.app
      </span>
      <div className="absolute bottom-2.5 right-2.5 flex gap-1.5 lg:bottom-5 lg:right-5">{sceneTools}</div>
    </>
  )
  return (
    <div className="flex h-dvh flex-col overflow-hidden bg-stone lg:grid lg:grid-cols-[1fr_440px] lg:grid-rows-[auto_1fr]">
      <div className="shrink-0 lg:col-start-2 lg:row-start-1 lg:border-l lg:border-rule">{header}</div>

      {desktop && <div className="relative col-start-1 row-span-2 row-start-1 h-full overflow-hidden bg-[#e2e7e4]">{stage}</div>}

      <aside className="flex min-h-0 flex-1 flex-col lg:col-start-2 lg:row-start-2 lg:border-l lg:border-rule">
        <div ref={scrollRef} className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
          {!desktop && <div className="scene-touch relative mx-2 h-[44dvh] overflow-hidden rounded-2xl bg-[#e2e7e4]">{stage}</div>}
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

// Алхмууд дараалалтай тул дугаартай; идэвхтэй алхам үргэлж харагдах газраа гүйлгэгдэнэ
export function StepNav({ titles, current, onPick }) {
  const activeRef = useRef(null)
  useEffect(() => {
    activeRef.current?.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' })
  }, [current])
  return (
    <nav className="no-scrollbar -mx-4 overflow-x-auto px-4 lg:-mx-5 lg:px-5" aria-label="Алхмууд">
      <ol className="flex min-w-max gap-1 border-b border-rule">
        {titles.map((title, i) => {
          const on = i === current
          const done = i < current
          return (
            <li key={title}>
              <button
                ref={on ? activeRef : undefined}
                type="button"
                onClick={() => onPick(i)}
                aria-current={on ? 'step' : undefined}
                className={`-mb-px flex items-center gap-1.5 border-b-[3px] px-2 pb-2 pt-1 text-[14px] transition-colors ${
                  on ? 'border-brass font-semibold text-ink' : 'border-transparent text-dust'
                }`}
              >
                <span
                  className={`grid size-5 place-items-center rounded-full font-display text-[10px] font-bold ${
                    on ? 'bg-pine text-brass-light' : done ? 'bg-pine/75 text-white' : 'bg-rule text-dust'
                  }`}
                >
                  {i + 1}
                </span>
                {title}
              </button>
            </li>
          )
        })}
      </ol>
    </nav>
  )
}

// Доод мөр: өмнөх алхам ба дараагийн алхам. Хэзээ ч юмаар дарагдахгүй.
export function ActionBar({ canBack, atSummary, last, busy, onBack, onNext, onPdf }) {
  return (
    <div className="flex shrink-0 gap-2 border-t border-rule bg-sheet px-3 pb-[max(10px,env(safe-area-inset-bottom))] pt-2.5 lg:px-5 lg:pb-5 lg:pt-4">
      {canBack && (
        <button type="button" onClick={onBack} aria-label="Өмнөх алхам" className="grid size-12 shrink-0 place-items-center rounded-full border border-rule text-2xl text-ink active:scale-95">
          ‹
        </button>
      )}
      <button
        type="button"
        disabled={busy}
        onClick={atSummary ? onPdf : onNext}
        className="h-12 flex-1 rounded-full bg-pine px-5 text-[15px] font-semibold text-white shadow-[0_2px_0_#0f231e] active:translate-y-px disabled:opacity-60"
      >
        {atSummary ? (busy ? 'PDF бэлдэж байна…' : 'PDF татах') : last ? 'Үнийг харах' : 'Дараагийн алхам'}
      </button>
    </div>
  )
}

// Үнийн задаргаа + PDF
export function Summary({ price, title, busy, onPdf, onShare }) {
  return (
    <>
      <div className="overflow-hidden rounded-2xl bg-pine text-white">
        <div className="ruler h-3" aria-hidden="true" />
        <div className="px-5 pb-5 pt-3">
          <p className="text-[14px] text-white/70">{title}</p>
          <p className="mt-1 font-display text-[1.6rem] font-bold leading-tight tabular-nums text-brass-light">
            {formatMnt(price.low)} – {formatMnt(price.high)} ₮
          </p>
          <p className="mt-1 text-[14px] text-white/70">Дунджаар {formatMnt(price.total)} ₮ орчим</p>
        </div>
      </div>
      <section>
        <h3 className="mb-2 font-semibold">Юунд хэд орох вэ</h3>
        <ul className="divide-y divide-rule overflow-hidden rounded-xl border border-rule bg-sheet text-[15px]">
          {price.items.map((i) => (
            <li key={i.id} className="flex items-baseline justify-between gap-4 px-4 py-2.5">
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
        className="flex w-full items-center gap-3 rounded-xl border border-pine bg-sheet p-3.5 text-left active:scale-[0.99] disabled:opacity-60"
      >
        <span className="grid size-11 shrink-0 place-items-center rounded-lg bg-pine font-display text-[11px] font-bold text-brass-light">PDF</span>
        <span className="min-w-0">
          <span className="block font-semibold leading-tight">{busy ? 'Бэлдэж байна…' : 'Үнийн задаргаа + 3D зураг татах'}</span>
          <span className="mt-0.5 block text-[13px] text-dust">4 талаас харагдах зураг, хэмжээ, материал, үнэ</span>
        </span>
      </button>
      <button type="button" onClick={onShare} className="w-full rounded-xl border border-rule bg-sheet px-4 py-3 text-[15px] font-medium active:scale-[0.99]">
        Холбоос хуваалцах
      </button>
      <p className="rounded-xl border-l-4 border-pine bg-mist px-4 py-3 text-[14px] leading-relaxed">
        Энэ бол ойролцоо үнэ. Жинхэнэ үнэ цех, хавтангийн брэнд, хэмжилтээс хамаарна. Захиалахаасаа өмнө 2–3 цехээс үнэ асуугаарай.
      </p>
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

function Logo({ className }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <rect width="64" height="64" rx="12" fill="#1f3d36" />
      <rect x="11" y="12" width="42" height="13" rx="1.5" fill="none" stroke="#dcbc84" strokeWidth="3" />
      <rect x="11" y="31" width="42" height="21" rx="1.5" fill="none" stroke="#dcbc84" strokeWidth="3" />
      <path d="M32 31v21M32 12v13" stroke="#dcbc84" strokeWidth="3" />
    </svg>
  )
}
