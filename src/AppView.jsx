import { useEffect, useRef } from 'react'
import { TypeIcon } from './components/icons.jsx'
import { formatMnt } from './pricing.js'

// Апп шиг бүтэц: дэлгэц бүтэн өндөр, хуудас өөрөө гүйлгэгдэхгүй.
// Утас: толгой → 3D → гүйлгэгддэг самбар → доод үйлдлийн мөр (үргэлж харагдана).
// Компьютер: 3D зүүн талд, самбар + доод мөр баруун талд. 3D-г нэг л удаа зурна.
export function Shell({ scene, sceneTools, panel, actionBar, toast, scrollRef }) {
  return (
    <div className="flex h-dvh flex-col overflow-hidden bg-stone lg:grid lg:grid-cols-[1fr_460px]">
      <header className="flex shrink-0 items-center gap-2.5 px-4 pb-2 pt-[max(10px,env(safe-area-inset-top))] lg:hidden">
        <Logo className="size-8" />
        <span className="font-display text-[15px] font-bold">Мужаан</span>
        <span className="text-[13px] text-dust">Тавилга хэд вэ?</span>
      </header>

      <div className="relative h-[38dvh] shrink-0 overflow-hidden bg-[#e2e7e4] max-lg:mx-3 max-lg:rounded-2xl lg:h-full">
        {scene}
        <a href="./" className="absolute left-5 top-5 hidden items-center gap-2.5 rounded-xl bg-sheet/90 py-1.5 pl-1.5 pr-3.5 shadow-sm backdrop-blur lg:flex">
          <Logo className="size-9" />
          <span className="leading-none">
            <span className="block font-display text-[15px] font-bold">Мужаан</span>
            <span className="mt-1 block whitespace-nowrap text-[12px] text-dust">Тавилга хэд вэ?</span>
          </span>
        </a>
        <div className="absolute bottom-2.5 right-2.5 flex gap-1.5 lg:bottom-5 lg:right-5 lg:gap-2">{sceneTools}</div>
      </div>

      <aside className="flex min-h-0 flex-1 flex-col lg:h-dvh lg:border-l lg:border-rule">
        <div ref={scrollRef} className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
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

// Тавилгын төрөл: жижиг chip-үүд нэг мөрөнд
export function TypePicker({ types, value, onChange }) {
  return (
    <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 lg:-mx-6 lg:px-6">
      {types.map((t) => {
        const on = t.id === value
        return (
          <button
            key={t.id}
            type="button"
            onClick={() => onChange(t.id)}
            aria-pressed={on}
            className={`flex shrink-0 items-center gap-1.5 rounded-full py-2 pl-2.5 pr-3.5 text-[14px] font-medium transition-colors ${
              on ? 'bg-pine text-white' : 'border border-rule bg-sheet text-ink'
            }`}
          >
            <TypeIcon id={t.id} className={`size-5 ${on ? 'text-brass-light' : 'text-ink'}`} />
            {t.label}
          </button>
        )
      })}
    </div>
  )
}

// Алхмууд дараалалтай тул дугаартай; идэвхтэй алхам үргэлж харагдах газраа гүйлгэгдэнэ
export function StepNav({ titles, current, onPick }) {
  const activeRef = useRef(null)
  useEffect(() => {
    activeRef.current?.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' })
  }, [current])
  return (
    <nav className="no-scrollbar -mx-4 mt-4 overflow-x-auto px-4 lg:-mx-6 lg:px-6" aria-label="Алхмууд">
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

// Доод мөр: буцах, үнэ (дарахад задаргаа), дараагийн алхам. Хэзээ ч юмаар дарагдахгүй.
export function ActionBar({ price, title, canBack, atSummary, last, onBack, onNext, onPrice, onShare }) {
  return (
    <div className="shrink-0 border-t border-rule bg-sheet px-3 pb-[max(10px,env(safe-area-inset-bottom))] pt-2.5 lg:px-5 lg:pb-5 lg:pt-4">
      <div className="flex items-center gap-2">
        {canBack && (
          <button type="button" onClick={onBack} aria-label="Өмнөх алхам" className="grid size-12 shrink-0 place-items-center rounded-full border border-rule text-2xl text-ink active:scale-95">
            ‹
          </button>
        )}
        <button type="button" onClick={onPrice} className="min-w-0 flex-1 rounded-xl px-1.5 py-1 text-left active:bg-stone">
          <span className="block truncate text-[12px] text-dust">Ойролцоо үнэ<span className="max-lg:hidden">: {title}</span></span>
          <span key={price.total} className="block animate-[settle_.25s_ease] whitespace-nowrap font-display text-[0.98rem] font-bold leading-tight tabular-nums text-pine min-[400px]:text-[1.1rem] lg:text-[1.35rem]">
            {formatMnt(price.low)} – {formatMnt(price.high)} ₮
          </span>
        </button>
        <button
          type="button"
          onClick={atSummary ? onShare : onNext}
          className="h-12 shrink-0 rounded-full bg-pine px-4 text-[15px] lg:px-5 font-semibold text-white shadow-[0_2px_0_#0f231e] active:translate-y-px"
        >
          {atSummary ? 'Хуваалцах' : last ? 'Үнэ харах ›' : 'Дараах ›'}
        </button>
      </div>
    </div>
  )
}

// Үнийн задаргаа: цехийн зүсэлтийн жагсаалт шиг
export function Summary({ price, title, onDownload }) {
  return (
    <>
      <div className="overflow-hidden rounded-2xl bg-pine text-white">
        <div className="ruler h-3" aria-hidden="true" />
        <div className="px-5 pb-5 pt-3">
          <p className="text-[14px] text-white/70">{title}</p>
          <p className="mt-1 font-display text-[1.7rem] font-bold leading-tight tabular-nums text-brass-light">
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
      <p className="rounded-xl border-l-4 border-pine bg-mist px-4 py-3 text-[14px] leading-relaxed">
        Энэ бол ойролцоо үнэ. Жинхэнэ үнэ цех, хавтангийн брэнд, хэмжилтээс хамаарна. Захиалахаасаа өмнө 2–3 цехээс үнэ асуугаарай.
      </p>
      <button type="button" onClick={onDownload} className="w-full rounded-xl border border-pine bg-sheet px-4 py-3.5 font-semibold active:scale-[0.99]">
        Зургийг татаж авах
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
