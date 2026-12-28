import { Box, Front, Handle, T } from './parts.jsx'
import { byId, FACADES, FACADE_COLORS, COUNTERTOPS, COUNTER_COLORS } from '../options.js'

const D = 0.6 // доод шүүгээний гүн
const PL = 0.1 // хөлийн өндөр
const LOW = 0.86 // тавцангийн доод түвшин
const UP_Y = 1.45 // дээд шүүгээний доод ирмэг
const UP_D = 0.35
const FRIDGE = 0.6
const MOD = 0.6

const BACKSPLASH = {
  ldsp: { c: null, r: 0.5 },
  tile: { c: '#f1ede6', r: 0.25 },
  glass: { c: '#dfe8ea', r: 0.05, m: 0.2 },
}

// Хананы дагуух шүүгээнүүдийн байрлал. Локал координатад урт нь +x, урд тал нь +z.
export function kitchenLayout(cfg) {
  const A = cfg.A / 100
  const B = cfg.B / 100
  const C = cfg.C / 100
  const runs = [{ key: 'A', pos: [0, 0, 0], rot: 0, len: A, upPos: [0, 0, 0], upLen: A, bs: [0, A] }]
  if (cfg.shape !== 'I') {
    runs.push({ key: 'B', pos: [0, 0, B], rot: Math.PI / 2, len: B - D, upPos: [0, 0, B], upLen: B - UP_D, bs: [0, B] })
  }
  if (cfg.shape === 'U') {
    runs.push({ key: 'C', pos: [A, 0, D], rot: -Math.PI / 2, len: C - D, upPos: [A, 0, UP_D], upLen: C - UP_D, bs: [-D, C - D] })
  }
  const fridgeRun = cfg.fridge ? (cfg.shape === 'U' ? 'C' : 'A') : null
  const islandLen = Math.min(cfg.islandLen / 100, Math.max(1, A - 0.6))
  const islandZ = D + 1.05 + 0.45
  const depth = Math.max(cfg.shape !== 'I' ? B : D, cfg.shape === 'U' ? C : 0, cfg.island ? islandZ + 0.45 : 0)
  return { A, B, C, runs, fridgeRun, islandLen, islandZ, width: A, depth }
}

function moduleTypes(n, runKey, shape) {
  const t = Array(n).fill('door')
  const blocked = new Set()
  if (runKey === 'A' && shape !== 'I') blocked.add(0)
  if (runKey === 'A' && shape === 'U') blocked.add(n - 1)
  blocked.forEach((i) => (t[i] = 'blank'))
  const free = [...Array(n).keys()].filter((i) => !blocked.has(i))
  if (runKey === 'A' && free.length) {
    const sink = free[Math.round((free.length - 1) * 0.3)]
    t[sink] = 'sink'
    const ovenIdx = free.filter((i) => i !== sink)
    if (ovenIdx.length) t[ovenIdx[Math.round((ovenIdx.length - 1) * 0.75)]] = 'oven'
    const firstDoor = free.find((i) => t[i] === 'door')
    if (firstDoor != null) t[firstDoor] = 'drawers'
  } else if (free.length) {
    t[free[free.length - 1]] = 'drawers'
  }
  return t
}

