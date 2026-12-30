import { useEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { OrbitControls, Environment, Lightformer, SoftShadows } from '@react-three/drei'
import { floorTexture, plasterTexture, repeated } from './textures.js'
import * as THREE from 'three'
import { Kitchen3D, kitchenScene } from './Kitchen3D.jsx'
import { Cabinet3D, cabinetScene } from './Cabinet3D.jsx'
import { Tv3D, tvScene } from './Tv3D.jsx'
import { TouchRotate } from './TouchRotate.jsx'

const BG = '#efefef'
const WALL = '#e9ece9'
const FRAME_SECONDS = 1.1

function sceneInfo(type, cfg) {
  if (type === 'kitchen') return kitchenScene(cfg)
  if (type === 'tv') return tvScene(cfg)
  return cabinetScene(cfg)
}

// Хэмжээ өөрчлөгдөхөд камер шинэ байрлал руу ~1 секунд гулсана.
// Хэрэглэгч эргүүлж эхэлмэгц шууд зогсоно, тэгэхгүй бол буцааж татаад байдаг.
function CameraRig({ info, frameKey }) {
  const { camera, controls, size } = useThree()
  const timeLeft = useRef(0)
  const goal = useRef({ pos: new THREE.Vector3(), target: new THREE.Vector3() })

  useEffect(() => {
    const cx = (info.minX + info.maxX) / 2
    const w = info.maxX - info.minX
    const tanHalf = Math.tan((38 / 2) * (Math.PI / 180))
    const aspect = size.width / size.height
    const fitH = info.height / 2 / tanHalf
    const fitW = (Math.max(w, info.maxZ) * 1.1) / 2 / (tanHalf * aspect)
    const dist = Math.max(fitH, fitW) * 1.1 + info.maxZ * 0.3
    goal.current.target.set(cx, info.height * 0.5, info.maxZ * 0.45)
    goal.current.pos.set(cx + dist * 0.36, info.height * 0.5 + dist * 0.28, info.maxZ * 0.45 + dist)
    timeLeft.current = FRAME_SECONDS
  }, [frameKey, size.width, size.height]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!controls) return
    const stop = () => (timeLeft.current = 0)
    controls.addEventListener('start', stop)
    return () => controls.removeEventListener('start', stop)
  }, [controls])

  useFrame((_, dt) => {
    if (timeLeft.current <= 0 || !controls) return
    timeLeft.current -= dt
    const k = Math.min(1, dt * 5)
    camera.position.lerp(goal.current.pos, k)
    controls.target.lerp(goal.current.target, k)
    controls.update()
  })
  return null
}

// Дэвсгэр, гэрэл, зөөлөн сүүдэр, тусгал: тохируулагч болон нүүр хуудасны 3D хоёулаа ашиглана
export function Studio({ cx }) {
  return (
    <>
      <color attach="background" args={[BG]} />
      <fog attach="fog" args={[BG, 12, 30]} />
      <hemisphereLight args={['#f7f9fb', '#b8ad9a', 0.6]} />
      <directionalLight
        position={[cx + 3, 5.5, 5]}
        intensity={1.6}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-6}
        shadow-camera-right={6}
        shadow-camera-top={6}
        shadow-camera-bottom={-6}
        shadow-bias={-0.0004}
        shadow-normalBias={0.02}
      />
      {/* Зөөлөн, бодит сүүдэр (PCSS): шүүгээний доор, хоорондох сүүдэр хурц биш */}
      <SoftShadows size={14} samples={8} focus={0.6} />
      <Environment resolution={256}>
        <color attach="background" args={['#d4d8da']} />
        <Lightformer intensity={2} position={[0, 4, 3]} scale={[10, 4, 1]} />
        <Lightformer intensity={1.2} position={[-5, 2, 2]} rotation-y={Math.PI / 2} scale={[8, 3, 1]} />
        <Lightformer intensity={1.1} position={[5, 2, 2]} rotation-y={-Math.PI / 2} scale={[8, 3, 1]} color="#fff3e0" />
        {/* урд талын «цонх»: гялгар хаалган дээр тусгал үүсгэнэ */}
        <Lightformer form="rect" intensity={1.6} position={[1.5, 2.2, 6]} rotation-y={Math.PI} scale={[2.5, 1.6, 1]} />
        <Lightformer intensity={0.6} position={[0, -1, 0]} rotation-x={Math.PI / 2} scale={[10, 10, 1]} color="#d6c8b0" />
      </Environment>
    </>
  )
}

