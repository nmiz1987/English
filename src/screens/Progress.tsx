import { useState } from 'react'
import { LETTERS, PARTS, SKILLS, strength, type Part } from '../shared.ts'
import { reset, useProgress } from '../progress.ts'
import { Pair, TopBar } from '../ui.tsx'
import { TITLES } from './Practice.tsx'

export function SyncNote() {
  const { sync } = useProgress()
  return <p className="sync" role="status">{{ saved: 'ההתקדמות שמורה בענן', syncing: 'שומר בענן', offline: 'אין חיבור כרגע. ההתקדמות שמורה במכשיר ותעלה לענן כשהחיבור יחזור' }[sync]}</p>
}

function ResetPanel() {
  const [asking, setAsking] = useState<Part | 'all' | null>(null)
  const [done, setDone] = useState('')
  const name = (p: Part | 'all') => p === 'all' ? 'כל ההתקדמות' : p === 'test' ? 'מבדקים לדוגמה' : TITLES[p]
  return (
    <details className="reset">
      <summary>איפוס התקדמות</summary>
      <ul>
        {([...PARTS, 'all'] as const).map(p => (
          <li key={p}>
            <span>{name(p)}</span>
            {asking === p ? (
              <span className="reset-ask">
                <button type="button" className="danger" onClick={() => { reset(p === 'all' ? PARTS : [p]); setAsking(null); setDone(name(p)) }}>כן, לאפס</button>
                <button type="button" className="quiet" onClick={() => setAsking(null)}>ביטול</button>
              </span>
            ) : <button type="button" className="quiet" aria-label={`לאפס: ${name(p)}`} onClick={() => { setAsking(p); setDone('') }}>לאפס</button>}
          </li>
        ))}
      </ul>
      <p role="status" className="small">{done && `ההתקדמות אופסה: ${done}`}</p>
    </details>
  )
}

export function Progress() {
  const { progress: p } = useProgress()
  return (
    <main className="game progress">
      <TopBar title="ההתקדמות שלי" />
      <p className="ask">{p.answers === 0 ? 'עוד אין תשובות. אחרי הסיבוב הראשון הטבלה תתחיל להתמלא.' : `${p.answers === 1 ? 'תשובה אחת' : `${p.answers} תשובות`} עד היום, ${p.days.length === 1 ? 'ביום תרגול אחד' : `ב־${p.days.length} ימי תרגול`}`}</p>
      <table>
        <thead><tr><th scope="col">אות</th>{SKILLS.map(k => <th scope="col" key={k}><a href={`#/${k}`}>{TITLES[k]}</a></th>)}</tr></thead>
        <tbody>
          {LETTERS.map(l => (
            <tr key={l}>
              <th scope="row"><a href={`#/letter/${l}`}><Pair l={l} /></a></th>
              {SKILLS.map(k => {
                const n = strength(p, l, k)
                return <td key={k}><span className="meter" role="img" aria-label={`${n} מתוך 3`}>{[1, 2, 3].map(i => <i key={i} className={i <= n ? 'on' : ''} />)}</span></td>
              })}
            </tr>
          ))}
        </tbody>
      </table>
      <p className="small">שלושה ריבועים מלאים: שלוש תשובות נכונות ברצף. טעות מאפסת את הרצף, והאות תופיע בתרגול לעתים קרובות יותר.</p>
      {p.tests.length > 0 && (
        <section>
          <h2>מבדקים לדוגמה</h2>
          <ul className="tests">
            {p.tests.map(t => (
              <li key={t.id}>
                <span>{new Date(t.at).toLocaleDateString('he-IL', { timeZone: 'Asia/Jerusalem', weekday: 'long', day: 'numeric', month: 'long' })}</span>
                <b>{t.match + t.hear + t.write} מתוך {t.total * 3}</b>
              </li>
            ))}
          </ul>
        </section>
      )}
      <ResetPanel />
      <SyncNote />
    </main>
  )
}
