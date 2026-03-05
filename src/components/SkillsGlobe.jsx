/**
 * SkillsGlobe — interactive 3D tag-cloud sphere
 *
 * Pure React + vanilla math — no extra packages needed.
 * • Auto-rotates; drag to spin; scroll / pinch to zoom
 * • Tags sized & faded by Z-depth (back → small & semi-transparent)
 * • Click / hover shows proficiency bar + years tooltip
 * • Color-coded: Frontend=blue, Backend=green, DevOps=orange, AI/ML=red
 */

import { useRef, useEffect, useState, useCallback, useMemo } from 'react'
import { skills } from '../constants/data'

// ─── Category colour map (user-requested: blue/green/orange/red) ──────────
const CAT = {
  'Frontend':       { color: '#3b82f6', bg: 'rgba(59,130,246,0.12)',  glow: '#3b82f6' },
  'Backend':        { color: '#10b981', bg: 'rgba(16,185,129,0.12)',  glow: '#10b981' },
  'DevOps & Tools': { color: '#f97316', bg: 'rgba(249,115,22,0.12)',  glow: '#f97316' },
  'AI / ML':        { color: '#ef4444', bg: 'rgba(239,68,68,0.12)',   glow: '#ef4444' },
}

const LEGEND = [
  { label: 'Frontend',  color: '#3b82f6' },
  { label: 'Backend',   color: '#10b981' },
  { label: 'DevOps',    color: '#f97316' },
  { label: 'AI / ML',   color: '#ef4444' },
]

// Build flat list from skills data
const NODES = skills.flatMap((cat) =>
  cat.items.map((item) => ({
    ...item,
    category: cat.category,
    cat: CAT[cat.category] ?? CAT['Frontend'],
  }))
)

// Evenly distribute N points on a unit sphere (Fibonacci / golden-angle spiral)
function fibonacciSphere(n) {
  const pts = []
  const golden = Math.PI * (3 - Math.sqrt(5))
  for (let i = 0; i < n; i++) {
    const y      = 1 - (i / (n - 1)) * 2
    const radius = Math.sqrt(1 - y * y)
    const theta  = golden * i
    pts.push([radius * Math.cos(theta), y, radius * Math.sin(theta)])
  }
  return pts
}

// Rotate a point around Y axis, then X axis
function rotate([x, y, z], rx, ry) {
  // Yaw (Y)
  const cy = Math.cos(ry), sy = Math.sin(ry)
  const x1 = cy * x + sy * z
  const z1 = -sy * x + cy * z
  // Pitch (X)
  const cx = Math.cos(rx), sx = Math.sin(rx)
  const y2 = cx * y - sx * z1
  const z2 = sx * y + cx * z1
  return [x1, y2, z2]
}

