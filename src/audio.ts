// One shared element: iOS allows it to keep playing after the first tap.
const el = new Audio()
let turn = 0

const playOne = (src: string) =>
  new Promise<void>(done => {
    el.onended = el.onerror = () => done()
    el.src = src
    el.play().catch(() => done())
  })

/** Plays clips one after another; a new call replaces the one playing. */
export async function play(...clips: string[]) {
  const mine = ++turn
  for (const c of clips) {
    if (mine !== turn) return
    await playOne(`/audio/${c}.mp3`)
  }
}
export const stop = () => { turn++; el.pause() }
export const wordClip = (id: string) => `w-${id}`
export const letterClip = (l: string) => `l-${l}`
export const praise = () => ['p-great', 'p-welldone', 'p-yes'][Math.floor(Math.random() * 3)]
