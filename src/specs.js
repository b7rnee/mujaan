// PDF-ийн «Хэмжээ, материал» жагсаалт: [нэр, утга]
import {
  SHAPES, UPPERS, COUNTERTOPS, COUNTER_COLORS, BACKSPLASHES, KITCHEN_EXTRAS, DOORS, TV_LAYOUTS,
  boardOf, byId, colorOf, backsplashColors,
} from './options.js'

const board = (b, c) => `${boardOf(b).label} · ${colorOf(c).label}`
const yesNo = (v) => (v ? 'Тийм' : 'Үгүй')

export function describe(type, cfg) {
  if (type === 'kitchen') {
    const walls = [`А ${cfg.A}`]
    if (cfg.shape !== 'I') walls.push(`Б ${cfg.B}`)
    if (cfg.shape === 'U') walls.push(`В ${cfg.C}`)
    const extras = KITCHEN_EXTRAS.filter((e) => cfg.extras[e.id]).map((e) => e.label)
    const rows = [
      ['Хэлбэр', byId(SHAPES, cfg.shape).label],
      ['Хананы урт', `${walls.join(' · ')} см`],
      ['Таазны өндөр', `${cfg.H} см`],
      ['Дээд шүүгээ', byId(UPPERS, cfg.uppers).label],
      ['Доод шүүгээ', board(cfg.facade, cfg.facadeColor)],
    ]
    if (cfg.uppers !== 'none') rows.push(['Дээд шүүгээний хавтан', board(cfg.upperFacade, cfg.upperColor)])
    rows.push(
      ['Тавцан', `${byId(COUNTERTOPS, cfg.countertop).label} · ${byId(COUNTER_COLORS, cfg.counterColor).label}`],
      ['Хормогч', `${byId(BACKSPLASHES, cfg.backsplash).label} · ${byId(backsplashColors(cfg.backsplash), cfg.backsplashColor).label}`],
      ['ТЭК ширээ', cfg.island ? `${cfg.islandLen} см` : 'Үгүй'],
      ['Тоноглол', extras.length ? extras.join(', ') : 'Үгүй'],
    )
    return rows
  }
  if (type === 'tv') {
    return [
      ['Хэлбэр', byId(TV_LAYOUTS, cfg.layout).label],
      ['Хэмжээ', cfg.layout === 'full' ? `${cfg.W} × ${cfg.H} см` : `${cfg.W} см`],
      ['Хавтан', board(cfg.facade, cfg.facadeColor)],
      ['Модон рейк', yesNo(cfg.panel)],
      ['Шургуулга', `${cfg.drawers}`],
      ['LED гэрэл', yesNo(cfg.led)],
    ]
  }
  const rows = [
    ['Хэмжээ', `${cfg.W} × ${cfg.H} × ${cfg.D} см`],
    ['Хаалга', byId(DOORS, cfg.doors).label],
    ['Хавтан', board(cfg.facade, cfg.facadeColor)],
    ['Толь', yesNo(cfg.mirror && cfg.doors !== 'open')],
    ['Шургуулга', `${cfg.drawers}`],
    ['LED гэрэл', yesNo(cfg.led)],
  ]
  if (type === 'hallway') rows.push(['Суудал, гутлын тавиур', yesNo(cfg.bench)])
  return rows
}
