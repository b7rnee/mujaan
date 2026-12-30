# Цехийн танилцуулга PDF + холбоо барих Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Цех, хавтангийн дэлгүүрт илгээх 3 хуудас A4 танилцуулга PDF үүсгэж, сайтын нүүрэнд «Залгах» + «Танилцуулга татах» товч нэмэх.

**Architecture:** `pitch/` хавтсанд HTML эх (Начины `nachin-sponsor.html` бүтэц), puppeteer-core + системийн Chrome-оор сайтын дэлгэцийн зураг авч, HTML-ийг PDF болгож `public/`-д бичнэ. Сайт талд холбоо барих утгууд нэг `src/contact.js` файлд.

**Tech Stack:** Vite + React 19 + Tailwind 4, vitest, puppeteer-core (devDependency), Chrome `C:/Program Files/Google/Chrome/Application/chrome.exe`.

**Spec:** `docs/superpowers/specs/2026-12-30-workshop-intro-pdf-design.md`

## Global Constraints

- Утас: зөвхөн `9504 1705` (`tel:+97695041705`). Имэйл, FB байхгүй.
- Улаан `#E60023` зөвхөн лого дээр; бусад нь хар `#111`, саарал `#efefef/#767676/#dadada`, цагаан. Фонт Golos Text.
- Брэндийн нэр (Kronospan, Hansol г.м.) бичихгүй: ДСП / МДФ матт / МДФ гялгар / Евро хавтан.
- Хэрэглэгчийн тоо, статистик зохиож бичихгүй.
- Багц: Хүсэлт — эхний сар үнэгүй, дараа 20,000₮/хүсэлт; Цех хамтрагч — 300,000₮/сар; Хавтангийн дэлгүүр — 500,000₮/сар. «Үнэд НӨАТ ороогүй».
- PDF нэр: `mujaan-hamtyn-ajillagaa.pdf`.
- Утасны дэлгэц 390×664, deviceScaleFactor 3, Chrome `--use-angle=swiftshader`.

## Review Focus

- iPhone Safari дээр PDF холбоос дарахад файл нээгдэх ёстой (`download` биш энгийн `href`, `target="_blank"`) — Task 3 дахь тест холбоосын href-ийг шалгана.
- `tel:` холбоос олон улсын форматтай (`+976`) байх — Task 3 тест.
- PDF яг 3 хуудас, хуудас хооронд контент тасрахгүй — Task 2 дахь шалгалт хуудасны тоог тоолно.
- Дэлгэцийн зураг 3D бүрэн ачаалсны дараа авагдах (хоосон canvas биш) — Task 1 шалгалт файлын хэмжээ > 50KB.
- Хар хэсэгт товч 390px өргөнд багтах — Task 3-ийн гар шалгалт (скриншот).

---

### Task 1: Сайтын дэлгэцийн зургууд

**Files:**
- Create: `pitch/shots.mjs`
- Modify: `package.json` (devDependency `puppeteer-core`, script `"pitch:shots": "node pitch/shots.mjs"`)
- Output: `pitch/img/hero.png`, `pitch/img/home.png`, `pitch/img/style.png`, `pitch/img/price.png`

**Interfaces:**
- Produces: дээрх 4 PNG (Task 2 `img/*.png` гэж ашиглана). `hero.png` = нүүрний 3D хэсэг (desktop 1280×800), бусад нь утасны 390×664.

- [ ] **Step 1:** `npm i -D puppeteer-core`
- [ ] **Step 2:** `shots.mjs`: `BASE` env (default `http://localhost:4173`), Chrome-оо `executablePath`-аар, `--use-angle=swiftshader`. Нүүр → hero/home; «Загвараа гаргаж үнэ бодох» → загвар алхам (style); сүүлийн алхам (price). Canvas зурагдтал 3 сек хүлээнэ.
- [ ] **Step 3:** `npm run build && npx vite preview --port 4173` (background), дараа нь `npm run pitch:shots`.
  Expected: 4 файл, тус бүр > 50KB. Зургийг нүдээр шалгана (хоосон 3D биш).
- [ ] **Step 4:** Commit `pitch/shots.mjs pitch/img package*.json`.

### Task 2: Танилцуулга HTML → PDF

