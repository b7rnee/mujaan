// ───────── Тавилгын төрлүүд ─────────
export const TYPES = [
  { id: 'kitchen', label: 'Гал тогоо', icon: 'kitchen' },
  { id: 'wardrobe', label: 'Хувцасны шкаф', icon: 'wardrobe' },
  { id: 'tv', label: 'ТВ хана', icon: 'tv' },
  { id: 'hallway', label: 'Коридор', icon: 'hallway' },
]

// ───────── Бүгдэд ─────────
export const FACADES = [
  { id: 'ldsp', label: 'ЛДСП', hint: 'Хамгийн хямд, бат бөх', tier: 1, rough: 0.62 },
  { id: 'mdf', label: 'МДФ будгаар', hint: 'Гөлгөр, матовый', tier: 2, rough: 0.42 },
  { id: 'acryl', label: 'Акрил гялгар', hint: 'Гялалзсан, орчин үеийн', tier: 3, rough: 0.06 },
  { id: 'veneer', label: 'Модон шпон', hint: 'Жинхэнэ модон өнгөлгөө', tier: 4, rough: 0.72 },
]

export const FACADE_COLORS = [
  { id: 'white', label: 'Цагаан', hex: '#f3f1ec' },
  { id: 'cream', label: 'Цөцгий', hex: '#e9dfcc' },
  { id: 'grey', label: 'Саарал', hex: '#b9bab5' },
  { id: 'sage', label: 'Ногоон', hex: '#9aa88c' },
  { id: 'navy', label: 'Хөх', hex: '#33435a' },
  { id: 'black', label: 'Хар', hex: '#2c2e30' },
  { id: 'oak', label: 'Царс', hex: '#c09466' },
  { id: 'walnut', label: 'Хушга', hex: '#6e4b34' },
]

export const HARDWARE = [
  { id: 'basic', label: 'Энгийн', hint: 'Хятад нугас, татуурга' },
  { id: 'premium', label: 'Брэнд', hint: 'Blum, Hettich: зөөлөн хаалттай' },
]

// ───────── Гал тогоо ─────────
export const SHAPES = [
  { id: 'I', label: 'Шулуун', hint: 'Нэг ханын дагуу' },
  { id: 'L', label: 'Булангийн', hint: 'Хоёр ханын дагуу' },
  { id: 'U', label: 'П хэлбэр', hint: 'Гурван ханын дагуу' },
]

export const UPPERS = [
  { id: 'none', label: 'Байхгүй', hint: 'Зөвхөн доод шүүгээ' },
  { id: 'standard', label: 'Энгийн', hint: '72 см өндөр' },
  { id: 'tall', label: 'Тааз хүртэл', hint: '90 см, илүү багтаамжтай' },
]

export const COUNTERTOPS = [
  { id: 'ldsp', label: 'ЛДСП тавцан', hint: 'Хямд, түгээмэл', tier: 1, thick: 0.038, rough: 0.55 },
  { id: 'acrylStone', label: 'Хиймэл чулуу', hint: 'Залгаасгүй, цэвэрлэхэд амар', tier: 2, thick: 0.03, rough: 0.25 },
  { id: 'quartz', label: 'Кварц чулуу', hint: 'Хамгийн бат, халуунд тэсвэртэй', tier: 3, thick: 0.02, rough: 0.12 },
]

export const COUNTER_COLORS = [
  { id: 'white', label: 'Цагаан', hex: '#efede8' },
  { id: 'concrete', label: 'Бетон', hex: '#9c9a95' },
  { id: 'black', label: 'Хар', hex: '#26272a' },
  { id: 'oak', label: 'Модон', hex: '#ad8053' },
]

export const BACKSPLASHES = [
  { id: 'none', label: 'Байхгүй', hint: 'Ханаа будна' },
  { id: 'ldsp', label: 'ЛДСП хавтан', hint: 'Тавцантай ижил' },
  { id: 'tile', label: 'Плита', hint: 'Сонгодог' },
  { id: 'glass', label: 'Хатуу шил', hint: 'Гялалзсан' },
]

export const KITCHEN_EXTRAS = [
  { id: 'sink', label: 'Угаалтуур + холигч', hint: 'Ган угаалтуур, холигч' },
  { id: 'led', label: 'LED гэрэл', hint: 'Дээд шүүгээний доор' },
  { id: 'cargo', label: 'Карго сагс', hint: 'Сунадаг нарийн тавиур' },
  { id: 'trash', label: 'Хогийн сав', hint: 'Татуургатай' },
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
  kitchen: { A: [120, 600], B: [120, 500], C: [120, 500], islandLen: [100, 300] },
  wardrobe: { W: [80, 500], H: [180, 300], D: [40, 70] },
  hallway: { W: [60, 300], H: [180, 280], D: [30, 60] },
  tv: { W: [120, 500], H: [200, 300] },
}

const COMMON = { hardware: 'basic', install: true, delivery: true }

export const DEFAULTS = {
  kitchen: {
    ...COMMON,
    shape: 'L', A: 300, B: 220, C: 200, island: false, islandLen: 160,
    uppers: 'standard', facade: 'mdf', facadeColor: 'white',
    countertop: 'acrylStone', counterColor: 'concrete', backsplash: 'tile', fridge: true,
    extras: { sink: true, led: false, cargo: false, trash: false },
  },
  wardrobe: {
    ...COMMON,
    W: 240, H: 250, D: 60, doors: 'sliding', mirror: true, drawers: 2, led: false,
    facade: 'ldsp', facadeColor: 'white',
  },
  hallway: {
    ...COMMON,
    W: 160, H: 220, D: 40, doors: 'hinged', mirror: true, drawers: 0, led: false, bench: true,
    facade: 'ldsp', facadeColor: 'oak',
  },
  tv: {
    ...COMMON,
    W: 300, H: 260, layout: 'full', panel: true, drawers: 2, led: true,
    facade: 'mdf', facadeColor: 'grey',
  },
}

export const byId = (list, id) => list.find((o) => o.id === id) ?? list[0]
