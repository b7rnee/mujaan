import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  TYPES, DEFAULTS, LIMITS, SHAPES, UPPERS, BOARDS, COUNTERTOPS,
  COUNTER_COLORS, BACKSPLASHES, DOORS, TV_LAYOUTS, byId, validColor, validBacksplashColor,
} from './options.js'
import { calcPrice, formatMnt } from './pricing.js'
import { getSteps } from './steps.jsx'
import { Shell, TopBar, TypeSheet, SceneButton, StepNav, ActionBar, Summary, SceneLoading } from './AppView.jsx'
import { describe } from './specs.js'
import Home from './Home.jsx'

const Scene = lazy(() => import('./three/Scene.jsx'))

const ENUMS = {
  shape: SHAPES, uppers: UPPERS, facade: BOARDS, upperFacade: BOARDS, countertop: COUNTERTOPS,
  counterColor: COUNTER_COLORS, backsplash: BACKSPLASHES, doors: DOORS, layout: TV_LAYOUTS,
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
  if ('upperFacade' in out) {
    // Дээд хавтангүй хуучин холбоос: доодтой ижил хавтан
    if (!BOARDS.some((b) => b.id === raw.upperFacade)) out.upperFacade = out.facade
    out.upperColor = validColor(out.upperFacade, out.upperColor)
  }
  if ('backsplashColor' in out) out.backsplashColor = validBacksplashColor(out.backsplash, out.backsplashColor)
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
  // Холбоосонд тохиргоо байвал шууд тооцоолуур, үгүй бол нүүр хуудас
  const [view, setView] = useState(() => (location.hash.length > 1 ? 'app' : 'home'))
  const [step, setStep] = useState(0)
  const [open, setOpen] = useState(false)
  const [typeSheet, setTypeSheet] = useState(false)
  const [busy, setBusy] = useState(false)
  const [toast, setToast] = useState('')
  const captureRef = useRef(null)
  const scrollRef = useRef(null)

  const { type } = state
  const cfg = state.cfgs[type]
  const set = (patch) => setState((s) => ({ ...s, cfgs: { ...s.cfgs, [type]: { ...s.cfgs[type], ...patch } } }))
  const steps = getSteps(type, cfg, set)
  const price = useMemo(() => calcPrice(type, cfg), [type, cfg])
  const priceTitle = `${byId(TYPES, type).gen} ойролцоо үнэ`
  const atSummary = step >= steps.length

  useEffect(() => {
    if (view === 'app') history.replaceState(null, '', `#${encode(type, cfg)}`)
  }, [type, cfg, view])

  // Утасны «буцах» товч: тооцоолуураас нүүр хуудас руу
  useEffect(() => {
    const onPop = () => setView(location.hash.length > 1 ? 'app' : 'home')
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [])

  // Нүүр хуудаснаас тооцоолуур руу: сонгосон төрөл, жишээ загвар байвал түүнээс эхэлнэ
  const start = (typeId, preset) => {
    setState((s) => ({ type: typeId, cfgs: preset ? { ...s.cfgs, [typeId]: structuredClone(preset) } : s.cfgs }))
    setStep(0)
    history.pushState(null, '', `#t=${typeId}`)
    setView('app')
    window.scrollTo(0, 0)
  }

  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(''), 2400)
    return () => clearTimeout(t)
  }, [toast])

  const goStep = (i) => {
    setStep(i)
    scrollRef.current?.scrollTo({ top: 0, behavior: 'smooth' })
  }
  const pickType = (id) => {
    setState((s) => ({ ...s, type: id }))
    setStep(0)
    setOpen(false)
    setTypeSheet(false)
  }

  const share = async () => {
    const url = location.href
    const text = `${priceTitle}: ${formatMnt(price.low)} – ${formatMnt(price.high)} ₮`
    try {
      if (navigator.share) return await navigator.share({ title: 'Мужаан', text, url })
      await navigator.clipboard.writeText(url)
      setToast('Холбоос хуулагдлаа')
    } catch {
      /* хэрэглэгч цуцалсан */
    }
  }

  // PDF: 4 талаас 3D зураг + хэмжээ, материал + үнийн задаргаа.
  // «Үнэ» алхамд ороход урьдчилан бэлдэнэ: iPhone хуваалцах цонхыг товч дармагц шууд нээх ёстой.
  const pdfKey = `${type}|${encode(type, cfg)}`
  const pdfRef = useRef({ key: null, blob: null, job: null })
  const buildPdf = useCallback(async () => {
    const cur = pdfRef.current
    if (cur.key === pdfKey && (cur.blob || cur.job)) return cur.blob ?? cur.job
    if (!captureRef.current) return null
    const { makePdf } = await import('./pdf.js')
    const job = makePdf({ shots: captureRef.current(), title: priceTitle, price, specs: describe(type, cfg) })
    pdfRef.current = { key: pdfKey, blob: null, job }
    const blob = await job
    if (pdfRef.current.key === pdfKey) pdfRef.current = { key: pdfKey, blob, job: null }
    return blob
  }, [pdfKey, priceTitle, price, type, cfg])

  useEffect(() => {
    if (!atSummary) return
    const t = setTimeout(() => buildPdf().catch(() => {}), 500)
    return () => clearTimeout(t)
  }, [atSummary, buildPdf])

  const downloadPdf = async () => {
    if (busy) return
    const ready = pdfRef.current.key === pdfKey ? pdfRef.current.blob : null
    if (!ready) setBusy(true)
    try {
      const blob = ready ?? (await buildPdf())
      if (!blob) throw new Error('no pdf')
      const { savePdf } = await import('./pdf.js')
      const result = await savePdf(blob, `mujaan-${type}.pdf`)
      if (result === 'downloaded') setToast('PDF татагдлаа')
    } catch {
      setToast('PDF үүсгэж чадсангүй. Дахин оролдоно уу')
    } finally {
      setBusy(false)
    }
  }

  const canOpen = type === 'wardrobe' || type === 'hallway'
  const titles = [...steps.map((s) => s.title), 'Үнэ']

  if (view === 'home') return <Home onStart={start} />

  return (
    <>
      <Shell
        scrollRef={scrollRef}
        header={<TopBar price={price} typeId={type} onPrice={() => goStep(steps.length)} onType={() => setTypeSheet(true)} />}
        scene={
          <Suspense fallback={<SceneLoading />}>
            <Scene type={type} cfg={cfg} open={open} captureRef={captureRef} />
          </Suspense>
        }
        sceneTools={
          canOpen && (
            <SceneButton onClick={() => setOpen((o) => !o)} active={open}>
              {open ? 'Хаалгыг хаах' : 'Дотор нь харах'}
            </SceneButton>
          )
        }
        panel={
          <div className="px-4 pb-8 pt-1.5 lg:px-5 lg:pt-1">
            <StepNav titles={titles} current={Math.min(step, steps.length)} onPick={goStep} />
            <div key={`${type}-${step}`} className={`mt-5 animate-[settle_.25s_ease] ${atSummary ? 'space-y-4' : 'space-y-7'}`}>
              {atSummary ? <Summary price={price} title={priceTitle} onShare={share} /> : steps[step].body}
            </div>
          </div>
        }
        actionBar={
          <ActionBar
            canBack={step > 0}
            atSummary={atSummary}
            last={step === steps.length - 1}
            nextTitle={titles[step + 1]}
            busy={busy}
            onBack={() => goStep(step - 1)}
            onNext={() => goStep(step + 1)}
            onPdf={downloadPdf}
          />
        }
        toast={toast}
      />
      <TypeSheet open={typeSheet} types={TYPES} value={type} onPick={pickType} onClose={() => setTypeSheet(false)} />
    </>
  )
}
