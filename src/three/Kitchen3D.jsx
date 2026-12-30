import { Box, Front, Handle, T, lookOf, lookOfHex } from './parts.jsx'
import { boardOf, byId, COUNTERTOPS, COUNTER_COLORS } from '../options.js'
import { kitchenLayout, D, PL, BODY, LOW, UP_Y, UP_D, SPECIAL } from '../layout/kitchen.js'

const BACKSPLASH = {
  ldsp: { r: 0.5 },
  tile: { c: '#f1ede6', r: 0.25 },
  glass: { c: '#dfe8ea', r: 0.05, m: 0.2 },
}
const PLINTH = { c: '#3b3b3b', r: 0.8 }

function Sink({ x0, w, ct }) {
  const cx = x0 + w / 2
  return (
    <group>
      <Box p={[cx, LOW + ct + 0.002, D / 2]} s={[0.5, 0.004, 0.44]} c="#9ea3a6" r={0.25} m={0.9} />
      <Box p={[cx, LOW + ct - 0.004, D / 2 + 0.02]} s={[0.42, 0.01, 0.36]} c="#55595c" r={0.3} m={0.9} />
      <mesh position={[cx, LOW + ct + 0.16, 0.11]} castShadow>
        <cylinderGeometry args={[0.014, 0.018, 0.32, 16]} />
        <meshStandardMaterial color="#c9ccce" roughness={0.15} metalness={1} />
      </mesh>
      <Box p={[cx, LOW + ct + 0.31, 0.19]} s={[0.025, 0.025, 0.17]} c="#c9ccce" r={0.15} m={1} />
    </group>
  )
}

function Oven({ x0, w, ct, look }) {
  const cx = x0 + w / 2
  return (
    <group>
      <Front x0={x0} y0={PL + BODY - 0.16} w={w} h={0.16} z={D} look={look} handle="top" />
      <Box p={[cx, PL + (BODY - 0.16) / 2, D - 0.008]} s={[w - 0.01, BODY - 0.17, 0.02]} c="#141516" r={0.08} m={0.3} />
      <Handle len={w * 0.7} p={[cx, PL + BODY - 0.24, D + 0.02]} />
      <Box p={[cx, LOW + ct + 0.003, D / 2]} s={[0.58, 0.006, 0.5]} c="#0e0f10" r={0.05} m={0.2} />
      {[[-0.12, -0.1], [0.12, -0.1], [-0.12, 0.11], [0.12, 0.11]].map(([dx, dz]) => (
        <mesh key={`${dx}${dz}`} position={[cx + dx, LOW + ct + 0.007, D / 2 + dz]}>
          <cylinderGeometry args={[0.075, 0.075, 0.002, 32]} />
          <meshStandardMaterial color="#2b2d30" roughness={0.3} />
        </mesh>
      ))}
    </group>
  )
}

function LowerRun({ run, look, top }) {
  const len = run.cabLen
  if (len <= 0) return null
  return (
    <group position={run.pos} rotation={[0, run.rot, 0]}>
      <Box p={[len / 2, PL / 2, D - 0.07]} s={[len, PL, 0.02]} look={PLINTH} />
      <Box p={[len / 2, PL + BODY / 2, (D - T) / 2]} s={[len, BODY, D - T]} look={look} />
      <Box p={[len / 2, LOW + top.ct / 2, D / 2 + 0.01]} s={[len + 0.01, top.ct, D + 0.02]} look={top.look} />
      {run.lower.map((m, i) => {
        const k = `${run.key}${i}`
        if (m.type === 'corner' || m.type === 'filler') {
          return <Box key={k} p={[m.x0 + m.w / 2, PL + BODY / 2, D - T / 2]} s={[m.w - 0.006, BODY - 0.006, T]} look={look} />
        }
        if (m.type === 'drawers') {
          const dh = BODY / 3
          return (
            <group key={k}>
              {[0, 1, 2].map((d) => (
                <Front key={d} x0={m.x0} y0={PL + d * dh} w={m.w} h={dh} z={D} look={look} handle="top" />
              ))}
            </group>
          )
        }
        if (m.type === 'oven') return <Oven key={k} x0={m.x0} w={m.w} ct={top.ct} look={look} />
        return (
          <group key={k}>
            <Front x0={m.x0} y0={PL} w={m.w} h={BODY} z={D} look={look} handle={i % 2 ? 'left' : 'right'} />
            {m.type === 'sink' && <Sink x0={m.x0} w={m.w} ct={top.ct} />}
          </group>
        )
      })}
      {run.fridge != null && (
        <group>
          <Box p={[run.fridge + SPECIAL / 2, 0.95, D / 2]} s={[SPECIAL - 0.02, 1.9, D - 0.02]} c="#e6e7e6" r={0.25} m={0.4} />
          <Box p={[run.fridge + SPECIAL / 2, 1.28, D - 0.005]} s={[SPECIAL - 0.03, 0.004, 0.01]} c="#9a9c9c" r={0.4} />
          <Handle vertical len={0.35} p={[run.fridge + 0.06, 1.0, D + 0.01]} />
          <Handle vertical len={0.2} p={[run.fridge + 0.06, 1.5, D + 0.01]} />
        </group>
      )}
    </group>
  )
}

