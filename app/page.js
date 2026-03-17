'use client'
import { useEffect, useRef, useState, useCallback } from 'react'
import { Stage, Layer, Rect, Text, Group, Circle, Shape } from 'react-konva'
import Konva from 'konva'

// ─── DATOS ────────────────────────────────────────────────────────────────────

const CANVAS_W = 2000
const CANVAS_H = 1200
const PISOS = ['PB', 'P1', 'P2']

const LOCALES_POR_PISO = {
  PB: [
    { id: 1,  x: 200, y: 200, w: 180, h: 120, nombre: 'Zara',        icono: '👗', categoria: 'moda',       color: '#6366f1', visitas: 1240 },
    { id: 2,  x: 420, y: 200, w: 180, h: 120, nombre: 'Nike',         icono: '👟', categoria: 'moda',       color: '#8b5cf6', visitas: 980  },
    { id: 3,  x: 640, y: 200, w: 200, h: 120, nombre: 'Apple Store',  icono: '🍎', categoria: 'tecnologia',  color: '#3b82f6', visitas: 2100 },
    { id: 4,  x: 200, y: 380, w: 180, h: 120, nombre: 'Starbucks',    icono: '☕', categoria: 'comida',      color: '#10b981', visitas: 1850 },
    { id: 5,  x: 420, y: 380, w: 180, h: 120, nombre: 'Cinépolis',    icono: '🎬', categoria: 'ocio',        color: '#f59e0b', visitas: 3200 },
    { id: 6,  x: 640, y: 380, w: 200, h: 120, nombre: 'H&M',          icono: '🛍️', categoria: 'moda',       color: '#ef4444', visitas: 760  },
    { id: 7,  x: 200, y: 560, w: 180, h: 120, nombre: "McDonald's",   icono: '🍔', categoria: 'comida',      color: '#f97316', visitas: 4100 },
    { id: 8,  x: 420, y: 560, w: 180, h: 120, nombre: 'Sephora',      icono: '💄', categoria: 'belleza',     color: '#ec4899', visitas: 920  },
    { id: 9,  x: 640, y: 560, w: 200, h: 120, nombre: 'Sanborns',     icono: '📚', categoria: 'cultura',     color: '#14b8a6', visitas: 540  },
    { id: 10, x: 200, y: 740, w: 620, h: 100, nombre: 'Patio de Comidas', icono: '🍽️', categoria: 'comida', color: '#84cc16', visitas: 5600, isPatio: true },
  ],
  P1: [
    { id: 11, x: 200, y: 200, w: 180, h: 120, nombre: 'Palacio',      icono: '👔', categoria: 'moda',       color: '#7c3aed', visitas: 890  },
    { id: 12, x: 420, y: 200, w: 180, h: 120, nombre: 'Liverpool',    icono: '🏬', categoria: 'moda',       color: '#2563eb', visitas: 1100 },
    { id: 13, x: 640, y: 200, w: 200, h: 120, nombre: 'GameStop',     icono: '🎮', categoria: 'tecnologia',  color: '#dc2626', visitas: 670  },
    { id: 14, x: 200, y: 380, w: 400, h: 120, nombre: 'Cinemark',     icono: '🎞️', categoria: 'ocio',       color: '#d97706', visitas: 2800 },
    { id: 15, x: 640, y: 380, w: 200, h: 120, nombre: 'Forever 21',   icono: '✨', categoria: 'moda',       color: '#db2777', visitas: 430  },
  ],
  P2: [
    { id: 16, x: 200, y: 200, w: 420, h: 300, nombre: 'Zona Kids',    icono: '🎠', categoria: 'ocio',       color: '#0891b2', visitas: 3400, isBig: true },
    { id: 17, x: 660, y: 200, w: 180, h: 140, nombre: 'Gym',          icono: '💪', categoria: 'salud',      color: '#16a34a', visitas: 780  },
    { id: 18, x: 660, y: 380, w: 180, h: 120, nombre: 'Spa',          icono: '🧖', categoria: 'salud',      color: '#0d9488', visitas: 340  },
  ],
}

const CATEGORIAS = {
  moda:       { color: '#8b5cf6', label: 'Moda'       },
  tecnologia: { color: '#3b82f6', label: 'Tecnología' },
  comida:     { color: '#10b981', label: 'Comida'     },
  ocio:       { color: '#f59e0b', label: 'Ocio'       },
  belleza:    { color: '#ec4899', label: 'Belleza'     },
  cultura:    { color: '#14b8a6', label: 'Cultura'     },
  salud:      { color: '#16a34a', label: 'Salud'       },
}

function hexToRgb(hex) {
  return {
    r: parseInt(hex.slice(1, 3), 16),
    g: parseInt(hex.slice(3, 5), 16),
    b: parseInt(hex.slice(5, 7), 16),
  }
}