// Шал ба ар хана л үлдээнэ: хажуу хана харах өнцгийг хаадаг
export function Room({ info }) {
  const roomH = info.ceiling ?? 2.7
  const pad = 2.5
  const x0 = info.minX - pad
  const x1 = info.maxX + pad
  const depth = Math.max(info.maxZ + 3, 4)
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[(x0 + x1) / 2, 0, depth / 2 - 0.5]} receiveShadow>
        <planeGeometry args={[x1 - x0 + 6, depth + 6]} />
        <meshStandardMaterial color="#ffffff" map={repeated(floorTexture(), (x1 - x0 + 6) / 1.2, (depth + 6) / 1.2)} roughness={0.7} />
      </mesh>
      <mesh position={[(x0 + x1) / 2, roomH / 2, -0.005]} receiveShadow>
        <planeGeometry args={[x1 - x0, roomH]} />
        <meshStandardMaterial color="#ffffff" map={repeated(plasterTexture(WALL), (x1 - x0) / 2, roomH / 2)} roughness={0.95} />
      </mesh>
    </group>
  )
}

// PDF-д зориулж 4 талаас зураг авна: түр камераар зурж, тэр даруй уншаад буцааж сэргээнэ.
// (preserveDrawingBuffer-гүй тул render хийсэн даруйдаа toDataURL дуудна)
const VIEW_W = 1200
const VIEW_H = 840
function Capturer({ captureRef, info }) {
  const { gl, scene, camera } = useThree()
  useEffect(() => {
    if (!captureRef) return
    captureRef.current = () => {
      const prevSize = gl.getSize(new THREE.Vector2())
      const prevRatio = gl.getPixelRatio()
      gl.setPixelRatio(1)
      gl.setSize(VIEW_W, VIEW_H, false)
      const cam = new THREE.PerspectiveCamera(35, VIEW_W / VIEW_H, 0.05, 80)
      const cx = (info.minX + info.maxX) / 2
      const w = info.maxX - info.minX
      const target = new THREE.Vector3(cx, info.height * 0.42, info.maxZ * 0.45)
      const tanHalf = Math.tan((35 / 2) * (Math.PI / 180))
      const fitH = info.height / 2 / tanHalf
      const fitW = (Math.max(w, info.maxZ) * 1.1) / 2 / (tanHalf * (VIEW_W / VIEW_H))
      const d = Math.max(fitH, fitW) * 1.12 + info.maxZ * 0.5
      const views = [
        ['Урдаас', [cx, target.y + d * 0.12, target.z + d]],
        ['Зүүн талаас', [cx - d * 0.55, target.y + d * 0.26, target.z + d * 0.85]],
        ['Баруун талаас', [cx + d * 0.55, target.y + d * 0.26, target.z + d * 0.85]],
        ['Дээрээс', [cx, target.y + d * 1.05, target.z + d * 0.32]],
      ]
      const shots = views.map(([label, p]) => {
        cam.position.set(p[0], p[1], p[2])
        cam.lookAt(target)
        gl.render(scene, cam)
        return { label, src: gl.domElement.toDataURL('image/jpeg', 0.92), w: VIEW_W, h: VIEW_H }
      })
      gl.setPixelRatio(prevRatio)
      gl.setSize(prevSize.x, prevSize.y, false)
      gl.render(scene, camera)
      return shots
    }
  }, [gl, scene, camera, info, captureRef])
  return null
}

