// ───────── Тавилгын төрлүүд ─────────
export const TYPES = [
  { id: 'kitchen', label: 'Гал тогоо', gen: 'Гал тогооны', icon: 'kitchen' },
  { id: 'wardrobe', label: 'Хувцасны шкаф', gen: 'Шкафын', icon: 'wardrobe' },
  { id: 'tv', label: 'ТВ хана', gen: 'ТВ ханын', icon: 'tv' },
  { id: 'hallway', label: 'Коридор', gen: 'Коридорын', icon: 'hallway' },
]

// ───────── Өнгө (wood = 3D дээр модны судалтай) ─────────
export const COLORS = {
  white: { label: 'Цагаан', hex: '#f3f1ec' },
  grey: { label: 'Саарал', hex: '#b7b8b4' },
  concrete: { label: 'Бетон', hex: '#9d9a93' },
  oak: { label: 'Царс', hex: '#c69a68', wood: true },
  seaside: { label: 'Sea side', hex: '#c2b39b', wood: true },
  darkwood: { label: 'Хар хүрэн мод', hex: '#5a3d2b', wood: true },
  whiteMatt: { label: 'Цагаан матт', hex: '#f1efe9' },
  cream: { label: 'Цөцгий', hex: '#e8ddc8' },
  greyMatt: { label: 'Саарал матт', hex: '#a9aaa6' },
  sage: { label: 'Ногоон', hex: '#94a389' },
  navy: { label: 'Хөх', hex: '#34445b' },
  graphite: { label: 'Графит', hex: '#3a3c3f' },
  cashmere: { label: 'Кашемир', hex: '#d5c8b5' },
  whiteGloss: { label: 'Цагаан', hex: '#f6f5f2' },
  beigeGloss: { label: 'Шаргал', hex: '#e4d6bf' },
  greyGloss: { label: 'Саарал', hex: '#b1b4b1' },
  sageGloss: { label: 'Ногоон', hex: '#8fa188' },
  graphiteGloss: { label: 'Графит', hex: '#3a3d41' },
  wineGloss: { label: 'Бор улаан', hex: '#6b2d34' },
  anthracite: { label: 'Антрацит', hex: '#45484b' },
  naturalOak: { label: 'Царс натурал', hex: '#b88a5a', wood: true },
  walnut: { label: 'Хушга', hex: '#6b4a34', wood: true },
  // ДСП-ийн нэмэлт декорууд
  anthraciteDsp: { label: 'Антрацит', hex: '#4a4d50' },
  beige: { label: 'Шаргал', hex: '#ddd0bb' },
  sonoma: { label: 'Сонома царс', hex: '#cfae80', wood: true },
  milkOak: { label: 'Сүүн царс', hex: '#e2d3bb', wood: true },
  ash: { label: 'Үнсэн мод', hex: '#b9aa95', wood: true },
  wenge: { label: 'Венге', hex: '#3e2c22', wood: true },
  // МДФ матт нэмэлт
  terracotta: { label: 'Тоосгон', hex: '#b5694c' },
  olive: { label: 'Чидун', hex: '#7d7a55' },
  sand: { label: 'Элсэн', hex: '#d3bf9e' },
  powderBlue: { label: 'Цэнхэр', hex: '#9db1c2' },
  mocha: { label: 'Мокко', hex: '#6f5547' },
  blackMatt: { label: 'Хар', hex: '#2b2c2e' },
  // МДФ гялгар нэмэлт
  creamGloss: { label: 'Цөцгий', hex: '#efe6d3' },
  blueGloss: { label: 'Хөх', hex: '#2f4766' },
  blackGloss: { label: 'Хар', hex: '#1d1e20' },
  // Евро нэмэлт
  halifax: { label: 'Халифакс царс', hex: '#a47c55', wood: true },
  elm: { label: 'Хайлаас', hex: '#8c6a4f', wood: true },
  stoneGrey: { label: 'Чулуун саарал', hex: '#8d8c87' },
  pearl: { label: 'Сувдан', hex: '#ece8e0' },
}
export const colorOf = (id) => COLORS[id] ?? COLORS.white
export const colorOptions = (ids) => ids.map((id) => ({ id, ...COLORS[id] }))

