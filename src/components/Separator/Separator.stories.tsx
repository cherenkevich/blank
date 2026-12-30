import type { Meta, StoryObj } from '@storybook/react-vite'
import { Icon } from '../Icon/Icon'
import { FeaturedIcon } from '../FeaturedIcon/FeaturedIcon'
import { ListItem } from '../ListItem/ListItem'
import { Subheading } from '../Subheading/Subheading'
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
      <Subheading hasSeparator={false}>Normal flow</Subheading>
      <ListItem primary="Edge to edge" />
      <Separator />
      <ListItem primary="Inset on both sides" />
      <Separator variant="full-width" />
      <ListItem primary="24 px lead inset" />
      <Separator variant="left-20" />
      <ListItem primary="40 px lead inset" />
      <Separator variant="left-36" />
      <Subheading>List Item insets</Subheading>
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
