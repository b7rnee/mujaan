// Шкаф, коридорын шүүгээ, ТВ ханын хэмжээс: 3D болон үнэ хоёулаа ашиглана.

export const PL = 0.08 // хөл
export const BENCH_MAX = 0.9

export function closetLayout(cfg, type) {
  const W = cfg.W / 100
  const H = cfg.H / 100
  const D = cfg.D / 100
  const bench = type === 'hallway' && !!cfg.bench
  const benchW = bench ? Math.min(BENCH_MAX, W * 0.45) : 0
  const bodyW = W - benchW
  const sliding = cfg.doors === 'sliding'
  const cols = Math.max(1, Math.round(bodyW / (sliding ? 0.8 : 0.45)))
  const panels = sliding ? Math.max(2, Math.round(bodyW / 1)) : 0
  return { W, H, D, bench, benchW, bodyW, cols, cw: bodyW / cols, panels }
}

export function closetQuantities(cfg, type) {
  const l = closetLayout(cfg, type)
  const { W, H, D, bodyW, cols, cw } = l
  const doorH = H - PL
  const front = cfg.doors === 'open' ? 0 : bodyW * doorH
  const drawerFront = cfg.drawers * cw * 0.2
  let carcass = 2 * H * D + (cols - 1) * H * D + (2 + 3 * cols) * cw * D
  if (l.bench) carcass += H * D + 3 * l.benchW * D
  const mirror =
    !cfg.mirror || cfg.doors === 'open'
      ? 0
      : cfg.doors === 'sliding'
        ? front / 2
        : type === 'hallway' && l.bench
          ? 0.36
          : cw * doorH
  return {
    front: front + drawerFront,
    carcass,
    back: W * H,
    hingedDoors: cfg.doors === 'hinged' ? cols : 0,
    slidingDoors: l.panels,
    drawers: cfg.drawers,
    mirror,
    assemblyArea: W * H,
    ledLen: cfg.led ? bodyW : 0,
  }
}

// ТВ хана: доод тавиур 45 см, бүтэн хананд хоёр 45 см-ийн цамхаг ба 40 см-ийн дээд гүүр
export const TV = { LB_Y: 0.16, LB_H: 0.45, LB_D: 0.4, TOWER: 0.45, TOWER_D: 0.35, BRIDGE: 0.4 }

export function tvLayout(cfg) {
  const W = cfg.W / 100
  const H = cfg.H / 100
  const full = cfg.layout === 'full'
  const midX0 = full ? TV.TOWER : 0
  const midW = full ? W - 2 * TV.TOWER : W
  const n = Math.max(2, Math.round(midW / 0.6))
  return {
    W, H, full, midX0, midW, n,
    panelH: full ? H - TV.BRIDGE : Math.min(H, 2.4),
  }
}

export function tvQuantities(cfg) {
  const l = tvLayout(cfg)
  const { H, full, midW, n } = l
  const { LB_H, LB_D, TOWER, TOWER_D, BRIDGE } = TV
  let front = midW * LB_H
  let carcass = 2 * LB_H * LB_D + (n - 1) * LB_H * LB_D + 2 * midW * LB_D
  let back = midW * LB_H
  let doors = Math.max(0, n - cfg.drawers)
  if (full) {
    const bridgeMods = Math.max(1, Math.round(midW / 0.6))
    front += 2 * TOWER * H * 0.55 + midW * BRIDGE
    carcass += 2 * (2 * H * TOWER_D + 4 * TOWER * TOWER_D) + 2 * midW * TOWER_D + 2 * BRIDGE * TOWER_D
    back += 2 * TOWER * H + midW * BRIDGE
    doors += 2 + bridgeMods
  }
  return {
    front,
    carcass,
    back,
    hingedDoors: doors,
    slidingDoors: 0,
    drawers: cfg.drawers * 2, // нэг шургуулгат модульд 2 шургуулга
    mirror: 0,
    assemblyArea: front,
    ledLen: cfg.led ? midW : 0,
    panel: cfg.panel ? midW * l.panelH : 0,
  }
}