export default function SkillsGlobe() {
  const containerRef = useRef(null)

  // Animation state kept in refs to avoid re-render on every frame
  const rotX      = useRef(0.3)
  const rotY      = useRef(0)
  const targetRX  = useRef(0.3)
  const targetRY  = useRef(0)
  const zoom      = useRef(1)
  const targetZ   = useRef(1)
  const dragging  = useRef(false)
  const lastMouse = useRef({ x: 0, y: 0 })
  const lastPinch = useRef(null)
  const velX      = useRef(0)
  const velY      = useRef(0)
  const rafId     = useRef(null)

  // React state only for what needs a render
  const [positions, setPositions] = useState([])
  const [hovered,   setHovered]   = useState(null) // index
  const [tooltipPos, setTooltipPos] = useState({ x: 0, y: 0 })

  const basePoints = useMemo(() => fibonacciSphere(NODES.length), [])

  // ── Project world → screen ──────────────────────────────────────────────
  const project = useCallback(() => {
    const el = containerRef.current
    if (!el) return
    const W = el.clientWidth
    const H = el.clientHeight
    const R = Math.min(W, H) * 0.38 * zoom.current
    const cx = W / 2, cy = H / 2

    const projected = basePoints.map((pt, i) => {
      const [sx, sy, sz] = rotate(pt, rotX.current, rotY.current)
      const scale   = (sz + 1.6) / 2.6            // 0.38 – 1.0
      const opacity = Math.max(0.2, (sz + 1) / 2) // 0.0 – 1.0
      return {
        x:       cx + sx * R,
        y:       cy + sy * R * 0.92,               // slight Y squash for globe feel
        z:       sz,
        scale,
        opacity,
        node:    NODES[i],
        idx:     i,
      }
    })
    // Sort back→front so front tags render on top
    projected.sort((a, b) => a.z - b.z)
    setPositions(projected)
  }, [basePoints])

  // ── Animation loop ──────────────────────────────────────────────────────
  useEffect(() => {
    const SPIN = 0.0018
    const EASING = 0.08

    function frame() {
      if (!dragging.current) {
        // Auto-rotate + momentum decay
        velX.current *= 0.94
        velY.current *= 0.94
        targetRX.current += velX.current
        targetRY.current += velY.current + SPIN
      }
      // Ease towards targets
      rotX.current += (targetRX.current - rotX.current) * EASING
      rotY.current += (targetRY.current - rotY.current) * EASING
      zoom.current += (targetZ.current  - zoom.current) * EASING

      // Clamp X rotation so globe doesn't flip upside-down
      targetRX.current = Math.max(-1.2, Math.min(1.2, targetRX.current))

      project()
      rafId.current = requestAnimationFrame(frame)
    }

    rafId.current = requestAnimationFrame(frame)
    return () => cancelAnimationFrame(rafId.current)
  }, [project])

  // ── Mouse drag ──────────────────────────────────────────────────────────
  const onMouseDown = useCallback((e) => {
    dragging.current  = true
    lastMouse.current = { x: e.clientX, y: e.clientY }
    velX.current = velY.current = 0
  }, [])

  const onMouseMove = useCallback((e) => {
    if (!dragging.current) return
    const dx = e.clientX - lastMouse.current.x
    const dy = e.clientY - lastMouse.current.y
    lastMouse.current = { x: e.clientX, y: e.clientY }
    velX.current = dy * 0.004
    velY.current = dx * 0.004
    targetRX.current += dy * 0.004
    targetRY.current += dx * 0.004
  }, [])

  const onMouseUp = useCallback(() => { dragging.current = false }, [])

  // ── Scroll zoom ─────────────────────────────────────────────────────────
  const onWheel = useCallback((e) => {
    e.preventDefault()
    const delta = e.deltaY > 0 ? -0.1 : 0.1
    targetZ.current = Math.max(0.5, Math.min(2.5, targetZ.current + delta))
  }, [])

  // ── Touch (drag + pinch-zoom) ────────────────────────────────────────────
  const onTouchStart = useCallback((e) => {
    if (e.touches.length === 1) {
      dragging.current  = true
      lastMouse.current = { x: e.touches[0].clientX, y: e.touches[0].clientY }
      velX.current = velY.current = 0
    } else if (e.touches.length === 2) {
      const dx = e.touches[0].clientX - e.touches[1].clientX
      const dy = e.touches[0].clientY - e.touches[1].clientY
      lastPinch.current = Math.hypot(dx, dy)
    }
  }, [])

  const onTouchMove = useCallback((e) => {
    if (e.touches.length === 1 && dragging.current) {
      const dx = e.touches[0].clientX - lastMouse.current.x
      const dy = e.touches[0].clientY - lastMouse.current.y
      lastMouse.current = { x: e.touches[0].clientX, y: e.touches[0].clientY }
      velX.current = dy * 0.004
      velY.current = dx * 0.004
      targetRX.current += dy * 0.004
      targetRY.current += dx * 0.004
    } else if (e.touches.length === 2 && lastPinch.current) {
      const dx   = e.touches[0].clientX - e.touches[1].clientX
      const dy   = e.touches[0].clientY - e.touches[1].clientY
      const dist = Math.hypot(dx, dy)
      const delta = (dist - lastPinch.current) * 0.003
      targetZ.current   = Math.max(0.5, Math.min(2.5, targetZ.current + delta))
      lastPinch.current = dist
    }
  }, [])

  const onTouchEnd = useCallback(() => {
    dragging.current  = false
    lastPinch.current = null
  }, [])

  // Attach wheel with non-passive listener so we can preventDefault
  useEffect(() => {
    const el = containerRef.current
    if (!el) return
    el.addEventListener('wheel', onWheel, { passive: false })
    return () => el.removeEventListener('wheel', onWheel)
  }, [onWheel])

  // ── Hover tag ────────────────────────────────────────────────────────────
  const handleTagEnter = useCallback((idx, e) => {
    setHovered(idx)
    const rect = containerRef.current?.getBoundingClientRect()
    if (rect) setTooltipPos({ x: e.clientX - rect.left, y: e.clientY - rect.top })
  }, [])

  const handleTagMove = useCallback((e) => {
    const rect = containerRef.current?.getBoundingClientRect()
    if (rect) setTooltipPos({ x: e.clientX - rect.left, y: e.clientY - rect.top })
  }, [])

  const handleTagLeave = useCallback(() => setHovered(null), [])

  // ── Resolve hovered node ─────────────────────────────────────────────────
  const hoveredNode = hovered !== null ? positions.find(p => p.idx === hovered) : null

  return (
    <div className="relative w-full flex flex-col items-center gap-4 select-none">

      {/* Globe container */}
      <div
        ref={containerRef}
        className="relative w-full cursor-grab active:cursor-grabbing overflow-hidden rounded-3xl"
        style={{ height: 'clamp(340px, 52vw, 560px)' }}
        onMouseDown={onMouseDown}
        onMouseMove={onMouseMove}
        onMouseUp={onMouseUp}
        onMouseLeave={onMouseUp}
        onTouchStart={onTouchStart}
        onTouchMove={onTouchMove}
        onTouchEnd={onTouchEnd}
      >
        {/* Subtle concentric-ring hint */}
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center" aria-hidden="true">
          {[1, 0.7, 0.45, 0.2].map((s, i) => (
            <div
              key={i}
              className="absolute rounded-full border border-slate-200/25 dark:border-slate-700/25"
              style={{
                width:  `${s * 92}%`,
                height: `${s * 92}%`,
              }}
            />
          ))}
          {/* Soft radial glow */}
          <div className="absolute w-2/3 h-2/3 rounded-full bg-primary-500/5 dark:bg-primary-500/8 blur-3xl" />
        </div>

        {/* Skill tags */}
        {positions.map(({ x, y, scale, opacity, node, idx }) => {
          const isHov   = hovered === idx
          const { color, bg } = node.cat
          const fontSize = Math.round(10 + scale * 5) // 10–15 px
          return (
            <div
              key={idx}
              className="absolute pointer-events-auto"
              style={{
                left:       0,
                top:        0,
                transform:  `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`,
                opacity:    isHov ? 1 : opacity,
                zIndex:     Math.round(opacity * 100),
                transition: 'opacity 0.15s',
              }}
              onMouseEnter={(e) => handleTagEnter(idx, e)}
              onMouseMove={handleTagMove}
              onMouseLeave={handleTagLeave}
            >
              <span
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full font-semibold whitespace-nowrap
                           border backdrop-blur-sm cursor-default"
                style={{
                  fontSize:        `${fontSize}px`,
                  color,
                  background:      isHov ? `${color}20` : bg,
                  borderColor:     `${color}${isHov ? 'bb' : '50'}`,
                  boxShadow:       isHov ? `0 0 12px 2px ${color}55` : 'none',
                  transform:       `scale(${isHov ? 1.15 : 1})`,
                  transition:      'transform 0.15s, box-shadow 0.15s, border-color 0.15s',
                  textShadow:      `0 0 10px ${color}60`,
                }}
              >
                {node.name}
              </span>
            </div>
          )
        })}

        {/* Tooltip */}
        {hoveredNode && (
          <div
            className="pointer-events-none absolute z-50"
            style={{
              left:      tooltipPos.x,
              top:       tooltipPos.y,
              transform: `translate(${tooltipPos.x > (containerRef.current?.clientWidth ?? 400) / 2 ? 'calc(-100% - 12px)' : '14px'}, -50%)`,
            }}
          >
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700/60
                            rounded-2xl shadow-2xl shadow-black/20 p-4 min-w-[160px]">
              <div className="flex items-center gap-2 mb-3">
                <span
                  className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                  style={{ background: hoveredNode.node.cat.color }}
                />
                <p className="text-sm font-bold text-slate-900 dark:text-white leading-tight">
                  {hoveredNode.node.name}
                </p>
              </div>

              {/* Category badge */}
              <span
                className="inline-block px-2 py-0.5 rounded-full text-[10px] font-semibold mb-3"
                style={{
                  color:      hoveredNode.node.cat.color,
                  background: hoveredNode.node.cat.bg,
                  border:    `1px solid ${hoveredNode.node.cat.color}40`,
                }}
              >
                {hoveredNode.node.category}
              </span>

              {/* Proficiency bar */}
              <div className="mb-2">
                <div className="flex justify-between items-center mb-1">
                  <span className="text-[10px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                    Proficiency
                  </span>
                  <span
                    className="text-xs font-bold tabular-nums"
                    style={{ color: hoveredNode.node.cat.color }}
                  >
                    {hoveredNode.node.level}%
                  </span>
                </div>
                <div className="h-1.5 w-full rounded-full bg-slate-100 dark:bg-slate-700/60 overflow-hidden">
                  <div
                    className="h-full rounded-full"
                    style={{
                      width:      `${hoveredNode.node.level}%`,
                      background: `linear-gradient(90deg, ${hoveredNode.node.cat.color}cc, ${hoveredNode.node.cat.color})`,
                    }}
                  />
                </div>
              </div>

              {/* Years */}
              <div className="flex items-center justify-between mt-2 pt-2 border-t border-slate-100 dark:border-slate-700/50">
                <span className="text-[10px] text-slate-400 dark:text-slate-500 font-medium">Experience</span>
                <span className="text-xs font-bold text-slate-700 dark:text-slate-300">
                  {hoveredNode.node.years >= 1
                    ? `${hoveredNode.node.years} yr${hoveredNode.node.years !== 1 ? 's' : ''}`
                    : `${Math.round(hoveredNode.node.years * 12)} mos`}
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Hint label */}
        <p className="absolute bottom-3 left-1/2 -translate-x-1/2 text-[10px] font-mono
                      text-slate-400 dark:text-slate-600 whitespace-nowrap select-none pointer-events-none">
          drag to rotate · scroll to zoom
        </p>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap justify-center gap-x-5 gap-y-2">
        {LEGEND.map(({ label, color }) => (
          <div key={label} className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full" style={{ background: color }} />
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">{label}</span>
          </div>
        ))}
      </div>

    </div>
  )
}