// ─── BREAKPOINTS ──────────────────────────────────────────────────────────────

function useBreakpoint() {
  const [bp, setBp] = useState('desktop')
  useEffect(() => {
    const update = () => {
      const w = window.innerWidth
      setBp(w < 640 ? 'mobile' : w < 1024 ? 'tablet' : 'desktop')
    }
    update()
    window.addEventListener('resize', update)
    return () => window.removeEventListener('resize', update)
  }, [])
  return bp
}

// ─── FONDO CACHEADO ───────────────────────────────────────────────────────────

const BG_CACHE = {}

function getOrCreateBgCanvas(w, h) {
  const key = `${w}x${h}`
  if (BG_CACHE[key]) return BG_CACHE[key]
  const offscreen = document.createElement('canvas')
  offscreen.width = w; offscreen.height = h
  const ctx = offscreen.getContext('2d')
  ctx.fillStyle = '#0f172a'; ctx.fillRect(0, 0, w, h)
  ctx.fillStyle = '#1e293b'
  for (let i = 0; i < w; i += 50)
    for (let j = 0; j < h; j += 50) {
      ctx.beginPath(); ctx.arc(i, j, 1.5, 0, Math.PI * 2); ctx.fill()
    }
  ctx.strokeStyle = '#1e293b'; ctx.lineWidth = 3; ctx.setLineDash([12, 6])
  ctx.beginPath(); ctx.roundRect(140, 140, 780, 730, 20); ctx.stroke()
  BG_CACHE[key] = offscreen
  return offscreen
}

function LayerFondo() {
  return (
    <Shape
      listening={false}
      perfectDrawEnabled={false}
      sceneFunc={(ctx) => { ctx.drawImage(getOrCreateBgCanvas(CANVAS_W, CANVAS_H), 0, 0) }}
    />
  )
}

// ─── PASILLOS ─────────────────────────────────────────────────────────────────

function Pasillos() {
  return (
    <Group listening={false} perfectDrawEnabled={false}>
      <Rect x={390} y={150} width={24} height={720} fill="#1e293b" cornerRadius={4} perfectDrawEnabled={false} shadowEnabled={false} />
      <Rect x={626} y={150} width={24} height={720} fill="#1e293b" cornerRadius={4} perfectDrawEnabled={false} shadowEnabled={false} />
      <Rect x={150} y={500} width={710} height={24}  fill="#1e293b" cornerRadius={4} perfectDrawEnabled={false} shadowEnabled={false} />
      <Circle x={402} y={512} radius={16} fill="#334155" perfectDrawEnabled={false} shadowEnabled={false} />
      <Circle x={638} y={512} radius={16} fill="#334155" perfectDrawEnabled={false} shadowEnabled={false} />
    </Group>
  )
}

// ─── LOCAL ────────────────────────────────────────────────────────────────────

function Local({ local, isSelected, isHovered, onSelect, onHover, onHoverEnd, filterCategoria }) {
  const rectRef = useRef(null)
  const dimmed  = filterCategoria && local.categoria !== filterCategoria
  const { r, g, b } = hexToRgb(local.color)
  const active  = isHovered || isSelected

  useEffect(() => {
    if (!rectRef.current) return
    rectRef.current.to({ scaleX: isHovered ? 1.04 : 1, scaleY: isHovered ? 1.04 : 1, duration: 0.12, easing: Konva.Easings.EaseOut })
  }, [isHovered])

  const ox = local.w / 2, oy = local.h / 2
  return (
    <Group
      x={local.x + ox} y={local.y + oy} offsetX={ox} offsetY={oy}
      onClick={() => onSelect(local)}
      onTap={() => onSelect(local)}
      onMouseEnter={e => { onHover(local.id); e.target.getStage().container().style.cursor = 'pointer' }}
      onMouseLeave={e => { onHoverEnd(); e.target.getStage().container().style.cursor = 'default' }}
      opacity={dimmed ? 0.18 : 1}
    >
      <Rect
        ref={rectRef}
        width={local.w} height={local.h}
        fillLinearGradientStartPoint={{ x: 0, y: 0 }}
        fillLinearGradientEndPoint={{ x: local.w, y: local.h }}
        fillLinearGradientColorStops={[0, local.color, 1, `rgba(${r},${g},${b},0.6)`]}
        cornerRadius={12}
        perfectDrawEnabled={false}
        shadowEnabled={active}
        shadowBlur={isSelected ? 28 : 14}
        shadowColor={local.color}
        shadowOpacity={isSelected ? 0.75 : 0.45}
        shadowOffsetY={isHovered ? 5 : 2}
      />
      <Rect
        x={4} y={4} width={local.w - 8} height={local.h / 2.5}
        fillLinearGradientStartPoint={{ x: 0, y: 0 }}
        fillLinearGradientEndPoint={{ x: 0, y: local.h / 2.5 }}
        fillLinearGradientColorStops={[0, 'rgba(255,255,255,0.2)', 1, 'rgba(255,255,255,0)']}
        cornerRadius={[8, 8, 0, 0]}
        listening={false} perfectDrawEnabled={false} shadowEnabled={false}
      />
      {isSelected && (
        <Rect x={-3} y={-3} width={local.w + 6} height={local.h + 6}
          fill="transparent" stroke="white" strokeWidth={2}
          cornerRadius={15} dash={[8, 4]}
          listening={false} perfectDrawEnabled={false} shadowEnabled={false} />
      )}
      <Text text={local.icono} x={0} y={14} width={local.w} align="center"
        fontSize={local.isBig || local.isPatio ? 32 : 26}
        listening={false} perfectDrawEnabled={false} shadowEnabled={false} />
      <Text text={local.nombre} x={8} y={local.h - 38} width={local.w - 16}
        align="center" fontSize={local.isBig ? 18 : 13} fontStyle="bold" fill="white"
        listening={false} perfectDrawEnabled={false} shadowEnabled={false} />
      <Group x={local.w - 52} y={6}>
        <Rect width={46} height={20} fill="rgba(0,0,0,0.4)" cornerRadius={10}
          perfectDrawEnabled={false} shadowEnabled={false} />
        <Text text={`${(local.visitas / 1000).toFixed(1)}k`} x={0} y={3}
          width={46} align="center" fontSize={11} fill="rgba(255,255,255,0.9)"
          listening={false} perfectDrawEnabled={false} shadowEnabled={false} />
      </Group>
    </Group>
  )
}

