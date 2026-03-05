/**
 * CustomCursor.jsx  — zero-rerender, RAF-driven custom cursor system
 *
 * States
 *   default  — 8px filled dot + 34px hollow ring
 *   hover    — dot shrinks to 4px + ring expands to 52px, floatier lag
 *   click    — dot scales + burst ring fires once + ring contracts
 *
 * Trail
 *   8 ghost dots sit behind the main dot at previous positions stored in
 *   a per-tick lerped chain. Opacity and size decrease linearly to the tail.
 *
 * Section colour
 *   An IntersectionObserver watches every section. When a new section enters
 *   the viewport the cursor colour updates live from the CSS custom-property
 *   system, so it also responds to colour-theme switches via a MutationObserver.
 *
 * Touch / coarse devices
 *   Returns null when (pointer: fine) is false — native cursor kept intact.
 */
import { useState, useEffect, useRef } from 'react'

// ── Section → CSS-variable mapping ───────────────────────────────────────
const SECTION_VAR = {
  home:              '--p500',
  about:             '--p400',
  skills:            '--accent',
  projects:          '--p500',
  github:            '--p300',
  experience:        '--accent',
  testimonials:      '--p400',
  blog:              '--p500',
  achievements:      '--accent',
  'resume-analyzer': '--p600',
  contact:           '--p500',
}
const ALL_SECTIONS = Object.keys(SECTION_VAR)

const TRAIL_COUNT     = 8
const TRAIL_LERP      = 0.32   // how fast each ghost chases the one ahead
const RING_LERP_DEF   = 0.12
const RING_LERP_HOVER = 0.08   // slightly floatier on hover

/** Read one CSS custom-property and return an rgb(...) colour string */
function cssVar(name) {
  const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim()
  return v ? `rgb(${v})` : '#3b82f6'
}

// Shared base styles applied to every cursor element
const BASE_STYLE = {
  position:     'fixed',
  top:          0,
  left:         0,
  pointerEvents:'none',
  willChange:   'transform',
  borderRadius: '50%',
}

