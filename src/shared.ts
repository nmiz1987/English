// Used by the browser and by api/progress.ts. Keep it free of imports.
export const LETTERS = ['a', 'b', 'd', 'g', 'n', 'e', 't', 'i', 'p', 'h'] as const
export type Letter = (typeof LETTERS)[number]
export const SKILLS = ['match', 'hear', 'write'] as const
export type Skill = (typeof SKILLS)[number]

export const PARTS = [...SKILLS, 'test'] as const
export type Part = (typeof PARTS)[number]

export interface Reset { id: string; part: Part }
export interface Answer { id: string; letter: Letter; skill: Skill; correct: boolean; at: string }
export interface MockTest { id: string; match: number; hear: number; write: number; total: number; at: string }

export interface Snapshot {
  /** newest first, up to three per letter and skill; key is `letter-skill` */
  recent: Record<string, boolean[]>
  answers: number
  /** practice days as YYYY-MM-DD, Israel time */
  days: string[]
  /** newest first */
  tests: MockTest[]
}
export const EMPTY: Snapshot = { recent: {}, answers: 0, days: [], tests: [] }

export const dayOf = (iso: string) => new Date(iso).toLocaleDateString('en-CA', { timeZone: 'Asia/Jerusalem' })

/** Adds answers the server has not confirmed yet on top of its snapshot. */
export function merge(base: Snapshot, answers: Answer[], tests: MockTest[]): Snapshot {
  const recent = { ...base.recent }
  const days = new Set(base.days)
  for (const a of answers) {
    const key = `${a.letter}-${a.skill}`
    recent[key] = [a.correct, ...(recent[key] ?? [])].slice(0, 3)
    days.add(dayOf(a.at))
  }
  const known = new Set(base.tests.map(t => t.id))
  return {
    recent,
    answers: base.answers + answers.length,
    days: [...days].sort(),
    tests: [...tests.filter(t => !known.has(t.id)).reverse(), ...base.tests],
  }
}

/** What the snapshot looks like right after a reset, before the server confirms it. */
export function clear(s: Snapshot, parts: readonly Part[]): Snapshot {
  if (PARTS.every(p => parts.includes(p))) return EMPTY
  return {
    ...s,
    recent: Object.fromEntries(Object.entries(s.recent).filter(([k]) => !parts.includes(k.split('-')[1] as Part))),
    tests: parts.includes('test') ? [] : s.tests,
  }
}

/** 0-3: how many answers in a row, counting back from the latest, were correct. */
export function strength(s: Snapshot, l: Letter, k: Skill): number {
  const r = s.recent[`${l}-${k}`] ?? []
  const miss = r.indexOf(false)
  return miss === -1 ? r.length : miss
}

/** 0-1 across the three skills. */
export const mastery = (s: Snapshot, l: Letter) => SKILLS.reduce((n, k) => n + strength(s, l, k), 0) / 9

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
const time = (v: unknown) => {
  const t = typeof v === 'string' ? Date.parse(v) : NaN
  return t > Date.UTC(2026, 0, 1) ? new Date(Math.min(t, Date.now())).toISOString() : null
}
const score = (v: unknown, max: number) => Number.isInteger(v) && (v as number) >= 0 && (v as number) <= max

export function parseBody(body: unknown): { answers: Answer[]; tests: MockTest[]; resets: Reset[] } | null {
  const b = body as { answers?: unknown; tests?: unknown; resets?: unknown } | null
  if (!b || !Array.isArray(b.answers) || !Array.isArray(b.tests)) return null
  const resets = b.resets ?? []
  if (!Array.isArray(resets) || resets.length > 20) return null
  if (!resets.every(r => UUID.test(r?.id) && PARTS.includes(r.part))) return null
  if (b.answers.length > 200 || b.tests.length > 20) return null
  const answers: Answer[] = [], tests: MockTest[] = []
  for (const a of b.answers) {
    const at = time(a?.at)
    if (!at || !UUID.test(a.id) || !LETTERS.includes(a.letter) || !SKILLS.includes(a.skill) || typeof a.correct !== 'boolean') return null
    answers.push({ id: a.id, letter: a.letter, skill: a.skill, correct: a.correct, at })
  }
  for (const t of b.tests) {
    const at = time(t?.at)
    if (!at || !UUID.test(t.id) || !score(t.total, 100) || ![t.match, t.hear, t.write].every(v => score(v, t.total))) return null
    tests.push({ id: t.id, match: t.match, hear: t.hear, write: t.write, total: t.total, at })
  }
  return { answers, tests, resets: resets.map(r => ({ id: r.id, part: r.part })) }
}
