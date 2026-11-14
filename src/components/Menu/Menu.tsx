import { Menu as BaseMenu } from '@base-ui/react/menu'
import { createContext, useContext } from 'react'
import type { ReactNode } from 'react'
import { Avatar } from '../Avatar/Avatar'
import { Icon } from '../Icon/Icon'
import type { IconName } from '../Icon/Icon'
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

export function MenuPopup({ children }: MenuProps) {
  return (
    <BaseMenu.Portal>
      <BaseMenu.Positioner
        className="blank-menu-positioner"
        sideOffset={8}
        collisionPadding={8}
        collisionAvoidance={{ side: 'flip', align: 'shift', fallbackAxisSide: 'end' }}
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

export function MenuItem({ label, secondary, avatar, icon, shortcut, hasChevron = false, onClick }: MenuItemProps) {
  const inPopup = useContext(PopupContext)

  return (
    <ListItem
      layout="default"
      primary={label}
      secondary={secondary}
      lead={avatar
        ? <Avatar name={label} src={avatar.src} size="xl" decorative />
        : icon && <Icon name={icon} variant="stroke" />}
      end={shortcut ? { primary: shortcut } : undefined}
      hasChevron={hasChevron && !shortcut}
      action={onClick ? { onClick } : undefined}
      renderAction={inPopup ? button => <BaseMenu.Item label={label} nativeButton render={button} /> : undefined}
    />
  )
}

export function MenuSeparator() {
  return (
    <div className="blank-menu__separator">
      <Separator variant="no-bleed" />
    </div>
  )
}
