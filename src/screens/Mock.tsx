import { useEffect, useRef, useState } from 'react'
import { pickLetters } from '../data.ts'
import type { Letter, Skill } from '../shared.ts'
import { record, recordTest } from '../progress.ts'
import { TopBar } from '../ui.tsx'
import { Match } from '../games/Match.tsx'
import { Hear } from '../games/Hear.tsx'
import { Write } from '../games/Write.tsx'
import { Result } from './Result.tsx'
import { TITLES } from './Practice.tsx'

export function Mock() {
  const [round, setRound] = useState(0)
  return <Test key={round} again={() => setRound(round + 1)} />
}

const EACH = 5

/** All three parts of the teacher's test, five questions each, with the score only at the end. */
function Test({ again }: { again: () => void }) {
  const [plan] = useState(() => {
    const all = pickLetters(10, () => 0)
    return { match: pickLetters(EACH, () => 0), hear: all.slice(0, EACH), write: all.slice(EACH) }
  })
  const [started, setStarted] = useState(false)
  const [step, setStep] = useState(0)
  const [answers, setAnswers] = useState<{ l: Letter; skill: Skill; ok: boolean }[]>([])
  const steps = 1 + EACH * 2
  const over = step >= steps
  const count = (k: Skill) => answers.filter(a => a.skill === k && a.ok).length

  const sent = useRef(false)
  useEffect(() => {
    if (!over || sent.current) return
    sent.current = true
    recordTest({ match: count('match'), hear: count('hear'), write: count('write'), total: EACH })
  })

  if (!started) return (
    <main className="game result">
      <TopBar title="מבדק לדוגמה" />
      <div className="sheet">
        <h2>שלושה חלקים, כמו במבדק בכיתה</h2>
        <ol className="parts">
          <li>מתיחת קו בין אותיות גדולות לקטנות</li>
          <li>הקשבה למילה ובחירת האות הראשונה</li>
          <li>כתיבת האות הראשונה לפי תמונה</li>
        </ol>
        <p>התשובות יופיעו רק בסוף. אפשר לקחת את הזמן.</p>
        <div className="row"><button type="button" className="primary" onClick={() => setStarted(true)}>להתחיל</button></div>
      </div>
    </main>
  )

  if (over) return (
    <Result title="מבדק לדוגמה" answers={answers.map(a => [a.l, a.ok])} again={again}>
      <ul className="parts-score">
        {(['match', 'hear', 'write'] as const).map(k => <li key={k}><span>{TITLES[k]}</span><b>{count(k)} מתוך {EACH}</b></li>)}
      </ul>
    </Result>
  )

  const skill: Skill = step === 0 ? 'match' : step <= EACH ? 'hear' : 'write'
  const onAnswer = (l: Letter, ok: boolean) => { record(l, skill, ok); setAnswers(a => [...a, { l, skill, ok }]) }
  const common = { silent: true, last: false, onAnswer, onDone: () => setStep(s => s + 1) }
  return (
    <main className="game">
      <TopBar title="מבדק לדוגמה" step={step + 1} of={steps} />
      {skill === 'match' && <><p className="ask">מתחי קו מכל אות גדולה לאות הקטנה שלה</p><Match letters={plan.match} {...common} /></>}
      {skill === 'hear' && <Hear key={step} letter={plan.hear[step - 1]} {...common} />}
      {skill === 'write' && <Write key={step} letter={plan.write[step - 1 - EACH]} {...common} />}
    </main>
  )
}
