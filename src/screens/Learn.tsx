import { useEffect, useState } from 'react'
import { wordsFor } from '../data.ts'
import { LETTERS, type Letter } from '../shared.ts'
import { LOWER, UPPER, type Stroke } from '../strokes.ts'
import { En, Pair, Picture, Speaker, TopBar } from '../ui.tsx'
import { letterClip, play, wordClip } from '../audio.ts'
import { Board } from '../games/Board.tsx'

export function Learn({ letter }: { letter: Letter }) {
  const words = wordsFor(letter)
  const at = LETTERS.indexOf(letter)
  const prev = LETTERS[at - 1], next = LETTERS[at + 1]
  useEffect(() => { const t = setTimeout(() => play(letterClip(letter), wordClip(words[0].id)), 300); return () => clearTimeout(t) }, [letter]) // eslint-disable-line

  return (
    <main className="game learn">
      <TopBar title="מכירים את האות" />
      <div className="learn-head">
        <p className="giant"><Pair l={letter} /></p>
        <Speaker clips={[letterClip(letter)]} label="להשמיע את שם האות" />
      </div>
      <section>
        <h2>מילים שמתחילות באות הזאת</h2>
        <ul className="words">
          {words.map(w => (
            <li key={w.id}>
              <button type="button" onClick={() => play(wordClip(w.id))}>
                <Picture word={w} />
                <En><mark>{w.text[0]}</mark>{w.text.slice(1)}</En>
                <small>{w.he}</small>
              </button>
            </li>
          ))}
        </ul>
      </section>
      <section>
        <h2>כותבים על הקו</h2>
        <div className="trace" dir="ltr">
          <Trace guide={UPPER[letter]} />
          <Trace guide={LOWER[letter]} />
        </div>
      </section>
      <nav className="pager" aria-label="מעבר בין אותיות">
        {prev ? <a className="quiet" href={`#/letter/${prev}`}>האות הקודמת <Pair l={prev} /></a> : <span />}
        {next ? <a className="primary" href={`#/letter/${next}`}>האות הבאה <Pair l={next} /></a> : <a className="primary" href="#/hear">לתרגול בהקשבה</a>}
      </nav>
    </main>
  )
}

function Trace({ guide }: { guide: Stroke[] }) {
  const [strokes, setStrokes] = useState<Stroke[]>([])
  return (
    <div>
      <Board strokes={strokes} onChange={setStrokes} guide={guide} width={130} />
      <button type="button" className="quiet" disabled={!strokes.length} onClick={() => setStrokes([])}>למחוק</button>
    </div>
  )
}
