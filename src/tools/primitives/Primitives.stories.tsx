import type { Meta, StoryObj } from '@storybook/react-vite'
import { Primitives } from './Primitives'

const meta = {
  title: 'Blank/Tools/Primitives',
  parameters: { layout: 'fullscreen', showPreviewTheme: false },
} satisfies Meta

export default meta

export const Default: StoryObj<typeof meta> = {
  name: 'Primitives',
  render: () => <Primitives />,
}
