import { useLayoutEffect, useRef, useState, type PointerEvent } from 'react'
import { shuffle } from '../data.ts'
import type { Letter } from '../shared.ts'
import { En } from '../ui.tsx'
import { letterClip, play } from '../audio.ts'

type Side = 'up' | 'low'
interface Props {
  letters: Letter[]
  /** in the mock test, lines stay as drawn and nothing is marked */
  silent?: boolean
  onAnswer: (l: Letter, correct: boolean) => void
  onDone: () => void
}

/** Draw a line from each capital to its small letter, by dragging or with two taps. */
export function Match({ letters, silent, onAnswer, onDone }: Props) {
  const [ups] = useState(() => shuffle(letters))
  const [lows] = useState(() => shuffle(letters))
  const [picked, setPicked] = useState<[Side, Letter] | null>(null)
  const [links, setLinks] = useState<Partial<Record<Letter, Letter>>>({})
  const [wrong, setWrong] = useState<[Letter, Letter] | null>(null)
  const [pointer, setPointer] = useState<{ x: number; y: number } | null>(null)
  const missed = useRef(new Set<Letter>())
  const box = useRef<HTMLDivElement>(null)
  const [, measure] = useState(0)

  useLayoutEffect(() => {
    const ro = new ResizeObserver(() => measure(n => n + 1))
    ro.observe(box.current!)
    return () => ro.disconnect()
  }, [])

  const dot = (side: Side, l: Letter) => {
    const el = box.current?.querySelector(`[data-dot="${side}-${l}"]`)
    if (!el) return null
    const b = box.current!.getBoundingClientRect(), r = el.getBoundingClientRect()
    return { x: r.left + r.width / 2 - b.left, y: r.top + r.height / 2 - b.top }
  }

  const taken = (side: Side, l: Letter) => side === 'up' ? l in links : Object.values(links).includes(l)

  function connect(up: Letter, low: Letter) {
    setPicked(null)
    if (!silent && up !== low) {
      missed.current.add(up)
      setWrong([up, low])
      void play('p-again')
      setTimeout(() => setWrong(null), 900)
      return
    }
    const next = { ...links, [up]: low }
    setLinks(next)
    onAnswer(up, up === low && !missed.current.has(up))
    if (!silent) void play(letterClip(up))
    if (Object.keys(next).length === letters.length) setTimeout(onDone, silent ? 500 : 1300)
  }

  function choose(side: Side, l: Letter) {
    if (wrong || taken(side, l)) return
    if (picked && picked[0] !== side) connect(side === 'up' ? l : picked[1], side === 'up' ? picked[1] : l)
    else setPicked(picked?.[1] === l ? null : [side, l])
  }

  const at = (e: PointerEvent) => {
    const b = box.current!.getBoundingClientRect()
    return { x: e.clientX - b.left, y: e.clientY - b.top }
  }
  const drag = useRef<[Side, Letter] | null>(null)

  const column = (side: Side, list: Letter[]) => (
    <div className="match-col">
      {list.map(l => (
        <button
          key={l} type="button" data-side={side} data-letter={l} disabled={taken(side, l)}
          className={`match-card ${side}${picked?.[0] === side && picked[1] === l ? ' picked' : ''}${wrong?.[side === 'up' ? 0 : 1] === l ? ' wrong' : ''}`}
          aria-pressed={picked?.[0] === side && picked[1] === l}
          aria-label={`${side === 'up' ? 'אות גדולה' : 'אות קטנה'} ${side === 'up' ? l.toUpperCase() : l}`}
          onPointerDown={e => {
            if (wrong || taken(side, l)) return
            e.currentTarget.setPointerCapture(e.pointerId)
            drag.current = [side, l]
          }}
          onPointerMove={e => {
            if (!drag.current) return
            const from = dot(side, l), p = at(e)
            if (pointer || (from && Math.hypot(p.x - from.x, p.y - from.y) > 45)) { setPicked([side, l]); setPointer(p) }
          }}
          onPointerUp={e => {
            const start = drag.current
            drag.current = null
            if (!pointer || !start) return
            setPointer(null)
            const target = document.elementFromPoint(e.clientX, e.clientY)?.closest<HTMLElement>('[data-letter]')
            const other = target?.dataset.letter as Letter | undefined
            if (target && other && target.dataset.side !== side && !taken(target.dataset.side as Side, other)) connect(side === 'up' ? l : other, side === 'up' ? other : l)
            else setPicked(null)
            e.currentTarget.dataset.dragged = '1'
          }}
          onPointerCancel={() => { drag.current = null; setPointer(null); setPicked(null) }}
          onClick={e => {
            // the click that ends a drag is not a tap
            if (e.currentTarget.dataset.dragged) { delete e.currentTarget.dataset.dragged; return }
            choose(side, l)
          }}
        >
          <En>{side === 'up' ? l.toUpperCase() : l}</En>
          <i data-dot={`${side}-${l}`} />
        </button>
      ))}
    </div>
  )

  const lines = [
    ...(Object.entries(links) as [Letter, Letter][]).map(([u, l]) => ({ a: dot('up', u), b: dot('low', l), c: 'link' })),
    ...(wrong ? [{ a: dot('up', wrong[0]), b: dot('low', wrong[1]), c: 'link link-wrong' }] : []),
    ...(pointer && picked ? [{ a: dot(...picked), b: pointer, c: 'link link-draft' }] : []),
  ]

  return (
    <div className="match" ref={box} dir="ltr">
      {column('up', ups)}
      {column('low', lows)}
      <svg className="match-lines" aria-hidden="true">
        {lines.map((s, i) => s.a && s.b && <line key={i} className={s.c} x1={s.a.x} y1={s.a.y} x2={s.b.x} y2={s.b.y} />)}
      </svg>
    </div>
  )
}
