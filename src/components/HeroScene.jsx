/**
 * HeroScene.jsx  –  React Three Fiber 3D background for the hero section.
 *
 * What's inside:
 *  • Rotating icosahedron wireframe (outer shell) – mouse-reactive
 *  • Inner glowing metallic sphere that spins independently
 *  • Three floating torus rings at staggered angles
 *  • Sparkles particle cloud (via @react-three/drei)
 *  • Soft point-light rim-lighting in blue / indigo
 *
 * Performance:
 *  • dpr capped at [1, 1.5] to limit GPU fill-rate on high-DPI screens
 *  • All geometries / materials created once with useMemo and disposed on unmount
 *  • Mouse tracked via window-level listener → ref-mutated (no re-renders)
 *  • powerPreference: "high-performance" for integrated/discrete GPU hint
 */

import { useRef, useEffect, useMemo, Suspense, Component } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Sparkles, Float, MeshWobbleMaterial } from '@react-three/drei'
import * as THREE from 'three'
import { personalInfo } from '../constants/data'

// ─── WebGL support detection ───────────────────────────────────────────────
function isWebGLAvailable() {
  try {
    const canvas = document.createElement('canvas')
    return !!(
      window.WebGLRenderingContext &&
      (canvas.getContext('webgl') || canvas.getContext('experimental-webgl'))
    )
  } catch {
    return false
  }
}

// ─── Error boundary to catch WebGL runtime errors ─────────────────────────
class WebGLErrorBoundary extends Component {
  constructor(props) { super(props); this.state = { hasError: false } }
  static getDerivedStateFromError() { return { hasError: true } }
  render() {
    if (this.state.hasError) return this.props.fallback ?? null
    return this.props.children
  }
}

// ─── Inner glowing sphere ──────────────────────────────────────────────────
function CoreSphere({ isDark }) {
  const meshRef = useRef()

  const geometry = useMemo(() => new THREE.SphereGeometry(0.85, 64, 64), [])
  const material = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color:              isDark ? '#1e3a8a' : '#3b82f6',
        emissive:           '#3b82f6',
        emissiveIntensity:  isDark ? 0.45 : 0.25,
        roughness:          0.2,
        metalness:          0.9,
        transparent:        true,
        opacity:            0.9,
      }),
    [isDark]
  )

  useEffect(() => () => { geometry.dispose(); material.dispose() }, [geometry, material])

  useFrame((_, dt) => {
    if (!meshRef.current) return
    meshRef.current.rotation.y += dt * 0.18
    meshRef.current.rotation.z += dt * 0.06
  })

  return <mesh ref={meshRef} geometry={geometry} material={material} />
}

// ─── Outer wireframe icosahedron ───────────────────────────────────────────
function WireShell() {
  const meshRef = useRef()

  const geometry = useMemo(() => new THREE.IcosahedronGeometry(1.42, 1), [])
  const material = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color:       '#6366f1',
        wireframe:   true,
        transparent: true,
        opacity:     0.55,
      }),
    []
  )

  useEffect(() => () => { geometry.dispose(); material.dispose() }, [geometry, material])

  useFrame((_, dt) => {
    if (!meshRef.current) return
    meshRef.current.rotation.x -= dt * 0.08
    meshRef.current.rotation.y += dt * 0.12
  })

  return <mesh ref={meshRef} geometry={geometry} material={material} />
}

// ─── Floating torus ring ───────────────────────────────────────────────────
function TorusRing({ rotationOffset = [0, 0, 0], speed = 0.3, color = '#3b82f6', opacity = 0.4 }) {
  const meshRef = useRef()

  const geometry = useMemo(() => new THREE.TorusGeometry(1.8, 0.012, 8, 80), [])
  const material = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color,
        transparent: true,
        opacity,
      }),
    [color, opacity]
  )

  useEffect(() => () => { geometry.dispose(); material.dispose() }, [geometry, material])

  useFrame((_, dt) => {
    if (!meshRef.current) return
    meshRef.current.rotation.z += dt * speed
  })

  return (
    <mesh
      ref={meshRef}
      geometry={geometry}
      material={material}
      rotation={rotationOffset}
    />
  )
}

// ─── Floating energy orbs ──────────────────────────────────────────────────
function EnergyOrbs() {
  const orbs = useMemo(
    () => [
      { pos: [2.2,  0.8, -0.5], color: '#60a5fa', s: 0.09 },
      { pos: [-2.0, -0.6, 0.3], color: '#818cf8', s: 0.07 },
      { pos: [0.8,  2.0, -1.0], color: '#34d399', s: 0.08 },
      { pos: [-1.5, 1.4, 0.8],  color: '#f472b6', s: 0.06 },
      { pos: [1.8, -1.6, 0.2],  color: '#fbbf24', s: 0.07 },
    ],
    []
  )

  return (
    <>
      {orbs.map(({ pos, color, s }, i) => (
        <Float key={i} speed={1.4 + i * 0.3} rotationIntensity={0.4} floatIntensity={0.8}>
          <mesh position={pos}>
            <sphereGeometry args={[s, 12, 12]} />
            <meshBasicMaterial color={color} transparent opacity={0.85} />
          </mesh>
        </Float>
      ))}
    </>
  )
}

