import { Box, Front, HingedDoor, Clothes, Handle, LedStrip, T, MIRROR, INSIDE, lookOf } from './parts.jsx'
import { boardOf } from '../options.js'
import { closetLayout, PL } from '../layout/cabinet.js'

const PLINTH = { c: '#3b3b3b', r: 0.8 }

// Шкаф болон коридорын шүүгээ: x = 0..W, ар тал нь ханан дээр (z = 0)
export function Cabinet3D({ cfg, type, open }) {
  const l = closetLayout(cfg, type)
  const { H, D, bodyW, cols, cw } = l
  const look = lookOf(cfg.facadeColor, boardOf(cfg.facade).rough)
  const sliding = cfg.doors === 'sliding'
  const innerTop = H - T
  const drawerCols = Math.min(cols, cfg.drawers > 0 ? Math.ceil(cfg.drawers / 3) : 0)

  const interior = []
  let drawersLeft = cfg.drawers
  for (let i = 0; i < cols; i++) {
    const x0 = i * cw
    const kind = cw > 0.65 || i % 2 === 0 ? 'hang' : 'shelves'
    const nDr = i >= cols - drawerCols && drawersLeft > 0 ? Math.min(3, drawersLeft) : 0
    drawersLeft -= nDr
    const drTop = PL + nDr * 0.2
    if (i > 0) interior.push(<Box key={`d${i}`} p={[x0, PL + (innerTop - PL) / 2, D / 2]} s={[T, innerTop - PL, D - 0.02]} look={INSIDE} />)
    interior.push(<Box key={`t${i}`} p={[x0 + cw / 2, H - 0.36, D / 2]} s={[cw - T, T, D - 0.03]} look={INSIDE} />)
    if (kind === 'hang' && H > 2) {
      interior.push(
        <mesh key={`r${i}`} position={[x0 + cw / 2, H - 0.42, D / 2]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.012, 0.012, cw - 0.04, 12]} />
          <meshStandardMaterial color="#b9bcbe" metalness={1} roughness={0.25} />
        </mesh>,
      )
      if (D >= 0.45) interior.push(<Clothes key={`c${i}`} x0={x0} w={cw} y={H - 0.42} depth={D} />)
    } else {
      const span = H - 0.36 - drTop
      const shelves = Math.max(1, Math.floor(span / 0.36))
      for (let s = 1; s <= shelves; s++) {
        interior.push(<Box key={`s${i}-${s}`} p={[x0 + cw / 2, drTop + (span / (shelves + 1)) * s, D / 2]} s={[cw - T, T, D - 0.03]} look={INSIDE} />)
      }
    }
    for (let k = 0; k < nDr; k++) {
      interior.push(<Front key={`dr${i}-${k}`} x0={x0 + 0.01} y0={PL + k * 0.2} w={cw - 0.02} h={0.2} z={D - 0.03} look={look} handle="top" />)
    }
  }

  const doors = []
  if (cfg.doors === 'hinged') {
    for (let i = 0; i < cols; i++) {
      const mirror = cfg.mirror && !l.bench && i === Math.floor(cols / 2)
      doors.push(
        <HingedDoor key={i} x0={i * cw} y0={PL} w={cw} h={H - PL} z={D + T} look={look} side={i % 2 === 0 ? 'left' : 'right'} open={open} mirror={mirror} />,
      )
    }
  } else if (sliding) {
    const n = l.panels
    const pw = bodyW / n + 0.03
    for (let i = 0; i < n; i++) {
      const front = i % 2 === 1
      const x0 = Math.max(0, Math.min(bodyW - pw, i * (bodyW / n) - 0.015))
      const mirror = cfg.mirror && front
      doors.push(
        <group key={i}>
          <Box
            p={[x0 + pw / 2, PL + (H - PL) / 2, D + (front ? 0.045 : 0.02)]}
            s={[pw, H - PL - 0.01, T]}
            look={mirror ? MIRROR : look}
            opacity={open ? 0.12 : undefined}
          />
          {!open && (
            <Box p={[x0 + (front ? 0.01 : pw - 0.01), PL + (H - PL) / 2, D + (front ? 0.056 : 0.031)]} s={[0.012, H - PL - 0.02, 0.006]} c="#8d9093" r={0.3} m={0.9} />
          )}
        </group>,
      )
    }
    doors.push(<Box key="rail" p={[bodyW / 2, H - 0.01, D + 0.035]} s={[bodyW, 0.02, 0.07]} c="#9a9da0" r={0.3} m={0.8} />)
  }

  return (
    <group>
      <Box p={[bodyW / 2, H / 2, 0.004]} s={[bodyW, H, 0.008]} look={INSIDE} />
      <Box p={[T / 2, H / 2, D / 2]} s={[T, H, D]} look={look} />
      <Box p={[bodyW - T / 2, H / 2, D / 2]} s={[T, H, D]} look={look} />
      <Box p={[bodyW / 2, H - T / 2, D / 2]} s={[bodyW, T, D]} look={look} />
      <Box p={[bodyW / 2, PL / 2, D / 2 - 0.02]} s={[bodyW - 0.02, PL, D - 0.04]} look={PLINTH} />
      <Box p={[bodyW / 2, PL + T / 2, D / 2]} s={[bodyW, T, D]} look={INSIDE} />
      {interior}
      {doors}
      {cfg.led && <LedStrip len={bodyW} y={H - T - 0.006} z={D - 0.06} intensity={3} />}
      {l.bench && <Bench x0={bodyW} w={l.benchW} H={H} D={D} look={look} mirror={cfg.mirror} />}
    </group>
  )
}

