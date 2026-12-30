import { Tabs as BaseTabs } from '@base-ui/react/tabs'
import type { ReactNode } from 'react'
import { Badge } from '../Badge/Badge'
import type { EmbeddedBadgeMarkerProps } from '../Badge/Badge'
import './Tabs.css'

type Tab = {
  value: string
  label: ReactNode
  content: ReactNode
  disabled?: boolean
  indicator?: EmbeddedBadgeMarkerProps
}

export type TabsProps = {
  items: readonly Tab[]
  label: string
  /** @default 'm' */
  size?: 's' | 'm'
} & Pick<BaseTabs.Root.Props, 'value' | 'defaultValue' | 'onValueChange'>

export function Tabs({ items, label, size = 'm', ...selection }: TabsProps) {
  return (
    <BaseTabs.Root {...selection}>
      <div className="blank-tabs__scroller">
        <BaseTabs.List className="blank-tabs__list" data-size={size} aria-label={label} activateOnFocus>
          <BaseTabs.Indicator className="blank-tabs__highlight" aria-hidden="true" />
          {items.map(item => (
            <BaseTabs.Tab key={item.value} className="blank-tabs__tab" value={item.value} disabled={item.disabled}>
              {item.label}
              {item.indicator && <Badge {...item.indicator} size={item.indicator.size ?? size} />}
            </BaseTabs.Tab>
          ))}
        </BaseTabs.List>
      </div>
      {items.map(item => (
        <BaseTabs.Panel key={item.value} value={item.value}>
          {item.content}
        </BaseTabs.Panel>
      ))}
    </BaseTabs.Root>
  )
}