**Files:**
- Create: `pitch/mujaan-sponsor.html`, `pitch/build.mjs`
- Modify: `package.json` script `"pitch": "node pitch/build.mjs"`
- Output: `public/mujaan-hamtyn-ajillagaa.pdf`, хуулбар `C:/Users/buren/Downloads/mujaan-sponsor/mujaan-hamtyn-ajillagaa.pdf`

**Interfaces:**
- Consumes: Task 1-ийн `pitch/img/*.png`, лого `public/icon-192.png`.
- Produces: `public/mujaan-hamtyn-ajillagaa.pdf` (Task 3 холбоно).

- [ ] **Step 1:** HTML — Начины CSS бүтэц (`@page{size:A4;margin:0}`, `.page` 210×297mm), Мужааны өнгө. Хуудас:
  1. Нүүр: лого, eyebrow «Хамтын ажиллагааны санал · 2027», h1 «Тавилга хийлгэх гэж буй хүн <em>танайг олно</em>», lead (хэмжээгээ оруулж, хавтангаа сонгоод, үнээ бодсон хүн), `hero.png`, доор `mujaan.vercel.app` · `9504 1705`.
  2. «Хэрхэн ажилладаг»: home/style/price 3 утасны зураг + тайлбар (Хэмжээ → Хавтан, өнгө → Үнэ, PDF). «Танайх харагдах газар» 4 карт: Захиалгын хүсэлт (хэмжээ, хавтан, үнэ, утас танай руу), «Энэ загварыг хийх цех», Хавтан сонгох үед, PDF дээр лого.
  3. Багц 3 (Global Constraints-ийн үнэ, дунд «Цех хамтрагч» хар карт + «САНАЛ БОЛГОХ»), НӨАТ тэмдэглэл, доод хар блок «Хамтдаа ярилцъя» + Утас 9504 1705 + Вэб mujaan.vercel.app.
- [ ] **Step 2:** `build.mjs`: `page.goto(file://…)`, `document.fonts.ready`, `page.pdf({format:'A4', printBackground:true, preferCSSPageSize:true})` → public + Downloads хуулбар; мөн хуудас бүрийн PNG-ийг `pitch/out/p1..p3.png` болгож хадгална (нүдээр шалгах).
- [ ] **Step 3:** `npm run pitch`. Expected: лог `pages: 3`, (PDF-д `/Type /Page` тоо = 3). p1–p3.png-г нүдээр шалгана: тасралт, давхцал байхгүй.
- [ ] **Step 4:** Commit `pitch/ public/mujaan-hamtyn-ajillagaa.pdf package.json` (`pitch/out` gitignore).

### Task 3: Сайтад холбоо барих

**Files:**
- Create: `src/contact.js`, `src/contact.test.js`
- Modify: `src/Home.jsx` (хар «Тавилгын үйлдвэр…» хэсэг ~226-244, footer ~248-253)

**Interfaces:**
- Produces: `export const CONTACT = { phone: '9504 1705', tel: 'tel:+97695041705', pitchPdf: '/mujaan-hamtyn-ajillagaa.pdf' }`

- [ ] **Step 1: Failing test** `src/contact.test.js`:
  - `CONTACT.tel` === `'tel:+97695041705'`
  - `CONTACT.phone` === `'9504 1705'`
  - `existsSync('public' + CONTACT.pitchPdf)` === true
- [ ] **Step 2:** `npx vitest run src/contact.test.js` → FAIL (module not found).
- [ ] **Step 3:** `src/contact.js` үүсгэнэ.
- [ ] **Step 4:** `npx vitest run` → бүх тест PASS.
- [ ] **Step 5:** Home.jsx: PLACEMENTS сүлжээний доор 2 товч — цагаан «Залгах · 9504 1705» (`href={CONTACT.tel}`), хүрээтэй «Танилцуулга татах (PDF)» (`href={CONTACT.pitchPdf}` `target="_blank"` `rel="noopener"`). Footer-т `9504 1705` tel холбоос.
- [ ] **Step 6:** Build + preview, 390×664 скриншот (нүүрний хар хэсэг, footer). Товч багтсан, дарагдахуйц.
- [ ] **Step 7:** Commit, `git push origin main` (Vercel автоматаар deploy). Deploy дууссаны дараа `https://mujaan.vercel.app/mujaan-hamtyn-ajillagaa.pdf` 200 буцаахыг `curl -I`-ээр шалгана.