// ─── TOOLTIP ──────────────────────────────────────────────────────────────────

function Tooltip({ local }) {
  if (!local) return null
  const cat = CATEGORIAS[local.categoria]
  return (
    <Group x={local.x + local.w / 2} y={local.y - 10} listening={false}>
      <Rect x={-90} y={-80} width={180} height={70} fill="#1e293b" cornerRadius={10}
        perfectDrawEnabled={false} shadowEnabled={false} />
      <Shape
        sceneFunc={(ctx, shape) => {
          ctx.beginPath(); ctx.moveTo(-8, -10); ctx.lineTo(8, -10); ctx.lineTo(0, 0)
          ctx.closePath(); ctx.fillStrokeShape(shape)
        }}
        fill="#1e293b" y={-10} perfectDrawEnabled={false} shadowEnabled={false}
      />
      <Text text={`${local.icono} ${local.nombre}`} x={-85} y={-72} width={170}
        align="center" fontSize={14} fontStyle="bold" fill="white"
        perfectDrawEnabled={false} shadowEnabled={false} />
      <Rect x={-85} y={-52} width={170} height={1} fill="rgba(255,255,255,0.1)"
        perfectDrawEnabled={false} shadowEnabled={false} />
      <Text text={cat?.label || local.categoria} x={-85} y={-44} width={80}
        fontSize={11} fill={cat?.color || '#94a3b8'}
        perfectDrawEnabled={false} shadowEnabled={false} />
      <Text text={`${local.visitas.toLocaleString()} visitas`} x={5} y={-44}
        width={80} align="right" fontSize={11} fill="#94a3b8"
        perfectDrawEnabled={false} shadowEnabled={false} />
    </Group>
  )
}

// ─── MINIMAP ──────────────────────────────────────────────────────────────────

function MiniMap({ locales, stageRef, size }) {
  const SC = 0.12
  const W  = CANVAS_W * SC
  const H  = CANVAS_H * SC
  const rafRef = useRef(null)
  const [vp, setVp] = useState({ x: 0, y: 0, w: W, h: H })

  useEffect(() => {
    let last = 0
    const tick = (ts) => {
      if (ts - last > 50) {
        last = ts
        const s = stageRef.current
        if (s) {
          const sc = s.scaleX(), pos = s.position()
          setVp({ x: (-pos.x / sc) * SC, y: (-pos.y / sc) * SC, w: (size.w / sc) * SC, h: (size.h / sc) * SC })
        }
      }
      rafRef.current = requestAnimationFrame(tick)
    }
    rafRef.current = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(rafRef.current)
  }, [stageRef, size])

  return (
    <div style={{ position: 'absolute', bottom: 16, left: 16, zIndex: 10, background: '#0f172a', border: '1px solid #334155', borderRadius: 8, padding: 8 }}>
      <div style={{ fontSize: 10, color: '#64748b', marginBottom: 4 }}>MINIMAP</div>
      <svg width={W} height={H} style={{ display: 'block' }}>
        <rect width={W} height={H} fill="#1e293b" rx={4} />
        {locales.map(l => (
          <rect key={l.id} x={l.x * SC} y={l.y * SC} width={l.w * SC} height={l.h * SC} fill={l.color} rx={2} opacity={0.7} />
        ))}
        <rect x={Math.max(0, vp.x)} y={Math.max(0, vp.y)} width={Math.min(W, vp.w)} height={Math.min(H, vp.h)}
          fill="none" stroke="white" strokeWidth={1.5} rx={2} opacity={0.8} />
      </svg>
    </div>
  )
}