export default function CustomCursor() {
  // ── Fine-pointer detection ────────────────────────────────────────────────
  const [isFine, setIsFine] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(pointer: fine)').matches
      : false,
  )

  // DOM refs — all animation writes go here, never into React state
  const dotRef   = useRef(null)
  const ringRef  = useRef(null)
  const burstRef = useRef(null)
  const trailRefs = useRef([])
  const rafRef   = useRef(null)

  // Mutable animation data — no re-renders on frame update
  const mouse   = useRef({ x: -400, y: -400 })
  const ringPos = useRef({ x: -400, y: -400 })
  // Chain of 8 positions: index 0 chases mouse, each subsequent index chases previous
  const chain   = useRef(
    Array.from({ length: TRAIL_COUNT }, () => ({ x: -400, y: -400 }))
  )
  const st = useRef({
    visible:  false,
    hovering: false,
    clicking: false,
    color:    '#3b82f6',
  })

  // ── Media query listener ──────────────────────────────────────────────────
  useEffect(() => {
    const mq = window.matchMedia('(pointer: fine)')
    const onChange = (e) => setIsFine(e.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  // ── Main effect — runs only on fine-pointer devices ───────────────────────
  useEffect(() => {
    if (!isFine) return

    const s = st.current
    const INTERACTIVE =
      'a,button,[role="button"],input,textarea,select,label,[tabindex]:not([tabindex="-1"])'

    // ── Live colour helpers ─────────────────────────────────────────────────
    let activeSectionId = 'home'

    const applyColor = () => {
      s.color = cssVar(SECTION_VAR[activeSectionId] ?? '--p500')
    }
    applyColor()

    // Re-read when section changes
    const sectionObs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            activeSectionId = entry.target.id
            applyColor()
          }
        })
      },
      // Trigger when 5% of a section's middle band is visible
      { rootMargin: '-40% 0px -55% 0px', threshold: 0 },
    )
    ALL_SECTIONS.forEach((id) => {
      const el = document.getElementById(id)
      if (el) sectionObs.observe(el)
    })

    // Re-read when data-color-theme attribute changes (ThemePicker switch)
    const themeObs = new MutationObserver(applyColor)
    themeObs.observe(document.documentElement, {
      attributes:      true,
      attributeFilter: ['data-color-theme'],
    })

    // ── Mouse event handlers ────────────────────────────────────────────────
    const onMove  = (e) => { mouse.current.x = e.clientX; mouse.current.y = e.clientY; s.visible = true }
    const onLeave = ()  => { s.visible  = false }
    const onEnter = ()  => { s.visible  = true  }
    const onOver  = (e) => { if (e.target.closest(INTERACTIVE)) s.hovering = true  }
    const onOut   = (e) => { if (e.target.closest(INTERACTIVE)) s.hovering = false }

    const onDown = () => {
      s.clicking = true
      // Fire burst animation at current cursor position
      const burst = burstRef.current
      if (burst) {
        burst.style.left        = `${mouse.current.x}px`
        burst.style.top         = `${mouse.current.y}px`
        burst.style.borderColor = s.color
        burst.classList.remove('cursor-burst-active')
        void burst.offsetWidth   // force reflow to restart animation
        burst.classList.add('cursor-burst-active')
      }
    }
    const onUp = () => { s.clicking = false }

    window.addEventListener('mousemove',  onMove,  { passive: true })
    window.addEventListener('mouseleave', onLeave)
    window.addEventListener('mouseenter', onEnter)
    window.addEventListener('mouseover',  onOver,  { passive: true })
    window.addEventListener('mouseout',   onOut,   { passive: true })
    window.addEventListener('mousedown',  onDown)
    window.addEventListener('mouseup',    onUp)

    // ── RAF render loop ─────────────────────────────────────────────────────
    const tick = () => {
      const { x: mx, y: my } = mouse.current
      const { hovering, clicking, visible, color } = s

      // 1. Update smoothed ring position
      const lerpF = hovering ? RING_LERP_HOVER : RING_LERP_DEF
      ringPos.current.x += (mx - ringPos.current.x) * lerpF
      ringPos.current.y += (my - ringPos.current.y) * lerpF

      // 2. Update trail chain (each node chases the node before it)
      const ch = chain.current
      ch[0].x += (mx - ch[0].x) * TRAIL_LERP
      ch[0].y += (my - ch[0].y) * TRAIL_LERP
      for (let i = 1; i < TRAIL_COUNT; i++) {
        ch[i].x += (ch[i - 1].x - ch[i].x) * TRAIL_LERP
        ch[i].y += (ch[i - 1].y - ch[i].y) * TRAIL_LERP
      }

      // 3. Compute state-based values
      const opBase = visible ? 1 : 0

      // Dot
      const dotSz  = clicking ? 13 : hovering ? 4  : 8
      const dotBg  = hovering ? 'transparent' : color
      const dotBdr = hovering ? `1.5px solid ${color}` : 'none'

      // Ring
      const ringSz   = clicking ? 20  : hovering ? 52 : 34
      const ringOp   = opBase * (clicking ? 0.85 : hovering ? 0.42 : 0.58)
      const ringBdr  = `${clicking ? 2 : 1.5}px solid ${color}`
      const ringScale = clicking ? 'scale(0.82)' : 'scale(1)'

      // 4. Write dot
      const dot = dotRef.current
      if (dot) {
        dot.style.opacity    = opBase
        dot.style.width      = `${dotSz}px`
        dot.style.height     = `${dotSz}px`
        dot.style.background = dotBg
        dot.style.border     = dotBdr
        dot.style.transform  = `translate(${mx - dotSz / 2}px, ${my - dotSz / 2}px)`
        dot.style.transition = `width .25s cubic-bezier(.34,1.56,.64,1),height .25s cubic-bezier(.34,1.56,.64,1),background .25s,border .25s,opacity .3s`
      }

      // 5. Write ring
      const ring = ringRef.current
      if (ring) {
        const rm = -(ringSz / 2)
        ring.style.opacity   = ringOp
        ring.style.width     = `${ringSz}px`
        ring.style.height    = `${ringSz}px`
        ring.style.border    = ringBdr
        ring.style.transform = `translate(${ringPos.current.x + rm}px,${ringPos.current.y + rm}px) ${ringScale}`
        ring.style.transition = `width .3s cubic-bezier(.34,1.56,.64,1),height .3s cubic-bezier(.34,1.56,.64,1),border-color .3s,opacity .3s,transform .3s cubic-bezier(.34,1.56,.64,1)`
      }

      // 6. Write trail dots
      const trails = trailRefs.current
      for (let i = 0; i < TRAIL_COUNT; i++) {
        const el = trails[i]
        if (!el) continue
        const t   = (i + 1) / TRAIL_COUNT          // 0.125 … 1.0
        const tOp = opBase * (1 - t) * 0.52        // full opacity → 0 at tail
        const tSz = (1 - t * 0.65) * 7             // 7px → 2.45px
        el.style.opacity   = tOp
        el.style.width     = `${tSz}px`
        el.style.height    = `${tSz}px`
        el.style.background = color
        el.style.transform  = `translate(${ch[i].x - tSz / 2}px,${ch[i].y - tSz / 2}px)`
      }

      rafRef.current = requestAnimationFrame(tick)
    }
    rafRef.current = requestAnimationFrame(tick)

    return () => {
      window.removeEventListener('mousemove',  onMove)
      window.removeEventListener('mouseleave', onLeave)
      window.removeEventListener('mouseenter', onEnter)
      window.removeEventListener('mouseover',  onOver)
      window.removeEventListener('mouseout',   onOut)
      window.removeEventListener('mousedown',  onDown)
      window.removeEventListener('mouseup',    onUp)
      cancelAnimationFrame(rafRef.current)
      sectionObs.disconnect()
      themeObs.disconnect()
    }
  }, [isFine])

  // ── Early return for touch / coarse-pointer devices ───────────────────────
  if (!isFine) return null

  return (
    <>
      {/* ── Trail dots (8) — index 0 is nearest / most opaque ──────────── */}
      {Array.from({ length: TRAIL_COUNT }, (_, i) => (
        <div
          key={i}
          ref={(el) => { trailRefs.current[i] = el }}
          aria-hidden="true"
          style={{
            ...BASE_STYLE,
            zIndex:     99993 - i,
            width:      '7px',
            height:     '7px',
            background: '#3b82f6',
            opacity:    0,
          }}
        />
      ))}

      {/* ── Main filled dot ─────────────────────────────────────────────── */}
      <div
        ref={dotRef}
        aria-hidden="true"
        style={{
          ...BASE_STYLE,
          zIndex:     99999,
          width:      '8px',
          height:     '8px',
          background: '#3b82f6',
          opacity:    0,
        }}
      />

      {/* ── Lagging hollow ring ──────────────────────────────────────────── */}
      <div
        ref={ringRef}
        aria-hidden="true"
        style={{
          ...BASE_STYLE,
          zIndex:     99998,
          width:      '34px',
          height:     '34px',
          background: 'transparent',
          border:     '1.5px solid #3b82f6',
          opacity:    0,
        }}
      />

      {/* ── Click burst ring (CSS-animated, positioned on mousedown) ────── */}
      <div
        ref={burstRef}
        aria-hidden="true"
        style={{
          position:     'fixed',
          pointerEvents:'none',
          zIndex:        99997,
          width:         '34px',
          height:        '34px',
          borderRadius:  '50%',
          border:        '2px solid #3b82f6',
          background:    'transparent',
          opacity:       0,
          // Positioned via left/top (not transform) so translate(-50%,-50%)
          // in the keyframe animation centres it on the click point
          transform:     'translate(-50%, -50%)',
        }}
      />
    </>
  )
}
