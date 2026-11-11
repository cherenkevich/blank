import type { Meta, StoryObj } from '@storybook/react-vite'
import App from './App'

const meta = {
  title: 'Blank/Welcome',
  component: App,
} satisfies Meta<typeof App>

export default meta
export const Default: StoryObj<typeof meta> = {
  render: (args, { globals }) => (
    <App {...args} previewTheme={globals.blankTheme === 'dark' ? 'dark' : 'light'} />
  ),
}
