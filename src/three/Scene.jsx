import { useEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { OrbitControls, Environment, Lightformer, Html } from '@react-three/drei'
import * as THREE from 'three'
import { Kitchen3D, kitchenScene } from './Kitchen3D.jsx'
import { Cabinet3D, cabinetScene } from './Cabinet3D.jsx'
import { Tv3D, tvScene } from './Tv3D.jsx'

const WALL = '#ece6dc'
const FLOOR = '#d2bfa5'
const ROOM_H = 2.7

function sceneInfo(type, cfg) {
  if (type === 'kitchen') return kitchenScene(cfg)
  if (type === 'tv') return tvScene(cfg)
  return cabinetScene(cfg)
}

// Хэмжээ өөрчлөгдөхөд камер зөөлөн шинэ байрлал руу шилжинэ
function CameraRig({ info, frameKey }) {
  const { camera, controls, size } = useThree()
  const anim = useRef(0)
  const goal = useRef({ pos: new THREE.Vector3(), target: new THREE.Vector3() })

  useEffect(() => {
    const cx = (info.minX + info.maxX) / 2
    const w = info.maxX - info.minX
    const span = Math.max(w, info.maxZ * 1.2, info.height * 1.1)
    const portrait = size.width < size.height
    const dist = span * (portrait ? 2.1 : 1.45) + 1.2
    goal.current.target.set(cx, Math.min(1.1, info.height * 0.48), info.maxZ * 0.45)
    goal.current.pos.set(cx + dist * 0.38, info.height * 0.55 + dist * 0.32, info.maxZ * 0.45 + dist)
    anim.current = 1
  }, [frameKey, size.width, size.height]) // eslint-disable-line react-hooks/exhaustive-deps

  useFrame((_, dt) => {
    if (anim.current <= 0 || !controls) return
    const k = Math.min(1, dt * 4)
    camera.position.lerp(goal.current.pos, k)
    controls.target.lerp(goal.current.target, k)
    controls.update()
    if (camera.position.distanceTo(goal.current.pos) < 0.01) anim.current = 0
  })
  return null
}

function Room({ info }) {
  const pad = 2.5
  const x0 = info.minX - pad
  const x1 = info.maxX + pad
  const wallW = x1 - x0
  const depth = Math.max(info.maxZ + 3, 4)
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[(x0 + x1) / 2, 0, depth / 2 - 0.5]} receiveShadow>
        <planeGeometry args={[wallW + 6, depth + 6]} />
        <meshStandardMaterial color={FLOOR} roughness={0.85} />
      </mesh>
      <mesh position={[(x0 + x1) / 2, ROOM_H / 2, -0.005]} receiveShadow>
        <planeGeometry args={[wallW, ROOM_H]} />
        <meshStandardMaterial color={WALL} roughness={0.95} />
      </mesh>
      {info.walls.left && (
        <mesh position={[-0.005, ROOM_H / 2, depth / 2]} rotation={[0, Math.PI / 2, 0]} receiveShadow>
          <planeGeometry args={[depth, ROOM_H]} />
          <meshStandardMaterial color={WALL} roughness={0.95} />
        </mesh>
      )}
      {info.walls.right && (
        <mesh position={[info.maxX + 0.005, ROOM_H / 2, depth / 2]} rotation={[0, -Math.PI / 2, 0]} receiveShadow>
          <planeGeometry args={[depth, ROOM_H]} />
          <meshStandardMaterial color={WALL} roughness={0.95} side={THREE.DoubleSide} />
        </mesh>
      )}
    </group>
  )
}

function Labels({ labels }) {
  return labels.map((l) => (
    <Html key={l.tag} position={l.pos} center zIndexRange={[20, 0]} style={{ pointerEvents: 'none' }}>
      <div className="whitespace-nowrap rounded-full bg-ink/85 px-2.5 py-1 text-[12px] font-bold text-white shadow-lg backdrop-blur">
        <span className="mr-1 text-clay-light opacity-80">{l.tag}</span>
        {l.text}
      </div>
    </Html>
  ))
}

export default function Scene({ type, cfg, open, glRef }) {
  const info = useMemo(() => sceneInfo(type, cfg), [type, cfg])
  const frameKey = `${type}|${cfg.shape ?? ''}|${cfg.island ?? ''}|${Math.round((info.maxX - info.minX) * 2)}|${Math.round(info.maxZ * 2)}|${Math.round(info.height * 2)}`
  const cx = (info.minX + info.maxX) / 2
  return (
    <Canvas
      shadows
      dpr={[1, 2]}
      camera={{ position: [cx + 3, 2.6, 6], fov: 38, near: 0.05, far: 60 }}
      gl={{ preserveDrawingBuffer: true, antialias: true }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping
        if (glRef) glRef.current = gl
      }}
    >
      <color attach="background" args={['#efe8dd']} />
      <fog attach="fog" args={['#efe8dd', 12, 30]} />
      <hemisphereLight args={['#fff8ee', '#b9a990', 0.55]} />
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
      <Environment resolution={256}>
        <Lightformer intensity={2} position={[0, 4, 3]} scale={[10, 4, 1]} />
        <Lightformer intensity={1.2} position={[-5, 2, 2]} rotation-y={Math.PI / 2} scale={[8, 3, 1]} />
        <Lightformer intensity={1.2} position={[5, 2, 2]} rotation-y={-Math.PI / 2} scale={[8, 3, 1]} color="#ffe9cf" />
        <Lightformer intensity={0.6} position={[0, -1, 0]} rotation-x={Math.PI / 2} scale={[10, 10, 1]} color="#d8c7ad" />
      </Environment>

      <Room info={info} />
      {type === 'kitchen' && <Kitchen3D cfg={cfg} />}
      {type === 'tv' && <Tv3D cfg={cfg} />}
      {(type === 'wardrobe' || type === 'hallway') && <Cabinet3D cfg={cfg} type={type} open={open} />}
      <Labels labels={info.labels} />

      <OrbitControls
        makeDefault
        enablePan={false}
        enableDamping
        minDistance={1.5}
        maxDistance={16}
        minPolarAngle={0.25}
        maxPolarAngle={1.5}
        minAzimuthAngle={-1.25}
        maxAzimuthAngle={1.25}
      />
      <CameraRig info={info} frameKey={frameKey} />
    </Canvas>
  )
}
