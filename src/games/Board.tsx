import { useRef, type PointerEvent } from 'react'
import type { Stroke } from '../strokes.ts'

export const toPath = (s: Stroke) => {
  const d = s.map((p, i) => `${i ? 'L' : 'M'}${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join('')
  return s.length === 1 ? d + 'h.1' : d
}

interface Props { strokes: Stroke[]; onChange: (s: Stroke[]) => void; guide?: Stroke[]; disabled?: boolean; width?: number }

/** Exercise-book lines to write on with a finger, pen or mouse. */
export function Board({ strokes, onChange, guide, disabled, width = 170 }: Props) {
  const live = useRef<{ id: number; stroke: Stroke } | null>(null)
  const svg = useRef<SVGSVGElement>(null)
  const x0 = -(width - 60) / 2

  const at = (e: { clientX: number; clientY: number }) => {
    const m = svg.current!.getScreenCTM()!.inverse()
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m)
    return { x: p.x, y: p.y }
  }
  const down = (e: PointerEvent) => {
    if (disabled || live.current) return
    e.currentTarget.setPointerCapture(e.pointerId)
    live.current = { id: e.pointerId, stroke: [at(e)] }
    onChange([...strokes, live.current.stroke])
  }
  const move = (e: PointerEvent) => {
    if (live.current?.id !== e.pointerId) return
    const events = e.nativeEvent.getCoalescedEvents?.() ?? []
    live.current.stroke = [...live.current.stroke, ...(events.length ? events : [e]).map(at)]
    onChange([...strokes.slice(0, -1), live.current.stroke])
  }
  const up = (e: PointerEvent) => { if (live.current?.id === e.pointerId) live.current = null }

  return (
    <svg
      ref={svg} className="board" viewBox={`${x0} 0 ${width} 110`} role="img" aria-label="לוח כתיבה"
      onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}
    >
      {[10, 40, 70, 100].map(y => <line key={y} className={y === 70 ? 'rule rule-base' : 'rule'} x1={x0} x2={x0 + width} y1={y} y2={y} />)}
      {guide?.map((s, i) => <path key={i} className="guide" d={toPath(s)} />)}
      {strokes.map((s, i) => <path key={i} className="ink" d={toPath(s)} />)}
    </svg>
  )
}
