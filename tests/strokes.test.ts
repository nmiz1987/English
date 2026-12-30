import test from 'node:test'
import assert from 'node:assert/strict'
import { LETTERS } from '../src/shared.ts'
import { LOWER, UPPER, readLetter, type Stroke } from '../src/strokes.ts'

let seed = 7
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647) * 2 - 1

/** Child-like distortion: slant, stretch, size, wobble, and strokes that don't quite meet. */
function wobble(strokes: Stroke[]): Stroke[] {
  const slant = rnd() * 0.18, sx = 1 + rnd() * 0.22, sy = 1 + rnd() * 0.18
  return strokes.map(s => {
    const dx = rnd() * 3, dy = rnd() * 3, a = rnd() * 2, f = 2 + rnd()
    return s.map((p, i) => ({ x: (p.x + slant * (70 - p.y) + a * Math.sin(i / f)) * sx + dx, y: (p.y + a * Math.cos(i / f)) * sy + dy }))
  })
}

for (const [name, set] of [['capital', UPPER], ['small', LOWER]] as const)
  for (const l of LETTERS)
    test(`reads a wobbly ${name} ${l}`, () => {
      let ok = 0
      const got: Record<string, number> = {}
      for (let i = 0; i < 25; i++) {
        const r = readLetter(wobble(set[l]))
        if (r.accepts(l)) ok++
        else got[String(r.letter)] = (got[String(r.letter)] ?? 0) + 1
      }
      assert.ok(ok >= 24, `${ok}/25, misread as ${JSON.stringify(got)}`)
    })

test('does not accept a mirror-image or different letter', () => {
  const pairs: [Stroke[], 'a' | 'b' | 'd' | 'g' | 'n' | 'e' | 't' | 'i' | 'p' | 'h'][] = [
    [LOWER.b, 'd'], [LOWER.d, 'b'], [LOWER.b, 'p'], [LOWER.p, 'b'], [LOWER.n, 'h'], [LOWER.h, 'n'],
    [LOWER.a, 'd'], [LOWER.e, 'a'], [LOWER.d, 'a'], [UPPER.t, 'i'], [LOWER.g, 'a'], [UPPER.b, 'd'], [UPPER.e, 'b'],
  ]
  const wrong = pairs.filter(([s, l]) => {
    let accepted = 0
    for (let i = 0; i < 25; i++) if (readLetter(wobble(s)).accepts(l)) accepted++
    return accepted > 1
  })
  assert.deepEqual(wrong.map(w => w[1]), [])
})

test('rejects a scribble', () => {
  const s = [Array.from({ length: 60 }, (_, i) => ({ x: 40 + 35 * Math.sin(i * 1.7), y: 40 + 30 * Math.cos(i * 2.3) }))]
  assert.equal(readLetter(s).letter, null)
})
