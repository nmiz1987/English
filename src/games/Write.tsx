import { useState } from 'react'
import { pickWord } from '../data.ts'
import type { Letter } from '../shared.ts'
import { LOWER, readLetter, type Stroke } from '../strokes.ts'
import { En, Picture, Reveal, Speaker } from '../ui.tsx'
import { play, praise, wordClip } from '../audio.ts'
import { Board } from './Board.tsx'

interface Props { letter: Letter; silent?: boolean; last: boolean; onAnswer: (l: Letter, correct: boolean) => void; onDone: () => void }

/** See a picture, write its first letter by hand. Capital or small both count. */
export function Write({ letter, silent, last, onAnswer, onDone }: Props) {
  const [word] = useState(() => pickWord(letter, true))
  const [strokes, setStrokes] = useState<Stroke[]>([])
  const [tries, setTries] = useState(0)
  const [hint, setHint] = useState<{ read: Letter | null } | null>(null)
  const [result, setResult] = useState<boolean | null>(null)
  const clip = wordClip(word.id)

  function finish(correct: boolean) {
    setResult(correct)
    onAnswer(letter, correct)
    if (silent) setTimeout(onDone, 500)
    else void play(...(correct ? [praise(), clip] : [clip]))
  }

  function check() {
    const r = readLetter(strokes)
    if (r.accepts(letter)) return finish(true)
    // Unreadable writing is never a mistake the first time; in practice she also gets a second go.
    if (tries === 0 && (!silent || r.letter === null)) {
      setTries(1)
      setHint({ read: r.letter })
      setStrokes([])
      return
    }
    finish(false)
  }

  const over = result !== null
  return (
    <div className="question write">
      <div className="stage">
        <Picture word={word} alt={word.he} />
        {!over && !silent && <Speaker clips={[clip]} label="להשמיע את המילה" />}
      </div>
      <div className="write-side">
        {!over && (
          <p className="ask" role="status">
            {!hint ? 'כתבי את האות הראשונה של המילה'
              : hint.read ? <>קראתי <En>{hint.read}</En>. הקשיבי למילה ונסי שוב</>
                : 'לא הצלחתי לקרוא. כתבי שוב, גדול וברור'}
          </p>
        )}
        <Board strokes={over && !result && !silent ? [] : strokes} guide={over && !result && !silent ? LOWER[letter] : undefined} disabled={over}
          onChange={s => { setStrokes(s) }} />
        {!over && (
          <div className="row">
            <button type="button" className="primary" disabled={!strokes.length} onClick={check}>סיימתי</button>
            <button type="button" className="quiet" disabled={!strokes.length} onClick={() => setStrokes([])}>למחוק</button>
          </div>
        )}
        {over && !silent && <Reveal word={word} correct={result} onNext={onDone} last={last} />}
      </div>
    </div>
  )
}