function UpperRun({ run, look, uh, led }) {
  if (!run.upper.length) return null
  const len = run.upper.reduce((s, m) => s + m.w, 0)
  return (
    <group position={run.upPos} rotation={[0, run.rot, 0]}>
      <Box p={[len / 2, UP_Y + uh / 2, (UP_D - T) / 2]} s={[len, uh, UP_D - T]} look={look} />
      {run.upper.map((m, i) =>
        m.type === 'filler' ? (
          <Box key={i} p={[m.x0 + m.w / 2, UP_Y + uh / 2, UP_D - T / 2]} s={[m.w - 0.006, uh - 0.006, T]} look={look} />
        ) : (
          <Front key={i} x0={m.x0} y0={UP_Y} w={m.w} h={uh} z={UP_D} look={look} handle="bottom" />
        ),
      )}
      {led && <Box p={[len / 2, UP_Y - 0.006, UP_D - 0.05]} s={[len - 0.04, 0.008, 0.02]} c="#fff6dc" e="#ffe7a8" ei={2.2} cast={false} />}
    </group>
  )
}

function Backsplash({ run, kind, top, hasUppers }) {
  const spec = BACKSPLASH[kind]
  if (!spec) return null
  const y0 = LOW + top.ct
  const h = (hasUppers ? UP_Y : LOW + 0.6) - y0
  const [from, to0] = run.bs
  const to = run.fridge != null ? to0 - SPECIAL : to0
  const len = to - from
  if (len <= 0) return null
  const look = spec.c ? { c: spec.c, r: spec.r, m: spec.m ?? 0 } : top.look
  return (
    <group position={run.pos} rotation={[0, run.rot, 0]}>
      <Box p={[from + len / 2, y0 + h / 2, 0.004]} s={[len, h, 0.008]} look={look} cast={false} />
    </group>
  )
}

function Island({ island, A, look, top }) {
  if (!island) return null
  const L = island.len
  const ID = 0.9
  return (
    <group position={[A / 2 - L / 2, 0, island.z - ID / 2]}>
      <Box p={[L / 2, PL / 2, ID / 2]} s={[L - 0.1, PL, ID - 0.1]} look={PLINTH} />
      <Box p={[L / 2, PL + BODY / 2, ID / 2]} s={[L, BODY, ID - 0.04]} look={look} />
      <Box p={[L / 2, LOW + top.ct / 2, ID / 2]} s={[L + 0.08, top.ct, ID + 0.06]} look={top.look} />
      {island.mods.map((m, i) => (
        <Front key={i} x0={m.x0} y0={PL} w={m.w} h={BODY} z={ID - 0.02 + T} look={look} handle="top" />
      ))}
    </group>
  )
}

export function Kitchen3D({ cfg }) {
  const layout = kitchenLayout(cfg)
  const lower = lookOf(cfg.facadeColor, boardOf(cfg.facade).rough)
  const upper = lookOf(cfg.upperColor, boardOf(cfg.upperFacade ?? cfg.facade).rough)
  const ctop = byId(COUNTERTOPS, cfg.countertop)
  const cc = byId(COUNTER_COLORS, cfg.counterColor)
  const top = { ct: ctop.thick, look: lookOfHex(cc.hex, ctop.rough, cc.wood) }
  return (
    <group>
      {layout.runs.map((run) => (
        <group key={run.key}>
          <LowerRun run={run} look={lower} top={top} />
          <UpperRun run={run} look={upper} uh={layout.upperH} led={cfg.extras.led} />
          <Backsplash run={run} kind={cfg.backsplash} top={top} hasUppers={layout.upperH > 0} />
        </group>
      ))}
      <Island island={layout.island} A={layout.A} look={lower} top={top} />
    </group>
  )
}

export function kitchenScene(cfg) {
  const l = kitchenLayout(cfg)
  // Шошгыг доод шүүгээний нүүрэн дээр: тухайн хананы голд
  const f = D + 0.05
  const y = PL + BODY / 2
  const labels = [{ pos: [(cfg.shape === 'I' ? 0 : D) / 2 + l.A / 2, y, f], text: `${cfg.A} см`, tag: 'А' }]
  if (cfg.shape !== 'I') labels.push({ pos: [f, y, (l.B + D) / 2], text: `${cfg.B} см`, tag: 'Б' })
  if (cfg.shape === 'U') labels.push({ pos: [l.A - f, y, (l.C + D) / 2], text: `${cfg.C} см`, tag: 'В' })
  if (l.island) labels.push({ pos: [l.A / 2, 1.1, l.island.z], text: `${Math.round(l.island.len * 100)} см`, tag: 'Арал' })
  return {
    minX: 0,
    maxX: l.A,
    maxZ: l.depth,
    height: l.upperH > 0 ? UP_Y + l.upperH : 1.6,
    ceiling: l.ceiling,
    walls: { left: cfg.shape !== 'I', right: cfg.shape === 'U' },
    labels,
  }
}
