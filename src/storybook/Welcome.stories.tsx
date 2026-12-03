import type { Meta, StoryObj } from '@storybook/react-vite'
import './Welcome.css'

const meta = {
  title: 'Blank/Blank',
  id: 'welcome',
  parameters: { layout: 'fullscreen', showPreviewTheme: false },
} satisfies Meta

export default meta
export const Welcome: StoryObj<typeof meta> = {
  name: 'Blank',
  render: () => (
    <main className="blank-welcome">
      <h2>Blank.</h2>
    </main>
  ),
}
