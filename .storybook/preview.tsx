import '../src/styles/fonts.css'
import '../src/tokens/tokens.css'
import '../src/tokens/corners.css'
import '../src/tokens/shadows.css'
import '../src/styles/base.css'
import type { Preview } from '@storybook/react-vite'
import { useGlobals } from 'storybook/preview-api'
import { ComponentPageHeader } from './ComponentPageHeader'
import { PreviewTheme, ThemeButton } from './ThemeButton'
import './preview.css'
import { loadAppliedColorPrimitives } from '../src/tokens/applied-color-primitives'

import { loadAppliedColorThemes } from '../src/tokens/applied-color-themes'

loadAppliedColorPrimitives()
loadAppliedColorThemes()

const preview: Preview = {
  globalTypes: {
    blankTheme: { description: 'Blank preview color theme' },
  },
  parameters: {
    options: { storySort: { order: ['Blank', ['Welcome', 'Primitives', 'Themes', 'Components']] } },
  },
  initialGlobals: { blankTheme: 'light' },
  decorators: [
    (Story, { title, parameters }) => {
      const [globals, updateGlobals] = useGlobals()
      const dark = globals.blankTheme === 'dark'
      const onThemeChange = (next: boolean) => updateGlobals({ blankTheme: next ? 'dark' : 'light' })
      const componentPrefix = 'Blank/Components/'
      const componentName = title.startsWith(componentPrefix) ? title.slice(componentPrefix.length) : undefined

      return (
        <PreviewTheme dark={dark}>
          {componentName ? (
            <>
              <ComponentPageHeader name={componentName} dark={dark} onThemeChange={onThemeChange} />
              <main
                data-component-demo={parameters.componentDemoPadding ?? 'default'}
                data-component-demo-full-width={parameters.componentDemoFullWidth || undefined}
              >
                <Story />
              </main>
            </>
          ) : (
            <>
              {parameters.showPreviewTheme !== false && (
                <div className="blank-preview-theme">
                  <ThemeButton dark={dark} onChange={onThemeChange} />
                </div>
              )}
              <Story />
            </>
          )}
        </PreviewTheme>
      )
    },
  ],
}

export default preview
