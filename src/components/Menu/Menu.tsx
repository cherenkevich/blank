import { Menu as BaseMenu } from '@base-ui/react/menu'
import { createContext, useContext, useLayoutEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { Avatar } from '../Avatar/Avatar'
import { Button } from '../Button/Button'
import type { ButtonProps } from '../Button/Button'
import { Icon } from '../Icon/Icon'
import type { IconName } from '../Icon/Icon'
import type { BadgeMarkerProps } from '../Badge/Badge'
import { ListItem } from '../ListItem/ListItem'
import { Separator } from '../Separator/Separator'
import './Menu.css'

const PopupContext = createContext(false)

export type MenuProps = {
  children: ReactNode
}

export type MenuItemProps = {
  label: string
  secondary?: string
  indicator?: BadgeMarkerProps
  onClick?: () => void
} & (
  | { avatar: { src?: string }; icon?: never }
  | { avatar?: never; icon?: IconName }
) & (
  | { shortcut: string; hasChevron?: false }
  | { shortcut?: never; hasChevron?: boolean }
)

export function Menu({ children }: MenuProps) {
  return <div className="blank-menu">{children}</div>
}

export function MenuPopup({ children, side = 'bottom', horizontal = false }: MenuProps & { side?: BaseMenu.Positioner.Props['side']; horizontal?: boolean }) {
  return (
    <BaseMenu.Portal>
      <BaseMenu.Positioner
        className="blank-menu-positioner"
        side={side}
        sideOffset={8}
        collisionPadding={8}
        collisionAvoidance={{ side: 'flip', align: 'shift', fallbackAxisSide: horizontal ? 'none' : 'end' }}
      >
        <BaseMenu.Popup className="blank-menu blank-menu--popup">
          <PopupContext.Provider value>{children}</PopupContext.Provider>
        </BaseMenu.Popup>
      </BaseMenu.Positioner>
    </BaseMenu.Portal>
  )
}

export const MenuRoot = BaseMenu.Root
export const MenuTrigger = BaseMenu.Trigger

export function MenuItem({ label, secondary, indicator, avatar, icon, shortcut, hasChevron = false, onClick }: MenuItemProps) {
  const inPopup = useContext(PopupContext)

  return (
    <ListItem
      layout="default"
      primary={label}
      secondary={secondary}
      indicator={indicator}
      lead={avatar
        ? <Avatar name={label} src={avatar.src} size="xl" decorative />
        : icon && <Icon name={icon} variant="stroke" />}
      end={shortcut ? { primary: shortcut } : undefined}
      hasChevron={hasChevron && !shortcut}
      action={onClick ? { onClick } : undefined}
      renderAction={inPopup ? button => (
        <BaseMenu.Item label={label} aria-description={indicator?.label} nativeButton render={button} />
      ) : undefined}
    />
  )
}

type ToolbarAction = {
  label: string
  icon?: IconName
  indicator?: ButtonProps['indicator']
  onClick: () => void
}

function ToolbarButton({ icon, ...props }: ToolbarAction) {
  return (
    <Button
      {...props}
      className="blank-menu__action"
      variant="tertiary"
      leadingIcon={icon && <Icon name={icon} variant="stroke" />}
      indicatorPlacement="inline"
    />
  )
}

export function MenuToolbar({ actions, more }: { actions: readonly ToolbarAction[]; more: readonly ToolbarAction[] }) {
  const measure = useRef<HTMLDivElement>(null)
  const available = useRef<HTMLSpanElement>(null)
  const [visibleCount, setVisibleCount] = useState(0)

  useLayoutEffect(() => {
    const row = measure.current!
    const limit = available.current!
    const nodes = Array.from(row.children)
    const update = () => {
      const width = parseFloat(getComputedStyle(limit).width)
      const gap = parseFloat(getComputedStyle(row).columnGap)
      // Use layout widths so the opening scale does not affect which items fit.
      const widths = nodes.map(node => parseFloat(getComputedStyle(node).width))
      let used = widths.at(-1) ?? 0
      let count = 0
      while (count < actions.length && used + gap + widths[count] <= width + 0.01) {
        used += gap + widths[count]
        count++
      }
      setVisibleCount(count)
    }
    update()
    const observer = new ResizeObserver(update)
    observer.observe(limit)
    nodes.forEach(node => observer.observe(node))
    return () => observer.disconnect()
  }, [actions])

  const moreButton = (
    <Button
      aria-label="More options"
      className="blank-menu__action"
      variant="tertiary"
      icon={<Icon name="dot-grid-1x3-horizontal-tight" variant="fill" />}
    />
  )

  return (
    <>
      <div className="blank-menu__measure" inert aria-hidden="true">
        <span ref={available} className="blank-menu__available" />
        <div ref={measure} className="blank-menu__measure-row">
          {actions.map(action => <ToolbarButton key={action.label} {...action} />)}
          {moreButton}
        </div>
      </div>
      {actions.slice(0, visibleCount).map(action => (
        <BaseMenu.Item key={action.label} nativeButton render={<ToolbarButton {...action} />} />
      ))}
      <BaseMenu.SubmenuRoot orientation="vertical">
        <BaseMenu.SubmenuTrigger nativeButton openOnHover={false} render={moreButton} />
        <MenuPopup side="bottom">
          {[...actions.slice(visibleCount), ...more].map(action => (
            <MenuItem
              key={action.label}
              {...action}
              indicator={action.indicator && { ...action.indicator, size: action.indicator.size ?? 's' }}
            />
          ))}
        </MenuPopup>
      </BaseMenu.SubmenuRoot>
    </>
  )
}

export function MenuSeparator() {
  return (
    <div className="blank-menu__separator">
      <Separator variant="no-bleed" />
    </div>
  )
}
