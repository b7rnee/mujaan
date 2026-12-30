# Загвар хялбарчлах, LED, палитр: хэрэгжүүлэх төлөвлөгөө

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Загвар алхмыг 5 мөр + доороос гардаг сонголтын цонх болгох, дээд/доод шүүгээнд тусдаа хавтан, LED-ийг жинхэнэ гэрэлтэй болгох, нарс ногоон + гууль палитр.

**Architecture:** Үнэ `pricing.js`-д (хавтан, өнгө) хосоор нүүрний талбайг бүлэглэж тоолно. UI нь шинэ `components/sheet.jsx` (цонх + мөр) болон `steps.jsx`-ийн Style хэсгийг солино. LED нь `three/parts.jsx`-д `LedStrip` компонент (тууз + SpotLight).

**Tech Stack:** React 19, @react-three/fiber 9 + drei 10, three 0.188, Tailwind 4, vitest 5.

**Spec:** `docs/superpowers/specs/2026-12-30-zagvar-simple-led-palette-design.md`

## Global Constraints

- Эзэмшигчийн 190×150, тааз 270, Евро гал тогооны калибровкийн тест (`src/pricing.test.js` → `owner kitchen calibration`) өөрчлөгдөхгүйгээр давна.
- Палитр: `#EEF0EE` дэвсгэр, `#FFFFFF` карт, `#1F3D36` нарс ногоон, `#C29A5B` гууль, `#1C2422` текст, `#68716E` бүдэг. Рулеткийн шар тууз хасагдана.
- Фонт хэвээр: Golos Text + Unbounded.
- Өнгө сонголт ≤ 2 товшилт. LED гэрэл нэг дэлгэцэнд ≤ 4.
- Бүх хэрэглэгчийн текст монголоор, энгийн үгээр.

## Review Focus

- Хуучин хуваалцсан холбоос (`upperFacade`-гүй) → `upperFacade` = `facade`, `upperColor` тухайн хавтанд хүчинтэй өнгө.
- Дээд хавтан солиход `upperColor` тухайн хавтанд байхгүй → хавтангийн эхний өнгө.
- Дээд шүүгээ «Байхгүй» → дээд мөр харагдахгүй, үнэд дээд хавтан орохгүй.
- Цонх нээлттэй үед Esc / дэвсгэр дарах → хаагдана, хуудас scroll-гүй гацахгүй.
- Доод = дээд (хавтан, өнгө ижил) → нэг бүлэг болж тоологдоно (калибровк).

---

### Task 1: Дээд/доод тусдаа хавтан: үнэ ба өгөгдөл

**Files:**
- Modify: `src/options.js` (`DEFAULTS.kitchen.upperFacade: 'ru_dsp'`)
- Modify: `src/pricing.js` (`boardItems`)
- Modify: `src/App.jsx` (`sanitize`: `upperFacade` хоосон бол `facade`, `upperColor = validColor(upperFacade, …)`)
- Test: `src/pricing.test.js`

**Interfaces:**
- Produces: `cfg.upperFacade: 'ru_dsp'|'hansol'|'euro'`; задаргааны мөрийн `id`: `facade` (нэг бүлэг) эсвэл `facade-lower` / `facade-upper`.

- [ ] **Step 1: Тест бичих**: `mixed boards price each board separately`: `{...OWNER_KITCHEN, facade:'ru_dsp', facadeColor:'white', upperFacade:'hansol', upperColor:'whiteMatt'}` → `items` дотор `facade-lower` (label "Орос ДСП (доод)") ба `facade-upper` (label "Hansol МДФ матт (дээд)") хоёулаа байна; `uppers:'none'` үед `facade-upper` байхгүй.
- [ ] **Step 2: `npx vitest run`**: шинэ тест FAIL.
- [ ] **Step 3: `boardItems`**: нүүрний талбайг `${board}|${color}` түлхүүрээр бүлэглэж, бүлэг бүрт `sheetsFor(area, P.boards[board].sheet, P.facadeWaste)`. 1 бүлэгтэй бол хуучин шиг `id:'facade'`, label `${нэр} (хаалга) × n`.
- [ ] **Step 4: `npx vitest run`**: бүгд PASS (калибровк орно).
- [ ] **Step 5: Commit.**

### Task 2: Загвар алхам: мөр + доороос гардаг цонх

**Files:**
- Create: `src/components/sheet.jsx`: `Sheet({ open, title, onClose, children })`, `PickRow({ label, value, swatch, onClick })`
- Modify: `src/steps.jsx`: `Style`-ийг `MaterialRows` болгож солих; тавцан, хормогчийг мөр болгох; нугасыг segmented `Choice cols={2}`.

**Interfaces:**
- Consumes: `cfg.upperFacade` (Task 1), `BOARDS`, `colorOptions`, `validColor`, `swatchBackground`.

- [ ] **Step 1:** `Sheet`: `role="dialog" aria-modal`, Esc/дэвсгэр/× хаана, нээгдэхэд focus авна, `body` scroll түгжинэ. Утсанд доороос (`max-h-[80dvh]`, `rounded-t-2xl`), `sm:` дээр голд.
- [ ] **Step 2:** Хавтан + өнгө цонх: хавтангийн 3 товч (сонгоход өнгө `validColor`-оор засагдана, цонх нээлттэй), өнгөний grid (дармагц `onClose`).
- [ ] **Step 3:** `npx vite build` + puppeteer: Загвар алхам утсан дээр (390×844) нэг дэлгэцэнд багтана; «Доод шүүгээ» → «Hansol» → «Ногоон» дарахад 3D доод шүүгээ ногоон, цонх хаагдсан.
- [ ] **Step 4: Commit.**

### Task 3: LED жинхэнэ гэрэл

**Files:**
- Modify: `src/three/parts.jsx`: `LedStrip({ p, len, depthZ, rotation })`: emissive тууз (`#ffe2a0`, intensity ≥ 4) + `spotLight` (өнгө `#ffc879`, доош, angle ~1.1, penumbra 0.8, distance 1.2).
- Modify: `Kitchen3D.jsx` (UpperRun: run бүрт 1 гэрэл, А ханад урт бол 2), `Cabinet3D.jsx`, `Tv3D.jsx`.

- [ ] **Step 1:** Хэрэгжүүлэх; нийт spotLight ≤ 4.
- [ ] **Step 2:** puppeteer screenshot: LED on/off хоёр зураг, тавцан дээр шар толбо харагдана.
- [ ] **Step 3: Commit.**

### Task 4: Нарс ногоон + гууль палитр

**Files:**
- Modify: `src/index.css` (token, `.tape`/`.tape-tag` → `.dim-tag` нимгэн ногоон шошго гууль зураастай, `.edge-on` гууль), `src/AppView.jsx`, `src/components/ui.jsx`, `src/components/icons.jsx`, `src/App.jsx` (татах зургийн өнгө), `index.html` theme-color, `public/icon.svg`.

- [ ] **Step 1:** Token солих: `tape`→`brass`, `graphite`→`pine` гэх мэт; бүх класс шинэчлэх.
- [ ] **Step 2:** `npx vitest run && npx vite build`; puppeteer 4 утас + desktop screenshot, хэвтээ overflow байхгүй.
- [ ] **Step 3: Commit, push, `npx vercel deploy --prod --yes`, шууд сайт дээр screenshot.**
