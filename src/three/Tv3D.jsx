import { Box, Front, LedStrip, T, lookOf } from './parts.jsx'
import { boardOf } from '../options.js'
import { tvLayout, TV } from '../layout/cabinet.js'

const SLAT = { c: '#7a5a40', r: 0.75 }
const PLINTH = { c: '#3b3b3b', r: 0.8 }
const DARK = { c: '#2b2521', r: 0.9 }
const { LB_Y, LB_H, LB_D, TOWER, TOWER_D, BRIDGE } = TV

export function Tv3D({ cfg }) {
  const { W, H, full, midX0, midW, n, panelH } = tvLayout(cfg)
  const look = lookOf(cfg.facadeColor, boardOf(cfg.facade).rough)
  const fw = midW / n
  const first = Math.floor(n / 2) - Math.floor(cfg.drawers / 2)
  const drawerSet = new Set(Array.from({ length: Math.min(cfg.drawers, n) }, (_, k) => first + k))
  const tvW = Math.min(1.65, midW * 0.75)
  const tvH = tvW * 0.5625
  const tvY = LB_Y + LB_H + 0.3 + tvH / 2
  const shelfY0 = 0.08 + H * 0.55
  const shelfH = H - 0.1 - H * 0.55 - BRIDGE

  const slats = []
  if (cfg.panel) {
    for (let x = midX0 + 0.02; x < midX0 + midW - 0.02; x += 0.05) {
      slats.push(<Box key={x} p={[x, panelH / 2, 0.025]} s={[0.03, panelH, 0.02]} look={SLAT} cast={false} />)
    }
  }
  return (
    <group>
      {cfg.panel && <Box p={[midX0 + midW / 2, panelH / 2, 0.006]} s={[midW, panelH, 0.012]} look={DARK} cast={false} />}
      {slats}
      <Box p={[midX0 + midW / 2, tvY, 0.06]} s={[tvW, tvH, 0.03]} c="#0b0c0d" r={0.12} m={0.4} />
      <Box p={[midX0 + midW / 2, tvY, 0.076]} s={[tvW - 0.02, tvH - 0.02, 0.002]} c="#1a2733" r={0.05} e="#16324a" ei={0.25} />
      <Box p={[midX0 + midW / 2, LB_Y + LB_H / 2, (LB_D - T) / 2]} s={[midW, LB_H, LB_D - T]} look={look} />
      {Array.from({ length: n }, (_, i) =>
        drawerSet.has(i) ? (
          <group key={i}>
            <Front x0={midX0 + i * fw} y0={LB_Y} w={fw} h={LB_H / 2} z={LB_D} look={look} handle="top" />
            <Front x0={midX0 + i * fw} y0={LB_Y + LB_H / 2} w={fw} h={LB_H / 2} z={LB_D} look={look} handle="top" />
          </group>
        ) : (
          <Front key={i} x0={midX0 + i * fw} y0={LB_Y} w={fw} h={LB_H} z={LB_D} look={look} handle="top" />
        ),
      )}
      {cfg.led && (
        <group position={[midX0, 0, 0]}>
          <LedStrip len={midW} y={LB_Y - 0.006} z={LB_D - 0.08} intensity={3} />
        </group>
      )}
      {full && (
        <>
          {[0, W - TOWER].map((x0) => (
            <group key={x0}>
              <Box p={[x0 + TOWER / 2, H / 2, (TOWER_D - T) / 2]} s={[TOWER, H, TOWER_D - T]} look={look} />
              <Front x0={x0} y0={0.08} w={TOWER} h={H * 0.55} z={TOWER_D} look={look} handle={x0 === 0 ? 'right' : 'left'} />
              <Box p={[x0 + TOWER / 2, shelfY0 + shelfH / 2, TOWER_D - 0.004]} s={[TOWER - 0.04, shelfH, 0.004]} look={DARK} cast={false} />
              {[0.33, 0.66].map((f) => (
                <Box key={f} p={[x0 + TOWER / 2, shelfY0 + shelfH * f, TOWER_D / 2 + 0.01]} s={[TOWER - 0.04, T, TOWER_D - 0.02]} look={look} />
              ))}
              <Box p={[x0 + TOWER / 2 - 0.08, shelfY0 + shelfH * 0.33 + 0.1, TOWER_D / 2]} s={[0.06, 0.18, 0.06]} c="#c7b299" r={0.6} />
              <Box p={[x0 + TOWER / 2 + 0.06, shelfY0 + shelfH * 0.66 + 0.06, TOWER_D / 2]} s={[0.16, 0.1, 0.2]} c="#56634f" r={0.8} />
              <Box p={[x0 + TOWER / 2, 0.04, TOWER_D / 2 - 0.02]} s={[TOWER - 0.02, 0.08, TOWER_D - 0.04]} look={PLINTH} />
            </group>
          ))}
          <Box p={[W / 2, H - BRIDGE / 2, (TOWER_D - T) / 2]} s={[midW, BRIDGE, TOWER_D - T]} look={look} />
          {(() => {
            const m = Math.max(1, Math.round(midW / 0.6))
            return Array.from({ length: m }, (_, i) => (
              <Front key={i} x0={TOWER + i * (midW / m)} y0={H - BRIDGE} w={midW / m} h={BRIDGE} z={TOWER_D} look={look} handle="bottom" />
            ))
          })()}
        </>
      )}
    </group>
  )
}

export function tvScene(cfg) {
  const { W, H, full } = tvLayout(cfg)
  const top = full ? H : cfg.panel ? Math.min(H, 2.4) : 1.8
  return {
    minX: 0,
    maxX: W + (full ? 0.2 : 0),
    maxZ: 0.4,
    height: top + 0.25,
    dims: [
      { tag: 'Өргөн', text: `${cfg.W} см`, from: [0, top + 0.14, 0.38], to: [W, top + 0.14, 0.38], tick: [0, 0.07, 0] },
      ...(full ? [{ tag: 'Өндөр', text: `${cfg.H} см`, from: [W + 0.14, 0, 0.38], to: [W + 0.14, H, 0.38], tick: [0.07, 0, 0] }] : []),
    ],
  }
}
