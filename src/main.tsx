import './styles/fonts.css'
import './tokens/tokens.css'
import './tokens/corners.css'
import './tokens/shadows.css'
import './styles/base.css'

import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.tsx'
import { loadAppliedColorPrimitives } from './tokens/applied-color-primitives'

import { loadAppliedColorThemes } from './tokens/applied-color-themes'

loadAppliedColorPrimitives()
loadAppliedColorThemes()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
