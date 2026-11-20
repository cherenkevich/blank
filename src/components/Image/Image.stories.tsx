import type { Meta, StoryObj } from '@storybook/react-vite'
import { ListItem } from '../ListItem/ListItem'
import { Image } from './Image'
import stillLife from '../../storybook/assets/images/poster.png'
import uberM from '../../storybook/assets/images/uber-m.svg'
import uberL from '../../storybook/assets/images/uber-l.svg'

const meta = {
  title: 'Blank/Components/Image',
  component: Image,
  parameters: { layout: 'fullscreen', componentDemoPadding: 'none', controls: { disable: true } },
  argTypes: { ratio: { type: 'number' } },
} satisfies Meta<typeof Image>

export default meta
type Story = StoryObj<typeof Image>

const brandStyle = { backgroundColor: '#060606' }

export const Sizes: Story = {
  name: 'Image',
  args: { src: stillLife, alt: 'Flowers against a dark background', size: 'full-width', ratio: 1 },
  render: args => (
    <div className="blank-image-demo">
      <div style={{ padding: 'var(--blank-spacing-24)' }}>
        <Image {...args} />
      </div>
      <ListItem
        primary="Uber"
        secondary="S · 24 × 24 px"
        lead={<Image src={uberM} alt="" size="s" fit="scale-down" style={brandStyle} />}
        separator
      />
      <ListItem
        primary="Uber"
        secondary="M · 40 × 40 px"
        lead={<Image src={uberL} alt="" size="m" fit="scale-down" style={brandStyle} />}
        separator
      />
      <ListItem
        primary="Still life"
        secondary="L · 56 × 56 px"
        lead={<Image src={stillLife} alt="Flowers against a dark background" size="l" />}
        separator
      />
      <ListItem
        primary="Still life"
        secondary="XL · 72 × 72 px"
        lead={<Image src={stillLife} alt="Flowers against a dark background" size="xl" />}
      />
    </div>
  ),
}
