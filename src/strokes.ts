import type { Letter } from './shared.ts'

export type Pt = { x: number; y: number }
export type Stroke = Pt[]

/* Letter shapes on English exercise-book lines:
   top line y=10, middle y=40, base y=70, bottom y=100. */
const line = (x1: number, y1: number, x2: number, y2: number): Stroke =>
  Array.from({ length: 13 }, (_, i) => ({ x: x1 + ((x2 - x1) * i) / 12, y: y1 + ((y2 - y1) * i) / 12 }))
const arc = (cx: number, cy: number, rx: number, ry: number, from: number, to: number): Stroke =>
  Array.from({ length: 33 }, (_, i) => {
    const t = ((from + ((to - from) * i) / 32) * Math.PI) / 180
    return { x: cx + rx * Math.cos(t), y: cy + ry * Math.sin(t) }
  })
const join = (...s: Stroke[]): Stroke => s.flat()

export const UPPER: Record<Letter, Stroke[]> = {
  a: [line(30, 10, 8, 70), line(30, 10, 52, 70), line(16, 48, 44, 48)],
  b: [line(12, 10, 12, 70), join(line(12, 10, 28, 10), arc(28, 25, 15, 15, -90, 90), line(28, 40, 12, 40)),
    join(line(12, 40, 31, 40), arc(31, 55, 15, 15, -90, 90), line(31, 70, 12, 70))],
  d: [line(12, 10, 12, 70), join(line(12, 10, 24, 10), arc(24, 40, 28, 30, -90, 90), line(24, 70, 12, 70))],
  g: [join(arc(36, 40, 26, 30, -45, -350), line(61, 45, 42, 45))],
  n: [line(12, 70, 12, 10), line(12, 10, 48, 70), line(48, 70, 48, 10)],
  e: [line(12, 10, 12, 70), line(12, 10, 46, 10), line(12, 40, 40, 40), line(12, 70, 46, 70)],
  t: [line(30, 10, 30, 70), line(8, 10, 52, 10)],
  i: [line(24, 10, 24, 70), line(12, 10, 36, 10), line(12, 70, 36, 70)],
  p: [line(12, 10, 12, 70), join(line(12, 10, 30, 10), arc(30, 26, 16, 16, -90, 90), line(30, 42, 12, 42))],
  h: [line(12, 10, 12, 70), line(48, 10, 48, 70), line(12, 40, 48, 40)],
}

export const LOWER: Record<Letter, Stroke[]> = {
  a: [arc(27, 55, 15, 15, -20, -380), line(42, 40, 42, 70)],
  b: [line(12, 10, 12, 70), arc(27, 55, 15, 15, 180, 540)],
  d: [arc(27, 55, 15, 15, -20, -380), line(42, 10, 42, 70)],
  g: [arc(27, 55, 15, 15, -20, -380), join(line(42, 40, 42, 86), arc(28, 86, 14, 14, 0, 150))],
  n: [line(12, 40, 12, 70), join(arc(25, 54, 13, 14, 180, 360), line(38, 54, 38, 70))],
  e: [join(line(12, 55, 42, 55), arc(27, 55, 15, 15, 0, -315))],
  t: [join(line(24, 16, 24, 60), arc(33, 60, 9, 10, 180, 60)), line(12, 40, 38, 40)],
  i: [line(20, 40, 20, 70), line(20, 26, 20, 27)],
  p: [line(12, 40, 12, 100), arc(27, 55, 15, 15, 180, 540)],
  h: [line(12, 10, 12, 70), join(arc(25, 54, 13, 14, 180, 360), line(38, 54, 38, 70))],
}

/** Other ways children write the same letter. */
const VARIANTS: [Letter, Stroke[]][] = [
  ['i', [line(24, 10, 24, 70)]],
  ['i', [line(20, 40, 20, 70), arc(20, 24, 4, 4, 0, 360)]],
  ['t', [line(24, 14, 24, 70), line(10, 36, 38, 36)]],
  ['a', [arc(27, 55, 15, 15, -20, -380), join(line(42, 40, 42, 64), arc(48, 64, 6, 6, 180, 60))]],
  ['a', [join(arc(27, 50, 13, 10, 200, 360), line(40, 50, 40, 70)), arc(27, 61, 13, 9, -40, -320)]],
  ['g', [join(arc(36, 40, 26, 30, -45, -360), line(62, 40, 62, 70)), line(42, 42, 62, 42)]],
  ['g', [arc(36, 40, 26, 30, -45, -330), line(44, 46, 68, 46), line(60, 46, 60, 70)]],
  ['g', [arc(27, 55, 15, 15, -20, -380), line(42, 40, 42, 95)]],
  ['b', [line(12, 10, 12, 70), join(line(12, 44, 22, 41), arc(22, 55, 15, 15, -90, 90), line(22, 70, 12, 70))]],
  ['p', [line(12, 40, 12, 100), join(line(12, 44, 22, 41), arc(22, 55, 15, 15, -90, 90), line(22, 70, 12, 70))]],
  ['e', [arc(36, 40, 24, 30, -50, -310), line(14, 40, 44, 40)]],
]

