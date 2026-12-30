import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react'
import {
  TYPES, DEFAULTS, LIMITS, SHAPES, UPPERS, BOARDS, COUNTERTOPS,
  COUNTER_COLORS, BACKSPLASHES, HARDWARE, DOORS, TV_LAYOUTS, byId, validColor,
} from './options.js'
import { calcPrice, formatMnt } from './pricing.js'
import { getSteps } from './steps.jsx'
import { TypeIcon } from './components/icons.jsx'

const Scene = lazy(() => import('./three/Scene.jsx'))

const ENUMS = {
  shape: SHAPES, uppers: UPPERS, facade: BOARDS, countertop: COUNTERTOPS,
  counterColor: COUNTER_COLORS, backsplash: BACKSPLASHES, hardware: HARDWARE, doors: DOORS, layout: TV_LAYOUTS,
}

// Холбоосоор ирсэн тохиргоог шалгаж, буруу утгыг анхны утгаар солино
function sanitize(type, raw) {
  const base = DEFAULTS[type]
  const out = structuredClone(base)
  if (!raw || typeof raw !== 'object') return out
  for (const [k, def] of Object.entries(base)) {
    const v = raw[k]
    if (typeof v !== typeof def) continue
    if (typeof def === 'number') {
      const [min, max] = LIMITS[type][k] ?? [0, 12]
      out[k] = Math.min(max, Math.max(min, Math.round(v)))
    } else if (typeof def === 'string') {
      if (!ENUMS[k] || ENUMS[k].some((o) => o.id === v)) out[k] = v
    } else if (typeof def === 'object') {
      for (const ek of Object.keys(def)) if (typeof v[ek] === 'boolean') out[k][ek] = v[ek]
    } else out[k] = v
  }
  out.facadeColor = validColor(out.facade, out.facadeColor)
  if ('upperColor' in out) out.upperColor = validColor(out.facade, out.upperColor)
  return out
}

function readHash() {
  try {
    const p = new URLSearchParams(location.hash.slice(1))
    const type = TYPES.some((t) => t.id === p.get('t')) ? p.get('t') : 'kitchen'
    const raw = p.get('c') ? JSON.parse(decodeURIComponent(escape(atob(p.get('c'))))) : null
    return { type, cfg: sanitize(type, raw) }
  } catch {
    return { type: 'kitchen', cfg: structuredClone(DEFAULTS.kitchen) }
  }
}

const encode = (type, cfg) => `t=${type}&c=${btoa(unescape(encodeURIComponent(JSON.stringify(cfg))))}`

