import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react'
import {
  TYPES, DEFAULTS, LIMITS, SHAPES, UPPERS, BOARDS, COUNTERTOPS,
  COUNTER_COLORS, BACKSPLASHES, HARDWARE, DOORS, TV_LAYOUTS, byId, validColor,
} from './options.js'
import { calcPrice, formatMnt } from './pricing.js'
import { getSteps } from './steps.jsx'
import { Shell, SceneButton, TypePicker, StepNav, StepButtons, PriceBar, Summary, SceneLoading } from './AppView.jsx'

const Scene = lazy(() => import('./three/Scene.jsx'))

const ENUMS = {
  shape: SHAPES, uppers: UPPERS, facade: BOARDS, upperFacade: BOARDS, countertop: COUNTERTOPS,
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
  if ('upperFacade' in out) {
    // Дээд хавтангүй хуучин холбоос: доодтой ижил хавтан
    if (!BOARDS.some((b) => b.id === raw.upperFacade)) out.upperFacade = out.facade
    out.upperColor = validColor(out.upperFacade, out.upperColor)
  }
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
  const priceTitle = `${byId(TYPES, type).gen} ойролцоо үнэ`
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
    const text = `${priceTitle}: ${formatMnt(price.low)} – ${formatMnt(price.high)} ₮`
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
      const band = 190
      const c = document.createElement('canvas')
      c.width = w
      c.height = h + band
      const x = c.getContext('2d')
      x.drawImage(img, 0, 0, w, h)
      x.fillStyle = '#23272c'
      x.fillRect(0, h, w, band)
      x.fillStyle = '#f4c21b'
      x.fillRect(0, h, w, 18)
      x.fillStyle = '#23272c'
      for (let t = 0; t < w; t += 12) x.fillRect(t, h, t % 60 === 0 ? 3 : 1.5, t % 60 === 0 ? 16 : 9)
      x.fillStyle = 'rgba(255,255,255,.7)'
      x.font = '500 30px "Golos Text", sans-serif'
      x.fillText(priceTitle, 48, h + 74)
      x.fillStyle = '#f4c21b'
      x.font = '700 60px Unbounded, sans-serif'
      x.fillText(`${formatMnt(price.low)} – ${formatMnt(price.high)} ₮`, 48, h + 150)
      x.fillStyle = 'rgba(255,255,255,.55)'
      x.font = '500 26px "Golos Text", sans-serif'
      x.textAlign = 'right'
      x.fillText('mujaan.vercel.app', w - 48, h + 150)
      const a = document.createElement('a')
      a.download = `mujaan-${type}.png`
      a.href = c.toDataURL('image/png')
      a.click()
      setToast('Зураг татагдлаа')
    }
    img.src = src.toDataURL('image/png')
  }

  const canOpen = type === 'wardrobe' || type === 'hallway'
  const titles = [...steps.map((s) => s.title), 'Үнэ']

  return (
    <Shell
      scene={
        <Suspense fallback={<SceneLoading />}>
          <Scene type={type} cfg={cfg} open={open} glRef={glRef} />
        </Suspense>
      }
      sceneTools={
        <>
          {canOpen && (
            <SceneButton onClick={() => setOpen((o) => !o)} active={open}>
              {open ? 'Хаалгыг хаах' : 'Дотор нь харах'}
            </SceneButton>
          )}
          <SceneButton onClick={download}>Зураг татах</SceneButton>
        </>
      }
      panel={
        <div ref={panelRef} className="scroll-mt-[46dvh] px-4 pb-44 pt-5 sm:px-6 lg:scroll-mt-0 lg:pb-40">
          <h1 className="mb-4 font-display text-[1.55rem] font-bold leading-tight">Юу хийлгэх вэ?</h1>
          <TypePicker types={TYPES} value={type} onChange={pickType} />
          <StepNav titles={titles} current={Math.min(step, steps.length)} onPick={goStep} />
          <div key={`${type}-${step}`} className="mt-6 animate-[settle_.25s_ease] space-y-7">
            {atSummary ? (
              <Summary price={price} title={priceTitle} onShare={share} onDownload={download} />
            ) : (
              steps[step].body
            )}
          </div>
          <StepButtons
            step={step}
            last={step === steps.length - 1}
            atSummary={atSummary}
            onBack={() => goStep(step - 1)}
            onNext={() => goStep(step + 1)}
          />
        </div>
      }
      priceBar={<PriceBar price={price} title={priceTitle} onClick={() => goStep(steps.length)} />}
      toast={toast}
    />
  )
}
