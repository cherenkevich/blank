import type { Meta, StoryObj } from '@storybook/react-vite'
import { useGlobals } from 'storybook/preview-api'
import { ComponentHeading } from '../../../.storybook/ComponentHeading'
import { Radii } from './Radii'

const meta = {
  title: 'Blank/Tools/Radii',
  parameters: { layout: 'fullscreen', showPreviewTheme: false },
} satisfies Meta

export default meta

export const Default: StoryObj<typeof meta> = {
  name: 'Radii',
  render: function Render() {
    const [globals, updateGlobals] = useGlobals()
    return <>
      <ComponentHeading name="Radii" dark={globals.blankTheme === 'dark'}
        onThemeChange={dark => updateGlobals({ blankTheme: dark ? 'dark' : 'light' })} />
      <Radii />
    </>
  },
}
