import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { TYPES, DEFAULTS, BOARDS, COUNTER_COLORS, colorOptions } from './options.js'
import { calcPrice, formatMnt } from './pricing.js'
import { PRICES } from './prices.js'
import { TypeIcon } from './components/icons.jsx'
import { swatchBackground } from './components/ui.jsx'
import { Logo, SceneLoading } from './AppView.jsx'
import { CONTACT } from './contact.js'

const HeroScene = lazy(() => import('./three/HeroScene.jsx'))

// Цех, материал борлуулагчдад зориулсан хэсэг ба хөл хэсгийн утас. true болговол буцаж гарна.
const SHOW_PARTNERS = false

// Нүүрний 3D: монголд хамгийн их хийлгэдэг хослолууд (ДСП тавцан, ДСП/плита хормогч; чулуу ховор).
// Хэмжээ нь тооцоолуурын үнэ `band` дотор багтахаар сонгогдсон: товч дарж орход нүүрэнд харсан үнээс зөрөхгүй.
const SHOWCASE = [
  {
    id: 'basic', band: '3.5–5 сая', label: 'Цагаан, царс', size: 'Шулуун гал тогоо 240 см',
    cfg: {
      shape: 'I', A: 240, uppers: 'standard',
      facade: 'ru_dsp', facadeColor: 'oak', upperFacade: 'ru_dsp', upperColor: 'white',
      countertop: 'ldsp', counterColor: 'white', backsplash: 'ldsp', backsplashColor: 'beige',
    },
  },
  {
    id: 'mid', band: '4.5–6 сая', label: 'Хар хүрэн мод', size: 'Булангийн гал тогоо 190 × 150 см',
    cfg: {
      shape: 'L', A: 190, B: 150, uppers: 'standard',
      facade: 'ru_dsp', facadeColor: 'darkwood', upperFacade: 'ru_dsp', upperColor: 'darkwood',
      countertop: 'ldsp', counterColor: 'travertine', backsplash: 'tile', backsplashColor: 'tileBeige',
    },
  },
  {
    id: 'better', band: '6.5–8 сая', label: 'Ногоон матт', size: 'Булангийн гал тогоо 240 × 170 см',
    cfg: {
      shape: 'L', A: 240, B: 170, uppers: 'tall',
      facade: 'hansol', facadeColor: 'sage', upperFacade: 'mdf_gloss', upperColor: 'whiteGloss',
      countertop: 'ldsp', counterColor: 'white', backsplash: 'tile', backsplashColor: 'tileWhite',
    },
  },
]
const SHOWCASE_BASE = {
  ...DEFAULTS.kitchen, H: 270,
  extras: { ...DEFAULTS.kitchen.extras, sink: true, led: false },
}
const showcaseCfg = (preset) => ({ ...SHOWCASE_BASE, ...preset.cfg })

// Жинхэнэ дараалал тул дугаартай: рулетк дээрх тэмдэг шиг
const STEPS = [
  { title: 'Хэмжээгээ оруулна', text: 'Хананы урт, таазны өндрийг см-ээр. Метр барихад л хангалттай.' },
  { title: 'Хавтан, өнгөө сонгоно', text: 'ДСП, МДФ, Евро хавтан, тавцан, хормогч. 3D дээр шууд солигдоно.' },
  { title: 'Үнээ аваад цехэд үзүүлнэ', text: 'Юунд хэд орохыг задалж, 4 талын зурагтай PDF болгоно.' },
]

const STONES = COUNTER_COLORS.filter((c) => c.img)
// Хавтангийн үнийн шатлал: 1 хавтангийн үнэ, 0-ээс энэ хүртэлх шкал дээр
const SHEET_SCALE = 420_000
const mnt = (n) => `${Math.round(n / 1000)}`

// Нүүрний товч дэлгэцэнд харагдахгүй байх бүрт (доор ч, дээр ч) доод талд тогтмол товч гарна
function useOutOfView(ref) {
  const [out, setOut] = useState(false)
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setOut(!e.isIntersecting))
    if (ref.current) io.observe(ref.current)
    return () => io.disconnect()
  }, [ref])
  return out
}

