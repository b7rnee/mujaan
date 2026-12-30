import { useCallback, useState } from 'react'
import { Section, Stepper, Choice, Toggle, Counter } from './components/ui.jsx'
import { Sheet, PickRow, OptionChips, ColorGrid } from './components/sheet.jsx'
import { ShapeIcon } from './components/icons.jsx'
import {
  SHAPES, UPPERS, BOARDS, COUNTERTOPS, COUNTER_COLORS, BACKSPLASHES,
  HARDWARE, KITCHEN_EXTRAS, DOORS, TV_LAYOUTS, LIMITS, boardOf, byId, colorOf, colorOptions, validColor,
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
              <PickRow label="Хормогч" value={byId(BACKSPLASHES, cfg.backsplash).label} onClick={() => setSheet('backsplash')} />
            </>
          )}
        </div>
      </Section>
      <Section title="Нугас, бариул">
        <Choice options={HARDWARE} value={cfg.hardware} onChange={(v) => set({ hardware: v })} />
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
        <p className="mb-3 text-[15px] text-dust">Тавцан ба дээд шүүгээний хоорондох хана</p>
        <OptionChips
          options={BACKSPLASHES}
          value={cfg.backsplash}
          onChange={(v) => {
            set({ backsplash: v })
            close()
          }}
        />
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
            <Toggle label="Арал ширээ" hint="Голд нь тусдаа шүүгээ-ширээ" checked={cfg.island} onChange={(v) => set({ island: v })} />
            <Toggle label="Хөргөгчний зай" hint="60 см зай үлдээнэ" checked={cfg.fridge} onChange={(v) => set({ fridge: v })} />
          </>
        ),
      },
      {
        title: 'Хэмжээ',
        body: (
          <>
            <Section title="Хананы урт" hint="Хананы нэг булангаас нөгөө булан хүртэл метрээр хэмжинэ">
              {dims('kitchen', cfg, set, walls)}
              {cfg.island && dims('kitchen', cfg, set, [['islandLen', 'Арлын урт']])}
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
            <Section title="Нэмэлт зүйлс">
              {KITCHEN_EXTRAS.map((e) => (
                <Toggle key={e.id} label={e.label} hint={e.hint} checked={cfg.extras[e.id]} onChange={(v) => set({ extras: { ...cfg.extras, [e.id]: v } })} />
              ))}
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
