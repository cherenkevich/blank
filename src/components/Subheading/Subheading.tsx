import type { ComponentPropsWithoutRef, ReactNode } from 'react'
import { Badge } from '../Badge/Badge'
import type { BadgeLabelProps, BadgeMarkerProps } from '../Badge/Badge'
import { Icon } from '../Icon/Icon'
import type { IconProps } from '../Icon/Icon'
import { Separator } from '../Separator/Separator'
import './Subheading.css'

type HeadingTag = 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6'

type IconAccessory = { kind: 'icon'; props: Pick<IconProps, 'name' | 'variant' | 'strokeWidth'> }
type BadgeAccessory = { kind: 'badge'; props: BadgeLabelProps & { onClick?: never; dismiss?: never } }
type MarkerAccessory = { kind: 'marker'; props: BadgeMarkerProps }
type Accessory = IconAccessory | BadgeAccessory | MarkerAccessory

export type SubheadingAccessories =
  | { lead?: MarkerAccessory; trail?: Accessory }
  | { lead: IconAccessory; trail?: BadgeAccessory | MarkerAccessory }
  | { lead: BadgeAccessory; trail?: IconAccessory | MarkerAccessory }

export type SubheadingProps = Omit<ComponentPropsWithoutRef<'h2'>, 'children'> & {
  /** @default 'h2' */
  as?: HeadingTag
  /** @default 'body' */
  typography?: 'body' | 'h2' | 'h3'
  children: string
  action?: ReactNode
  /** @default true */
  hasSeparator?: boolean
} & SubheadingAccessories

function SubheadingAccessory({ item }: { item: Accessory }) {
  return (
    <span className="blank-subheading__accessory">
      {item.kind === 'icon' ? <Icon {...item.props} /> : <Badge {...item.props} />}
    </span>
  )
}

export function Subheading({
  as: Heading = 'h2', typography = 'body', children, className, lead, trail, action, hasSeparator = true, ...props
}: SubheadingProps) {
  return (
    <div className="blank-subheading" data-typography={typography}>
      <Heading {...props} className={className ? `blank-subheading__text ${className}` : 'blank-subheading__text'}>
        {lead && <SubheadingAccessory item={lead} />}
        <span className="blank-subheading__label">{children}</span>
        {trail && <SubheadingAccessory item={trail} />}
      </Heading>
      {action && <div className="blank-subheading__action">{action}</div>}
      {hasSeparator && <Separator variant="full-width" position="bottom" />}
    </div>
  )
}
