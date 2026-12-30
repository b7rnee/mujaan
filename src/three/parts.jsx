import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { RectAreaLightUniformsLib } from 'three/examples/jsm/lights/RectAreaLightUniformsLib.js'
import { colorOf } from '../options.js'

export const T = 0.018 // хавтангийн зузаан (м)
export const HANDLE = '#2a2a2b'
export const MIRROR = { c: '#dfe7ea', r: 0.04, m: 1 }
export const INSIDE = { c: '#efe9df', r: 0.75 }

// Модон өнгөнд зориулсан судал: canvas дээр зурж, өнгө бүрт нэг удаа үүсгэнэ
const woodCache = new Map()
function woodTexture(hex) {
  if (woodCache.has(hex)) return woodCache.get(hex)
  const c = document.createElement('canvas')
  c.width = 256
  c.height = 1024
  const g = c.getContext('2d')
  const base = new THREE.Color(hex)
  g.fillStyle = `#${base.getHexString()}`
  g.fillRect(0, 0, c.width, c.height)
  let seed = parseInt(hex.slice(1), 16)
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647)
  for (let i = 0; i < 90; i++) {
    const x = rnd() * c.width
    const dark = rnd() < 0.7
    const col = base.clone().offsetHSL(0, 0.02, dark ? -0.04 - rnd() * 0.08 : 0.03 + rnd() * 0.04)
    g.strokeStyle = `#${col.getHexString()}`
    g.globalAlpha = 0.35 + rnd() * 0.45
    g.lineWidth = 0.6 + rnd() * 2.4
    g.beginPath()
    const amp = 2 + rnd() * 6
    const freq = 0.004 + rnd() * 0.01
    const ph = rnd() * 10
    for (let y = 0; y <= c.height; y += 16) g.lineTo(x + Math.sin(y * freq + ph) * amp, y)
    g.stroke()
  }
  g.globalAlpha = 1
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 4
  woodCache.set(hex, tex)
  return tex
}

// Өнгөний id → материалын тохиргоо { c, r, map }
export function lookOf(colorId, rough) {
  const col = colorOf(colorId)
  return col.wood ? { c: '#ffffff', r: Math.max(rough, 0.55), map: woodTexture(col.hex) } : { c: col.hex, r: rough }
}
export function lookOfHex(hex, rough, wood) {
  return wood ? { c: '#ffffff', r: rough, map: woodTexture(hex) } : { c: hex, r: rough }
}

export function Box({ p, s, look, c, r = 0.55, m = 0, e, ei = 0, opacity, cast = true, ...rest }) {
  const mat = look ?? { c, r, m }
  return (
    <mesh position={p} castShadow={cast} receiveShadow {...rest}>
      <boxGeometry args={s} />
      {/* map нэмэгдэх/хасагдахад three.js shader-ээ дахин хөрвүүлэхгүй тул материалыг шинээр үүсгэнэ */}
      <meshStandardMaterial
        key={mat.map ? mat.map.uuid : 'plain'}
        color={mat.c}
        map={mat.map ?? null}
        roughness={mat.r ?? r}
        metalness={mat.m ?? m}
        emissive={e ?? '#000000'}
        emissiveIntensity={ei}
        transparent={opacity != null}
        opacity={opacity ?? 1}
      />
    </mesh>
  )
}

RectAreaLightUniformsLib.init()

// LED тууз: тод гэрэлтдэг шугам + доош тусдаг дулаан шар гэрэл (тавцан, хормогч дээр толбо үүсгэнэ).
// Локал координатад: x = 0..len, гэрэл y түвшинд, z гүнд байрлана.
// glow: { wallZ, drop } өгвөл ар хана дээр гэрлээс доош бүдгэрдэг шар толбо зурна (хормогч гэрэлтэж харагдана)
export function LedStrip({ len, y, z, intensity = 14, glow }) {
  const w = Math.max(0.05, len - 0.04)
  return (
    <group>
      <mesh position={[len / 2, y, z]}>
        <boxGeometry args={[w, 0.012, 0.03]} />
        <meshBasicMaterial color="#ffd27a" toneMapped={false} />
      </mesh>
      <rectAreaLight position={[len / 2, y - 0.012, z]} rotation={[-Math.PI / 2, 0, 0]} width={w} height={0.14} intensity={intensity} color="#ffa23a" />
      {glow && (
        <mesh position={[len / 2, y - glow.drop / 2, glow.wallZ]}>
          <planeGeometry args={[w, glow.drop]} />
          <meshBasicMaterial map={glowTexture()} color="#ffb13d" transparent opacity={0.85} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
        </mesh>
      )}
    </group>
  )
}

