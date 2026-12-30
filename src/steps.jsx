import { Section, Stepper, Choice, Swatches, Toggle, Counter, swatchBackground } from './components/ui.jsx'
import { ShapeIcon } from './components/icons.jsx'
import {
  SHAPES, UPPERS, BOARDS, COUNTERTOPS, COUNTER_COLORS, BACKSPLASHES,
  HARDWARE, KITCHEN_EXTRAS, DOORS, TV_LAYOUTS, LIMITS, boardOf, colorOptions, validColor,
} from './options.js'

const Services = ({ cfg, set }) => (
  <Section title="Үйлчилгээ">
    <Toggle label="Угсралт, суурилуулалт" hint="Мастер ирж угсарна" checked={cfg.install} onChange={(v) => set({ install: v })} />
    <Toggle label="Хүргэлт" hint="Улаанбаатар дотор" checked={cfg.delivery} onChange={(v) => set({ delivery: v })} />
  </Section>
)

// Хавтан солиход тухайн хавтанд байхгүй өнгийг эхний өнгөөр солино
const pickBoard = (cfg, set) => (facade) => {
  const patch = { facade, facadeColor: validColor(facade, cfg.facadeColor) }
  if ('upperColor' in cfg) patch.upperColor = validColor(facade, cfg.upperColor)
  set(patch)
}

const Style = ({ cfg, set, twoTone = false }) => {
  const colors = colorOptions(boardOf(cfg.facade).colors)
  return (
    <>
      <Section title="Хаалганы хавтан" hint="₮ тэмдэг олон байх тусам үнэтэй">
        <Choice options={BOARDS} value={cfg.facade} onChange={pickBoard(cfg, set)} cols={1} extra={boardChips} />
      </Section>
      <Section title={twoTone ? 'Доод шүүгээний өнгө' : 'Өнгө'}>
        <Swatches options={colors} value={cfg.facadeColor} onChange={(v) => set({ facadeColor: v })} />
      </Section>
      {twoTone && (
        <Section title="Дээд шүүгээний өнгө" hint="Доодтой ижил эсвэл өөр өнгө">
          <Swatches options={colors} value={cfg.upperColor} onChange={(v) => set({ upperColor: v })} />
        </Section>
      )}
      <Section title="Нугас, бариул">
        <Choice options={HARDWARE} value={cfg.hardware} onChange={(v) => set({ hardware: v })} />
      </Section>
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
            <Style cfg={cfg} set={set} twoTone={cfg.uppers !== 'none'} />
            <Section title="Тавцан">
              <Choice options={COUNTERTOPS} value={cfg.countertop} onChange={(v) => set({ countertop: v })} cols={1} />
              <Swatches options={COUNTER_COLORS} value={cfg.counterColor} onChange={(v) => set({ counterColor: v })} />
            </Section>
            <Section title="Хормогч (фартук)" hint="Тавцан ба дээд шүүгээний хоорондох хана">
              <Choice options={BACKSPLASHES} value={cfg.backsplash} onChange={(v) => set({ backsplash: v })} />
            </Section>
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
            <Style cfg={cfg} set={set} />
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
    { title: 'Загвар', body: <Style cfg={cfg} set={set} /> },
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

// Хавтангийн картан дээр тухайн хавтангийн өнгөнүүдийн жижиг дээж
function boardChips(board) {
  return (
    <span className="mt-1.5 flex gap-1" aria-hidden="true">
      {colorOptions(board.colors).map((c) => (
        <span key={c.id} className="h-4 w-7 rounded-[3px] border border-black/10" style={{ background: swatchBackground(c) }} />
      ))}
    </span>
  )
}
