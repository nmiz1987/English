import test from 'node:test'
import assert from 'node:assert/strict'
import { EMPTY, PARTS, clear, merge, parseBody, strength, type Answer } from '../src/shared.ts'
import { LETTERS } from '../src/shared.ts'
import { WORDS, choicesFor, pickLetters, pickWord } from '../src/data.ts'

const ans = (correct: boolean): Answer => ({ id: crypto.randomUUID(), letter: 'b', skill: 'hear', correct, at: '2026-12-30T10:00:00Z' })

test('strength counts the latest correct streak, up to 3', () => {
  const s = (...c: boolean[]) => strength(merge(EMPTY, c.map(ans), []), 'b', 'hear')
  assert.equal(s(), 0)
  assert.equal(s(true, true), 2)
  assert.equal(s(true, true, true, true), 3)
  assert.equal(s(true, true, false), 0)
  assert.equal(s(false, true), 1)
})

test('request body validation', () => {
  assert.ok(parseBody({ answers: [ans(true)], tests: [] }))
  for (const bad of [null, {}, { answers: 'x', tests: [] }, { answers: [null], tests: [] }, { answers: [{ ...ans(true), letter: 'z' }], tests: [] },
    { answers: [{ ...ans(true), id: '1' }], tests: [] }, { answers: [], tests: [{ id: crypto.randomUUID(), at: '2026-12-30', match: 11, hear: 0, write: 0, total: 10 }] }])
    assert.equal(parseBody(bad), null)
})

test('questions are always answerable', () => {
  for (const l of LETTERS) {
    const c = choicesFor(l)
    assert.equal(new Set(c).size, 4)
    assert.ok(c.includes(l))
    for (const pic of [true, false]) assert.equal(pickWord(l, pic).letter, l)
  }
  assert.equal(new Set(pickLetters(10, () => 3)).size, 10)
  for (const w of WORDS) assert.equal(w.id[0], w.letter)
})

test('reset clears one part or everything', () => {
  const s = merge(EMPTY, [ans(true), { ...ans(true), skill: 'write' }], [])
  const one = clear(s, ['hear'])
  assert.equal(strength(one, 'b', 'hear'), 0)
  assert.equal(strength(one, 'b', 'write'), 1)
  assert.deepEqual(clear(s, PARTS), EMPTY)
})
