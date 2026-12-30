// Нүүрний 3 жишээ загвар. Эзэмшигчийн хэлсэн үнэ (2026-12-30): 3.2–4 / 4–5 / 5.2–6.5 сая.
// Тооцоолуурын үнэ `band` дотор багтах ёстой: pricing.test.js түгжинэ.
import { DEFAULTS } from './options.js'

// Нүүрний 3D: монголд хамгийн их хийлгэдэг хослолууд (ДСП тавцан, ДСП/плита хормогч; чулуу ховор).
// Хэмжээ нь тооцоолуурын үнэ `band` дотор багтахаар сонгогдсон: товч дарж орход нүүрэнд харсан үнээс зөрөхгүй.
export const SHOWCASE = [
  {
    id: 'basic', band: '3.2–4 сая', label: 'Цагаан, царс', size: 'Шулуун гал тогоо 240 см',
    cfg: {
      shape: 'I', A: 240, uppers: 'standard',
      facade: 'ru_dsp', facadeColor: 'oak', upperFacade: 'ru_dsp', upperColor: 'white',
      countertop: 'ldsp', counterColor: 'white', backsplash: 'ldsp', backsplashColor: 'beige',
    },
  },
  {
    id: 'mid', band: '4–5 сая', label: 'Хар хүрэн мод', size: 'Булангийн гал тогоо 190 × 150 см',
    cfg: {
      shape: 'L', A: 190, B: 150, uppers: 'tall',
      facade: 'ru_dsp', facadeColor: 'darkwood', upperFacade: 'ru_dsp', upperColor: 'darkwood',
      countertop: 'ldsp', counterColor: 'travertine', backsplash: 'tile', backsplashColor: 'tileBeige',
    },
  },
  {
    id: 'better', band: '5.2–6.5 сая', label: 'Ногоон матт', size: 'Булангийн гал тогоо 240 × 170 см',
    cfg: {
      shape: 'L', A: 240, B: 170, uppers: 'tall',
      facade: 'hansol', facadeColor: 'sage', upperFacade: 'mdf_gloss', upperColor: 'whiteGloss',
      countertop: 'ldsp', counterColor: 'white', backsplash: 'tile', backsplashColor: 'tileWhite',
    },
  },
]
const SHOWCASE_BASE = {
  ...DEFAULTS.kitchen, H: 270,
  extras: { ...DEFAULTS.kitchen.extras, sink: true, led: false },
}
export const showcaseCfg = (preset) => ({ ...SHOWCASE_BASE, ...preset.cfg })
