import { useEffect, type ReactNode } from 'react'
import type { Letter } from './shared.ts'
import type { Word } from './data.ts'
import { play, wordClip } from './audio.ts'

export const En = ({ children, className = '' }: { children: ReactNode; className?: string }) =>
  <span lang="en" dir="ltr" className={`en ${className}`}>{children}</span>

export const Pair = ({ l }: { l: Letter }) => <En>{l.toUpperCase()}{l}</En>

const SpeakerIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true" className="icon">
    <path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500z" fill="currentColor" stroke="currentColor" strokeWidth="1.500" strokeLinejoin="round" />
    <path d="M15.500 9a4.500 4.500 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
  </svg>
)
export const Speaker = ({ clips, label, big }: { clips: string[]; label: string; big?: boolean }) => (
  <button type="button" className={big ? 'speaker speaker-big' : 'speaker'} onClick={() => play(...clips)} aria-label={label}><SpeakerIcon /></button>
)

export const Picture = ({ word, alt = '' }: { word: Word; alt?: string }) =>
  <img className={word.photo ? 'pic pic-photo' : 'pic pic-art'} src={`/img/${word.id}.webp`} alt={alt} draggable={false} />

export function TopBar({ title, step, of }: { title: string; step?: number; of?: number }) {
  return (
    <header className="topbar">
      <a href="#/" className="back">
        <svg viewBox="0 0 24 24" aria-hidden="true" className="icon"><path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" strokeWidth="2.500" strokeLinecap="round" strokeLinejoin="round" /></svg>
        לדף הראשי
      </a>
      <h1>{title}</h1>
      {of ? (
        <div className="steps" role="img" aria-label={`שאלה ${step} מתוך ${of}`}>
          {Array.from({ length: of }, (_, i) => <i key={i} className={i < step! - 1 ? 'done' : i === step! - 1 ? 'now' : ''} />)}
        </div>
      ) : null}
    </header>
  )
}

/** Shown after an answer: the picture, the word with its first letter marked, and the meaning. */
export function Reveal({ word, correct, onNext, last }: { word: Word; correct: boolean; onNext: () => void; last: boolean }) {
  useEffect(() => {
    const next = document.getElementById('next')
    next?.focus({ preventScroll: true })
    next?.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
  }, [])
  return (
    <div className="reveal" role="status">
      <p className={correct ? 'verdict good' : 'verdict miss'}>{correct ? 'נכון!' : <>האות היא <Pair l={word.letter} /></>}</p>
      <p className="reveal-word">
        <Speaker clips={[wordClip(word.id)]} label={`להשמיע ${word.text}`} />
        <En><mark>{word.text[0]}</mark>{word.text.slice(1)}</En>
        <span>{word.he}</span>
      </p>
      <button id="next" type="button" className="primary" onClick={onNext}>{last ? 'לתוצאה' : 'לשאלה הבאה'}</button>
    </div>
  )
}