// Хэмжээсийн шугам: from → to, хоёр үзүүрт нь tick чиглэлд богино зураас (архитектурын зураг шиг)
function DimLines({ dims }) {
  const positions = useMemo(() => {
    const pts = []
    for (const { from, to, tick } of dims) {
      pts.push(...from, ...to)
      for (const p of [from, to]) {
        pts.push(p[0] - tick[0], p[1] - tick[1], p[2] - tick[2], p[0] + tick[0], p[1] + tick[1], p[2] + tick[2])
      }
    }
    return new Float32Array(pts)
  }, [dims])
  return (
    <lineSegments key={positions.length}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <lineBasicMaterial color="#111111" />
    </lineSegments>
  )
}

const along = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]

// Хэмжээний шошго: 3D цэгийг дэлгэц рүү буулгаж, Canvas-ын дээрх div-ийг хөдөлгөнө
// (drei <Html> эхний шошгоны агуулгыг хоосон гаргадаг тул өөрсдөө зурна)
function LabelProjector({ labels, refs }) {
  const v = useMemo(() => new THREE.Vector3(), [])
  useFrame(({ camera, size }) => {
    labels.forEach((l, i) => {
      const el = refs.current[i]
      if (!el) return
      v.set(l.pos[0], l.pos[1], l.pos[2]).project(camera)
      const x = ((v.x + 1) / 2) * size.width
      const y = ((1 - v.y) / 2) * size.height
      el.style.transform = `translate(-50%, -50%) translate(${x}px, ${y}px)`
      el.style.opacity = v.z > 1 ? '0' : '1'
    })
  })
  return null
}

function LabelLayer({ labels, refs }) {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      {labels.map((l, i) => (
        <div key={l.tag} ref={(el) => (refs.current[i] = el)} className="dim-tag absolute left-0 top-0 opacity-0">
          <span className="dim-tag__name">{l.tag}</span>
          <span className="dim-tag__value">{l.text}</span>
        </div>
      ))}
    </div>
  )
}

export default function Scene({ type, cfg, open, captureRef }) {
  const info = useMemo(() => sceneInfo(type, cfg), [type, cfg])
  const frameKey = `${type}|${cfg.shape ?? ''}|${cfg.island ?? ''}|${Math.round((info.maxX - info.minX) * 2)}|${Math.round(info.maxZ * 2)}|${Math.round(info.height * 2)}`
  const cx = (info.minX + info.maxX) / 2
  const labelRefs = useRef([])
  const labels = useMemo(() => info.dims.map((d) => ({ tag: d.tag, text: d.text, pos: along(d.from, d.to, d.at ?? 0.5) })), [info])
  return (
    <div className="relative h-full w-full select-none [-webkit-touch-callout:none]" onContextMenu={(e) => e.preventDefault()}>
      <Canvas
        shadows
        dpr={[1, 2]}
        camera={{ position: [cx + 3, 2.6, 6], fov: 38, near: 0.05, far: 60 }}
        gl={{ antialias: true }}
        onCreated={({ gl }) => {
          gl.toneMapping = THREE.NeutralToneMapping
        }}
      >
        <Studio cx={cx} />

        <Room info={info} />
        {type === 'kitchen' && <Kitchen3D cfg={cfg} />}
        {type === 'tv' && <Tv3D cfg={cfg} />}
        {(type === 'wardrobe' || type === 'hallway') && <Cabinet3D cfg={cfg} type={type} open={open} />}
        <DimLines dims={info.dims} />
        <LabelProjector labels={labels} refs={labelRefs} />

        <OrbitControls
          makeDefault
          enablePan={false}
          enableDamping
          minDistance={1.5}
          maxDistance={16}
          minPolarAngle={0.25}
          maxPolarAngle={1.5}
          minAzimuthAngle={-1.35}
          maxAzimuthAngle={1.35}
        />
        <TouchRotate />
        <CameraRig info={info} frameKey={frameKey} />
        <Capturer captureRef={captureRef} info={info} />
      </Canvas>
      <LabelLayer labels={labels} refs={labelRefs} />
    </div>
  )
}
