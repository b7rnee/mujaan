import { Box, Front, HingedDoor, Clothes, Handle, T, MIRROR } from './parts.jsx'
import { byId, FACADES, FACADE_COLORS } from '../options.js'

const PL = 0.08
const INSIDE = '#efe9df'

// Шкаф болон коридорын шүүгээ: x = 0..W, ар тал нь ханан дээр (z = 0)
export function Cabinet3D({ cfg, type, open }) {
  const W = cfg.W / 100
  const H = cfg.H / 100
  const D = cfg.D / 100
  const fc = byId(FACADE_COLORS, cfg.facadeColor).hex
  const fr = byId(FACADES, cfg.facade).rough
  const bench = type === 'hallway' && cfg.bench
  const sliding = cfg.doors === 'sliding'
  const benchW = bench ? Math.min(0.9, W * 0.45) : 0
  const bodyW = W - benchW
  const cols = Math.max(1, Math.round(bodyW / (sliding ? 0.8 : 0.5)))
  const cw = bodyW / cols
  const innerTop = H - T
  const drawerCols = Math.min(cols, cfg.drawers > 0 ? Math.ceil(cfg.drawers / 3) : 0)

  const interior = []
  let drawersLeft = cfg.drawers
  for (let i = 0; i < cols; i++) {
    const x0 = i * cw
    const kind = cw > 0.65 || i % 2 === 0 ? 'hang' : 'shelves'
    const hasDrawers = i >= cols - drawerCols && drawersLeft > 0
    const nDr = hasDrawers ? Math.min(3, drawersLeft) : 0
    drawersLeft -= nDr
    const drTop = PL + nDr * 0.2
    if (i > 0) interior.push(<Box key={`d${i}`} p={[x0, PL + (innerTop - PL) / 2, D / 2]} s={[T, innerTop - PL, D - 0.02]} c={INSIDE} r={0.7} />)
    // дээд тавиур
    interior.push(<Box key={`t${i}`} p={[x0 + cw / 2, H - 0.36, D / 2]} s={[cw - T, T, D - 0.03]} c={INSIDE} r={0.7} />)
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
        interior.push(
          <Box key={`s${i}-${s}`} p={[x0 + cw / 2, drTop + (span / (shelves + 1)) * s, D / 2]} s={[cw - T, T, D - 0.03]} c={INSIDE} r={0.7} />,
        )
      }
    }
    for (let k = 0; k < nDr; k++) {
      interior.push(
        <Front key={`dr${i}-${k}`} x0={x0 + 0.01} y0={PL + k * 0.2} w={cw - 0.02} h={0.2} z={D - 0.03} color={fc} rough={fr} handle="top" />,
      )
    }
  }

  // Хаалганууд
  const doors = []
  if (cfg.doors === 'hinged') {
    for (let i = 0; i < cols; i++) {
      const x0 = i * cw
      const side = i % 2 === 0 ? 'left' : 'right'
      const mirror = cfg.mirror && i === Math.floor(cols / 2)
      doors.push(
        <HingedDoor key={i} x0={x0} y0={PL} w={cw} h={H - PL} z={D + T} color={fc} rough={fr} side={side} open={open} mirror={mirror} />,
      )
    }
  } else if (sliding) {
    const n = Math.max(2, Math.round(bodyW / 1))
    const pw = bodyW / n + 0.03
    for (let i = 0; i < n; i++) {
      const front = i % 2 === 1
      const x0 = Math.max(0, Math.min(bodyW - pw, i * (bodyW / n) - 0.015))
      const mirror = cfg.mirror && front
      // «дотор нь харах»: хаалгыг бараг тунгалаг болгоно
      doors.push(
        <group key={i}>
          <Box
            p={[x0 + pw / 2, PL + (H - PL) / 2, D + (front ? 0.045 : 0.02)]}
            s={[pw, H - PL - 0.01, T]}
            c={mirror ? MIRROR.color : fc}
            r={mirror ? MIRROR.rough : fr}
            m={mirror ? MIRROR.metal : 0}
            opacity={open ? 0.12 : undefined}
          />
          {!open && <Box p={[x0 + (front ? 0.01 : pw - 0.01), PL + (H - PL) / 2, D + (front ? 0.056 : 0.031)]} s={[0.012, H - PL - 0.02, 0.006]} c="#8d9093" r={0.3} m={0.9} />}
        </group>,
      )
    }
    // дээд ба доод зам
    doors.push(<Box key="rail-top" p={[bodyW / 2, H - 0.01, D + 0.035]} s={[bodyW, 0.02, 0.07]} c="#9a9da0" r={0.3} m={0.8} />)
  }

  return (
    <group>
      {/* корпус */}
      <Box p={[bodyW / 2, H / 2, 0.004]} s={[bodyW, H, 0.008]} c={INSIDE} r={0.8} />
      <Box p={[T / 2, H / 2, D / 2]} s={[T, H, D]} c={fc} r={fr} />
      <Box p={[bodyW - T / 2, H / 2, D / 2]} s={[T, H, D]} c={fc} r={fr} />
      <Box p={[bodyW / 2, H - T / 2, D / 2]} s={[bodyW, T, D]} c={fc} r={fr} />
      <Box p={[bodyW / 2, PL / 2, D / 2 - 0.02]} s={[bodyW - 0.02, PL, D - 0.04]} c="#3b3b3b" r={0.8} />
      <Box p={[bodyW / 2, PL + T / 2, D / 2]} s={[bodyW, T, D]} c={INSIDE} r={0.7} />
      {interior}
      {doors}
      {cfg.led && <Box p={[bodyW / 2, H - T - 0.006, D - 0.06]} s={[bodyW - 0.06, 0.008, 0.015]} c="#fff6dc" e="#ffe7a8" ei={2.4} cast={false} />}
      {bench && <Bench x0={bodyW} w={benchW} H={H} D={D} fc={fc} fr={fr} mirror={cfg.mirror} />}
    </group>
  )
}

