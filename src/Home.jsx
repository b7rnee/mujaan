import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { TYPES, DEFAULTS, BOARDS, COUNTER_COLORS, colorOptions } from './options.js'
import { calcPrice, formatMnt } from './pricing.js'
import { TypeIcon } from './components/icons.jsx'
import { swatchBackground } from './components/ui.jsx'
import { Logo, SceneLoading } from './AppView.jsx'
import { CONTACT } from './contact.js'

const HeroScene = lazy(() => import('./three/HeroScene.jsx'))

// Нүүрний 3D: монголд хамгийн их хийлгэдэг хослолууд (ДСП тавцан, ДСП/плита хормогч; чулуу ховор).
// Хэмжээ нь тооцоолуурын үнэ `band` дотор багтахаар сонгогдсон: товч дарж орход нүүрэнд харсан үнээс зөрөхгүй.
const SHOWCASE = [
  {
    id: 'basic', band: '3.5–5 сая', label: 'Цагаан + царс', size: 'Шулуун гал тогоо 240 см',
    cfg: {
      shape: 'I', A: 240, uppers: 'standard',
      facade: 'ru_dsp', facadeColor: 'oak', upperFacade: 'ru_dsp', upperColor: 'white',
      countertop: 'ldsp', counterColor: 'white', backsplash: 'ldsp', backsplashColor: 'beige',
    },
  },
  {
    id: 'mid', band: '4.5–6 сая', label: 'Хүрэн + цөцгий', size: 'Булангийн гал тогоо 190 × 150 см',
    cfg: {
      shape: 'L', A: 190, B: 150, uppers: 'standard',
      facade: 'ru_dsp', facadeColor: 'darkwood', upperFacade: 'hansol', upperColor: 'cream',
      countertop: 'ldsp', counterColor: 'travertine', backsplash: 'tile', backsplashColor: 'tileBeige',
    },
  },
  {
    id: 'better', band: '6.5–8 сая', label: 'Ногоон матт', size: 'Булангийн гал тогоо 240 × 170 см',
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

const STEPS = [
  { title: 'Хэмжээгээ оруул', text: 'Хананы урт, таазны өндрийг см-ээр. Метр барихад л хангалттай.' },
  { title: 'Хавтан, өнгөө сонго', text: 'ДСП, МДФ, Евро хавтан, чулуун тавцан. 3D дээр шууд солигдоно.' },
  { title: 'Үнээ аваад цехэд үзүүл', text: 'Юунд хэд орохыг задлаад, 4 талын 3D зурагтай PDF болгоно.' },
]

const PLACEMENTS = [
  { title: 'Хавтан сонгох үед', text: 'Танай дэлгүүрийн ДСП, МДФ, Евро хавтан өнгө, үнийн хамт харагдана.' },
  { title: 'Үнийн задаргааны доор', text: '«Энэ загварыг хийх цех» хэсэгт танай цехийн нэр, утас.' },
  { title: 'PDF файл дээр', text: 'Хэрэглэгч цех рүү илгээдэг PDF-д танай лого, холбоо барих мэдээлэл.' },
]

const STONES = COUNTER_COLORS.filter((c) => c.img)

// Гүйлгэхэд хэсгүүд доороос зөөлөн гарч ирнэ
function useReveal() {
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && (e.target.classList.add('in'), io.unobserve(e.target))),
      { rootMargin: '0px 0px -8% 0px' },
    )
    document.querySelectorAll('.reveal').forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [])
}

