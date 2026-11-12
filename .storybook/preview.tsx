import '../src/fonts/inter.css'
import '../src/tokens/tokens.css'
import '../src/tokens/corners.css'
import '../src/tokens/shadows.css'
import '../src/typography.css'
import type { Preview } from '@storybook/react-vite'
import { useGlobals } from 'storybook/preview-api'
import { ThemeToggle } from './ThemeToggle'
import './preview.css'

const preview: Preview = {
  globalTypes: {
    blankTheme: { description: 'Blank preview color theme' },
  },
  initialGlobals: { blankTheme: 'light' },
  decorators: [
    (Story, { title, parameters }) => {
      const [globals, updateGlobals] = useGlobals()
      return (
        <>
          <ThemeToggle
            dark={globals.blankTheme === 'dark'}
            onChange={dark => updateGlobals({ blankTheme: dark ? 'dark' : 'light' })}
          />
          {title.startsWith('Blank/Components/') ? (
            <div data-component-demo={parameters.componentDemoPadding ?? 'default'}>
              <Story />
            </div>
          ) : <Story />}
        </>
      )
    },
  ],
}

export default preview
