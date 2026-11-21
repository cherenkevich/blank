import type { Meta, StoryObj } from '@storybook/react-vite'
import { Themes } from './Themes'

const meta = {
  title: 'Blank/Tools/Themes',
  parameters: { layout: 'fullscreen', showPreviewTheme: false },
} satisfies Meta

export default meta

export const Default: StoryObj<typeof meta> = {
  name: 'Themes',
  render: () => <Themes />,
}
