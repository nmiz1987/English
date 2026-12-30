import { useEffect, type ReactNode } from 'react'
import type { Letter } from '../shared.ts'
import { Pair, TopBar } from '../ui.tsx'
import { play } from '../audio.ts'

export function Result({ title, answers, again, children }: { title: string; answers: [Letter, boolean][]; again: () => void; children?: ReactNode }) {
  const good = answers.filter(a => a[1]).length
  const weak = [...new Set(answers.filter(a => !a[1]).map(a => a[0]))]
  useEffect(() => { void play(weak.length ? 'p-welldone' : 'p-wow') }, []) // eslint-disable-line
  return (
    <main className="game result">
      <TopBar title={title} />
      <div className="sheet">
        <p className="score"><span className="swipe" style={{ '--fill': good / answers.length } as object}>{good} מתוך {answers.length}</span></p>
        <h2>{weak.length === 0 ? 'הכול נכון. כל הכבוד!' : good >= answers.length * 0.7 ? 'עבודה יפה!' : 'כל סיבוב עוזר לזכור עוד.'}</h2>
        {children}
        {weak.length > 0 && (
          <>
            <p>כדאי לחזור על האותיות האלה:</p>
            <div className="chips">{weak.map(l => <a key={l} className="chip" href={`#/letter/${l}`}><Pair l={l} /></a>)}</div>
          </>
        )}
        <div className="row">
          <button type="button" className="primary" onClick={again}>עוד סיבוב</button>
          <a className="quiet" href="#/">לדף הראשי</a>
        </div>
      </div>
    </main>
  )
}