function LowerRun({ run, cfg, look }) {
  const hasFridge = run.key === cfg._fridgeRun
  const len = Math.max(0.3, run.len - (hasFridge ? FRIDGE : 0))
  const n = Math.max(1, Math.round(len / MOD))
  const w = len / n
  const types = moduleTypes(n, run.key, cfg.shape)
  const { fc, fr, cc, cr, ct } = look
  const h = LOW - PL
  const zf = D
  return (
    <group position={run.pos} rotation={[0, run.rot, 0]}>
      {/* хөл */}
      <Box p={[len / 2, PL / 2, D - 0.07]} s={[len, PL, 0.02]} c="#3b3b3b" r={0.8} />
      {/* корпус */}
      <Box p={[len / 2, PL + h / 2, (D - T) / 2]} s={[len, h, D - T]} c={fc} r={0.7} />
      {/* тавцан */}
      <Box p={[len / 2, LOW + ct / 2, D / 2 + 0.01]} s={[len + 0.01, ct, D + 0.02]} c={cc} r={cr} />
      {types.map((type, i) => {
        const x0 = i * w
        if (type === 'blank') return <Box key={i} p={[x0 + w / 2, PL + h / 2, zf - T / 2]} s={[w, h, T]} c={fc} r={fr} />
        if (type === 'drawers') {
          const dh = h / 3
          return (
            <group key={i}>
              {[0, 1, 2].map((k) => (
                <Front key={k} x0={x0} y0={PL + k * dh} w={w} h={dh} z={zf} color={fc} rough={fr} handle="top" />
              ))}
            </group>
          )
        }
        if (type === 'oven') {
          return (
            <group key={i}>
              <Front x0={x0} y0={PL + h - 0.16} w={w} h={0.16} z={zf} color={fc} rough={fr} handle="top" />
              <Box p={[x0 + w / 2, PL + (h - 0.16) / 2, zf - 0.008]} s={[w - 0.01, h - 0.17, 0.02]} c="#141516" r={0.08} m={0.3} />
              <Handle len={w * 0.7} p={[x0 + w / 2, PL + h - 0.24, zf + 0.02]} />
              {/* плитка */}
              <Box p={[x0 + w / 2, LOW + ct + 0.003, D / 2]} s={[Math.min(0.58, w - 0.02), 0.006, 0.5]} c="#0e0f10" r={0.05} m={0.2} />
              {[[-0.12, -0.1], [0.12, -0.1], [-0.12, 0.11], [0.12, 0.11]].map(([dx, dz], k) => (
                <mesh key={k} position={[x0 + w / 2 + dx, LOW + ct + 0.007, D / 2 + dz]}>
                  <cylinderGeometry args={[0.075, 0.075, 0.002, 32]} />
                  <meshStandardMaterial color="#2b2d30" roughness={0.3} />
                </mesh>
              ))}
            </group>
          )
        }
        const twoDoors = w > 0.7
        return (
          <group key={i}>
            {twoDoors ? (
              <>
                <Front x0={x0} y0={PL} w={w / 2} h={h} z={zf} color={fc} rough={fr} handle="right" />
                <Front x0={x0 + w / 2} y0={PL} w={w / 2} h={h} z={zf} color={fc} rough={fr} handle="left" />
              </>
            ) : (
              <Front x0={x0} y0={PL} w={w} h={h} z={zf} color={fc} rough={fr} handle={i % 2 ? 'left' : 'right'} />
            )}
            {type === 'sink' && (
              <group>
                <Box p={[x0 + w / 2, LOW + ct + 0.002, D / 2]} s={[Math.min(0.5, w - 0.08), 0.004, 0.42]} c="#9ea3a6" r={0.25} m={0.9} />
                <Box p={[x0 + w / 2, LOW + ct - 0.004, D / 2 + 0.02]} s={[Math.min(0.42, w - 0.14), 0.01, 0.34]} c="#55595c" r={0.3} m={0.9} />
                <mesh position={[x0 + w / 2, LOW + ct + 0.16, 0.12]} castShadow>
                  <cylinderGeometry args={[0.014, 0.018, 0.32, 16]} />
                  <meshStandardMaterial color="#c9ccce" roughness={0.15} metalness={1} />
                </mesh>
                <Box p={[x0 + w / 2, LOW + ct + 0.31, 0.2]} s={[0.025, 0.025, 0.17]} c="#c9ccce" r={0.15} m={1} />
              </group>
            )}
          </group>
        )
      })}
      {hasFridge && (
        <group>
          <Box p={[len + FRIDGE / 2, 0.93, D / 2]} s={[FRIDGE - 0.02, 1.86, D - 0.02]} c="#e6e7e6" r={0.25} m={0.4} />
          <Box p={[len + FRIDGE / 2, 1.25, D - 0.005]} s={[FRIDGE - 0.03, 0.004, 0.01]} c="#9a9c9c" r={0.4} />
          <Handle vertical len={0.35} p={[len + 0.06, 1.0, D + 0.01]} />
          <Handle vertical len={0.2} p={[len + 0.06, 1.45, D + 0.01]} />
        </group>
      )}
    </group>
  )
}

