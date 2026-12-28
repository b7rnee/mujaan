import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'

export const T = 0.018 // хавтангийн зузаан (м)
export const HANDLE = '#2a2a2b'
export const MIRROR = { color: '#dfe7ea', rough: 0.04, metal: 1 }

export function Box({ p, s, c, r = 0.55, m = 0, e, ei = 0, opacity, cast = true, ...rest }) {
  return (
    <mesh position={p} castShadow={cast} receiveShadow {...rest}>
      <boxGeometry args={s} />
      <meshStandardMaterial
        color={c}
        roughness={r}
        metalness={m}
        emissive={e ?? '#000000'}
        emissiveIntensity={ei}
        transparent={opacity != null}
        opacity={opacity ?? 1}
      />
    </mesh>
  )
}

// Татуурга: босоо эсвэл хэвтээ нарийн металл
export function Handle({ p, vertical = false, len = 0.16 }) {
  return <Box p={p} s={vertical ? [0.012, len, 0.02] : [len, 0.012, 0.02]} c={HANDLE} r={0.3} m={0.8} />
}

// Хаалганы нүүр: x0..x0+w, y0..y0+h, урд тал нь z дээр
export function Front({ x0, y0, w, h, z, color, rough, handle, mirror = false }) {
  const g = 0.003
  const mat = mirror ? MIRROR : { color, rough, metal: 0 }
  const cx = x0 + w / 2
  const cy = y0 + h / 2
  const hl = Math.min(0.18, h * 0.5)
  return (
    <group>
      <Box p={[cx, cy, z - T / 2]} s={[w - g * 2, h - g * 2, T]} c={mat.color} r={mat.rough} m={mat.metal} />
      {handle === 'left' && <Handle vertical len={hl} p={[x0 + 0.04, cy, z + 0.012]} />}
      {handle === 'right' && <Handle vertical len={hl} p={[x0 + w - 0.04, cy, z + 0.012]} />}
      {handle === 'top' && <Handle len={Math.min(0.2, w * 0.5)} p={[cx, y0 + h - 0.04, z + 0.012]} />}
      {handle === 'bottom' && <Handle len={Math.min(0.2, w * 0.5)} p={[cx, y0 + 0.04, z + 0.012]} />}
    </group>
  )
}

// Нугастай хаалга: «дотор нь харах» үед зөөлөн онгойно
export function HingedDoor({ x0, y0, w, h, z, color, rough, side = 'left', open, mirror }) {
  const ref = useRef()
  const target = open ? (side === 'left' ? -1.75 : 1.75) : 0
  useFrame((_, dt) => {
    if (!ref.current) return
    const r = ref.current.rotation
    r.y += (target - r.y) * Math.min(1, dt * 6)
  })
  const pivotX = side === 'left' ? x0 : x0 + w
  return (
    <group ref={ref} position={[pivotX, 0, z]}>
      <Front
        x0={side === 'left' ? 0 : -w}
        y0={y0}
        w={w}
        h={h}
        z={0}
        color={color}
        rough={rough}
        mirror={mirror}
        handle={side === 'left' ? 'right' : 'left'}
      />
    </group>
  )
}

// Өлгөөтэй хувцас: шкафын дотор амьд харагдуулна
const CLOTHES = ['#8a9bb0', '#d9c7a7', '#5d6b5a', '#b56a4f', '#efe9df', '#3e4652']
export function Clothes({ x0, w, y, depth }) {
  const n = Math.max(2, Math.floor(w / 0.07))
  const items = []
  for (let i = 0; i < n; i++) {
    const len = 0.55 + ((i * 37) % 5) * 0.09
    items.push(
      <Box
        key={i}
        p={[x0 + 0.05 + i * ((w - 0.1) / Math.max(1, n - 1)), y - len / 2 - 0.03, depth / 2]}
        s={[0.025, len, depth * 0.72]}
        c={CLOTHES[i % CLOTHES.length]}
        r={0.9}
      />,
    )
  }
  return <group>{items}</group>
}
