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
}
export const colorOf = (id) => COLORS[id] ?? COLORS.white
export const colorOptions = (ids) => ids.map((id) => ({ id, ...COLORS[id] }))

// ───────── Хаалганы хавтан ─────────
export const BOARDS = [
  {
    id: 'ru_dsp', label: 'ДСП', hint: '1 хавтан ≈ 150–180 мянга', tier: 1, rough: 0.6,
    colors: ['white', 'grey', 'oak', 'seaside', 'darkwood', 'concrete'],
  },
  {
    id: 'hansol', label: 'МДФ матт', hint: 'Гөлгөр, гялалзахгүй гадаргуу', tier: 2, rough: 0.4,
    colors: ['whiteMatt', 'cream', 'greyMatt', 'sage', 'navy', 'graphite'],
  },
  {
    id: 'mdf_gloss', label: 'МДФ гялгар', hint: 'Гялалзсан, толин гадаргуу', tier: 3, rough: 0.07,
    colors: ['whiteGloss', 'beigeGloss', 'greyGloss', 'sageGloss', 'graphiteGloss', 'wineGloss'],
  },
  {
    id: 'euro', label: 'Евро хавтан', hint: '1 хавтан ≈ 290–400 мянга', tier: 3, rough: 0.45,
    colors: ['white', 'cashmere', 'anthracite', 'naturalOak', 'walnut', 'darkwood'],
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

export const COUNTER_COLORS = [
  { id: 'white', label: 'Цагаан гантиг', hex: '#efede8', surface: 'marble' },
  { id: 'concrete', label: 'Бетон', hex: '#9c9a95', surface: 'concrete' },
  { id: 'black', label: 'Хар боржин', hex: '#2a2b2e', surface: 'granite' },
  { id: 'oak', label: 'Модон', hex: '#ad8053', wood: true },
]

export const BACKSPLASHES = [
  { id: 'none', label: 'Байхгүй', hint: 'Ханаа будна' },
  { id: 'ldsp', label: 'ДСП хавтан', hint: 'Тавцантай ижил' },
  { id: 'tile', label: 'Плита', hint: 'Сонгодог' },
  { id: 'glass', label: 'Хатуу шил', hint: 'Гялалзсан' },
]

// Гал тогооны ухаалаг тоноглол: icon нь components/accessories.jsx дахь зураг
export const KITCHEN_EXTRAS = [
  { id: 'sink', label: 'Угаалтуур + холигч', hint: 'Ган угаалтуур, холигч' },
  { id: 'trash', label: 'Хогийн савны тоноглол', hint: 'Татдаг, 2 тасалгаатай' },
  { id: 'dryer', label: 'Аяга таваг хатаагч', hint: 'Дээд шүүгээнд, ган' },
  { id: 'cutlery', label: 'Шургуулганы хуваагч', hint: 'Халбага, сэрээ, хутга' },
  { id: 'lift', label: 'Дээш өргөгддөг хаалга', hint: 'Дээд шүүгээнд, механизм' },
  { id: 'corner', label: 'Булангийн ухаалаг тавиур', hint: 'Булан руу сунаж гардаг' },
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
    countertop: 'ldsp', counterColor: 'concrete', backsplash: 'none',
    extras: { sink: true, trash: false, dryer: false, cutlery: false, lift: false, corner: false, led: false },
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