function UpperRun({ run, cfg, look }) {
  if (cfg.uppers === 'none') return null
  const hasFridge = run.key === cfg._fridgeRun
  const len = Math.max(0.3, run.upLen - (hasFridge ? FRIDGE : 0))
  const uh = cfg.uppers === 'tall' ? 0.9 : 0.72
  const n = Math.max(1, Math.round(len / MOD))
  const w = len / n
  const { fc, fr } = look
  return (
    <group position={run.upPos} rotation={[0, run.rot, 0]}>
      <Box p={[len / 2, UP_Y + uh / 2, (UP_D - T) / 2]} s={[len, uh, UP_D - T]} c={fc} r={0.7} />
      {[...Array(n)].map((_, i) => (
        <Front key={i} x0={i * w} y0={UP_Y} w={w} h={uh} z={UP_D} color={fc} rough={fr} handle="bottom" />
      ))}
      {cfg.extras.led && (
        <Box p={[len / 2, UP_Y - 0.006, UP_D - 0.05]} s={[len - 0.04, 0.008, 0.02]} c="#fff6dc" e="#ffe7a8" ei={2.2} cast={false} />
      )}
    </group>
  )
}

function Backsplash({ run, cfg, look }) {
  const spec = BACKSPLASH[cfg.backsplash]
  if (!spec) return null
  const top = cfg.uppers === 'none' ? LOW + 0.6 : UP_Y
  const h = top - (LOW + look.ct)
  let [from, to] = run.bs
  if (run.key === cfg._fridgeRun) to -= FRIDGE
  const len = to - from
  return (
    <group position={run.pos} rotation={[0, run.rot, 0]}>
      <Box
        p={[from + len / 2, LOW + look.ct + h / 2, 0.004]}
        s={[len, h, 0.008]}
        c={spec.c ?? look.cc}
        r={spec.r}
        m={spec.m ?? 0}
        cast={false}
      />
    </group>
  )
}

function Island({ layout, look, cfg }) {
  if (!cfg.island) return null
  const L = layout.islandLen
  const ID = 0.9
  const h = LOW - PL
  const n = Math.max(1, Math.round(L / MOD))
  const w = L / n
  const { fc, fr, cc, cr, ct } = look
  return (
    <group position={[layout.A / 2 - L / 2, 0, layout.islandZ - ID / 2]}>
      <Box p={[L / 2, PL / 2, ID / 2]} s={[L - 0.1, PL, ID - 0.1]} c="#3b3b3b" r={0.8} />
      <Box p={[L / 2, PL + h / 2, ID / 2]} s={[L, h, ID - 0.04]} c={fc} r={fr} />
      <Box p={[L / 2, LOW + ct / 2, ID / 2]} s={[L + 0.08, ct, ID + 0.06]} c={cc} r={cr} />
      {[...Array(n)].map((_, i) => (
        <Front key={i} x0={i * w} y0={PL} w={w} h={h} z={ID - 0.02 + T} color={fc} rough={fr} handle="top" />
      ))}
    </group>
  )
}

export function Kitchen3D({ cfg }) {
  const layout = kitchenLayout(cfg)
  const facade = byId(FACADES, cfg.facade)
  const ctop = byId(COUNTERTOPS, cfg.countertop)
  const look = {
    fc: byId(FACADE_COLORS, cfg.facadeColor).hex,
    fr: facade.rough,
    cc: byId(COUNTER_COLORS, cfg.counterColor).hex,
    cr: ctop.rough,
    ct: ctop.thick,
  }
  const c = { ...cfg, _fridgeRun: layout.fridgeRun }
  return (
    <group>
      {layout.runs.map((run) => (
        <group key={run.key}>
          <LowerRun run={run} cfg={c} look={look} />
          <UpperRun run={run} cfg={c} look={look} />
          <Backsplash run={run} cfg={c} look={look} />
        </group>
      ))}
      <Island layout={layout} look={look} cfg={cfg} />
    </group>
  )
}

export function kitchenScene(cfg) {
  const l = kitchenLayout(cfg)
  const labels = [{ pos: [l.A / 2, 2.45, 0.02], text: `${cfg.A} см`, tag: 'А' }]
  if (cfg.shape !== 'I') labels.push({ pos: [0.02, 2.45, l.B / 2], text: `${cfg.B} см`, tag: 'Б' })
  if (cfg.shape === 'U') labels.push({ pos: [l.A - 0.02, 2.45, l.C / 2], text: `${cfg.C} см`, tag: 'В' })
  if (cfg.island) labels.push({ pos: [l.A / 2, 1.08, l.islandZ], text: `${Math.round(l.islandLen * 100)} см`, tag: 'Арал' })
  return {
    minX: 0,
    maxX: l.A,
    maxZ: l.depth,
    height: 2.4,
    walls: { left: cfg.shape !== 'I', right: cfg.shape === 'U' },
    labels,
  }
}