// Коридор: суудал, дэгээ, толь
function Bench({ x0, w, H, D, fc, fr, mirror }) {
  const seatH = 0.46
  return (
    <group position={[x0, 0, 0]}>
      <Box p={[w / 2, H / 2, 0.006]} s={[w, H, 0.012]} c={fc} r={fr} />
      <Box p={[w - T / 2, H / 2, D / 2]} s={[T, H, D]} c={fc} r={fr} />
      <Box p={[w / 2, H - T / 2, D / 2]} s={[w, T, D]} c={fc} r={fr} />
      {/* гутлын тавиур */}
      <Box p={[w / 2, 0.06, D / 2]} s={[w - T, T, D - 0.02]} c={fc} r={fr} />
      <Box p={[w / 2, 0.22, D / 2]} s={[w - T, T, D - 0.02]} c={fc} r={fr} />
      <Box p={[w * 0.3, 0.1, D / 2]} s={[0.1, 0.07, 0.24]} c="#3a3330" r={0.6} />
      <Box p={[w * 0.6, 0.1, D / 2]} s={[0.1, 0.07, 0.24]} c="#8a6a50" r={0.6} />
      {/* суудал */}
      <Box p={[w / 2, seatH - 0.03, D / 2]} s={[w - T, 0.04, D]} c={fc} r={fr} />
      <Box p={[w / 2, seatH + 0.025, D / 2]} s={[w - 0.05, 0.06, D - 0.04]} c="#c9b79c" r={0.95} />
      {/* дэгээ */}
      {[0.2, 0.4, 0.6, 0.8].filter((f) => f * w < w - 0.08).map((f) => (
        <Handle key={f} p={[w * f, 1.7, 0.04]} len={0.06} vertical />
      ))}
      {mirror && <Box p={[w / 2, 1.25, 0.016]} s={[w * 0.6, 0.6, 0.008]} c={MIRROR.color} r={MIRROR.rough} m={MIRROR.metal} />}
    </group>
  )
}

export function cabinetScene(cfg) {
  const W = cfg.W / 100
  const H = cfg.H / 100
  return {
    minX: 0,
    maxX: W,
    maxZ: cfg.D / 100,
    height: H,
    walls: { left: false, right: false },
    labels: [
      { pos: [W / 2, H + 0.12, cfg.D / 100], text: `${cfg.W} см`, tag: 'Өргөн' },
      { pos: [W + 0.15, H / 2, cfg.D / 100], text: `${cfg.H} см`, tag: 'Өндөр' },
    ],
  }
}