export default function App() {
  const [state, setState] = useState(() => {
    const { type, cfg } = readHash()
    const cfgs = structuredClone(DEFAULTS)
    cfgs[type] = cfg
    return { type, cfgs }
  })
  const [step, setStep] = useState(0)
  const [open, setOpen] = useState(false)
  const [toast, setToast] = useState('')
  const glRef = useRef(null)
  const panelRef = useRef(null)

  const { type } = state
  const cfg = state.cfgs[type]
  const set = (patch) => setState((s) => ({ ...s, cfgs: { ...s.cfgs, [type]: { ...s.cfgs[type], ...patch } } }))
  const steps = getSteps(type, cfg, set)
  const price = useMemo(() => calcPrice(type, cfg), [type, cfg])
  const typeLabel = byId(TYPES, type).label
  const atSummary = step >= steps.length

  useEffect(() => {
    history.replaceState(null, '', `#${encode(type, cfg)}`)
  }, [type, cfg])

  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(''), 2200)
    return () => clearTimeout(t)
  }, [toast])

  const goStep = (i) => {
    setStep(i)
    panelRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }
  const pickType = (id) => {
    setState((s) => ({ ...s, type: id }))
    setStep(0)
    setOpen(false)
  }

  const share = async () => {
    const url = location.href
    const text = `${typeLabel}: ойролцоогоор ${formatMnt(price.low)} – ${formatMnt(price.high)} ₮`
    try {
      if (navigator.share) return await navigator.share({ title: 'Мужаан', text, url })
      await navigator.clipboard.writeText(url)
      setToast('Холбоос хуулагдлаа')
    } catch {
      /* хэрэглэгч цуцалсан */
    }
  }

  // 3D зураг + үнийг нэг зураг болгож татна: Facebook группэд шууд тавихад зориулсан
  const download = () => {
    const gl = glRef.current
    if (!gl) return
    const src = gl.domElement
    const img = new Image()
    img.onload = () => {
      const w = 1200
      const h = Math.round((src.height / src.width) * w)
      const band = 170
      const c = document.createElement('canvas')
      c.width = w
      c.height = h + band
      const x = c.getContext('2d')
      x.drawImage(img, 0, 0, w, h)
      x.fillStyle = '#1f2a24'
      x.fillRect(0, h, w, band)
      x.fillStyle = '#f0b79c'
      x.font = '700 30px Manrope, sans-serif'
      x.fillText(`${typeLabel} · ойролцоо үнэ`, 48, h + 58)
      x.fillStyle = '#ffffff'
      x.font = '800 64px Manrope, sans-serif'
      x.fillText(`${formatMnt(price.low)} – ${formatMnt(price.high)} ₮`, 48, h + 132)
      x.fillStyle = 'rgba(255,255,255,.55)'
      x.font = '600 26px Manrope, sans-serif'
      x.textAlign = 'right'
      x.fillText('mujaan.vercel.app', w - 48, h + 132)
      const a = document.createElement('a')
      a.download = `mujaan-${type}.png`
      a.href = c.toDataURL('image/png')
      a.click()
      setToast('Зураг татагдлаа')
    }
    img.src = src.toDataURL('image/png')
  }

  const canOpen = type === 'wardrobe' || type === 'hallway'

  return (
    <div className="min-h-dvh lg:grid lg:h-dvh lg:grid-cols-[1fr_460px] lg:overflow-hidden">
      {/* ───── 3D ───── */}
      <div className="sticky top-0 z-20 h-[46dvh] bg-[#efe8dd] lg:relative lg:h-dvh">
        <Suspense fallback={<SceneLoading />}>
          <Scene type={type} cfg={cfg} open={open} glRef={glRef} />
        </Suspense>
        <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between p-3 sm:p-5">
          <a href="./" className="pointer-events-auto flex items-center gap-2 rounded-2xl bg-paper/85 px-3 py-2 shadow-sm backdrop-blur">
            <Logo />
            <span className="leading-none">
              <span className="block text-[15px] font-extrabold tracking-tight">Мужаан</span>
              <span className="block text-[11px] font-semibold text-muted">Тавилга хэд вэ?</span>
            </span>
          </a>
          <span className="rounded-full bg-paper/70 px-3 py-1.5 text-[12px] font-bold text-muted backdrop-blur">☝ Чирж эргүүлнэ</span>
        </div>
        <div className="absolute bottom-3 left-3 right-3 flex justify-end gap-2 sm:bottom-5 sm:right-5">
          {canOpen && (
            <button
              type="button"
              onClick={() => setOpen((o) => !o)}
              className={`rounded-full px-4 py-2.5 text-sm font-extrabold shadow-lg transition active:scale-95 ${open ? 'bg-clay text-white' : 'bg-paper text-ink'}`}
            >
              {open ? 'Хаалгыг хаах' : 'Дотор нь харах'}
            </button>
          )}
          <button type="button" onClick={download} className="rounded-full bg-paper px-4 py-2.5 text-sm font-extrabold shadow-lg active:scale-95">
            Зураг татах
          </button>
        </div>
      </div>

      {/* ───── Тохиргоо ───── */}
      <aside className="relative bg-cream lg:overflow-y-auto lg:border-l lg:border-line">
        <div ref={panelRef} className="scroll-mt-[46dvh] px-4 pb-40 pt-4 sm:px-6 lg:scroll-mt-0 lg:pb-36">
          <h1 className="mb-3 text-2xl font-extrabold tracking-tight sm:text-[1.7rem]">Юу хийлгэх вэ?</h1>
          <div className="grid grid-cols-4 gap-2">
            {TYPES.map((t) => {
              const on = t.id === type
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => pickType(t.id)}
                  aria-pressed={on}
                  className={`flex flex-col items-center gap-1.5 rounded-2xl border-2 px-1 py-3 text-center transition active:scale-95 ${
                    on ? 'border-ink bg-ink text-white shadow-lg' : 'border-line bg-paper text-ink'
                  }`}
                >
                  <TypeIcon id={t.id} />
                  <span className="text-[12.5px] font-extrabold leading-tight">{t.label}</span>
                </button>
              )
            })}
          </div>

          <nav className="no-scrollbar -mx-4 mt-5 flex gap-1.5 overflow-x-auto px-4 sm:-mx-6 sm:px-6" aria-label="Алхмууд">
            {[...steps.map((s) => s.title), 'Үнэ'].map((title, i) => {
              const on = i === Math.min(step, steps.length)
              return (
                <button
                  key={title}
                  type="button"
                  onClick={() => goStep(i)}
                  className={`flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-2 text-sm font-extrabold transition ${
                    on ? 'bg-clay text-white' : 'bg-paper text-ink/70'
                  }`}
                >
                  <span className={`grid size-5 place-items-center rounded-full text-[11px] ${on ? 'bg-white/25' : 'bg-cream'}`}>{i + 1}</span>
                  {title}
                </button>
              )
            })}
          </nav>

          <div key={`${type}-${step}`} className="animate-[rise_.35s_ease] mt-5 space-y-6">
            {atSummary ? (
              <Summary price={price} typeLabel={typeLabel} onShare={share} onDownload={download} />
            ) : (
              steps[step].body
            )}
          </div>

          <div className="mt-7 flex gap-2">
            {step > 0 && (
              <button type="button" onClick={() => goStep(step - 1)} className="rounded-2xl border-2 border-line bg-paper px-5 py-4 text-lg font-extrabold active:scale-95">
                ←
              </button>
            )}
            {!atSummary && (
              <button type="button" onClick={() => goStep(step + 1)} className="flex-1 rounded-2xl bg-ink px-5 py-4 text-lg font-extrabold text-white shadow-lg active:scale-[0.98]">
                {step === steps.length - 1 ? 'Үнийг харах' : 'Дараах алхам'} →
              </button>
            )}
          </div>
        </div>

        <PriceBar price={price} typeLabel={typeLabel} onClick={() => goStep(steps.length)} />
      </aside>

      {toast && (
        <div className="fixed left-1/2 top-4 z-50 -translate-x-1/2 rounded-full bg-ink px-5 py-3 text-sm font-bold text-white shadow-xl">{toast}</div>
      )}
    </div>
  )
}

