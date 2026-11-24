import type { ComponentPropsWithoutRef, ReactNode } from 'react'
import { Badge } from '../Badge/Badge'
import type { BadgeLabelProps, BadgeMarkerProps } from '../Badge/Badge'
import { Icon } from '../Icon/Icon'
import type { IconProps } from '../Icon/Icon'
import { Separator } from '../Separator/Separator'
import './SectionHeader.css'

type HeadingTag = 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6'

type IconAccessory = { kind: 'icon'; props: Pick<IconProps, 'name' | 'variant' | 'strokeWidth'> }
type BadgeAccessory = { kind: 'badge'; props: BadgeLabelProps & { onClick?: never; dismiss?: never } }
type MarkerAccessory = { kind: 'marker'; props: BadgeMarkerProps }
type Accessory = IconAccessory | BadgeAccessory | MarkerAccessory

export type SectionHeaderAccessories =
  | { lead?: MarkerAccessory; trail?: Accessory }
  | { lead: IconAccessory; trail?: BadgeAccessory | MarkerAccessory }
  | { lead: BadgeAccessory; trail?: IconAccessory | MarkerAccessory }

export type SectionHeaderProps = Omit<ComponentPropsWithoutRef<'h2'>, 'children'> & {
  as?: HeadingTag
  children: string
  action?: ReactNode
  hasSeparator?: boolean
} & SectionHeaderAccessories

function SectionHeaderAccessory({ item }: { item: Accessory }) {
  return (
    <span className="blank-section-header__accessory">
      {item.kind === 'icon' ? <Icon {...item.props} /> : <Badge {...item.props} />}
    </span>
  )
}

export function SectionHeader({
  as: Heading = 'h2', children, className, lead, trail, action, hasSeparator = true, ...props
}: SectionHeaderProps) {
  return (
    <div className="blank-section-header">
      <Heading {...props} className={className ? `blank-section-header__text ${className}` : 'blank-section-header__text'}>
        {lead && <SectionHeaderAccessory item={lead} />}
        <span className="blank-section-header__label">{children}</span>
        {trail && <SectionHeaderAccessory item={trail} />}
      </Heading>
      {action && <div className="blank-section-header__action">{action}</div>}
      {hasSeparator && <Separator position="bottom" />}
    </div>
  )
}