// ───────── Хаалганы хавтан ─────────
export const BOARDS = [
  {
    id: 'ru_dsp', label: 'ДСП', hint: '1 хавтан ≈ 150–180 мянга', tier: 1, rough: 0.6,
    colors: ['white', 'beige', 'grey', 'anthraciteDsp', 'concrete', 'milkOak', 'sonoma', 'oak', 'seaside', 'ash', 'darkwood', 'wenge'],
  },
  {
    id: 'hansol', label: 'МДФ матт', hint: 'Гөлгөр, гялалзахгүй гадаргуу', tier: 2, rough: 0.4,
    colors: ['whiteMatt', 'cream', 'sand', 'greyMatt', 'sage', 'olive', 'powderBlue', 'navy', 'terracotta', 'mocha', 'graphite', 'blackMatt'],
  },
  {
    id: 'mdf_gloss', label: 'МДФ гялгар', hint: 'Гялалзсан, толин гадаргуу', tier: 3, rough: 0.07,
    colors: ['whiteGloss', 'creamGloss', 'beigeGloss', 'greyGloss', 'sageGloss', 'blueGloss', 'wineGloss', 'graphiteGloss', 'blackGloss'],
  },
  {
    id: 'euro', label: 'Евро хавтан', hint: '1 хавтан ≈ 290–400 мянга', tier: 3, rough: 0.45,
    colors: ['white', 'pearl', 'cashmere', 'stoneGrey', 'anthracite', 'naturalOak', 'halifax', 'elm', 'walnut', 'darkwood'],
  },
]
export const boardOf = (id) => BOARDS.find((b) => b.id === id) ?? BOARDS[0]
export const validColor = (boardId, colorId) => {
  const b = boardOf(boardId)
  return b.colors.includes(colorId) ? colorId : b.colors[0]
}

// ───────── Гал тогоо ─────────
export const SHAPES = [
  { id: 'I', label: 'Шулуун', hint: 'Нэг ханын дагуу' },
  { id: 'L', label: 'Булангийн', hint: 'Хоёр ханын дагуу' },
  { id: 'U', label: 'П хэлбэр', hint: 'Гурван ханын дагуу' },
]

export const UPPERS = [
  { id: 'none', label: 'Байхгүй', hint: 'Зөвхөн доод шүүгээ' },
  { id: 'standard', label: 'Энгийн', hint: '80 см өндөр' },
  { id: 'tall', label: 'Тааз хүртэл', hint: 'Таазанд тулна' },
]

export const COUNTERTOPS = [
  { id: 'ldsp', label: 'ДСП тавцан', hint: 'Хямд, түгээмэл', tier: 1, thick: 0.038, rough: 0.55 },
  { id: 'acrylStone', label: 'Хиймэл чулуу', hint: 'Залгаасгүй, цэвэрлэхэд амар', tier: 2, thick: 0.03, rough: 0.25 },
  { id: 'quartz', label: 'Кварц чулуу', hint: 'Хамгийн бат, халуунд тэсвэртэй', tier: 3, thick: 0.02, rough: 0.12 },
]

// Тавцан, чулуун хормогчийн гадаргуу.
// img = public/stones/<img>.jpg — ambientCG-ийн бодит чулууны зураг (CC0), scale = 1 зураг хэдэн метр
export const COUNTER_COLORS = [
  { id: 'white', label: 'Цагаан гантиг', hex: '#eceef0', img: 'marble-white' },
  { id: 'blackMarble', label: 'Хар гантиг', hex: '#1d1f22', img: 'marble-black' },
  { id: 'beigeMarble', label: 'Шаргал гантиг', hex: '#d9c6ad', img: 'marble-beige' },
  { id: 'travertine', label: 'Травертин', hex: '#e2d6bf', img: 'travertine' },
  { id: 'whiteGranite', label: 'Цагаан боржин', hex: '#d8d6d2', img: 'granite-white', scale: 0.5 },
  { id: 'greyGranite', label: 'Саарал боржин', hex: '#b5b0b2', img: 'granite-grey', scale: 0.5 },
  { id: 'terrazzo', label: 'Тэраццо', hex: '#e9e5df', img: 'terrazzo', scale: 0.45 },
  { id: 'concrete', label: 'Бетон', hex: '#9c9a95', img: 'concrete', scale: 1.6 },
  { id: 'black', label: 'Хар тэраццо', hex: '#1f2328', img: 'terrazzo-black', scale: 0.5 },
  { id: 'oak', label: 'Царс', hex: '#ad8053', wood: true },
  { id: 'walnutTop', label: 'Хушга', hex: '#6b4a34', wood: true },
]


export const BACKSPLASHES = [
  { id: 'ldsp', label: 'ДСП хавтан', hint: 'Хямд, модон өнгө сайхан', tier: 1 },
  { id: 'tile', label: 'Плита', hint: 'Сонгодог, угаахад амар', tier: 2 },
  { id: 'stone', label: 'Чулуу', hint: 'Гантиг, боржин, тэраццо', tier: 3 },
]

