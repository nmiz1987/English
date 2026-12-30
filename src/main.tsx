import { createRoot } from 'react-dom/client'
import '@fontsource-variable/fredoka'
import '@fontsource/andika/latin-400.css'
import '@fontsource/andika/latin-700.css'
import './styles.css'
import { App } from './App.tsx'

createRoot(document.getElementById('root')!).render(<App />)
