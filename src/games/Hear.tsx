import { useEffect, useState } from 'react'
import { choicesFor, pickWord } from '../data.ts'
import type { Letter } from '../shared.ts'
import { Pair, Picture, Reveal, Speaker } from '../ui.tsx'
import { play, praise, wordClip } from '../audio.ts'

interface Props { letter: Letter; silent?: boolean; last: boolean; onAnswer: (l: Letter, correct: boolean) => void; onDone: () => void }

/** Hear a word, choose the letter it starts with. The picture appears only after answering. */
export function Hear({ letter, silent, last, onAnswer, onDone }: Props) {
  const [word] = useState(() => pickWord(letter, false))
  const [options] = useState(() => choicesFor(letter))
  const [chosen, setChosen] = useState<Letter | null>(null)
  const clip = wordClip(word.id)

  useEffect(() => { const t = setTimeout(() => play(clip), 350); return () => clearTimeout(t) }, [clip])

  function choose(l: Letter) {
    if (chosen) return
    setChosen(l)
    onAnswer(letter, l === letter)
    if (silent) setTimeout(onDone, 500)
    else void play(...(l === letter ? [praise(), clip] : [clip]))
  }

  const revealed = chosen && !silent
  return (
    <div className="question">
      <div className="stage">
        {revealed ? <Picture word={word} alt={word.he} /> : <Speaker big clips={[clip]} label="להשמיע שוב את המילה" />}
      </div>
      {!revealed && <p className="ask">באיזו אות המילה מתחילה?</p>}
      <div className="options" dir="ltr">
        {options.map(l => (
          <button
            key={l} type="button" onClick={() => choose(l)} disabled={!!chosen}
            className={`option${revealed && l === letter ? ' right' : ''}${revealed && l === chosen && l !== letter ? ' wrong' : ''}${silent && l === chosen ? ' picked' : ''}`}
          ><Pair l={l} /></button>
        ))}
      </div>
      {revealed && <Reveal word={word} correct={chosen === letter} onNext={onDone} last={last} />}
    </div>
  )
}