export const TILE_COLORS = [
  { id: 'tileWhite', label: 'Цагаан', hex: '#f1ede6' },
  { id: 'tileBeige', label: 'Шаргал', hex: '#e3d5bf' },
  { id: 'tileGrey', label: 'Саарал', hex: '#c6c8c5' },
  { id: 'tileSage', label: 'Ногоон', hex: '#b5c1ab' },
  { id: 'tileBlue', label: 'Цэнхэр', hex: '#a3b6c6' },
  { id: 'tileBlack', label: 'Хар', hex: '#3b3d40' },
]

// Хормогчийн төрөл бүрийн өнгөнүүд
export function backsplashColors(kind) {
  if (kind === 'tile') return TILE_COLORS
  if (kind === 'stone') return COUNTER_COLORS.filter((c) => c.img)
  return colorOptions(['white', 'beige', 'concrete', 'milkOak', 'sonoma', 'oak', 'seaside', 'ash', 'walnut', 'wenge'])
}
export const validBacksplashColor = (kind, id) => {
  const list = backsplashColors(kind)
  return list.some((c) => c.id === id) ? id : list[0].id
}

// Гал тогооны ухаалаг тоноглол: icon нь components/accessories.jsx дахь зураг
export const KITCHEN_EXTRAS = [
  { id: 'sink', label: 'Угаалтуур + холигч', hint: 'Ган угаалтуур, холигч' },
  { id: 'dryer', label: 'Аяга таваг хатаагч', hint: 'Дээд шүүгээнд, доош татдаг' },
  { id: 'trash', label: 'Хогийн савны тоноглол', hint: 'Угаалтуурын доор, татдаг' },
  { id: 'corner', label: 'Булангийн шүүгээний тоноглол', hint: 'Эргэдэг тавиур' },
  { id: 'pans', label: 'Тогоо, хайруулын тавиур', hint: 'Шургуулганд, босоо хуваагч' },
  { id: 'spice', label: 'Амтлагчийн тоноглол', hint: 'Нарийн, татдаг тавиур' },
  { id: 'cutlery', label: 'Халбага, сэрээний хуваагч', hint: 'Шургуулганд' },
  { id: 'lift', label: 'Дээш өргөгддөг хаалга', hint: 'Дээд шүүгээнд, механизм' },
  { id: 'led', label: 'LED гэрэл', hint: 'Дээд шүүгээний доор' },
]

// ───────── Шкаф / коридор ─────────
export const DOORS = [
  { id: 'hinged', label: 'Нугастай', hint: 'Энгийн онгойдог хаалга' },
  { id: 'sliding', label: 'Купе', hint: 'Хажуу тийш гүйдэг' },
  { id: 'open', label: 'Задгай', hint: 'Хаалгагүй тавиур' },
]

// ───────── ТВ хана ─────────
export const TV_LAYOUTS = [
  { id: 'low', label: 'Зөвхөн тавиур', hint: 'Доод намхан тавиур' },
  { id: 'full', label: 'Бүтэн хана', hint: 'Хоёр талдаа шүүгээтэй' },
]

// ───────── Хэмжээний хязгаар (см) ─────────
export const LIMITS = {
  kitchen: { A: [120, 600], B: [120, 500], C: [120, 500], H: [230, 320], islandLen: [100, 300] },
  wardrobe: { W: [80, 500], H: [180, 300], D: [40, 70] },
  hallway: { W: [60, 300], H: [180, 280], D: [30, 60] },
  tv: { W: [120, 500], H: [200, 300] },
}

const COMMON = { install: true, delivery: true }

export const DEFAULTS = {
  kitchen: {
    ...COMMON,
    shape: 'L', A: 300, B: 200, C: 200, H: 270, island: false, islandLen: 160,
    uppers: 'tall', facade: 'ru_dsp', facadeColor: 'white', upperFacade: 'ru_dsp', upperColor: 'white',
    countertop: 'ldsp', counterColor: 'concrete', backsplash: 'ldsp', backsplashColor: 'oak',
    extras: { sink: true, trash: false, dryer: false, cutlery: false, lift: false, corner: false, pans: false, spice: false, led: false },
  },
  wardrobe: {
    ...COMMON,
    W: 240, H: 250, D: 60, doors: 'sliding', mirror: true, drawers: 2, led: false,
    facade: 'ru_dsp', facadeColor: 'white',
  },
  hallway: {
    ...COMMON,
    W: 160, H: 220, D: 40, doors: 'hinged', mirror: true, drawers: 0, led: false, bench: true,
    facade: 'ru_dsp', facadeColor: 'oak',
  },
  tv: {
    ...COMMON,
    W: 300, H: 260, layout: 'full', panel: true, drawers: 2, led: false,
    facade: 'hansol', facadeColor: 'greyMatt',
  },
}

export const byId = (list, id) => list.find((o) => o.id === id) ?? list[0]