// ─── Mouse-reactive master group ──────────────────────────────────────────
function Scene({ isDark }) {
  const groupRef = useRef()
  const mouse    = useRef({ x: 0, y: 0 })

  // Track mouse globally — no pointer-events dependency on the canvas
  useEffect(() => {
    const onMove = (e) => {
      mouse.current.x = (e.clientX / window.innerWidth)  * 2 - 1
      mouse.current.y = (e.clientY / window.innerHeight) * 2 - 1
    }
    window.addEventListener('mousemove', onMove, { passive: true })
    return () => window.removeEventListener('mousemove', onMove)
  }, [])

  useFrame((_, _dt) => {
    if (!groupRef.current) return
    groupRef.current.rotation.y = THREE.MathUtils.lerp(
      groupRef.current.rotation.y,
      mouse.current.x * 0.55,
      0.04
    )
    groupRef.current.rotation.x = THREE.MathUtils.lerp(
      groupRef.current.rotation.x,
      -mouse.current.y * 0.35,
      0.04
    )
  })

  return (
    <group ref={groupRef}>
      {/* Lights */}
      <ambientLight intensity={isDark ? 0.35 : 0.55} />
      <pointLight position={[4, 4, 4]}   intensity={isDark ? 2.5 : 1.8} color="#3b82f6" />
      <pointLight position={[-4, -3, -4]} intensity={isDark ? 1.5 : 1.0} color="#6366f1" />
      <pointLight position={[0,  5, -2]}  intensity={isDark ? 1.0 : 0.7} color="#60a5fa" />

      {/* Core elements */}
      <CoreSphere isDark={isDark} />
      <WireShell />

      {/* Rings at different angles */}
      <TorusRing rotationOffset={[Math.PI / 2, 0, 0]}         speed={0.22} color="#3b82f6" opacity={0.45} />
      <TorusRing rotationOffset={[Math.PI / 4, Math.PI / 6, 0]} speed={0.18} color="#6366f1" opacity={0.35} />
      <TorusRing rotationOffset={[0, Math.PI / 3, Math.PI / 5]} speed={0.28} color="#60a5fa" opacity={0.25} />

      {/* Floating outer orbs */}
      <EnergyOrbs />

      {/* Sparkle particle cloud */}
      <Sparkles
        count={90}
        scale={5}
        size={2.5}
        speed={0.35}
        opacity={isDark ? 0.7 : 0.5}
        color="#93c5fd"
      />
    </group>
  )
}

// ─── Static fallback card shown when WebGL is unavailable ─────────────────
function HeroFallback() {
  const skills = ['Python', 'ML / NLP', 'React', 'Node.js', 'SQL', 'Git']
  return (
    <div className="relative w-full h-full flex items-center justify-center select-none">
      {/* Glow ring */}
      <div className="absolute w-72 h-72 rounded-full bg-primary-500/10 blur-3xl" />

      {/* Card */}
      <div
        className="relative z-10 flex flex-col items-center gap-5
                   w-72 sm:w-80 lg:w-[340px]
                   p-8 rounded-3xl
                   bg-white/70 dark:bg-slate-900/70
                   border border-slate-200/60 dark:border-slate-700/60
                   shadow-2xl shadow-primary-500/10 dark:shadow-primary-500/20
                   backdrop-blur-xl"
      >
        {/* Avatar / icon */}
        <div className="relative w-24 h-24 rounded-full
                        bg-gradient-to-br from-primary-500 to-accent
                        flex items-center justify-center
                        shadow-lg shadow-primary-500/40
                        ring-4 ring-white/30 dark:ring-slate-800/40">
          <span className="text-4xl select-none" aria-hidden="true">🤖</span>
          {/* Status dot */}
          <span className="absolute bottom-1 right-1 w-4 h-4 rounded-full
                           bg-emerald-400 border-2 border-white dark:border-slate-900" />
        </div>

        {/* Name & title */}
        <div className="text-center">
          <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100 leading-tight">
            {personalInfo.name}
          </h2>
          <p className="mt-1 text-xs text-primary-600 dark:text-primary-400 font-mono tracking-wide">
            AI &amp; ML Developer
          </p>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            Co-founder @ Elder AI Swaram
          </p>
        </div>

        {/* Divider */}
        <div className="w-full h-px bg-gradient-to-r from-transparent via-slate-300 dark:via-slate-600 to-transparent" />

        {/* Skills pills */}
        <div className="flex flex-wrap justify-center gap-2">
          {skills.map((s) => (
            <span
              key={s}
              className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold
                         bg-primary-50 dark:bg-primary-900/40
                         text-primary-700 dark:text-primary-300
                         border border-primary-200/60 dark:border-primary-700/40"
            >
              {s}
            </span>
          ))}
        </div>

        {/* Stats row */}
        <div className="flex items-center justify-around w-full gap-2">
          {[
            { label: 'Projects', value: '3+' },
            { label: 'Skills', value: '12+' },
            { label: 'Volunteering', value: '2' },
          ].map(({ label, value }) => (
            <div key={label} className="flex flex-col items-center">
              <span className="text-lg font-extrabold text-primary-600 dark:text-primary-400">
                {value}
              </span>
              <span className="text-[10px] text-slate-400 dark:text-slate-500">{label}</span>
            </div>
          ))}
        </div>

        {/* Decorative dots */}
        <div className="absolute -top-3 -right-3 w-6 h-6 rounded-full bg-accent/40 blur-sm" />
        <div className="absolute -bottom-2 -left-2 w-4 h-4 rounded-full bg-primary-400/40 blur-sm" />
      </div>
    </div>
  )
}


export default function HeroScene({ isDark = true }) {
  if (!isWebGLAvailable()) return <HeroFallback />

  return (
    <WebGLErrorBoundary fallback={<HeroFallback />}>
      <Canvas
        camera={{ position: [0, 0, 5], fov: 42 }}
        gl={{
          antialias:        true,
          alpha:            true,
          powerPreference:  'high-performance',
          preserveDrawingBuffer: false,
        }}
        dpr={[1, 1.5]}
        style={{ background: 'transparent' }}
      >
        <Suspense fallback={null}>
          <Scene isDark={isDark} />
        </Suspense>
      </Canvas>
    </WebGLErrorBoundary>
  )
}
