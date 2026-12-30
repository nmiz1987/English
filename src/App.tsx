import { useEffect, useState } from 'react'
import { LETTERS, type Letter } from './shared.ts'
import { stop } from './audio.ts'
import { Home } from './screens/Home.tsx'
import { Learn } from './screens/Learn.tsx'
import { Practice } from './screens/Practice.tsx'
import { Mock } from './screens/Mock.tsx'
import { Progress } from './screens/Progress.tsx'

const route = () => location.hash.replace(/^#\/?/, '')

export function App() {
  const [path, setPath] = useState(route)
  useEffect(() => {
    const go = () => { stop(); setPath(route()); scrollTo(0, 0) }
    addEventListener('hashchange', go)
    return () => removeEventListener('hashchange', go)
  }, [])

  const [page, arg] = path.split('/')
  if (page === 'letter' && LETTERS.includes(arg as Letter)) return <Learn letter={arg as Letter} key={arg} />
  if (page === 'match' || page === 'hear' || page === 'write') return <Practice skill={page} key={page} />
  if (page === 'test') return <Mock />
  if (page === 'progress') return <Progress />
  return <Home />
}
