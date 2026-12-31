import type { Meta, StoryObj } from '@storybook/react-vite'
import { useGlobals } from 'storybook/preview-api'
import { savePreviewTheme } from '../../../.storybook/ThemeButton'
import { Themes } from './Themes'

const meta = {
  title: 'Blank/Tools/Themes',
  parameters: { layout: 'fullscreen', showPreviewTheme: false },
} satisfies Meta

export default meta

export const Default: StoryObj<typeof meta> = {
  name: 'Themes',
  render: function Render() {
    const [globals, updateGlobals] = useGlobals()
    return <Themes dark={globals.blankTheme === 'dark'} onThemeChange={dark => {
      savePreviewTheme(dark)
      updateGlobals({ blankTheme: dark ? 'dark' : 'light' })
    }} />
  },
}
