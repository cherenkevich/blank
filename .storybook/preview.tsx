import '../src/tools/fonts/assignments'
import '../src/styles/fonts.css'
import '../src/tokens/primitives.css'
import '../src/tokens/radii.css'
import '../src/tokens/typography.css'
import '../src/tokens/themes.css'
import '../src/styles/base.css'
import type { Preview } from '@storybook/react-vite'
import { useGlobals } from 'storybook/preview-api'
import { ComponentHeading } from './ComponentHeading'
import { getPreviewTheme, PreviewTheme, ThemeButton } from './ThemeButton'
import './preview.css'
import { watchPublishedStyles } from '../src/tools/primitives/published-styles'

watchPublishedStyles()

const preview: Preview = {
  globalTypes: {
    blankTheme: { description: 'Blank preview color theme' },
  },
  parameters: {
    options: { storySort: { order: ['Blank', ['Blank', 'Tools', ['Primitives', 'Themes', 'Radii'], 'Components', 'Documentation', 'Examples']] } },
  },
  initialGlobals: { blankTheme: getPreviewTheme() },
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
              <ComponentHeading name={componentName} dark={dark} onThemeChange={onThemeChange} />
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
