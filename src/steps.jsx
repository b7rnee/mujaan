import { useCallback, useState } from 'react'
import { Section, Stepper, Choice, Toggle, Counter } from './components/ui.jsx'
import { Sheet, PickRow, OptionChips, ColorGrid } from './components/sheet.jsx'
import { ShapeIcon } from './components/icons.jsx'
import { AccessoryArt } from './components/accessories.jsx'
import { PRICES } from './prices.js'
import { formatMnt } from './pricing.js'
import {
  SHAPES, UPPERS, BOARDS, COUNTERTOPS, COUNTER_COLORS, BACKSPLASHES, backsplashColors, validBacksplashColor,
  KITCHEN_EXTRAS, DOORS, TV_LAYOUTS, LIMITS, boardOf, byId, colorOf, colorOptions, validColor,
} from './options.js'

const Services = ({ cfg, set }) => (
  <Section title="Үйлчилгээ">
    <Toggle label="Угсралт, суурилуулалт" hint="Мастер ирж угсарна" checked={cfg.install} onChange={(v) => set({ install: v })} />
    <Toggle label="Хүргэлт" hint="Улаанбаатар дотор" checked={cfg.delivery} onChange={(v) => set({ delivery: v })} />
  </Section>
)

// Загвар: мөр бүр сонгосон зүйлээ л харуулна, дарахад доороос цонх гарна.
// Хавтан + өнгө цонхонд: хавтан солиход цонх нээлттэй үлдэнэ, өнгө дармагц хаагдана.
function StylePanel({ type, cfg, set }) {
  const [sheet, setSheet] = useState(null)
  const close = useCallback(() => setSheet(null), [])
  const kitchen = type === 'kitchen'
  const parts = [{ key: 'lower', label: kitchen ? 'Доод шүүгээ' : 'Хаалганы хавтан', board: 'facade', color: 'facadeColor' }]
  if (kitchen && cfg.uppers !== 'none') parts.push({ key: 'upper', label: 'Дээд шүүгээ', board: 'upperFacade', color: 'upperColor' })
  const part = parts.find((p) => p.key === sheet)
  const ctop = byId(COUNTERTOPS, cfg.countertop)
  const ccol = byId(COUNTER_COLORS, cfg.counterColor)
  const bcol = kitchen ? byId(backsplashColors(cfg.backsplash), cfg.backsplashColor) : null
  return (
    <>
      <Section title="Өнгө, материал" hint="Дарж сонгоно">
        <div className="space-y-2">
          {parts.map((p) => {
            const c = { id: cfg[p.color], ...colorOf(cfg[p.color]) }
            return <PickRow key={p.key} label={p.label} value={`${boardOf(cfg[p.board]).label} · ${c.label}`} swatch={c} onClick={() => setSheet(p.key)} />
          })}
          {kitchen && (
            <>
              <PickRow label="Тавцан" value={`${ctop.label} · ${ccol.label}`} swatch={ccol} onClick={() => setSheet('countertop')} />
              <PickRow label="Хормогч" value={`${byId(BACKSPLASHES, cfg.backsplash).label} · ${bcol.label}`} swatch={bcol} onClick={() => setSheet('backsplash')} />
            </>
          )}
        </div>
      </Section>

      <Sheet open={!!part} title={part?.label ?? ''} onClose={close}>
        {part && (
          <div className="space-y-5">
            <Section title="Хавтан" hint="₮ олон байх тусам үнэтэй">
              <OptionChips
                options={BOARDS}
                value={cfg[part.board]}
                onChange={(b) => set({ [part.board]: b, [part.color]: validColor(b, cfg[part.color]) })}
              />
            </Section>
            <Section title="Өнгө">
              <ColorGrid
                options={colorOptions(boardOf(cfg[part.board]).colors)}
                value={cfg[part.color]}
                onPick={(c) => {
                  set({ [part.color]: c })
                  close()
                }}
              />
            </Section>
          </div>
        )}
      </Sheet>
      <Sheet open={sheet === 'countertop'} title="Тавцан" onClose={close}>
        <div className="space-y-5">
          <Section title="Материал">
            <OptionChips options={COUNTERTOPS} value={cfg.countertop} onChange={(v) => set({ countertop: v })} />
          </Section>
          <Section title="Өнгө">
            <ColorGrid
              options={COUNTER_COLORS}
              value={cfg.counterColor}
              onPick={(c) => {
                set({ counterColor: c })
                close()
              }}
            />
          </Section>
        </div>
      </Sheet>
      <Sheet open={sheet === 'backsplash'} title="Хормогч (фартук)" onClose={close}>
        <div className="space-y-5">
          <Section title="Төрөл" hint="Тавцан ба дээд шүүгээний хоорондох хана">
            <OptionChips
              options={BACKSPLASHES}
              value={cfg.backsplash}
              onChange={(v) => set({ backsplash: v, backsplashColor: validBacksplashColor(v, cfg.backsplashColor) })}
            />
          </Section>
          <Section title="Өнгө">
            <ColorGrid
              options={backsplashColors(cfg.backsplash)}
              value={cfg.backsplashColor}
              onPick={(c) => {
                set({ backsplashColor: c })
                close()
              }}
            />
          </Section>
        </div>
      </Sheet>
    </>
  )
}

