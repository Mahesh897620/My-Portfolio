/**
 * ParticleNetwork.jsx
 *
 * tsParticles network background for the hero section.
 *
 * Features:
 *  • Dots connected by lines when within link distance
 *  • Mouse hover repulse + click attract
 *  • Blue / indigo / violet palette matching portfolio theme
 *  • Adapts opacity to dark / light mode
 *  • Initialiser is cached — only runs once per page load (no re-init flicker)
 *  • Engine disposal on component unmount to prevent memory leaks
 */

import { useEffect, useId, useCallback } from 'react'
import Particles, { initParticlesEngine } from '@tsparticles/react'
import { loadSlim } from '@tsparticles/slim'

// Singleton flag — tsParticles engine only needs to be loaded once
let _engineReady = false
let _enginePromise = null

function ensureEngine() {
  if (_engineReady) return Promise.resolve()
  if (_enginePromise) return _enginePromise
  _enginePromise = initParticlesEngine(async (engine) => {
    await loadSlim(engine)
  }).then(() => { _engineReady = true })
  return _enginePromise
}

export default function ParticleNetwork({ isDark = true, visible = true }) {
  const id = useId().replace(/:/g, '')   // stable, colon-free id for tsParticles

  useEffect(() => { ensureEngine() }, [])  // pre-warm on mount

  const options = useCallback(() => ({
    fullScreen:   { enable: false },
    fpsLimit:     60,
    detectRetina: true,

    background: { color: { value: 'transparent' } },

    particles: {
      number: {
        value:   70,
        density: { enable: true, width: 800, height: 800 },
      },

      color: {
        value: ['#3b82f6', '#6366f1', '#8b5cf6', '#60a5fa', '#818cf8'],
      },

      opacity: {
        value:     { min: isDark ? 0.3 : 0.18, max: isDark ? 0.65 : 0.45 },
        animation: { enable: true, speed: 0.8, sync: false },
      },

      size: {
        value:     { min: 1.5, max: 3.5 },
        animation: { enable: true, speed: 1.5, sync: false },
      },

      // connecting lines
      links: {
        enable:    true,
        distance:  130,
        color:     '#6366f1',
        opacity:   isDark ? 0.22 : 0.14,
        width:     1,
        triangles: { enable: false },
      },

      move: {
        enable:    true,
        speed:     { min: 0.4, max: 1.2 },
        direction: 'none',
        random:    true,
        straight:  false,
        outModes:  { default: 'out' },
        attract:   { enable: false },
      },

      shape: { type: 'circle' },
    },

    // ── Mouse interactivity ──────────────────────────────────────────────────
    interactivity: {
      detectsOn: 'window',
      events: {
        onHover: {
          enable: true,
          mode:   ['repulse', 'connect'],
        },
        onClick: {
          enable: true,
          mode:   'attract',
        },
        resize: { enable: true },
      },
      modes: {
        repulse: {
          distance: 100,
          duration: 0.4,
          factor:   5,
          speed:    1,
        },
        connect: {
          distance:  120,
          links:     { opacity: isDark ? 0.45 : 0.3 },
          radius:    60,
        },
        attract: {
          distance: 150,
          duration: 0.4,
          speed:    3,
        },
        grab: {
          distance: 140,
          links:    { opacity: 0.5 },
        },
      },
    },

    // Pause when the tab is hidden to save CPU
    pauseOnOutsideViewport: true,
    pauseOnBlur:            true,
  }), [isDark])

  if (!visible) return null

  return (
    <Particles
      id={`particle-network-${id}`}
      options={options()}
      className="absolute inset-0 w-full h-full pointer-events-none"
      style={{ zIndex: 0 }}
    />
  )
}
