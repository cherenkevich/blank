import type { Meta, StoryObj } from '@storybook/react-vite'
import { SectionHeader } from '../SectionHeader/SectionHeader'
import { Flag } from './Flag'
import { flagCodes } from './flagAssets'
import './Flag.stories.css'

const meta = {
  title: 'Blank/Components/Flag',
  component: Flag,
  parameters: { layout: 'fullscreen', controls: { disable: true } },
  args: { code: 'cz' },
} satisfies Meta<typeof Flag>

export default meta
type Story = StoryObj<typeof meta>

const groups = [
  { label: 'Countries and regions', codes: flagCodes.filter(code => !code.includes('/')) },
  { label: 'Languages', codes: flagCodes.filter(code => code.startsWith('language/')) },
  { label: 'Other flags', codes: flagCodes.filter(code => code.startsWith('other/')) },
]

export const Variants: Story = {
  name: 'Flag',
  render: () => (
    <div className="blank-flag-catalog">
      {groups.map(({ label, codes }) => (
        <section key={label}>
          <SectionHeader hasSeparator={false}>{label}</SectionHeader>
          <ul className="blank-flag-catalog__grid" role="list">
            {codes.map(code => (
              <li key={code}>
                <Flag code={code} size={40} loading="lazy" decoding="async" />
                <code>{code}</code>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  ),
}