const dims = (type, cfg, set, fields) =>
  fields.map(([key, label]) => (
    <Stepper
      key={key}
      label={label}
      value={cfg[key]}
      min={LIMITS[type][key][0]}
      max={LIMITS[type][key][1]}
      onChange={(v) => set({ [key]: v })}
    />
  ))

export function getSteps(type, cfg, set) {
  if (type === 'kitchen') {
    const walls = [['A', 'А хана']]
    if (cfg.shape !== 'I') walls.push(['B', 'Б хана'])
    if (cfg.shape === 'U') walls.push(['C', 'В хана'])
    return [
      {
        title: 'Хэлбэр',
        body: (
          <>
            <Section title="Гал тогоо хэдэн хана эзлэх вэ?">
              <Choice options={SHAPES} value={cfg.shape} onChange={(v) => set({ shape: v })} cols={3} icon={(id, on) => <ShapeIcon id={id} on={on} />} />
            </Section>
            <Toggle label="ТЭК ширээ" hint="Голд нь тусдаа шүүгээ-ширээ" checked={cfg.island} onChange={(v) => set({ island: v })} />
          </>
        ),
      },
      {
        title: 'Хэмжээ',
        body: (
          <>
            <Section title="Хананы урт" hint="Хананы нэг булангаас нөгөө булан хүртэл метрээр хэмжинэ">
              {dims('kitchen', cfg, set, walls)}
              {cfg.island && dims('kitchen', cfg, set, [['islandLen', 'ТЭК ширээний урт']])}
            </Section>
            <Section title="Таазны өндөр" hint="Шалнаас тааз хүртэл. Ихэнх байранд 250–280 см">
              {dims('kitchen', cfg, set, [['H', 'Өндөр']])}
            </Section>
            <Section title="Дээд шүүгээ">
              <Choice options={UPPERS} value={cfg.uppers} onChange={(v) => set({ uppers: v })} cols={3} />
            </Section>
          </>
        ),
      },
      {
        title: 'Загвар',
        body: (
          <>
            <StylePanel type="kitchen" cfg={cfg} set={set} />
          </>
        ),
      },
      {
        title: 'Нэмэлт',
        body: (
          <>
            <Section title="Ухаалаг тоноглол" hint="Дарж нэмнэ">
              <div className="grid grid-cols-2 gap-2">
                {KITCHEN_EXTRAS.map((e) => (
                  <ExtraCard key={e.id} item={e} on={!!cfg.extras[e.id]} onToggle={() => set({ extras: { ...cfg.extras, [e.id]: !cfg.extras[e.id] } })} />
                ))}
              </div>
            </Section>
            <Services cfg={cfg} set={set} />
          </>
        ),
      },
    ]
  }

  if (type === 'tv') {
    return [
      {
        title: 'Хэмжээ',
        body: (
          <>
            <Section title="Ямар хэлбэртэй вэ?">
              <Choice options={TV_LAYOUTS} value={cfg.layout} onChange={(v) => set({ layout: v })} />
            </Section>
            <Section title="Хэмжээ" hint="Хананы өргөн, таазны өндөр">
              {dims('tv', cfg, set, cfg.layout === 'full' ? [['W', 'Өргөн'], ['H', 'Өндөр']] : [['W', 'Өргөн']])}
            </Section>
          </>
        ),
      },
      {
        title: 'Загвар',
        body: (
          <>
            <StylePanel type="tv" cfg={cfg} set={set} />
            <Toggle label="Модон рейк хавтан" hint="Зурагтын ард босоо модон зураас" checked={cfg.panel} onChange={(v) => set({ panel: v })} />
          </>
        ),
      },
      {
        title: 'Нэмэлт',
        body: (
          <>
            <Section title="Нэмэлт зүйлс">
              <Counter label="Шургуулга" hint="Доод тавиурт" value={cfg.drawers} onChange={(v) => set({ drawers: v })} max={6} />
              <Toggle label="LED гэрэл" hint="Тавиурын доор зөөлөн гэрэл" checked={cfg.led} onChange={(v) => set({ led: v })} />
            </Section>
            <Services cfg={cfg} set={set} />
          </>
        ),
      },
    ]
  }

  // шкаф, коридор
  const hall = type === 'hallway'
  return [
    {
      title: 'Хэмжээ',
      body: (
        <Section title="Хэмжээ" hint={hall ? 'Коридорын хананы өргөн, өндөр' : 'Шкафын өргөн, өндөр, гүн'}>
          {dims(type, cfg, set, [['W', 'Өргөн'], ['H', 'Өндөр'], ['D', 'Гүн']])}
        </Section>
      ),
    },
    {
      title: 'Хаалга',
      body: (
        <>
          <Section title="Хаалганы төрөл">
            <Choice options={DOORS} value={cfg.doors} onChange={(v) => set({ doors: v })} cols={3} />
          </Section>
          {cfg.doors !== 'open' && (
            <Toggle label="Толь" hint={hall ? 'Толин хаалга эсвэл хананы толь' : 'Хаалганы нэг хэсэг нь толь'} checked={cfg.mirror} onChange={(v) => set({ mirror: v })} />
          )}
          {hall && <Toggle label="Суудал, гутлын тавиур" hint="Гутал өмсөх суудал, дэгээ" checked={cfg.bench} onChange={(v) => set({ bench: v })} />}
        </>
      ),
    },
    { title: 'Загвар', body: <StylePanel type={type} cfg={cfg} set={set} /> },
    {
      title: 'Нэмэлт',
      body: (
        <>
          <Section title="Дотор тал">
            <Counter label="Шургуулга" hint="Доод хэсэгт татдаг шургуулга" value={cfg.drawers} onChange={(v) => set({ drawers: v })} max={9} />
            <Toggle label="LED гэрэл" hint="Дотор талд асдаг гэрэл" checked={cfg.led} onChange={(v) => set({ led: v })} />
          </Section>
          <Services cfg={cfg} set={set} />
        </>
      ),
    },
  ]
}

