import type { ComponentPropsWithoutRef, ReactNode } from 'react'
import { Badge } from '../Badge/Badge'
import type { BadgeProps } from '../Badge/Badge'
import { Icon } from '../Icon/Icon'
import type { IconProps } from '../Icon/Icon'
import { Indicator } from '../Indicator/Indicator'
import type { IndicatorProps } from '../Indicator/Indicator'
import { Separator } from '../Separator/Separator'
import './SectionHeader.css'

type HeadingTag = 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6'

type IconAccessory = { kind: 'icon'; props: Pick<IconProps, 'name' | 'variant' | 'strokeWidth'> }
type BadgeAccessory = { kind: 'badge'; props: BadgeProps & { onClick?: never; dismiss?: never } }
type IndicatorAccessory = { kind: 'indicator'; props: IndicatorProps }
type Accessory = IconAccessory | BadgeAccessory | IndicatorAccessory

export type SectionHeaderAccessories =
  | { lead?: IndicatorAccessory; trail?: Accessory }
  | { lead: IconAccessory; trail?: BadgeAccessory | IndicatorAccessory }
  | { lead: BadgeAccessory; trail?: IconAccessory | IndicatorAccessory }

export type SectionHeaderProps = Omit<ComponentPropsWithoutRef<'h2'>, 'children'> & {
  as?: HeadingTag
  children: string
  action?: ReactNode
} & SectionHeaderAccessories

function SectionHeaderAccessory({ item }: { item: Accessory }) {
  return (
    <span className="blank-section-header__accessory">
      {item.kind === 'icon' && <Icon {...item.props} />}
      {item.kind === 'badge' && <Badge {...item.props} />}
      {item.kind === 'indicator' && <Indicator {...item.props} />}
    </span>
  )
}

export function SectionHeader({ as: Heading = 'h2', children, className, lead, trail, action, ...props }: SectionHeaderProps) {
  return (
    <div className="blank-section-header">
      <Heading {...props} className={className ? `blank-section-header__text ${className}` : 'blank-section-header__text'}>
        {lead && <SectionHeaderAccessory item={lead} />}
        <span className="blank-section-header__label">{children}</span>
        {trail && <SectionHeaderAccessory item={trail} />}
      </Heading>
      {action && <div className="blank-section-header__action">{action}</div>}
      <Separator />
    </div>
  )
}