// ─── TOGGLE BUTTON ────────────────────────────────────────────────────────────

function Toggle({ active, onToggle }) {
  return (
    <div onClick={onToggle} style={{
      width: 36, height: 20, borderRadius: 10,
      background: active ? '#3b82f6' : '#334155',
      position: 'relative', transition: 'background 0.2s', flexShrink: 0, cursor: 'pointer',
    }}>
      <div style={{
        position: 'absolute', top: 2, left: active ? 18 : 2,
        width: 16, height: 16, borderRadius: '50%',
        background: 'white', transition: 'left 0.2s',
      }} />
    </div>
  )
}

// ─── SIDEBAR CONTENT ──────────────────────────────────────────────────────────

function SidebarContent({
  pisoActual, setPisoActual, busqueda, setBusqueda,
  locales, filterCategoria, setFilterCategoria,
  showHeatmap, setShowHeatmap, isDraggable, setIsDraggable,
  selected, setSelected, maxVisitas, zoomToLocal, exportCanvas,
  onClose,
}) {
  return (
    <>
      {/* Header */}
      <div style={{ padding: '20px 16px 12px', borderBottom: '1px solid #1e293b', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <div style={{ fontSize: 18, fontWeight: 'bold', color: 'white' }}>🏬 Plaza Mayor</div>
          <div style={{ fontSize: 12, color: '#64748b' }}>Mapa Interactivo</div>
        </div>
        {onClose && (
          <button onClick={onClose} style={{ background: 'none', border: 'none', color: '#64748b', fontSize: 20, cursor: 'pointer', padding: '4px 8px', lineHeight: 1 }}>✕</button>
        )}
      </div>

      {/* Búsqueda */}
      <div style={{ padding: '12px 16px' }}>
        <input value={busqueda} onChange={e => setBusqueda(e.target.value)}
          placeholder="🔍 Buscar local..."
          style={{ width: '100%', padding: '8px 12px', borderRadius: 8, background: '#1e293b', border: '1px solid #334155', color: 'white', fontSize: 13, boxSizing: 'border-box', outline: 'none' }} />
        {busqueda && (
          <div style={{ marginTop: 8 }}>
            {locales.filter(l => l.nombre.toLowerCase().includes(busqueda.toLowerCase())).map(l => (
              <div key={l.id} onClick={() => { zoomToLocal(l); onClose?.() }}
                style={{ padding: '6px 10px', borderRadius: 6, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 8, color: 'white', fontSize: 13, marginBottom: 4, background: '#1e293b', border: `1px solid ${l.color}40` }}>
                <span>{l.icono}</span><span>{l.nombre}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Pisos */}
      <div style={{ padding: '0 16px 12px', borderBottom: '1px solid #1e293b' }}>
        <div style={{ fontSize: 11, color: '#64748b', marginBottom: 8 }}>PLANTA</div>
        <div style={{ display: 'flex', gap: 6 }}>
          {PISOS.map(p => (
            <button key={p} onClick={() => { setPisoActual(p); setSelected(null) }} style={{
              flex: 1, padding: '6px 0', borderRadius: 6, cursor: 'pointer', fontSize: 13,
              background: pisoActual === p ? '#3b82f6' : '#1e293b',
              color: pisoActual === p ? 'white' : '#94a3b8',
              border: pisoActual === p ? '1px solid #3b82f6' : '1px solid #334155',
              fontWeight: pisoActual === p ? 'bold' : 'normal',
            }}>{p}</button>
          ))}
        </div>
      </div>

      {/* Categorías */}
      <div style={{ padding: '12px 16px', borderBottom: '1px solid #1e293b' }}>
        <div style={{ fontSize: 11, color: '#64748b', marginBottom: 8 }}>CATEGORÍA</div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
          <button onClick={() => setFilterCategoria(null)} style={{
            padding: '4px 10px', borderRadius: 12, fontSize: 11, cursor: 'pointer',
            background: !filterCategoria ? '#3b82f6' : '#1e293b',
            color: !filterCategoria ? 'white' : '#94a3b8',
            border: !filterCategoria ? '1px solid #3b82f6' : '1px solid #334155',
          }}>Todos</button>
          {Object.entries(CATEGORIAS).map(([key, { color, label }]) => (
            <button key={key} onClick={() => setFilterCategoria(filterCategoria === key ? null : key)} style={{
              padding: '4px 10px', borderRadius: 12, fontSize: 11, cursor: 'pointer',
              background: filterCategoria === key ? color : '#1e293b',
              color: filterCategoria === key ? 'white' : '#94a3b8',
              border: `1px solid ${filterCategoria === key ? color : '#334155'}`,
            }}>{label}</button>
          ))}
        </div>
      </div>

      {/* Opciones */}
      <div style={{ padding: '12px 16px', borderBottom: '1px solid #1e293b' }}>
        <div style={{ fontSize: 11, color: '#64748b', marginBottom: 8 }}>OPCIONES</div>
        {[
          ['🔥 Heatmap de visitas', showHeatmap,  () => setShowHeatmap(v => !v)],
          ['✋ Arrastrar locales',  isDraggable,   () => setIsDraggable(v => !v)],
        ].map(([label, active, fn]) => (
          <label key={label} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10, cursor: 'pointer' }}>
            <span style={{ fontSize: 12, color: '#94a3b8' }}>{label}</span>
            <Toggle active={active} onToggle={fn} />
          </label>
        ))}
      </div>

      {/* Panel local seleccionado */}
      {selected && (
        <div style={{ padding: '12px 16px', borderBottom: '1px solid #1e293b' }}>
          <div style={{ fontSize: 11, color: '#64748b', marginBottom: 8 }}>LOCAL SELECCIONADO</div>
          <div style={{ background: '#1e293b', borderRadius: 10, padding: 12, border: `1px solid ${selected.color}`, boxShadow: `0 0 16px ${selected.color}33` }}>
            <div style={{ fontSize: 22 }}>{selected.icono}</div>
            <div style={{ fontSize: 16, fontWeight: 'bold', color: 'white', marginTop: 4 }}>{selected.nombre}</div>
            <div style={{ fontSize: 12, color: CATEGORIAS[selected.categoria]?.color, marginTop: 2 }}>{CATEGORIAS[selected.categoria]?.label}</div>
            <div style={{ marginTop: 10 }}>
              <div style={{ fontSize: 11, color: '#64748b' }}>VISITAS HOY</div>
              <div style={{ fontSize: 24, fontWeight: 'bold', color: 'white' }}>{selected.visitas.toLocaleString()}</div>
              <div style={{ height: 4, background: '#334155', borderRadius: 2, marginTop: 4 }}>
                <div style={{ height: '100%', borderRadius: 2, background: selected.color, width: `${(selected.visitas / maxVisitas) * 100}%` }} />
              </div>
            </div>
          </div>
          <button onClick={() => setSelected(null)} style={{ marginTop: 8, width: '100%', padding: '6px', borderRadius: 6, background: 'transparent', color: '#64748b', border: '1px solid #334155', cursor: 'pointer', fontSize: 12 }}>Cerrar ✕</button>
        </div>
      )}

      {/* Leyenda heatmap */}
      {showHeatmap && (
        <div style={{ padding: '12px 16px' }}>
          <div style={{ fontSize: 11, color: '#64748b', marginBottom: 8 }}>HEATMAP</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ fontSize: 11, color: '#64748b' }}>Bajo</span>
            <div style={{ flex: 1, height: 8, borderRadius: 4, background: 'linear-gradient(to right, #1e3a5f, #1d4ed8, #0ea5e9, #84cc16, #facc15, #f97316, #ef4444)' }} />
            <span style={{ fontSize: 11, color: '#64748b' }}>Alto</span>
          </div>
        </div>
      )}

      {/* Exportar */}
      <div style={{ padding: '12px 16px', marginTop: 'auto' }}>
        <button onClick={exportCanvas} style={{ width: '100%', padding: '8px', borderRadius: 8, background: '#1e293b', color: '#94a3b8', border: '1px solid #334155', cursor: 'pointer', fontSize: 12 }}>
          📸 Exportar como imagen
        </button>
      </div>
    </>
  )
}

// ─── PAGE ─────────────────────────────────────────────────────────────────────

export default function MapaPage() {
  const containerRef = useRef(null)
  const stageRef     = useRef(null)
  const bgLayerRef   = useRef(null)
  const pasLayerRef  = useRef(null)

  const bp            = useBreakpoint()
  const isMobile      = bp === 'mobile'
  const isTablet      = bp === 'tablet'
  const sidebarWidth  = isMobile ? 0 : isTablet ? 240 : 260

  const [size,            setSize]            = useState({ w: 800, h: 600 })
  const [selected,        setSelected]        = useState(null)
  const [hoveredId,       setHoveredId]       = useState(null)
  const [scale,           setScale]           = useState(1)
  const [pisoActual,      setPisoActual]      = useState('PB')
  const [filterCategoria, setFilterCategoria] = useState(null)
  const [isDraggable,     setIsDraggable]     = useState(false)
  const [busqueda,        setBusqueda]        = useState('')
  const [showHeatmap,     setShowHeatmap]     = useState(false)
  // Sidebar desplegable en mobile/tablet
  const [drawerOpen,      setDrawerOpen]      = useState(false)

  const locales          = LOCALES_POR_PISO[pisoActual] || []
  const localesFiltrados = locales.filter(l => busqueda === '' || l.nombre.toLowerCase().includes(busqueda.toLowerCase()))
  const localHovered     = locales.find(l => l.id === hoveredId)
  const maxVisitas       = Math.max(...locales.map(l => l.visitas))

  // ── Cachear capas estáticas ────────────────────────────────────────────────
  // LayerFondo usa sceneFunc personalizado — Konva no puede medir su tamaño
  // automáticamente con getClientRect, así que le pasamos los bounds explícitos.
  // Pasillos sí tiene shapes normales, pero usamos el mismo approach por consistencia.
  useEffect(() => {
    if (size.w === 0 || size.h === 0) return

    const t = setTimeout(() => {
      if (bgLayerRef.current) {
        bgLayerRef.current.cache({ x: 0, y: 0, width: CANVAS_W, height: CANVAS_H })
        bgLayerRef.current.batchDraw()
      }
      if (pasLayerRef.current) {
        pasLayerRef.current.cache({ x: 0, y: 0, width: CANVAS_W, height: CANVAS_H })
        pasLayerRef.current.batchDraw()
      }
    }, 250)

    return () => clearTimeout(t)
  }, [pisoActual, size.w, size.h])

  // ── Tamaño del canvas ─────────────────────────────────────────────────────
  useEffect(() => {
    const update = () => {
      if (containerRef.current)
        setSize({ w: containerRef.current.offsetWidth, h: containerRef.current.offsetHeight })
    }
    update()
    window.addEventListener('resize', update)
    return () => window.removeEventListener('resize', update)
  }, [])

  // ── Centrar el contenido al montar y al cambiar piso ──────────────────────
  // Calcula el bounding box real de los locales del piso actual y
  // posiciona el stage para que queden justo al centro del canvas.
  const centerOnContent = useCallback((animated = false) => {
    const stage = stageRef.current
    if (!stage || size.w === 0 || size.h === 0) return

    const ls = LOCALES_POR_PISO[pisoActual] || []
    if (!ls.length) return

    const minX = Math.min(...ls.map(l => l.x))
    const minY = Math.min(...ls.map(l => l.y))
    const maxX = Math.max(...ls.map(l => l.x + l.w))
    const maxY = Math.max(...ls.map(l => l.y + l.h))

    const contentW = maxX - minX
    const contentH = maxY - minY

    // Escala para que el contenido quepa con un margen del 15%
    const fitScale = Math.min(
      (size.w * 0.85) / contentW,
      (size.h * 0.85) / contentH,
      1.05  // no agrandar más de 1.05x
    )

    const cx = minX + contentW / 2
    const cy = minY + contentH / 2
    const tx = size.w / 2 - cx * fitScale
    const ty = size.h / 2 - cy * fitScale

    if (animated) {
      stage.to({ scaleX: fitScale, scaleY: fitScale, x: tx, y: ty, duration: 0.4, easing: Konva.Easings.EaseInOut })
    } else {
      stage.scale({ x: fitScale, y: fitScale })
      stage.position({ x: tx, y: ty })
      stage.batchDraw()
    }
    setScale(fitScale)
  }, [pisoActual, size])

  // Centrar al montar (sin animación) y al cambiar piso (con animación)
  const isFirstMount = useRef(true)
  useEffect(() => {
    if (size.w === 0) return
    if (isFirstMount.current) {
      isFirstMount.current = false
      // Pequeño delay para que el Stage esté listo
      setTimeout(() => centerOnContent(false), 120)
    } else {
      centerOnContent(true)
    }
  }, [pisoActual, size.w, size.h])

  // ── Zoom con rueda ────────────────────────────────────────────────────────
  const handleWheel = useCallback((e) => {
    e.evt.preventDefault()
    const stage = stageRef.current
    const old   = stage.scaleX()
    const ptr   = stage.getPointerPosition()
    const next  = Math.min(Math.max(e.evt.deltaY < 0 ? old * 1.08 : old / 1.08, 0.25), 6)
    const pt    = { x: (ptr.x - stage.x()) / old, y: (ptr.y - stage.y()) / old }
    stage.scale({ x: next, y: next })
    stage.position({ x: ptr.x - pt.x * next, y: ptr.y - pt.y * next })
    stage.batchDraw()
    setScale(next)
  }, [])

  // ── Zoom con botones ──────────────────────────────────────────────────────
  const handleZoomBtn = (factor) => {
    const stage = stageRef.current
    const old   = stage.scaleX()
    const next  = Math.min(Math.max(old * factor, 0.25), 6)
    const c     = { x: size.w / 2, y: size.h / 2 }
    const pt    = { x: (c.x - stage.x()) / old, y: (c.y - stage.y()) / old }
    stage.to({ scaleX: next, scaleY: next, x: c.x - pt.x * next, y: c.y - pt.y * next, duration: 0.25, easing: Konva.Easings.EaseInOut })
    setScale(next)
  }

  const handleReset = () => centerOnContent(true)

  const zoomToLocal = (local) => {
    const stage = stageRef.current; if (!stage) return
    const ns = 2
    stage.to({ scaleX: ns, scaleY: ns, x: -(local.x + local.w / 2) * ns + size.w / 2, y: -(local.y + local.h / 2) * ns + size.h / 2, duration: 0.4, easing: Konva.Easings.EaseInOut })
    setScale(ns); setSelected(local)
  }

  const exportCanvas = () => {
    const url = stageRef.current?.toDataURL({ pixelRatio: 2 }); if (!url) return
    const a = document.createElement('a'); a.download = `mapa-${pisoActual}.png`; a.href = url; a.click()
  }

  const sidebarProps = {
    pisoActual, setPisoActual, busqueda, setBusqueda,
    locales, filterCategoria, setFilterCategoria,
    showHeatmap, setShowHeatmap, isDraggable, setIsDraggable,
    selected, setSelected, maxVisitas, zoomToLocal, exportCanvas,
  }

  return (
    <div style={{ display: 'flex', height: '100vh', background: '#0f172a', fontFamily: 'Arial, sans-serif', overflow: 'hidden' }}>

      {/* ── SIDEBAR DESKTOP (≥1024px) — fijo al lado ──────────────────────── */}
      {!isMobile && !isTablet && (
        <div style={{ width: sidebarWidth, flexShrink: 0, background: '#0f172a', borderRight: '1px solid #1e293b', display: 'flex', flexDirection: 'column', zIndex: 20, overflowY: 'auto' }}>
          <SidebarContent {...sidebarProps} />
        </div>
      )}

      {/* ── DRAWER OVERLAY (mobile + tablet) ──────────────────────────────── */}
      {(isMobile || isTablet) && (
        <>
          {/* Backdrop */}
          {drawerOpen && (
            <div
              onClick={() => setDrawerOpen(false)}
              style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.6)', zIndex: 40 }}
            />
          )}
          {/* Panel deslizante */}
          <div style={{
            position: 'absolute', top: 0, left: 0, bottom: 0,
            width: isMobile ? '85vw' : 300,
            maxWidth: 340,
            background: '#0f172a',
            borderRight: '1px solid #1e293b',
            display: 'flex', flexDirection: 'column',
            zIndex: 50,
            overflowY: 'auto',
            transform: drawerOpen ? 'translateX(0)' : 'translateX(-100%)',
            transition: 'transform 0.28s cubic-bezier(0.4,0,0.2,1)',
          }}>
            <SidebarContent {...sidebarProps} onClose={() => setDrawerOpen(false)} />
          </div>
        </>
      )}

      {/* ── CANVAS AREA ───────────────────────────────────────────────────── */}
      <div ref={containerRef} style={{ flex: 1, position: 'relative', overflow: 'hidden', minWidth: 0 }}>

        {/* Botón hamburger — solo en mobile/tablet */}
        {(isMobile || isTablet) && (
          <button
            onClick={() => setDrawerOpen(v => !v)}
            style={{
              position: 'absolute', top: 12, left: 12, zIndex: 30,
              width: 40, height: 40, borderRadius: 8,
              background: '#1e293b', border: '1px solid #334155',
              color: 'white', cursor: 'pointer',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              flexDirection: 'column', gap: 4, padding: '10px 9px',
            }}
          >
            {[0, 1, 2].map(i => (
              <div key={i} style={{ width: '100%', height: 2, background: 'white', borderRadius: 1 }} />
            ))}
          </button>
        )}

        {/* Badge de zoom — se mueve según el breakpoint */}
        <div style={{
          position: 'absolute',
          top: 12,
          left: (isMobile || isTablet) ? 62 : 12,
          zIndex: 10,
          background: '#1e293b', color: '#94a3b8',
          padding: '4px 10px', borderRadius: 6, fontSize: 12, border: '1px solid #334155',
        }}>{Math.round(scale * 100)}%</div>

        {/* Controles de zoom */}
        <div style={{ position: 'absolute', top: 12, right: 12, zIndex: 10, display: 'flex', flexDirection: 'column', gap: 6 }}>
          {[['＋', () => handleZoomBtn(1.3)], ['－', () => handleZoomBtn(0.7)], ['⌂', handleReset]].map(([label, fn]) => (
            <button key={label} onClick={fn} style={{ width: 40, height: 40, borderRadius: 8, background: '#1e293b', color: 'white', border: '1px solid #334155', cursor: 'pointer', fontSize: 18 }}>
              {label}
            </button>
          ))}
        </div>

        {/* ── KONVA STAGE ─────────────────────────────────────────────────── */}
        <Stage
          ref={stageRef}
          width={size.w} height={size.h}
          draggable
          onWheel={handleWheel}
          onClick={e => { if (e.target === e.target.getStage()) setSelected(null) }}
          onTap={e => { if (e.target === e.target.getStage()) setSelected(null) }}
        >
          <Layer ref={bgLayerRef} listening={false}>
            <LayerFondo />
          </Layer>

          {showHeatmap && (
            <Layer listening={false} opacity={0.55}>
              {locales.map(l => {
                const intensity = l.visitas / maxVisitas
                const stops = [[30,58,95],[29,78,216],[14,165,233],[132,204,22],[250,204,21],[249,115,22],[239,68,68]]
                const [r, g, b] = stops[Math.min(Math.floor(intensity * (stops.length - 1)), stops.length - 1)]
                return (
                  <Rect key={`h${l.id}`}
                    x={l.x - 20} y={l.y - 20} width={l.w + 40} height={l.h + 40}
                    fillRadialGradientStartPoint={{ x: l.w / 2, y: l.h / 2 }}
                    fillRadialGradientEndPoint={{ x: l.w / 2, y: l.h / 2 }}
                    fillRadialGradientStartRadius={0}
                    fillRadialGradientEndRadius={Math.max(l.w, l.h) * 0.8}
                    fillRadialGradientColorStops={[0, `rgba(${r},${g},${b},0.9)`, 1, `rgba(${r},${g},${b},0)`]}
                    perfectDrawEnabled={false} shadowEnabled={false}
                  />
                )
              })}
            </Layer>
          )}

          <Layer ref={pasLayerRef} listening={false}>
            <Pasillos />
          </Layer>

          <Layer>
            {localesFiltrados.map(l => (
              <Local
                key={l.id} local={l}
                isSelected={selected?.id === l.id}
                isHovered={hoveredId === l.id}
                onSelect={setSelected}
                onHover={setHoveredId}
                onHoverEnd={() => setHoveredId(null)}
                isDraggable={isDraggable}
                filterCategoria={filterCategoria}
              />
            ))}
          </Layer>

          <Layer listening={false}>
            {/* Tooltip solo en desktop — en mobile el panel del sidebar es suficiente */}
            {!isMobile && localHovered && <Tooltip local={localHovered} />}
            <Group>
              <Rect x={145} y={92} width={90} height={36} fill="#1e40af" cornerRadius={8} opacity={0.9}
                perfectDrawEnabled={false} shadowEnabled={false} />
              <Text text={`Piso: ${pisoActual}`} x={145} y={104} width={90}
                align="center" fontSize={14} fontStyle="bold" fill="white"
                perfectDrawEnabled={false} shadowEnabled={false} />
            </Group>
          </Layer>
        </Stage>

        {/* Minimap — oculto en mobile para no saturar pantalla pequeña */}
        {!isMobile && <MiniMap locales={locales} stageRef={stageRef} size={size} />}

        {/* Panel flotante de local seleccionado en mobile ── */}
        {isMobile && selected && (
          <div style={{
            position: 'absolute', bottom: 0, left: 0, right: 0,
            background: '#0f172a', borderTop: '1px solid #1e293b',
            padding: '12px 16px', zIndex: 30,
            borderRadius: '16px 16px 0 0',
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                <span style={{ fontSize: 28 }}>{selected.icono}</span>
                <div>
                  <div style={{ fontSize: 16, fontWeight: 'bold', color: 'white' }}>{selected.nombre}</div>
                  <div style={{ fontSize: 12, color: CATEGORIAS[selected.categoria]?.color }}>{CATEGORIAS[selected.categoria]?.label}</div>
                </div>
              </div>
              <button onClick={() => setSelected(null)} style={{ background: 'none', border: 'none', color: '#64748b', fontSize: 20, cursor: 'pointer' }}>✕</button>
            </div>
            <div style={{ marginTop: 10 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                <span style={{ fontSize: 11, color: '#64748b' }}>VISITAS HOY</span>
                <span style={{ fontSize: 13, fontWeight: 'bold', color: 'white' }}>{selected.visitas.toLocaleString()}</span>
              </div>
              <div style={{ height: 4, background: '#334155', borderRadius: 2 }}>
                <div style={{ height: '100%', borderRadius: 2, background: selected.color, width: `${(selected.visitas / maxVisitas) * 100}%` }} />
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}