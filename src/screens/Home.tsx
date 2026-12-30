import { LETTERS, dayOf, mastery } from '../shared.ts'
import { useProgress } from '../progress.ts'
import { En, Pair } from '../ui.tsx'
import { SyncNote } from './Progress.tsx'

const TEST_DAY = '2027-01-04'

function countdown() {
  const days = Math.round((Date.parse(TEST_DAY) - Date.parse(dayOf(new Date().toISOString()))) / 864e5)
  if (days < 0) return null
  if (days === 0) return 'המבדק היום. בהצלחה!'
  if (days === 1) return 'המבדק מחר'
  return `המבדק ביום שני, 4 בינואר. נשארו ${days === 2 ? 'יומיים' : `${days} ימים`}`
}

export function Home() {
  const { progress } = useProgress()
  const when = countdown()
  return (
    <main className="home">
      <header className="hello">
        <h1>האותיות שלי באנגלית</h1>
        {when && <p>{when}</p>}
      </header>

      <section className="notebook" aria-label="עשר האותיות">
        <ul className="ruled" dir="ltr">
          {LETTERS.map((l, i) => {
            const m = mastery(progress, l)
            return (
              <li key={l}>
                <a href={`#/letter/${l}`} aria-label={`האות ${l.toUpperCase()}, ${Math.round(m * 100)} אחוז`}>
                  <span className={`swipe tint-${i % 5}`} style={{ '--fill': m } as object}><Pair l={l} /></span>
                </a>
              </li>
            )
          })}
        </ul>
        <p className="notebook-note">נוגעים באות כדי להכיר אותה. ככל שמתרגלים, המרקר מתמלא.</p>
      </section>

      <nav className="activities" aria-label="תרגול">
        <a href="#/match" className="act act-match">
          <span className="demo" aria-hidden="true" dir="ltr">
            <En>G</En>
            <svg viewBox="0 0 60 30"><path d="M4 8L56 22" /><circle cx="4" cy="8" r="3.500" /><circle cx="56" cy="22" r="3.500" /></svg>
            <En>g</En>
          </span>
          <b>גדולות וקטנות</b>
          <span>מותחים קו בין הזוגות</span>
        </a>
        <a href="#/hear" className="act act-hear">
          <span className="demo" aria-hidden="true">
            <svg viewBox="0 0 60 30"><path d="M8 11v8h6l8 7V4l-8 7z" className="solid" /><path d="M30 10a7 7 0 0 1 0 10M37 6a13 13 0 0 1 0 18M44 2a19 19 0 0 1 0 26" /></svg>
          </span>
          <b>שומעים ובוחרים אות</b>
          <span>באיזה צליל המילה מתחילה?</span>
        </a>
        <a href="#/write" className="act act-write">
          <span className="demo" aria-hidden="true" dir="ltr">
            <img src="/img/dog.webp" alt="" />
            <En><u>&nbsp;&nbsp;&nbsp;</u>og</En>
          </span>
          <b>כותבים אות ראשונה</b>
          <span>רואים תמונה וכותבים ביד</span>
        </a>
      </nav>

      <div className="more">
        <a href="#/test" className="primary">מבדק לדוגמה</a>
        <a href="#/progress" className="quiet">ההתקדמות שלי</a>
      </div>
      <SyncNote />
    </main>
  )
}
