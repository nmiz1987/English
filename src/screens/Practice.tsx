import { useState } from 'react'
import { pickLetters, shuffle } from '../data.ts'
import { strength, type Letter, type Skill } from '../shared.ts'
import { getProgress, record } from '../progress.ts'
import { TopBar } from '../ui.tsx'
import { Match } from '../games/Match.tsx'
import { Hear } from '../games/Hear.tsx'
import { Write } from '../games/Write.tsx'
import { Result } from './Result.tsx'

export const TITLES: Record<Skill, string> = {
  match: 'גדולות וקטנות',
  hear: 'שומעים ובוחרים אות',
  write: 'כותבים אות ראשונה',
}

export function Practice({ skill }: { skill: Skill }) {
  const [round, setRound] = useState(0)
  return <Round key={round} skill={skill} again={() => setRound(round + 1)} />
}

function Round({ skill, again }: { skill: Skill; again: () => void }) {
  const [letters] = useState(() => skill === 'match' ? shuffle(pickLetters(10, () => 0)) : pickLetters(skill === 'hear' ? 10 : 8, l => strength(getProgress(), l, skill)))
  const [step, setStep] = useState(0)
  const [answers, setAnswers] = useState<[Letter, boolean][]>([])
  const steps = skill === 'match' ? 2 : letters.length

  const onAnswer = (l: Letter, correct: boolean) => { record(l, skill, correct); setAnswers(a => [...a, [l, correct]]) }
  const onDone = () => setStep(s => s + 1)

  if (step >= steps) return <Result title={TITLES[skill]} answers={answers} again={again} />
  const common = { onAnswer, onDone, last: step === steps - 1 }
  return (
    <main className="game">
      <TopBar title={TITLES[skill]} step={step + 1} of={steps} />
      {skill === 'match' && <><p className="ask">מתחי קו מכל אות גדולה לאות הקטנה שלה</p><Match key={step} letters={letters.slice(step * 5, step * 5 + 5)} {...common} /></>}
      {skill === 'hear' && <Hear key={step} letter={letters[step]} {...common} />}
      {skill === 'write' && <Write key={step} letter={letters[step]} {...common} />}
    </main>
  )
}