// Дээрээс доош бүдгэрдэг градиент (нэг удаа үүсгэнэ)
let glowTex
function glowTexture() {
  if (glowTex) return glowTex
  const c = document.createElement('canvas')
  c.width = 4
  c.height = 128
  const g = c.getContext('2d')
  const grad = g.createLinearGradient(0, 0, 0, 128)
  grad.addColorStop(0, 'rgba(255,255,255,0.75)')
  grad.addColorStop(0.35, 'rgba(255,255,255,0.32)')
  grad.addColorStop(1, 'rgba(255,255,255,0)')
  g.fillStyle = grad
  g.fillRect(0, 0, 4, 128)
  glowTex = new THREE.CanvasTexture(c)
  return glowTex
}

// Бариул: босоо эсвэл хэвтээ нарийн металл
export function Handle({ p, vertical = false, len = 0.16 }) {
  return <Box p={p} s={vertical ? [0.012, len, 0.02] : [len, 0.012, 0.02]} c={HANDLE} r={0.3} m={0.8} />
}

// Хаалганы нүүр: x0..x0+w, y0..y0+h, урд тал нь z дээр
export function Front({ x0, y0, w, h, z, look, handle, mirror = false }) {
  const g = 0.003
  const cx = x0 + w / 2
  const cy = y0 + h / 2
  const hl = Math.min(0.18, h * 0.5)
  return (
    <group>
      <Box p={[cx, cy, z - T / 2]} s={[w - g * 2, h - g * 2, T]} look={mirror ? MIRROR : look} />
      {handle === 'left' && <Handle vertical len={hl} p={[x0 + 0.04, cy, z + 0.012]} />}
      {handle === 'right' && <Handle vertical len={hl} p={[x0 + w - 0.04, cy, z + 0.012]} />}
      {handle === 'top' && <Handle len={Math.min(0.2, w * 0.5)} p={[cx, y0 + h - 0.04, z + 0.012]} />}
      {handle === 'bottom' && <Handle len={Math.min(0.2, w * 0.5)} p={[cx, y0 + 0.04, z + 0.012]} />}
    </group>
  )
}

// Нугастай хаалга: «дотор нь харах» үед зөөлөн онгойно
export function HingedDoor({ x0, y0, w, h, z, look, side = 'left', open, mirror }) {
  const ref = useRef()
  const target = open ? (side === 'left' ? -1.75 : 1.75) : 0
  useFrame((_, dt) => {
    if (!ref.current) return
    const r = ref.current.rotation
    r.y += (target - r.y) * Math.min(1, dt * 6)
  })
  return (
    <group ref={ref} position={[side === 'left' ? x0 : x0 + w, 0, z]}>
      <Front x0={side === 'left' ? 0 : -w} y0={y0} w={w} h={h} z={0} look={look} mirror={mirror} handle={side === 'left' ? 'right' : 'left'} />
    </group>
  )
}

// Өлгөөтэй хувцас: шкафын дотор амьд харагдуулна
const CLOTHES = ['#8a9bb0', '#d9c7a7', '#5d6b5a', '#b56a4f', '#efe9df', '#3e4652']
export function Clothes({ x0, w, y, depth }) {
  const n = Math.max(2, Math.floor(w / 0.07))
  return (
    <group>
      {Array.from({ length: n }, (_, i) => {
        const len = 0.55 + ((i * 37) % 5) * 0.09
        return (
          <Box
            key={i}
            p={[x0 + 0.05 + i * ((w - 0.1) / Math.max(1, n - 1)), y - len / 2 - 0.03, depth / 2]}
            s={[0.025, len, depth * 0.72]}
            c={CLOTHES[i % CLOTHES.length]}
            r={0.9}
          />
        )
      })}
    </group>
  )
}
