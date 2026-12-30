import { Menu as BaseMenu } from '@base-ui/react/menu'
import { cloneElement, createContext, useContext, useLayoutEffect, useRef, useState } from 'react'
import type { ComponentPropsWithRef, ReactNode, RefObject } from 'react'
import { Avatar } from '../Avatar/Avatar'
import { Button } from '../Button/Button'
import type { ButtonProps } from '../Button/Button'
import { Icon } from '../Icon/Icon'
import type { IconName } from '../Icon/Icon'
import type { BadgeMarkerProps } from '../Badge/Badge'
import { ListItem } from '../ListItem/ListItem'
import type { ListItemProps } from '../ListItem/ListItem'
import { pressFeedback } from '../shared/press-feedback'
import { Separator } from '../Separator/Separator'
import './Menu.css'
import '../shared/floating-panel.css'

const PopupContext = createContext<RefObject<HTMLDivElement | null> | null>(null)

export type MenuProps = {
  children: ReactNode
}

export type MenuItemProps = {
  label: string
  secondary?: string
  indicator?: BadgeMarkerProps
} & (
  | { onClick?: () => void; render?: never }
  | { onClick?: never; render: NonNullable<ListItemProps['render']> }
) & (
  | { avatar: { src?: string }; icon?: never }
  | { avatar?: never; icon?: IconName }
) & (
  | { shortcut: string; shortcutIcon?: IconName; hasChevron?: false }
  | { shortcut?: never; shortcutIcon?: never; hasChevron?: boolean }
)

type MenuSurfaceProps = ComponentPropsWithRef<'div'> & {
  /** @default false */
  popup?: boolean
  /** @default false */
  scrollable?: boolean
}

export function Menu({ children, className, popup = false, scrollable = false, ...props }: MenuSurfaceProps) {
  const classes = ['blank-menu', popup && 'blank-menu--popup', scrollable && 'blank-menu--scrollable', className]
  return (
    <div {...props} className={classes.filter(Boolean).join(' ')} data-theme="dark" data-inherit-floating="">
      {scrollable ? <div className="blank-menu__scroller">{children}</div> : children}
    </div>
  )
}

export function MenuPopup({
  children, horizontal = false, side = horizontal ? 'top' : 'bottom', align = 'start', anchor, positionMethod,
}: MenuProps & Pick<BaseMenu.Positioner.Props, 'side' | 'align' | 'anchor' | 'positionMethod'> & { horizontal?: boolean }) {
  const popup = useRef<HTMLDivElement>(null)
  return (
    <BaseMenu.Portal>
      <BaseMenu.Positioner
        className="blank-menu-positioner"
        positionMethod={positionMethod}
        anchor={anchor}
        side={side}
        align={align}
        sideOffset={8}
        collisionPadding={8}
        collisionAvoidance={{ side: 'flip', align: 'flip', fallbackAxisSide: 'none' }}
      >
        <BaseMenu.Popup className="blank-floating-panel" render={<Menu popup scrollable={!horizontal} ref={popup} />}>
          <PopupContext.Provider value={popup}>{children}</PopupContext.Provider>
        </BaseMenu.Popup>
      </BaseMenu.Positioner>
    </BaseMenu.Portal>
  )
}

export const MenuRoot = BaseMenu.Root
export const MenuTrigger = BaseMenu.Trigger

export function MenuItem({ label, secondary, indicator, avatar, icon, shortcut, shortcutIcon, hasChevron = false, onClick, render }: MenuItemProps) {
  const inPopup = useContext(PopupContext)

  return (
    <ListItem
      className="blank-menu__item"
      layout="default"
      primary={label}
      secondary={secondary}
      indicator={indicator}
      lead={avatar
        ? <Avatar name={label} src={avatar.src} size="xl" decorative />
        : icon && <Icon name={icon} variant="stroke" />}
      end={shortcut ? {
        primary: shortcut,
        primaryIcon: shortcutIcon && <Icon name={shortcutIcon} variant="stroke" />,
      } : undefined}
      hasChevron={hasChevron && !shortcut}
      action={onClick ? { onClick } : undefined}
      render={render && (row => render(cloneElement(row, pressFeedback)))}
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
  const toolbarPopup = useContext(PopupContext)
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
        <MenuPopup side="top" align="end" anchor={toolbarPopup ?? undefined}>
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
      <Separator />
    </div>
  )
}
