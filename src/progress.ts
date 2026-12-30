import { useSyncExternalStore } from 'react'

import { EMPTY, clear, merge, type Answer, type Letter, type MockTest, type Part, type Reset, type Skill, type Snapshot } from './shared.ts'

interface Saved { base: Snapshot; answers: Answer[]; tests: MockTest[]; resets: Reset[] }
const KEY = 'english-letters'
const load = (): Saved => {
  try {
    return { base: EMPTY, answers: [], tests: [], resets: [], ...JSON.parse(localStorage.getItem(KEY) ?? '{}') }
  } catch {
    return { base: EMPTY, answers: [], tests: [], resets: [] }
  }
}

let saved = load()
export type SyncState = 'syncing' | 'saved' | 'offline'
let state: { progress: Snapshot; sync: SyncState } = { progress: merge(saved.base, saved.answers, saved.tests), sync: 'syncing' }
const listeners = new Set<() => void>()

function update(sync: SyncState) {
  try { localStorage.setItem(KEY, JSON.stringify(saved)) } catch { /* private mode: keep going in memory */ }
  state = { progress: merge(saved.base, saved.answers, saved.tests), sync }
  listeners.forEach(f => f())
}

let running = false, again = false
export async function sync() {
  if (running) { again = true; return }
  running = true
  try {
    do {
      again = false
      const answers = saved.answers.slice(0, 200), tests = saved.tests.slice(0, 20), resets = saved.resets.slice(0, 20)
      const res = await fetch('/api/progress', answers.length || tests.length || resets.length
        ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ answers, tests, resets }), keepalive: true }
        : undefined)
      if (!res.ok) throw new Error(String(res.status))
      const base: Snapshot = await res.json()
      const sent = new Set([...answers, ...tests, ...resets].map(x => x.id))
      const left = saved.resets.filter(r => !sent.has(r.id))
      saved = {
        // a reset made while this request was on its way still applies
        base: clear(base, left.map(r => r.part)), resets: left,
        answers: saved.answers.filter(a => !sent.has(a.id)), tests: saved.tests.filter(t => !sent.has(t.id)),
      }
      update('saved')
      if (saved.answers.length || saved.tests.length || saved.resets.length) again = true
    } while (again)
  } catch {
    update('offline')
  } finally {
    running = false
  }
}

export function record(letter: Letter, skill: Skill, correct: boolean) {
  saved = { ...saved, answers: [...saved.answers, { id: crypto.randomUUID(), letter, skill, correct, at: new Date().toISOString() }] }
  update('syncing')
  void sync()
}

export function recordTest(t: Omit<MockTest, 'id' | 'at'>) {
  saved = { ...saved, tests: [...saved.tests, { ...t, id: crypto.randomUUID(), at: new Date().toISOString() }] }
  update('syncing')
  void sync()
}

export function reset(parts: readonly Part[]) {
  saved = {
    base: clear(saved.base, parts),
    answers: saved.answers.filter(a => !parts.includes(a.skill)),
    tests: parts.includes('test') ? [] : saved.tests,
    resets: [...saved.resets, ...parts.map(part => ({ id: crypto.randomUUID(), part }))],
  }
  update('syncing')
  void sync()
}

export const getProgress = () => state.progress
export const useProgress = () => useSyncExternalStore(f => (listeners.add(f), () => listeners.delete(f)), () => state)

addEventListener('online', () => void sync())
document.addEventListener('visibilitychange', () => { if (!document.hidden) void sync() })
void sync()
