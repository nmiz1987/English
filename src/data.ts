import raw from './words.json' with { type: 'json' }

import { LETTERS, type Letter } from './shared.ts'

export interface Word {
  id: string
  /** first letter */
  letter: Letter
  text: string
  he: string
  /** the picture comes from the teacher's slides */
  photo: boolean
  /** the picture alone could suggest another word, so it is not used for picture-only questions */
  ambiguous: boolean
}

export const WORDS: Word[] = (raw as { id: string; l: string; he: string; t?: number; amb?: number }[]).map(w => ({
  id: w.id,
  letter: w.l as Letter,
  text: w.id.replace('-', ' '),
  he: w.he,
  photo: !!w.t,
  ambiguous: !!w.amb,
}))

export const wordsFor = (l: Letter) => WORDS.filter(w => w.letter === l)

/** Letters children mix up with each one, by sound or by shape. */
const CONFUSED: Record<Letter, Letter[]> = {
  a: ['e', 'i'], b: ['d', 'p'], d: ['b', 't'], g: ['d', 'p'], n: ['h', 'd'],
  e: ['i', 'a'], t: ['d', 'p'], i: ['e', 'a'], p: ['b', 't'], h: ['n', 'a'],
}

export function shuffle<T>(items: readonly T[]): T[] {
  const a = [...items]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

export function choicesFor(l: Letter, n = 4): Letter[] {
  const tricky = shuffle(CONFUSED[l]).slice(0, 2)
  const rest = shuffle(LETTERS.filter(x => x !== l && !tricky.includes(x)))
  return shuffle([l, ...tricky, ...rest].slice(0, n))
}

/** Picks letters without repeats; weaker ones (lower strength, 0-3) come up more often. */
export function pickLetters(n: number, strength: (l: Letter) => number): Letter[] {
  return LETTERS.map(l => ({ l, key: Math.random() ** (1 / (4 - strength(l))) }))
    .sort((x, y) => y.key - x.key)
    .slice(0, n)
    .map(x => x.l)
}

const lastWord = new Map<string, string>()
export function pickWord(l: Letter, pictureOnly: boolean): Word {
  const all = wordsFor(l).filter(w => !pictureOnly || !w.ambiguous)
  const key = l + pictureOnly
  const fresh = all.filter(w => w.id !== lastWord.get(key))
  const w = shuffle(fresh.length ? fresh : all)[0]
  lastWord.set(key, w.id)
  return w
}
