import type { Meta, StoryObj } from '@storybook/react-vite'
import { Icon } from '../Icon/Icon'
import { FeaturedIcon } from '../FeaturedIcon/FeaturedIcon'
import { ListItem } from '../ListItem/ListItem'
import { SectionHeader } from '../SectionHeader/SectionHeader'
import { Separator } from './Separator'

const meta = {
  title: 'Blank/Components/Separator',
  component: Separator,
  parameters: { layout: 'padded', componentDemoPadding: 'none', controls: { disable: true } },
} satisfies Meta<typeof Separator>

export default meta
type Story = StoryObj<typeof Separator>

export const Variants: Story = {
  name: 'Separator',
  render: () => (
    <>
      <SectionHeader hasSeparator={false}>Container edges</SectionHeader>
      <div style={{ position: 'relative' }}>
        <ListItem primary="Top edge" />
        <Separator variant="no-bleed" position="top" />
      </div>
      <div style={{ position: 'relative' }}>
        <ListItem primary="Bottom edge" />
        <Separator variant="no-bleed" position="bottom" />
      </div>
      <SectionHeader>List Item insets</SectionHeader>
      <ListItem primary="No lead" secondary="24 px from the start" separator />
      <ListItem primary="24 px lead" secondary="60 px from the start" lead={<Icon name="home" variant="stroke" />} separator />
      {([[40, 76], [56, 92], [80, 116]] as const).map(([size, inset]) => (
        <ListItem
          key={size}
          primary={`${size} px lead`}
          secondary={`${inset} px from the start`}
          lead={<FeaturedIcon name="home" size={size} />}
          separator
        />
      ))}
    </>
  ),
}
