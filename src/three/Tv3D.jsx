import { Box, Front, T } from './parts.jsx'
import { byId, FACADES, FACADE_COLORS } from '../options.js'

const LB_Y = 0.16 // тавиур шалнаас дээш хөвөөтэй
const LB_H = 0.45
const LB_D = 0.4
const TOWER = 0.45
const TOWER_D = 0.35
const SLAT = '#7a5a40'

export function Tv3D({ cfg }) {
  const W = cfg.W / 100
  const H = cfg.H / 100
  const full = cfg.layout === 'full'
  const fc = byId(FACADE_COLORS, cfg.facadeColor).hex
  const fr = byId(FACADES, cfg.facade).rough
  const midX0 = full ? TOWER : 0
  const midW = full ? W - 2 * TOWER : W
  const lbX0 = full ? TOWER : 0
  const lbW = full ? midW : W
  const n = Math.max(2, Math.round(lbW / 0.6))
  const fw = lbW / n
  const drawerSet = new Set([...Array(Math.min(cfg.drawers, n)).keys()].map((k) => Math.floor(n / 2) - Math.floor(cfg.drawers / 2) + k))
  const tvW = Math.min(1.65, midW * 0.75)
  const tvH = tvW * 0.5625
  const panelH = full ? H - 0.4 : Math.min(H, 2.4)
  const slats = []
  if (cfg.panel) {
    const step = 0.05
    for (let x = midX0 + 0.02; x < midX0 + midW - 0.02; x += step) {
      slats.push(<Box key={x} p={[x, panelH / 2, 0.025]} s={[0.03, panelH, 0.02]} c={SLAT} r={0.75} cast={false} />)
    }
  }
  return (
    <group>
      {cfg.panel && <Box p={[midX0 + midW / 2, panelH / 2, 0.006]} s={[midW, panelH, 0.012]} c="#2d2622" r={0.9} cast={false} />}
      {slats}
      {/* зурагт */}
      <Box p={[midX0 + midW / 2, LB_Y + LB_H + 0.3 + tvH / 2, 0.06]} s={[tvW, tvH, 0.03]} c="#0b0c0d" r={0.12} m={0.4} />
      <Box p={[midX0 + midW / 2, LB_Y + LB_H + 0.3 + tvH / 2, 0.076]} s={[tvW - 0.02, tvH - 0.02, 0.002]} c="#1a2733" r={0.05} e="#16324a" ei={0.25} />
      {/* доод тавиур */}
      <Box p={[lbX0 + lbW / 2, LB_Y + LB_H / 2, (LB_D - T) / 2]} s={[lbW, LB_H, LB_D - T]} c={fc} r={0.7} />
      {[...Array(n)].map((_, i) =>
        drawerSet.has(i) ? (
          <group key={i}>
            <Front x0={lbX0 + i * fw} y0={LB_Y} w={fw} h={LB_H / 2} z={LB_D} color={fc} rough={fr} handle="top" />
            <Front x0={lbX0 + i * fw} y0={LB_Y + LB_H / 2} w={fw} h={LB_H / 2} z={LB_D} color={fc} rough={fr} handle="top" />
          </group>
        ) : (
          <Front key={i} x0={lbX0 + i * fw} y0={LB_Y} w={fw} h={LB_H} z={LB_D} color={fc} rough={fr} handle="top" />
        ),
      )}
      {cfg.led && <Box p={[lbX0 + lbW / 2, LB_Y - 0.006, LB_D - 0.08]} s={[lbW - 0.08, 0.008, 0.02]} c="#fff6dc" e="#ffe7a8" ei={2.4} cast={false} />}
      {full && (
        <>
          {[0, W - TOWER].map((x0) => (
            <group key={x0}>
              <Box p={[x0 + TOWER / 2, H / 2, (TOWER_D - T) / 2]} s={[TOWER, H, TOWER_D - T]} c={fc} r={0.7} />
              <Front x0={x0} y0={0.08} w={TOWER} h={H * 0.55} z={TOWER_D} color={fc} rough={fr} handle={x0 === 0 ? 'right' : 'left'} />
              {/* задгай тавиур */}
              <Box p={[x0 + TOWER / 2, 0.08 + H * 0.55 + (H - 0.1 - H * 0.55) / 2, TOWER_D - 0.004]} s={[TOWER - 0.04, H - 0.12 - H * 0.55, 0.004]} c="#2b2521" r={0.9} cast={false} />
              {[0.33, 0.66].map((f) => (
                <Box key={f} p={[x0 + TOWER / 2, 0.08 + H * 0.55 + (H - 0.1 - H * 0.55) * f, TOWER_D / 2 + 0.01]} s={[TOWER - 0.04, T, TOWER_D - 0.02]} c={fc} r={fr} />
              ))}
              <Box p={[x0 + TOWER / 2 - 0.08, 0.08 + H * 0.55 + (H - 0.1 - H * 0.55) * 0.33 + 0.1, TOWER_D / 2]} s={[0.06, 0.18, 0.06]} c="#c7b299" r={0.6} />
              <Box p={[x0 + TOWER / 2 + 0.06, 0.08 + H * 0.55 + (H - 0.1 - H * 0.55) * 0.66 + 0.06, TOWER_D / 2]} s={[0.16, 0.1, 0.2]} c="#56634f" r={0.8} />
              <Box p={[x0 + TOWER / 2, 0.04, TOWER_D / 2 - 0.02]} s={[TOWER - 0.02, 0.08, TOWER_D - 0.04]} c="#3b3b3b" r={0.8} />
            </group>
          ))}
          {/* дээд гүүр */}
          <Box p={[W / 2, H - 0.2, (TOWER_D - T) / 2]} s={[midW, 0.4, TOWER_D - T]} c={fc} r={0.7} />
          {[...Array(Math.max(1, Math.round(midW / 0.6)))].map((_, i, arr) => (
            <Front key={i} x0={TOWER + i * (midW / arr.length)} y0={H - 0.4} w={midW / arr.length} h={0.4} z={TOWER_D} color={fc} rough={fr} handle="bottom" />
          ))}
        </>
      )}
    </group>
  )
}

export function tvScene(cfg) {
  const W = cfg.W / 100
  const H = cfg.H / 100
  const full = cfg.layout === 'full'
  const top = full ? H : cfg.panel ? Math.min(H, 2.4) : 1.8
  return {
    minX: 0,
    maxX: W,
    maxZ: 0.4,
    height: top,
    walls: { left: false, right: false },
    labels: [
      { pos: [W / 2, top + 0.12, 0.4], text: `${cfg.W} см`, tag: 'Өргөн' },
      ...(full ? [{ pos: [W + 0.15, H / 2, 0.4], text: `${cfg.H} см`, tag: 'Өндөр' }] : []),
    ],
  }
}