export default function Home({ onStart }) {
  const [presetId, setPresetId] = useState(SHOWCASE[0].id)
  const preset = SHOWCASE.find((p) => p.id === presetId)
  const cfg = useMemo(() => showcaseCfg(preset), [preset])
  const price = useMemo(() => calcPrice('kitchen', cfg), [cfg])
  const fromPrices = useMemo(() => Object.fromEntries(TYPES.map((t) => [t.id, calcPrice(t.id, DEFAULTS[t.id]).low])), [])
  const ctaRef = useRef(null)
  const showSticky = useOutOfView(ctaRef)

  const startShowcase = () => onStart('kitchen', cfg)

  return (
    <div className="min-h-dvh bg-white text-ink">
      <header className="sticky top-0 z-30 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center gap-2.5 px-4 pb-2.5 pt-[max(10px,env(safe-area-inset-top))] lg:px-8 lg:py-4">
          <Logo className="size-9" />
          <span className="font-display text-[17px] font-bold">Мужаан</span>
          <button type="button" onClick={() => onStart('kitchen')} className="ml-auto rounded-full bg-mist px-4 py-2.5 text-[14px] font-semibold text-ink active:scale-95">
            Үнэ бодох
          </button>
        </div>
      </header>

      {/* ── Нүүр: асуулт → 3D → хариу (үнэ хэмжээсийн шугамаар) ── */}
      <section className="mx-auto grid max-w-6xl grid-cols-[minmax(0,1fr)] gap-5 px-4 pb-12 pt-3 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:items-center lg:gap-14 lg:px-8 lg:pb-24 lg:pt-12">
        <div className="lg:order-1">
          <h1 className="font-display text-[3.3rem] font-extrabold leading-[0.92] tracking-[-0.045em] sm:text-[5rem] lg:text-[6.6rem]">
            Тавилга
            <br />
            хэд вэ?
          </h1>
          <p className="mt-3 max-w-[22rem] text-[16px] leading-[1.45] text-dust lg:mt-6 lg:max-w-md lg:text-[19px]">
            Хэмжээгээ оруулаад 3D-ээр угсар. Ойролцоо үнэ нэг минутад, бүртгэлгүй.
          </p>

          <div className="mt-8 hidden lg:block">
            <PriceAnswer preset={preset} price={price} />
            <PresetPicker presetId={presetId} onPick={setPresetId} />
            <div className="mt-6">
              <StartButton onClick={startShowcase} />
            </div>
          </div>
        </div>

        <div className="lg:order-2">
          <div className="relative -mx-4 h-[36dvh] min-h-[240px] overflow-hidden bg-mist sm:mx-0 sm:rounded-[28px] lg:h-[600px]">
            <Suspense fallback={<SceneLoading />}>
              <HeroScene cfg={cfg} />
            </Suspense>
            <span className="pointer-events-none absolute right-3 top-3 flex items-center gap-1.5 rounded-full bg-white/90 px-3 py-1.5 text-[12px] font-semibold backdrop-blur">
              <RotateIcon /> Эргүүлж үзээрэй
            </span>
            <span className="pointer-events-none absolute left-3 top-3 rounded-full bg-white/90 px-3 py-1.5 text-[12px] font-semibold backdrop-blur">
              {preset.size}
            </span>
          </div>

          <div className="lg:hidden">
            <PresetPicker presetId={presetId} onPick={setPresetId} />
            <div className="mt-4">
              <PriceAnswer preset={preset} price={price} />
            </div>
            <div ref={ctaRef} className="mt-5">
              <StartButton onClick={startShowcase} />
            </div>
          </div>
        </div>
      </section>

      {/* ── Тавилгын төрлүүд: жагсаалт ── */}
      <section className="mx-auto max-w-6xl px-4 pb-14 lg:grid lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:gap-14 lg:px-8 lg:pb-24">
        <div>
          <h2 className="font-display text-[2.1rem] font-extrabold leading-[1.02] tracking-[-0.035em] lg:text-[3rem]">Өөр тавилга бодох уу?</h2>
          <p className="mt-2 max-w-sm text-[16px] leading-relaxed text-dust">Дараад шууд хэмжээгээ оруулна. Үнэ нь хамгийн энгийн хувилбарынх.</p>
        </div>
        <ul className="mt-5 border-t border-ink lg:mt-0">
          {TYPES.map((t) => (
            <li key={t.id} className="border-b border-rule">
              <button
                type="button"
                onClick={() => onStart(t.id)}
                className="group flex min-h-[72px] w-full items-center gap-4 py-3 text-left active:bg-mist lg:min-h-[84px]"
              >
                <TypeIcon id={t.id} className="size-8 shrink-0 text-ink" />
                <span className="font-display text-[21px] font-bold tracking-[-0.02em] lg:text-[26px]">{t.label}</span>
                <span className="ml-auto whitespace-nowrap text-[15px] text-dust tabular-nums">
                  <span className="font-semibold text-ink">{formatMnt(fromPrices[t.id])} ₮</span>-өөс
                </span>
                <Chevron className="size-5 shrink-0 text-dust transition-transform group-hover:translate-x-0.5" />
              </button>
            </li>
          ))}
        </ul>
      </section>

      {/* ── 3 алхам: рулетк ── */}
      <section className="bg-mist">
        <div className="mx-auto max-w-6xl px-4 py-14 lg:px-8 lg:py-24">
          <h2 className="font-display text-[2.1rem] font-extrabold leading-[1.02] tracking-[-0.035em] lg:text-[3rem]">Гурван алхам</h2>
          <ol className="tape mt-8 grid gap-0 lg:mt-12 lg:grid-cols-3">
            {STEPS.map((s, i) => (
              <li key={s.title} className="tape-step relative pb-8 pl-14 last:pb-0 lg:pb-0 lg:pl-0 lg:pr-8 lg:pt-14">
                <span className="tape-mark absolute left-0 top-0 grid size-10 place-items-center rounded-full bg-ink font-display text-[17px] font-bold text-white lg:left-0 lg:top-0">
                  {i + 1}
                </span>
                <h3 className="pt-1.5 text-[19px] font-bold tracking-[-0.01em] lg:pt-0">{s.title}</h3>
                <p className="mt-1.5 max-w-xs text-[16px] leading-relaxed text-dust">{s.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ── Хавтан: 1 хавтангийн үнийн шатлал ── */}
      <section className="mx-auto max-w-6xl px-4 py-14 lg:grid lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:gap-14 lg:px-8 lg:py-24">
        <div>
          <h2 className="font-display text-[2.1rem] font-extrabold leading-[1.02] tracking-[-0.035em] lg:text-[3rem]">Үнэ хавтангаас хамаарна</h2>
          <p className="mt-2 max-w-sm text-[16px] leading-relaxed text-dust">
            Нэг хавтангийн ойролцоо үнэ, мянган төгрөгөөр. Цех үнээ хавтангийн тоогоор боддог, тооцоолуур ч мөн адил.
          </p>
        </div>
        <ul className="mt-6 space-y-5 lg:mt-0">
          {BOARDS.map((b) => {
            const [lo, hi] = PRICES.boards[b.id].price
            return (
              <li key={b.id}>
                <div className="flex items-baseline justify-between gap-3">
                  <span className="text-[18px] font-bold">{b.label}</span>
                  <span className="text-[15px] font-semibold tabular-nums">
                    {mnt(lo)}–{mnt(hi)} <span className="font-normal text-dust">мянга</span>
                  </span>
                </div>
                <div className="relative mt-2 h-3 rounded-full bg-mist">
                  <span
                    className="absolute inset-y-0 rounded-full bg-ink"
                    style={{ left: `${(lo / SHEET_SCALE) * 100}%`, width: `${((hi - lo) / SHEET_SCALE) * 100}%`, minWidth: 10 }}
                  />
                </div>
                <div className="mt-2 flex gap-1" aria-hidden="true">
                  {colorOptions(b.colors.slice(0, 8)).map((c) => (
                    <span key={c.id} className="h-5 flex-1 rounded-[4px] border border-black/10" style={{ background: swatchBackground(c) }} />
                  ))}
                </div>
              </li>
            )
          })}
          <li className="pt-2">
            <p className="text-[18px] font-bold">Чулуун тавцан, хормогч</p>
            <div className="no-scrollbar -mx-4 mt-3 flex gap-2.5 overflow-x-auto px-4 lg:mx-0 lg:px-0">
              {STONES.map((s) => (
                <span key={s.id} className="flex w-[76px] shrink-0 flex-col gap-1.5">
                  <span className="aspect-square w-full rounded-2xl border border-black/10" style={{ background: swatchBackground(s) }} />
                  <span className="truncate text-[12px] text-dust">{s.label}</span>
                </span>
              ))}
            </div>
          </li>
        </ul>
      </section>

      {/* ── Цех, материал борлуулагчдад (одоохондоо нуусан: хэрэглэгчид тавилгын газар гэж бодоод залгаад байсан) ── */}
      {SHOW_PARTNERS && <section className="px-4 pb-12 lg:px-8 lg:pb-20">
        <div className="mx-auto max-w-6xl rounded-[28px] bg-ink px-6 py-9 text-white lg:flex lg:items-end lg:justify-between lg:gap-10 lg:px-12 lg:py-14">
          <div>
            <h2 className="font-display text-[1.9rem] font-extrabold leading-[1.05] tracking-[-0.03em] lg:text-[2.6rem]">Тавилга, материал борлуулагч, тавилгын бэлдэц үйлдвэр</h2>
            <p className="mt-3 max-w-lg text-[16px] leading-relaxed text-white/70 lg:text-[17px]">
              Тавилгын үйлдвэр, үйлдвэрлэгч, хавтан болон бусад материал борлуулдаг байгууллагуудтай хамтран ажиллахад нээлттэй. Та холбоо барихыг хүсвэл доорх утсаар холбогдоорой.
            </p>
          </div>
          <a
            href={CONTACT.tel}
            className="mt-7 flex h-14 shrink-0 items-center justify-center gap-2.5 rounded-full bg-white px-7 text-[17px] font-semibold text-ink active:scale-[0.99] lg:mt-0"
          >
            <PhoneIcon /> {CONTACT.phone}
          </a>
        </div>
      </section>}

      <footer className="mx-auto flex max-w-6xl flex-col gap-3 border-t border-rule px-4 pb-28 pt-6 text-[14px] text-dust lg:flex-row lg:items-center lg:justify-between lg:px-8 lg:pb-10">
        <span className="flex items-center gap-2 font-display font-bold text-ink">
          <Logo className="size-6" /> Мужаан
        </span>
        <span>Ойролцоо үнэ. Жинхэнэ үнэ цех, хавтан, хэмжилтээс хамаарна.</span>
        <a
          href={CONTACT.partnerMail}
          className="flex items-center gap-3 rounded-2xl bg-mist px-4 py-3.5 text-[15px] font-semibold leading-snug text-ink active:bg-[#e6e6e6] lg:max-w-md"
        >
          <MailIcon />
          <span className="min-w-0 flex-1">Та материал борлуулагч эсвэл үйлдвэр, цехийн газартай бол манайхтай холбогдоорой</span>
        </a>
        {SHOW_PARTNERS && (
          <a href={CONTACT.tel} className="font-semibold text-ink">
            Холбоо барих: {CONTACT.phone}
          </a>
        )}
      </footer>

      <div
        className={`fixed inset-x-0 bottom-0 z-30 bg-white/90 px-4 pb-[max(10px,env(safe-area-inset-bottom))] pt-2.5 backdrop-blur-md transition-transform duration-300 lg:hidden ${
          showSticky ? 'translate-y-0' : 'translate-y-full'
        }`}
      >
        <StartButton onClick={startShowcase} />
      </div>
    </div>
  )
}

// Асуултын хариу: үнэ 3D дээрх хэмжээсийн шугам шиг, хоёр үзүүрт зураастай
function PriceAnswer({ preset, price }) {
  return (
    <div>
      <div key={price.total} className="measure flex items-center gap-2" aria-live="polite">
        <span className="measure-end" aria-hidden="true" />
        <span className="measure-line" aria-hidden="true" />
        <span className="shrink-0 font-display text-[1.75rem] font-extrabold leading-none tracking-[-0.03em] tabular-nums lg:text-[2.2rem]">
          {formatMnt(price.low)} – {formatMnt(price.high)} ₮
        </span>
        <span className="measure-line" aria-hidden="true" />
        <span className="measure-end" aria-hidden="true" />
      </div>
      <p className="mt-1.5 hidden text-center text-[14px] text-dust lg:block">{preset.size}, {preset.label.toLowerCase()}</p>
    </div>
  )
}

// Төсвөөр сонгох: нэг хайрцаг дотор 3 сегмент
function PresetPicker({ presetId, onPick }) {
  return (
    <div className="mt-2.5 grid grid-cols-3 gap-1 rounded-[18px] bg-mist p-1 lg:mt-5" role="radiogroup" aria-label="Төсөв">
      {SHOWCASE.map((p) => {
        const on = p.id === presetId
        return (
          <button
            key={p.id}
            type="button"
            role="radio"
            aria-checked={on}
            onClick={() => onPick(p.id)}
            className={`flex min-h-[48px] min-w-0 items-center justify-center gap-1.5 rounded-[14px] px-1 py-1.5 transition-colors lg:min-h-[64px] lg:flex-col ${
              on ? 'bg-white text-ink shadow-[0_1px_2px_rgb(0_0_0/0.08),0_4px_14px_-6px_rgb(0_0_0/0.25)]' : 'text-dust'
            }`}
          >
            <PresetDots preset={p} />
            <span className={`whitespace-nowrap text-[13px] font-bold tabular-nums lg:text-[14px] ${on ? 'text-ink' : ''}`}>{p.band}</span>
          </button>
        )
      })}
    </div>
  )
}

function StartButton({ onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex h-[58px] w-full items-center justify-center rounded-full bg-ink px-6 text-[17px] font-semibold text-white active:scale-[0.99] lg:w-auto lg:min-w-[360px]"
    >
      Энэ загвараас эхлэх
    </button>
  )
}

// Жишээ загварын 3 өнгө: дээд хаалга, тавцан, доод хаалга
function PresetDots({ preset }) {
  const { upperColor, counterColor, facadeColor } = preset.cfg
  const [up, low] = colorOptions([upperColor, facadeColor])
  const top = COUNTER_COLORS.find((c) => c.id === counterColor)
  return (
    <span className="hidden -space-x-1.5 min-[380px]:flex" aria-hidden="true">
      {[up, top, low].map((c, i) => (
        <span key={i} className="size-[18px] rounded-full border-2 border-white lg:size-5" style={{ background: swatchBackground(c) }} />
      ))}
    </span>
  )
}

function Chevron({ className }) {
  return (
    <svg viewBox="0 0 20 20" className={className} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="m8 4 6 6-6 6" />
    </svg>
  )
}

function RotateIcon() {
  return (
    <svg viewBox="0 0 20 20" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M16 10a6 6 0 1 1-2-4.5" />
      <path d="M16 3v3.5h-3.5" />
    </svg>
  )
}

function MailIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-6 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3" y="5" width="18" height="14" rx="3" />
      <path d="m4 7 8 6 8-6" />
    </svg>
  )
}

function PhoneIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z" />
    </svg>
  )
}
