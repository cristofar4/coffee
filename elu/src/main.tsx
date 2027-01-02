import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/anybody/standard.css'
import './styles/base.css'
import { App } from './App'
import { theme } from './lib/theme'

theme.start()
createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>)