/* $P point-cloud recogniser (Vatavu, Anthony, Wobbrock 2012): ignores stroke order and direction. */
const N = 40

function cloud(strokes: Stroke[]): Pt[] {
  const total = strokes.reduce((sum, s) => sum + s.slice(1).reduce((d, p, i) => d + dist(p, s[i]), 0), 0)
  const step = total / (N - 1) || 1
  const pts: Pt[] = []
  let carry = 0
  for (const s of strokes) {
    if (!s.length) continue
    pts.push(s[0])
    carry = 0
    for (let i = 1; i < s.length; i++) {
      let a = s[i - 1]
      const b = s[i]
      let d = dist(a, b)
      while (carry + d >= step) {
        const t = (step - carry) / d
        a = { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t }
        pts.push(a)
        d = dist(a, b)
        carry = 0
      }
      carry += d
    }
  }
  // even out to exactly N points
  const out = Array.from({ length: N }, (_, i) => pts[Math.min(pts.length - 1, Math.floor((i * pts.length) / N))])
  const xs = out.map(p => p.x), ys = out.map(p => p.y)
  const size = Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)) || 1
  const cx = xs.reduce((a, b) => a + b, 0) / N, cy = ys.reduce((a, b) => a + b, 0) / N
  return out.map(p => ({ x: (p.x - cx) / size, y: (p.y - cy) / size }))
}

const dist = (a: Pt, b: Pt) => Math.hypot(a.x - b.x, a.y - b.y)

function cloudDistance(a: Pt[], b: Pt[], start: number): number {
  const used = new Array<boolean>(N).fill(false)
  let sum = 0
  for (let k = 0; k < N; k++) {
    const i = (start + k) % N
    let best = Infinity, at = -1
    for (let j = 0; j < N; j++) {
      if (used[j]) continue
      const d = dist(a[i], b[j])
      if (d < best) { best = d; at = j }
    }
    used[at] = true
    sum += (1 - k / N) * best
  }
  return sum / N
}

function match(a: Pt[], b: Pt[]): number {
  let best = Infinity
  for (let i = 0; i < N; i += 5) best = Math.min(best, cloudDistance(a, b, i), cloudDistance(b, a, i))
  return best
}

/** Highest and lowest point on the ruled lines: tells n from h, a from d. */
const extent = (s: Stroke[]) => {
  const ys = s.flat().map(p => p.y)
  return [Math.min(...ys), Math.max(...ys)] as const
}
const template = (letter: Letter, s: Stroke[]) => ({ letter, pts: cloud(s), extent: extent(s) })

const TEMPLATES = [
  ...(Object.keys(UPPER) as Letter[]).flatMap(l => [
    template(l, UPPER[l]),
    template(l, LOWER[l]),
  ]),
  ...VARIANTS.map(([l, s]) => template(l, s)),
]

export interface Reading { letter: Letter | null; accepts: (l: Letter) => boolean }

/** Reads a handwritten letter. `letter` is null when the drawing resembles none of the ten. */
export function readLetter(strokes: Stroke[]): Reading {
  const drawn = strokes.filter(s => s.length)
  if (!drawn.length) return { letter: null, accepts: () => false }
  const pts = cloud(drawn)
  const [top, bottom] = extent(drawn)
  const score = new Map<Letter, number>()
  let closest = Infinity
  for (const t of TEMPLATES) {
    const shape = match(pts, t.pts)
    closest = Math.min(closest, shape)
    // Position is only a hint, because children don't always keep to the lines.
    const total = shape + 0.0004 * (Math.abs(top - t.extent[0]) + Math.abs(bottom - t.extent[1]))
    score.set(t.letter, Math.min(score.get(t.letter) ?? Infinity, total))
  }
  const [letter, best] = [...score].sort((a, b) => a[1] - b[1])[0]
  if (closest > 0.058) return { letter: null, accepts: () => false }
  // A near tie counts in the child's favour.
  return { letter, accepts: l => score.get(l)! <= best * 1.1 }
}
