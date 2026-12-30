import { TypeIcon } from './components/icons.jsx'
import { formatMnt } from './pricing.js'

export function Shell({ scene, sceneTools, panel, priceBar, toast }) {
  return (
    <div className="min-h-dvh lg:grid lg:h-dvh lg:grid-cols-[1fr_470px] lg:overflow-hidden">
      <div className="sticky top-0 z-20 h-[46dvh] bg-[#dfe3e5] lg:relative lg:h-dvh">
        {scene}
        <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between gap-3 p-3 sm:p-5">
          <a href="./" className="pointer-events-auto flex items-center gap-2.5 rounded-xl bg-sheet/90 py-1.5 pl-1.5 pr-3.5 shadow-sm backdrop-blur">
            <Logo />
            <span className="leading-none">
              <span className="block font-display text-[15px] font-bold">Мужаан</span>
              <span className="mt-1 block whitespace-nowrap text-[12px] text-dust">Тавилга хэд вэ?</span>
            </span>
          </a>
          <span className="mt-1 whitespace-nowrap rounded-lg bg-sheet/75 px-2.5 py-1.5 text-[13px] text-dust backdrop-blur">Чирж эргүүлнэ</span>
        </div>
        <div className="absolute bottom-3 right-3 flex gap-2 sm:bottom-5 sm:right-5">{sceneTools}</div>
      </div>
      <aside className="relative bg-board lg:overflow-y-auto lg:border-l lg:border-rule">
        {panel}
        {priceBar}
      </aside>
      {toast && (
        <div role="status" className="fixed left-1/2 top-4 z-50 -translate-x-1/2 rounded-lg bg-graphite px-5 py-3 text-[15px] font-medium text-white shadow-xl">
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
      className={`rounded-lg px-4 py-2.5 text-[15px] font-semibold shadow-md transition active:scale-95 ${
        active ? 'bg-graphite text-tape' : 'bg-sheet text-graphite'
      }`}
    >
      {children}
    </button>
  )
}

export function TypePicker({ types, value, onChange }) {
  return (
    <div className="grid grid-cols-4 gap-2">
      {types.map((t) => {
        const on = t.id === value
        return (
          <button
            key={t.id}
            type="button"
            onClick={() => onChange(t.id)}
            aria-pressed={on}
            className={`flex flex-col items-center gap-1.5 rounded-xl px-1 pb-3 pt-3.5 text-center transition-colors ${
              on ? 'bg-graphite text-white' : 'border border-rule bg-sheet text-graphite hover:border-dust'
            }`}
          >
            <TypeIcon id={t.id} className={`size-8 ${on ? 'text-tape' : 'text-graphite'}`} />
            <span className="text-[13px] font-semibold leading-tight">{t.label}</span>
          </button>
        )
      })}
    </div>
  )
}

// Алхмууд дараалалтай тул дугаартай: рулеткийн шугам шиг доогуураа шар зураастай
export function StepNav({ titles, current, onPick }) {
  return (
    <nav className="no-scrollbar -mx-4 mt-6 overflow-x-auto px-4 sm:-mx-6 sm:px-6" aria-label="Алхмууд">
      <ol className="flex min-w-max border-b border-rule">
        {titles.map((title, i) => {
          const on = i === current
          const done = i < current
          return (
            <li key={title}>
              <button
                type="button"
                onClick={() => onPick(i)}
                aria-current={on ? 'step' : undefined}
                className={`-mb-px flex items-center gap-2 border-b-4 px-3 pb-2.5 pt-1 text-[15px] transition-colors ${
                  on ? 'border-tape font-semibold text-graphite' : 'border-transparent text-dust hover:text-graphite'
                }`}
              >
                <span
                  className={`grid size-6 place-items-center rounded-full font-display text-[11px] font-bold ${
                    on ? 'bg-graphite text-tape' : done ? 'bg-graphite/80 text-white' : 'bg-rule text-dust'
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

export function StepButtons({ step, last, atSummary, onBack, onNext }) {
  return (
    <div className="mt-8 flex gap-2">
      {step > 0 && (
        <button type="button" onClick={onBack} className="rounded-xl border border-rule bg-sheet px-5 py-4 text-[17px] font-semibold active:scale-95">
          Буцах
        </button>
      )}
      {!atSummary && (
        <button type="button" onClick={onNext} className="flex-1 rounded-xl bg-tape px-5 py-4 text-[17px] font-semibold text-graphite shadow-[0_2px_0_#c99a00] active:translate-y-px">
          {last ? 'Үнийг харах' : 'Дараагийн алхам'}
        </button>
      )}
    </div>
  )
}

export function PriceBar({ price, title, onClick }) {
  return (
    <div className="fixed inset-x-0 bottom-0 z-30 px-3 pb-[max(12px,env(safe-area-inset-bottom))] lg:left-auto lg:w-[470px] lg:px-5 lg:pb-5">
      <button
        type="button"
        onClick={onClick}
        className="block w-full overflow-hidden rounded-2xl bg-graphite text-left text-white shadow-[0_14px_40px_-12px_rgba(35,39,44,.7)] active:scale-[0.99]"
      >
        <span className="tape block h-3.5" aria-hidden="true" />
        <span className="flex items-center gap-3 px-5 pb-3.5 pt-2.5">
          <span className="min-w-0 flex-1">
            <span className="block truncate text-[14px] text-white/65">{title}</span>
            <span key={price.total} className="block animate-[settle_.25s_ease] whitespace-nowrap font-display text-[1.1rem] font-bold leading-tight tabular-nums text-tape min-[400px]:text-[1.25rem] sm:text-[1.5rem]">
              {formatMnt(price.low)} – {formatMnt(price.high)} ₮
            </span>
          </span>
          <span className="shrink-0 rounded-lg border border-white/25 px-2.5 py-2 text-[13px] font-medium sm:px-3 sm:text-[14px]">Задаргаа</span>
        </span>
      </button>
    </div>
  )
}

// Үнийн задаргаа: цехийн зүсэлтийн жагсаалт шиг
export function Summary({ price, title, onShare, onDownload }) {
  return (
    <>
      <div className="overflow-hidden rounded-2xl border border-rule bg-sheet">
        <div className="tape h-4" aria-hidden="true" />
        <div className="px-5 pb-5 pt-4">
          <p className="text-[15px] text-dust">{title}</p>
          <p className="mt-1 font-display text-[2rem] font-bold leading-tight tabular-nums">
            {formatMnt(price.low)} – {formatMnt(price.high)} ₮
          </p>
          <p className="mt-1.5 text-[15px] text-dust">Дунджаар {formatMnt(price.total)} ₮ орчим</p>
        </div>
      </div>
      <section>
        <h3 className="mb-2 text-[1.08rem] font-semibold">Юунд хэд орох вэ</h3>
        <ul className="divide-y divide-rule overflow-hidden rounded-xl border border-rule bg-sheet">
          {price.items.map((i) => (
            <li key={i.id} className="flex items-baseline justify-between gap-4 px-4 py-3">
              <span className="leading-snug">{i.label}</span>
              <span className="shrink-0 font-semibold tabular-nums">{formatMnt(i.amount)} ₮</span>
            </li>
          ))}
        </ul>
      </section>
      <p className="rounded-xl border-l-4 border-line bg-line-soft px-4 py-3.5 text-[15px] leading-relaxed">
        Энэ бол ойролцоо үнэ. Жинхэнэ үнэ цех, хавтангийн брэнд, хэмжилтээс хамаарна. Захиалахаасаа өмнө 2–3 цехээс үнэ асуугаарай.
      </p>
      <div className="grid grid-cols-2 gap-2">
        <button type="button" onClick={onDownload} className="rounded-xl border border-graphite bg-sheet px-4 py-4 font-semibold active:scale-95">
          Зураг татах
        </button>
        <button type="button" onClick={onShare} className="rounded-xl bg-tape px-4 py-4 font-semibold text-graphite shadow-[0_2px_0_#c99a00] active:translate-y-px">
          Холбоос хуваалцах
        </button>
      </div>
    </>
  )
}

export function SceneLoading() {
  return (
    <div className="grid h-full place-items-center">
      <div className="flex flex-col items-center gap-3 text-dust">
        <div className="tape h-3 w-40 animate-pulse rounded-sm" />
        <span className="text-[15px]">3D зургийг ачаалж байна</span>
      </div>
    </div>
  )
}

function Logo() {
  return (
    <svg viewBox="0 0 64 64" className="size-9" aria-hidden="true">
      <rect width="64" height="64" rx="12" fill="#23272c" />
      <rect x="11" y="12" width="42" height="13" rx="1.5" fill="none" stroke="#f4c21b" strokeWidth="3" />
      <rect x="11" y="31" width="42" height="21" rx="1.5" fill="none" stroke="#f4c21b" strokeWidth="3" />
      <path d="M32 31v21M32 12v13" stroke="#f4c21b" strokeWidth="3" />
    </svg>
  )
}
