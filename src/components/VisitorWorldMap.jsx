import { memo, useState } from 'react'
import {
  ComposableMap,
  Geographies,
  Geography,
  Marker,
  ZoomableGroup,
} from 'react-simple-maps'
import { motion, AnimatePresence } from 'framer-motion'
import { FaGlobe } from 'react-icons/fa'
import useVisitorCount from '../hooks/useVisitorCount'

// World atlas from CDN — avoids bundling the topojson (~90 KB)
const GEO_URL =
  'https://cdn.jsdelivr.net/npm/world-atlas@2.0.2/countries-110m.json'

// ─────────────────────────────────────────────────────────────────────────────
// Tooltip
// ─────────────────────────────────────────────────────────────────────────────
const Tooltip = memo(function Tooltip({ x, y, content }) {
  return (
    <div
      className="pointer-events-none fixed z-[70] px-3 py-1.5 rounded-lg text-xs font-medium
                 bg-slate-900 dark:bg-slate-800 text-white border border-white/10
                 shadow-xl whitespace-nowrap"
      style={{ left: x + 12, top: y - 36 }}
    >
      {content}
    </div>
  )
})

// ─────────────────────────────────────────────────────────────────────────────
// Marker dot — animate in; size scales with visitor count
// ─────────────────────────────────────────────────────────────────────────────
const VisitorMarker = memo(function VisitorMarker({
  loc, onEnter, onLeave,
}) {
  const r = Math.min(2.5 + loc.count * 1.2, 9)   // 2.5 → 9 px radius
  return (
    <Marker
      coordinates={[loc.lon, loc.lat]}
      onMouseEnter={onEnter}
      onMouseLeave={onLeave}
    >
      {/* Pulse ring */}
      <circle
        r={r + 6}
        fill="rgb(var(--p400) / 0.18)"
        className="animate-ping origin-center"
        style={{ animationDuration: '2.4s' }}
      />
      {/* Solid dot */}
      <circle
        r={r}
        fill="rgb(var(--p400))"
        stroke="white"
        strokeWidth={0.8}
        opacity={0.9}
        style={{ cursor: 'pointer' }}
      />
    </Marker>
  )
})

// ─────────────────────────────────────────────────────────────────────────────
// Main component — exported; dropped into About.jsx
// ─────────────────────────────────────────────────────────────────────────────
export default function VisitorWorldMap() {
  const { locations, totalVisitors, isReady, count } = useVisitorCount()
  const [tooltip, setTooltip] = useState(null)   // { x, y, content }

  if (!isReady) return null    // no flash while loading

  return (
    <div className="mt-16 pt-14 border-t border-slate-200 dark:border-slate-700/50">
      {/* ── Header ── */}
      <div className="text-center mb-8">
        <span className="inline-flex items-center gap-1.5 text-xs font-mono uppercase
                         tracking-widest text-primary-600 dark:text-primary-400 mb-3">
          <FaGlobe className="w-3 h-3" />
          Live Visitor Map
        </span>
        <h3 className="text-xl font-bold text-slate-900 dark:text-white">
          Visitors from Around the World
        </h3>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-2">
          <span className="font-semibold text-primary-600 dark:text-primary-400">
            {totalVisitors.toLocaleString()}
          </span>{' '}
          unique visitor{totalVisitors !== 1 ? 's' : ''} from{' '}
          <span className="font-semibold text-primary-600 dark:text-primary-400">
            {locations.length}
          </span>{' '}
          countr{locations.length !== 1 ? 'ies' : 'y'} —{' '}
          <span className="inline-flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse inline-block" />
            <span className="text-emerald-600 dark:text-emerald-400 font-semibold">
              {count}
            </span>{' '}
            viewing now
          </span>
        </p>
      </div>

      {/* ── Map ── */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-80px' }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
        className="relative rounded-2xl overflow-hidden
                   bg-slate-100 dark:bg-slate-800/50
                   border border-slate-200 dark:border-slate-700/50
                   shadow-inner"
        style={{ aspectRatio: '2 / 1', maxHeight: 420 }}
      >
        <ComposableMap
          projection="geoMercator"
          projectionConfig={{ scale: 140, center: [10, 20] }}
          style={{ width: '100%', height: '100%' }}
        >
          <ZoomableGroup zoom={1} minZoom={0.8} maxZoom={5}>
            <Geographies geography={GEO_URL}>
              {({ geographies }) =>
                geographies.map((geo) => (
                  <Geography
                    key={geo.rsmKey}
                    geography={geo}
                    style={{
                      default: {
                        fill:   'var(--map-land, #cbd5e1)',
                        stroke: 'var(--map-stroke, #94a3b8)',
                        strokeWidth: 0.4,
                        outline: 'none',
                      },
                      hover: {
                        fill:    'var(--map-hover, #94a3b8)',
                        outline: 'none',
                      },
                      pressed: { outline: 'none' },
                    }}
                  />
                ))
              }
            </Geographies>

            {/* Visitor markers */}
            {locations.map((loc) => (
              <VisitorMarker
                key={loc.countryCode}
                loc={loc}
                onEnter={(e) =>
                  setTooltip({
                    x: e.clientX,
                    y: e.clientY,
                    content: `${loc.country} — ${loc.count} visitor${loc.count !== 1 ? 's' : ''}`,
                  })
                }
                onLeave={() => setTooltip(null)}
              />
            ))}
          </ZoomableGroup>
        </ComposableMap>

        {/* Dark-mode CSS vars injected via a style tag */}
        <style>{`
          :root         { --map-land: #e2e8f0; --map-stroke: #94a3b8; --map-hover: #94a3b8; }
          .dark         { --map-land: #334155; --map-stroke: #475569; --map-hover: #475569; }
        `}</style>

        {/* Zoom hint */}
        <div className="absolute bottom-3 right-3 text-[10px] text-slate-400 dark:text-slate-500
                        bg-white/70 dark:bg-slate-900/70 backdrop-blur-sm px-2 py-1 rounded-md">
          Scroll to zoom · Drag to pan
        </div>
      </motion.div>

      {/* Tooltip portal-style overlay */}
      <AnimatePresence>
        {tooltip && (
          <Tooltip x={tooltip.x} y={tooltip.y} content={tooltip.content} />
        )}
      </AnimatePresence>
    </div>
  )
}