function PriceBar({ price, typeLabel, onClick }) {
  return (
    <div className="fixed inset-x-0 bottom-0 z-30 px-3 pb-[max(12px,env(safe-area-inset-bottom))] lg:left-auto lg:w-[460px] lg:px-5 lg:pb-5">
      <button
        type="button"
        onClick={onClick}
        className="flex w-full items-center gap-3 rounded-3xl bg-ink px-5 py-3.5 text-left text-white shadow-[0_12px_40px_-10px_rgba(31,42,36,.6)] active:scale-[0.99]"
      >
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[11px] font-bold uppercase tracking-wider text-clay-light">{typeLabel} · ойролцоо үнэ</span>
          <span key={price.total} className="block animate-[pop_.3s_ease] whitespace-nowrap text-[1.3rem] font-extrabold leading-tight tabular-nums sm:text-[1.6rem]">
            {formatMnt(price.low)} – {formatMnt(price.high)} ₮
          </span>
        </span>
        <span className="shrink-0 rounded-full bg-white/12 px-3 py-2 text-[13px] font-extrabold">Задаргаа ›</span>
      </button>
    </div>
  )
}

function Summary({ price, typeLabel, onShare, onDownload }) {
  return (
    <>
      <div className="rounded-3xl bg-ink p-5 text-white">
        <p className="text-sm font-bold text-clay-light">{typeLabel}: ойролцоо үнэ</p>
        <p className="mt-1 text-4xl font-extrabold leading-tight tabular-nums">
          {formatMnt(price.low)} – {formatMnt(price.high)} ₮
        </p>
        <p className="mt-2 text-sm text-white/65">Дунджаар {formatMnt(price.total)} ₮ орчим</p>
      </div>
      <ul className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-paper">
        {price.items.map((i) => (
          <li key={i.id} className="flex items-center justify-between px-4 py-3">
            <span className="font-semibold">{i.label}</span>
            <span className="font-extrabold tabular-nums">{formatMnt(i.amount)} ₮</span>
          </li>
        ))}
      </ul>
      <p className="rounded-2xl bg-sage/60 p-4 text-[15px] leading-relaxed">
        <b>Анхаар:</b> энэ бол ойролцоо барилт. Жинхэнэ үнэ нь цех, материалын брэнд, хэмжилтээс хамаарч өөрчлөгдөнө. Захиалахын өмнө 2–3 цехээс үнэ
        аваарай.
      </p>
      <div className="grid grid-cols-2 gap-2">
        <button type="button" onClick={onDownload} className="rounded-2xl border-2 border-ink bg-paper px-4 py-4 font-extrabold active:scale-95">
          Зураг татах
        </button>
        <button type="button" onClick={onShare} className="rounded-2xl bg-clay px-4 py-4 font-extrabold text-white active:scale-95">
          Хуваалцах
        </button>
      </div>
    </>
  )
}

function SceneLoading() {
  return (
    <div className="grid h-full place-items-center">
      <div className="flex flex-col items-center gap-3 text-muted">
        <div className="size-10 animate-spin rounded-full border-4 border-line border-t-clay" />
        <span className="text-sm font-bold">3D ачаалж байна…</span>
      </div>
    </div>
  )
}

function Logo() {
  return (
    <svg viewBox="0 0 64 64" className="size-8">
      <rect width="64" height="64" rx="14" fill="#1f2a24" />
      <rect x="12" y="34" width="40" height="18" rx="2" fill="#e8dcc8" />
      <rect x="12" y="30" width="40" height="5" rx="1" fill="#c8653f" />
      <rect x="12" y="12" width="40" height="12" rx="2" fill="#e8dcc8" />
      <rect x="31" y="36" width="2" height="14" fill="#1f2a24" />
      <rect x="31" y="14" width="2" height="8" fill="#1f2a24" />
    </svg>
  )
}