// «150–350 мянга ₮», сая давбал «450 мянга – 1.1 сая ₮»
const priceRange = (lo, hi) => (hi < 1_000_000 ? `${Math.round(lo / 1000)}–${Math.round(hi / 1000)} мянга ₮` : `${formatMnt(lo)} – ${formatMnt(hi)} ₮`)

// Тоноглолын карт: бодит зураг (public/accessories/<id>.jpg), нэр, үнэ. Зураг байхгүй бол дүрслэл.
function ExtraCard({ item, on, onToggle }) {
  const [lo, hi] = PRICES.kitchenExtras[item.id] ?? [0, 0]
  const [photo, setPhoto] = useState(true)
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onToggle}
      className={`relative flex flex-col overflow-hidden rounded-xl border text-left transition-colors ${
        on ? 'border-pine ring-2 ring-pine' : 'border-rule bg-sheet'
      }`}
    >
      <span className="relative block aspect-[4/3] w-full bg-mist">
        {photo ? (
          <img src={`/accessories/${item.id}.jpg`} alt="" loading="lazy" onError={() => setPhoto(false)} className="size-full object-cover" />
        ) : (
          <span className="grid size-full place-items-center">
            <AccessoryArt id={item.id} className="h-14 w-24" />
          </span>
        )}
        <span
          className={`absolute right-2 top-2 grid size-7 place-items-center rounded-full text-[14px] shadow ${
            on ? 'bg-pine text-white' : 'bg-white/90 text-transparent'
          }`}
        >
          ✓
        </span>
      </span>
      <span className={`flex flex-1 flex-col px-2.5 pb-2.5 pt-2 ${on ? 'bg-mist' : ''}`}>
        <span className="text-[14px] font-semibold leading-tight">{item.label}</span>
        <span className="mt-auto pt-1.5 font-display text-[11.5px] font-bold text-brass-deep">{priceRange(lo, hi)}</span>
      </span>
    </button>
  )
}
