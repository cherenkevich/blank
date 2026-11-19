import type { Meta, StoryObj } from '@storybook/react-vite'
import { Primitivo } from './Primitivo'

const meta = {
  title: 'Blank/Primitives',
  parameters: { layout: 'fullscreen', showPreviewTheme: false },
} satisfies Meta

export default meta

export const Default: StoryObj<typeof meta> = {
  name: 'Primitives',
  render: () => <Primitivo />,
}