// Дээд CTA харагдахгүй болмогц доод талд тогтмол товч гарна
function useOutOfView(ref) {
  const [out, setOut] = useState(false)
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setOut(!e.isIntersecting && e.boundingClientRect.top < 0))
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
  useReveal()

  const startShowcase = () => onStart('kitchen', cfg)

  return (
    <div className="min-h-dvh bg-white text-ink">
      <header className="sticky top-0 z-30 border-b border-black/5 bg-white/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center gap-2.5 px-4 pb-2.5 pt-[max(10px,env(safe-area-inset-top))] lg:px-8 lg:py-4">
          <Logo className="size-9" />
          <span className="font-display text-[16px] font-bold">Мужаан</span>
          <button type="button" onClick={() => onStart('kitchen')} className="ml-auto rounded-full bg-ink px-4 py-2.5 text-[14px] font-semibold text-white active:scale-95">
            Үнэ бодох
          </button>
        </div>
      </header>

      {/* ── Нүүр: гарчиг + төсвөөр сонгох 3D жишээ загвар ── */}
      <section className="mx-auto grid max-w-6xl grid-cols-[minmax(0,1fr)] gap-5 px-4 pb-10 pt-5 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:items-center lg:gap-12 lg:px-8 lg:pb-20 lg:pt-14">
        <div className="animate-[settle_.5s_ease]">
          <p className="text-[13px] font-semibold uppercase tracking-[0.14em] text-dust">Тавилгын 3D үнийн тооцоолуур</p>
          <h1 className="mt-3 font-display text-[2.45rem] font-bold leading-[1.04] sm:text-[3rem] lg:text-[4.4rem]">
            Тавилгаа 3D‑ээр угсраад үнээ шууд мэд
          </h1>
          <p className="mt-3 max-w-md text-[16px] leading-relaxed text-dust lg:mt-4 lg:text-[18px]">
            Хэмжээгээ оруулж, ДСП, МДФ хавтан, тавцангаа сонгоход ойролцоо үнэ 1 минутад гарна. Үнэгүй, бүртгэлгүй.
          </p>
          <div className="mt-6 hidden lg:block">
            <StartButton onClick={startShowcase} />
          </div>
        </div>

        <div className="animate-[settle_.6s_ease]">
          <div className="relative h-[46dvh] min-h-[300px] overflow-hidden rounded-[22px] bg-[#efefef] lg:h-[560px]">
            <Suspense fallback={<SceneLoading />}>
              <HeroScene cfg={cfg} />
            </Suspense>
            <span className="pointer-events-none absolute left-3 top-3 rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-semibold backdrop-blur">
              3D · эргүүлж үзээрэй
            </span>
          </div>

          <p className="mt-4 text-[13px] font-semibold text-dust">Төсвөөрөө сонгоод үз</p>
          <div className="mt-2 grid grid-cols-3 gap-2" role="radiogroup" aria-label="Төсөв">
            {SHOWCASE.map((p) => {
              const on = p.id === presetId
              return (
                <button
                  key={p.id}
                  type="button"
                  role="radio"
                  aria-checked={on}
                  onClick={() => setPresetId(p.id)}
                  className={`flex min-w-0 flex-col items-start gap-2 rounded-2xl border p-2.5 text-left transition-colors lg:p-3 ${
                    on ? 'border-ink bg-ink text-white' : 'border-rule bg-white text-ink'
                  }`}
                >
                  <PresetDots preset={p} />
                  <span className="text-[15px] font-bold leading-tight tabular-nums lg:text-[16px]">{p.band}</span>
                  <span className={`-mt-1.5 w-full truncate text-[11.5px] ${on ? 'text-white/65' : 'text-dust'}`}>{p.label}</span>
                </button>
              )
            })}
          </div>

          <div className="mt-3 flex items-end justify-between gap-3 rounded-2xl bg-[#f6f6f6] px-4 py-3.5">
            <div className="min-w-0">
              <p className="text-[13px] text-dust">{preset.label} · {preset.size}</p>
              <p key={price.total} className="mt-0.5 animate-[settle_.25s_ease] font-display text-[1.25rem] font-bold tabular-nums">
                {formatMnt(price.low)} – {formatMnt(price.high)} ₮
              </p>
            </div>
          </div>

          <div ref={ctaRef} className="mt-4 lg:hidden">
            <StartButton onClick={startShowcase} />
          </div>
        </div>
      </section>

      {/* ── Тавилгын төрлүүд ── */}
      <section className="mx-auto max-w-6xl px-4 py-10 lg:px-8 lg:py-16">
        <SectionTitle eyebrow="Юу хийлгэх вэ?" title="4 төрлийн тавилгын үнийг бодно" />
        <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
          {TYPES.map((t, i) => (
            <button
              key={t.id}
              type="button"
              onClick={() => onStart(t.id)}
              style={{ transitionDelay: `${i * 60}ms` }}
              className="reveal group flex flex-col items-start rounded-2xl border border-rule bg-white p-4 text-left transition hover:border-ink active:scale-[0.98] lg:p-5"
            >
              <span className="grid size-11 place-items-center rounded-xl bg-[#f1f1f1] text-ink transition-colors group-hover:bg-ink group-hover:text-white">
                <TypeIcon id={t.id} className="size-6" />
              </span>
              <span className="mt-4 text-[16px] font-semibold">{t.label}</span>
              <span className="mt-0.5 text-[13px] text-dust">{formatMnt(fromPrices[t.id])} ₮-өөс</span>
            </button>
          ))}
        </div>
      </section>

      {/* ── 3 алхам ── */}
      <section className="bg-[#f6f6f6]">
        <div className="mx-auto max-w-6xl px-4 py-12 lg:px-8 lg:py-20">
          <SectionTitle eyebrow="Яаж ажилладаг вэ?" title="3 алхамд үнээ мэднэ" />
          <ol className="mt-7 grid gap-3 lg:grid-cols-3 lg:gap-4">
            {STEPS.map((s, i) => (
              <li key={s.title} style={{ transitionDelay: `${i * 80}ms` }} className="reveal rounded-2xl bg-white p-5 lg:p-6">
                <span className="font-display text-[2rem] font-bold leading-none text-ink/15">0{i + 1}</span>
                <h3 className="mt-3 text-[17px] font-semibold">{s.title}</h3>
                <p className="mt-1.5 text-[15px] leading-relaxed text-dust">{s.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ── Материалууд ── */}
      <section className="mx-auto max-w-6xl px-4 py-12 lg:px-8 lg:py-20">
        <SectionTitle eyebrow="Материал" title="Хавтан бүр өөр үнэтэй" />
        <div className="mt-7 grid gap-3 lg:grid-cols-2 lg:gap-4">
          {BOARDS.map((b) => (
            <div key={b.id} className="reveal flex items-center gap-4 rounded-2xl border border-rule p-4">
              <div className="grid shrink-0 grid-cols-3 gap-1">
                {colorOptions(b.colors.slice(0, 6)).map((c) => (
                  <span key={c.id} className="size-6 rounded-md border border-black/10" style={{ background: swatchBackground(c) }} />
                ))}
              </div>
              <div className="min-w-0">
                <p className="flex items-baseline gap-2 text-[16px] font-semibold">
                  {b.label}
                  <span className="font-display text-[12px] text-dust">{'₮'.repeat(b.tier)}</span>
                </p>
                <p className="mt-0.5 text-[14px] leading-snug text-dust">{b.hint}</p>
              </div>
            </div>
          ))}
        </div>
        <div className="reveal mt-3 rounded-2xl border border-rule p-4 lg:mt-4">
          <p className="text-[16px] font-semibold">Чулуун тавцан, хормогч</p>
          <p className="mt-0.5 text-[14px] text-dust">Гантиг, боржин, травертин, тэраццо, бетон</p>
          <div className="no-scrollbar mt-3 flex gap-2 overflow-x-auto">
            {STONES.map((s) => (
              <span key={s.id} className="flex shrink-0 flex-col items-center gap-1">
                <span className="size-14 rounded-xl border border-black/10" style={{ background: swatchBackground(s) }} />
                <span className="text-[11px] text-dust">{s.label}</span>
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* ── Үйлдвэр, хавтангийн дэлгүүрт ── */}
      <section className="bg-ink text-white">
        <div className="mx-auto max-w-6xl px-4 py-14 lg:px-8 lg:py-24">
          <p className="text-[13px] font-semibold uppercase tracking-[0.14em] text-white/50">Тавилгын үйлдвэр, хавтангийн дэлгүүрт</p>
          <h2 className="reveal mt-3 max-w-3xl font-display text-[2.1rem] font-bold leading-[1.06] lg:text-[3.2rem]">
            Тавилга хийлгэх гэж буй хүн яг үнээ бодож байх үед танайх харагдана
          </h2>
          <p className="reveal mt-4 max-w-2xl text-[16px] leading-relaxed text-white/65 lg:text-[18px]">
            Мужаан дээр хүмүүс хэмжээгээ оруулж, хавтангаа сонгож, үнээ боддог. Цех, хавтангаа сонгохын өмнөх яг тэр мөчид танай нэр, бүтээгдэхүүн гарч ирнэ.
          </p>
          <div className="mt-8 grid gap-3 lg:grid-cols-3 lg:gap-4">
            {PLACEMENTS.map((p, i) => (
              <div key={p.title} style={{ transitionDelay: `${i * 80}ms` }} className="reveal rounded-2xl border border-white/12 bg-white/[0.04] p-5">
                <span className="inline-block rounded-md border border-dashed border-white/35 px-2 py-1 text-[11px] font-semibold text-white/70">Танай зар энд</span>
                <h3 className="mt-3 text-[17px] font-semibold">{p.title}</h3>
                <p className="mt-1.5 text-[15px] leading-relaxed text-white/60">{p.text}</p>
              </div>
            ))}
          </div>
          <div className="reveal mt-8 flex flex-col gap-3 sm:flex-row">
            <a
              href={CONTACT.tel}
              className="flex h-14 items-center justify-center gap-2 rounded-full bg-white px-7 text-[16px] font-semibold text-ink active:scale-[0.99]"
            >
              Залгах · {CONTACT.phone}
            </a>
            <a
              href={CONTACT.pitchPdf}
              target="_blank"
              rel="noopener"
              className="flex h-14 items-center justify-center rounded-full border border-white/35 px-7 text-[16px] font-semibold text-white active:scale-[0.99]"
            >
              Танилцуулга татах (PDF)
            </a>
          </div>
        </div>
      </section>

      <footer className="mx-auto flex max-w-6xl flex-col gap-3 px-4 pb-28 pt-8 text-[13px] text-dust lg:flex-row lg:items-center lg:justify-between lg:px-8 lg:pb-10">
        <span className="flex items-center gap-2 font-display font-bold text-ink">
          <Logo className="size-6" /> Мужаан
        </span>
        <span>Ойролцоо үнэ. Жинхэнэ үнэ цех, хавтан, хэмжилтээс хамаарна.</span>
        <a href={CONTACT.tel} className="font-semibold text-ink">
          Холбоо барих: {CONTACT.phone}
        </a>
      </footer>

      <div
        className={`fixed inset-x-0 bottom-0 z-30 border-t border-black/5 bg-white/90 px-4 pb-[max(10px,env(safe-area-inset-bottom))] pt-2.5 backdrop-blur-md transition-transform duration-300 lg:hidden ${
          showSticky ? 'translate-y-0' : 'translate-y-full'
        }`}
      >
        <StartButton onClick={startShowcase} />
      </div>
    </div>
  )
}

function StartButton({ onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex h-14 w-full items-center justify-between gap-3 rounded-full bg-ink pl-6 pr-2 text-left text-[16px] font-semibold text-white shadow-[0_10px_24px_-10px_rgb(0_0_0/0.6)] active:scale-[0.99] lg:w-auto lg:min-w-[380px]"
    >
      Загвараа гаргаж үнэ бодох
      <span className="grid size-10 shrink-0 place-items-center rounded-full bg-white text-[18px] text-ink" aria-hidden="true">
        →
      </span>
    </button>
  )
}

function SectionTitle({ eyebrow, title }) {
  return (
    <div className="reveal">
      <p className="text-[13px] font-semibold uppercase tracking-[0.14em] text-dust">{eyebrow}</p>
      <h2 className="mt-2 font-display text-[2rem] font-bold leading-[1.08] lg:text-[2.8rem]">{title}</h2>
    </div>
  )
}

// Жишээ загварын 3 өнгө: дээд хаалга, тавцан, доод хаалга
function PresetDots({ preset }) {
  const { upperColor, counterColor, facadeColor } = preset.cfg
  const [up, low] = colorOptions([upperColor, facadeColor])
  const top = COUNTER_COLORS.find((c) => c.id === counterColor)
  return (
    <span className="flex -space-x-1.5" aria-hidden="true">
      {[up, top, low].map((c, i) => (
        <span key={i} className="size-6 rounded-full border-2 border-white" style={{ background: swatchBackground(c) }} />
      ))}
    </span>
  )
}
