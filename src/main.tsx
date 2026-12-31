import './styles/fonts.css'
import './tools/fonts/assignments'
import './tokens/primitives.css'
import './tokens/radii.css'
import './tokens/typography.css'
import './tokens/themes.css'
import './styles/base.css'

import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.tsx'
import { watchPublishedStyles } from './tools/primitives/published-styles'

watchPublishedStyles()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
