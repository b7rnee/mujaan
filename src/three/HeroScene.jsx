import { useEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import * as THREE from 'three'
import { Studio, Room } from './Scene.jsx'
import { TouchRotate } from './TouchRotate.jsx'
import { Kitchen3D, kitchenScene } from './Kitchen3D.jsx'
import { kitchenLayout, D, PL, BODY, LOW, UP_Y, UP_D } from '../layout/kitchen.js'
import { boardOf, byId, colorOf, COUNTERTOPS, COUNTER_COLORS } from '../options.js'

const SWAY = 0.4 // хүн хөндөхгүй үед зүүн, баруун тийш аажуухан эргэлдэх өнцөг (рад)
const IDLE_SECONDS = 2.5

// Хавтан бүр 3D дээр хаана байгааг заасан шошго: дээд хаалга, тавцан, доод хаалга
function calloutsFor(cfg) {
  const l = kitchenLayout(cfg)
  const ct = byId(COUNTERTOPS, cfg.countertop)
  return [
    {
      id: 'upper', side: 'left', caption: 'Дээд хаалга',
      text: `${boardOf(cfg.upperFacade).label} · ${colorOf(cfg.upperColor).label}`,
      pos: [l.A * 0.69, UP_Y + l.upperH * 0.55, UP_D + 0.01],
    },
    {
      // Зүүн хананы тавцан (Б хана: дэлхийн x = гүн, z = хананы дагуу)
      id: 'top', side: 'right', caption: 'Тавцан, хормогч',
      text: `${ct.label} · ${byId(COUNTER_COLORS, cfg.counterColor).label}`,
      pos: [D * 0.55, LOW + ct.thick, l.B * 0.5],
    },
    {
      id: 'lower', side: 'left', caption: 'Доод хаалга',
      text: `${boardOf(cfg.facade).label} · ${colorOf(cfg.facadeColor).label}`,
      pos: [l.A * 0.88, PL + BODY * 0.45, D + 0.01],
    },
  ]
}

// Камер: загварыг бүтэн багтаана. Хүн хөндөхгүй бол аажуухан зүүн, баруун тийш эргэлдэнэ.
function HeroCamera({ info }) {
  const { camera, controls, size } = useThree()
  const idle = useRef(IDLE_SECONDS)
  const dir = useRef(1)
  const base = useRef(0)

  useEffect(() => {
    const cx = (info.minX + info.maxX) / 2
    const w = info.maxX - info.minX
    const tanHalf = Math.tan((38 / 2) * (Math.PI / 180))
    const aspect = size.width / size.height
    const fitH = info.height / 2 / tanHalf
    const fitW = (Math.max(w, info.maxZ) * 1.05) / 2 / (tanHalf * aspect)
    const dist = Math.max(fitH, fitW) * 1.08 + info.maxZ * 0.3
    const target = new THREE.Vector3(cx, info.height * 0.47, info.maxZ * 0.45)
    camera.position.set(cx + dist * 0.36, info.height * 0.5 + dist * 0.24, target.z + dist)
    base.current = Math.atan2(0.36, 1)
    if (controls) {
      controls.target.copy(target)
      controls.update()
    }
  }, [info, size.width, size.height, camera, controls])

  useEffect(() => {
    if (!controls) return
    const touch = () => (idle.current = -1)
    const release = () => (idle.current = 0)
    controls.addEventListener('start', touch)
    controls.addEventListener('end', release)
    return () => {
      controls.removeEventListener('start', touch)
      controls.removeEventListener('end', release)
    }
  }, [controls])

  useFrame((_, dt) => {
    if (!controls || idle.current < 0) return
    idle.current += dt
    if (idle.current < IDLE_SECONDS) return
    const az = controls.getAzimuthalAngle()
    if (az > base.current + SWAY) dir.current = -1
    if (az < base.current - SWAY) dir.current = 1
    controls.setAzimuthalAngle(az + dir.current * 0.1 * Math.min(dt, 0.05))
    controls.update()
  })
  return null
}

function CalloutProjector({ callouts, refs }) {
  const v = useMemo(() => new THREE.Vector3(), [])
  useFrame(({ camera, size }) => {
    callouts.forEach((c, i) => {
      const el = refs.current[i]
      if (!el) return
      v.set(c.pos[0], c.pos[1], c.pos[2]).project(camera)
      el.style.transform = `translate(${((v.x + 1) / 2) * size.width}px, ${((1 - v.y) / 2) * size.height}px)`
      el.style.opacity = v.z > 1 ? '0' : '1'
    })
  })
  return null
}

// Нүүр хуудасны 3D: МДФ, ДСП, чулууг хослуулсан жишээ гал тогоо + материал заасан шошго
export default function HeroScene({ cfg }) {
  const info = useMemo(() => kitchenScene(cfg), [cfg])
  const callouts = useMemo(() => calloutsFor(cfg), [cfg])
  const refs = useRef([])
  const cx = (info.minX + info.maxX) / 2
  return (
    <div className="scene-touch relative h-full w-full select-none [-webkit-touch-callout:none]" onContextMenu={(e) => e.preventDefault()}>
      <Canvas
        shadows
        dpr={[1, 2]}
        camera={{ position: [cx + 3, 2.6, 6], fov: 38, near: 0.05, far: 60 }}
        gl={{ antialias: true }}
        onCreated={({ gl }) => {
          gl.toneMapping = THREE.NeutralToneMapping
        }}
      >
        <Studio cx={cx} />
        <Room info={info} />
        <Kitchen3D cfg={cfg} />
        <OrbitControls
          makeDefault
          enablePan={false}
          enableZoom={false}
          enableDamping
          minPolarAngle={0.9}
          maxPolarAngle={1.35}
          minAzimuthAngle={-0.7}
          maxAzimuthAngle={1.1}
        />
        <TouchRotate />
        <HeroCamera info={info} />
        <CalloutProjector callouts={callouts} refs={refs} />
      </Canvas>
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        {callouts.map((c, i) => (
          <div key={c.id} ref={(el) => (refs.current[i] = el)} className="absolute left-0 top-0 opacity-0 transition-opacity duration-300">
            <span className="absolute -left-[7px] -top-[7px] size-3.5 rounded-full border-[3px] border-white bg-ink shadow-[0_0_0_1px_rgb(0_0_0/0.15)]" />
            <span
              className={`absolute top-0 flex -translate-y-1/2 items-center gap-1.5 whitespace-nowrap ${c.side === 'left' ? 'right-3 flex-row-reverse' : 'left-3'}`}
            >
              <span className="h-px w-4 bg-ink/60" />
              <span className="rounded-lg bg-white/95 px-2.5 py-1.5 leading-tight shadow-[0_6px_18px_-6px_rgb(0_0_0/0.35)] backdrop-blur">
                <span className="block text-[10px] font-medium text-dust">{c.caption}</span>
                <span className="block text-[12px] font-semibold text-ink">{c.text}</span>
              </span>
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}
