import type { Meta, StoryObj } from '@storybook/react-vite'
import { useGlobals } from 'storybook/preview-api'
import { ComponentHeading } from '../../../.storybook/ComponentHeading'
import { Fonts } from './Fonts'

const meta = {
  title: 'Blank/Tools/Fonts',
  parameters: { layout: 'fullscreen', showPreviewTheme: false },
} satisfies Meta

export default meta

export const Default: StoryObj<typeof meta> = {
  name: 'Fonts',
  render: function Render() {
    const [globals, updateGlobals] = useGlobals()
    return <Fonts heading={(title, description, action, onBack) => (
      <ComponentHeading name="Fonts" title={title} back={onBack && { label: 'Back to library', onClick: onBack }}
        action={action} description={description} dark={globals.blankTheme === 'dark'}
        onThemeChange={dark => updateGlobals({ blankTheme: dark ? 'dark' : 'light' })} />
    )} />
  },
}