// Коридор: суудал, гутлын тавиур, дэгээ, толь
function Bench({ x0, w, H, D, look, mirror }) {
  const seatH = 0.46
  return (
    <group position={[x0, 0, 0]}>
      <Box p={[w / 2, H / 2, 0.006]} s={[w, H, 0.012]} look={look} />
      <Box p={[w - T / 2, H / 2, D / 2]} s={[T, H, D]} look={look} />
      <Box p={[w / 2, H - T / 2, D / 2]} s={[w, T, D]} look={look} />
      <Box p={[w / 2, 0.06, D / 2]} s={[w - T, T, D - 0.02]} look={look} />
      <Box p={[w / 2, 0.22, D / 2]} s={[w - T, T, D - 0.02]} look={look} />
      <Box p={[w * 0.3, 0.1, D / 2]} s={[0.1, 0.07, 0.24]} c="#3a3330" r={0.6} />
      <Box p={[w * 0.6, 0.1, D / 2]} s={[0.1, 0.07, 0.24]} c="#8a6a50" r={0.6} />
      <Box p={[w / 2, seatH - 0.03, D / 2]} s={[w - T, 0.04, D]} look={look} />
      <Box p={[w / 2, seatH + 0.025, D / 2]} s={[w - 0.05, 0.06, D - 0.04]} c="#c9b79c" r={0.95} />
      {[0.2, 0.4, 0.6, 0.8]
        .filter((f) => f * w < w - 0.08)
        .map((f) => (
          <Handle key={f} p={[w * f, 1.7, 0.04]} len={0.06} vertical />
        ))}
      {mirror && <Box p={[w / 2, 1.25, 0.016]} s={[w * 0.6, 0.6, 0.008]} look={MIRROR} />}
    </group>
  )
}

export function cabinetScene(cfg) {
  const W = cfg.W / 100
  const H = cfg.H / 100
  const D = cfg.D / 100
  // Хэмжээсийн шугам гадна талд: өргөн нь дээгүүр, өндөр нь баруун талаар
  return {
    minX: 0,
    maxX: W + 0.2,
    maxZ: D,
    height: H + 0.25,
    dims: [
      { tag: 'Өргөн', text: `${cfg.W} см`, from: [0, H + 0.14, D], to: [W, H + 0.14, D], tick: [0, 0.07, 0] },
      { tag: 'Өндөр', text: `${cfg.H} см`, from: [W + 0.14, 0, D], to: [W + 0.14, H, D], tick: [0.07, 0, 0] },
    ],
  }
}
