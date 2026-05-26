import { useRef, useMemo } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import * as THREE from 'three'

function IcosahedronWireframe() {
  const ref = useRef()
  useFrame((_, delta) => {
    if (ref.current) {
      ref.current.rotation.y += delta * 0.3
      ref.current.rotation.x += delta * 0.1
    }
  })
  return (
    <mesh ref={ref}>
      <icosahedronGeometry args={[1.8, 1]} />
      <meshBasicMaterial color="#00f5ff" wireframe />
    </mesh>
  )
}

function TorusKnot() {
  const ref = useRef()
  useFrame((_, delta) => {
    if (ref.current) {
      ref.current.rotation.z += delta * 0.8
      ref.current.rotation.x += delta * 0.4
    }
  })
  return (
    <mesh ref={ref}>
      <torusKnotGeometry args={[0.5, 0.15, 64, 8]} />
      <meshBasicMaterial color="#00ff88" wireframe />
    </mesh>
  )
}

function OrbitingOcta({ radius, speed, phase, color }) {
  const ref = useRef()
  useFrame(({ clock }) => {
    if (ref.current) {
      const t = clock.elapsedTime * speed + phase
      ref.current.position.x = Math.cos(t) * radius
      ref.current.position.y = Math.sin(t * 0.7) * radius * 0.5
      ref.current.position.z = Math.sin(t) * radius
      ref.current.rotation.x += 0.02
      ref.current.rotation.y += 0.03
    }
  })
  return (
    <mesh ref={ref}>
      <octahedronGeometry args={[0.2]} />
      <meshBasicMaterial color={color} wireframe />
    </mesh>
  )
}

function Particles() {
  const count = 400
  const positions = useMemo(() => {
    const arr = new Float32Array(count * 3)
    for (let i = 0; i < count; i++) {
      const theta = Math.random() * Math.PI * 2
      const phi = Math.acos(2 * Math.random() - 1)
      const r = 3 + Math.random() * 5
      arr[i * 3]     = r * Math.sin(phi) * Math.cos(theta)
      arr[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta)
      arr[i * 3 + 2] = r * Math.cos(phi)
    }
    return arr
  }, [])

  const ref = useRef()
  useFrame(({ clock }) => {
    if (ref.current) {
      ref.current.rotation.y = clock.elapsedTime * 0.04
    }
  })

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          array={positions}
          count={count}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial color="#ffffff" size={0.04} sizeAttenuation transparent opacity={0.6} />
    </points>
  )
}

function Scene() {
  return (
    <>
      <ambientLight intensity={0.4} />
      <pointLight color="#00f5ff" intensity={3} position={[3, 3, 3]} />
      <IcosahedronWireframe />
    </>
  )
}

export default function HeroScene() {
  return (
    <Canvas
      camera={{ position: [0, 0, 5], fov: 60 }}
      gl={{
        alpha: true,
        antialias: true,
        powerPreference: 'high-performance',
      }}
      dpr={[1, 1.5]}
      style={{ width: '100%', height: '100%' }}
    >
      <Scene />
    </Canvas>
  )
}

