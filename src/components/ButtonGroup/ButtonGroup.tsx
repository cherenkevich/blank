import type { ReactNode } from 'react'
import { Button } from '../Button/Button'
import type { ButtonProps, ButtonVariant } from '../Button/Button'
import { ListItem } from '../ListItem/ListItem'
import type { ListItemProps } from '../ListItem/ListItem'
import './ButtonGroup.css'

type GroupAction = Omit<Extract<ButtonProps, { label: string }>, 'size' | 'variant' | 'fullWidth'>

type GroupRowAction = GroupAction & { variant?: Extract<ButtonVariant, 'primary' | 'secondary' | 'danger' | 'warning'> }
type GroupRow = readonly [GroupRowAction] | readonly [GroupRowAction, GroupRowAction]
type GroupRows = readonly [GroupRow] | readonly [GroupRow, GroupRow]

type GroupActions =
  | {
      rows: GroupRows
      primary?: never
      secondary?: never
      /** @default 'vertical' */
      layout?: never
    }
  | {
      rows?: never
      primary: GroupAction & { variant?: Exclude<GroupRowAction['variant'], 'secondary'> }
      secondary?: GroupAction
      /** @default 'vertical' */
      layout?: 'vertical' | 'horizontal'
    }

export type ButtonGroupProps = GroupActions & {
  /** @default 'l' */
  size?: 's' | 'l'
  /** @default false */
  background?: boolean
  /** @default false */
  elevated?: boolean
  listItem?: ListItemProps
  disclaimer?: ReactNode
}

function getRows(props: GroupActions): GroupRows {
  if (props.rows) return props.rows

  const { primary, secondary, layout } = props
  if (!secondary) return [[primary]]

  const alternate: GroupRowAction = { ...secondary, variant: 'secondary' }
  return layout === 'horizontal' ? [[primary, alternate]] : [[primary], [alternate]]
}

export function ButtonGroup(props: ButtonGroupProps) {
  const { size = 'l', background = false, elevated = false, listItem, disclaimer } = props
  const rows = getRows(props)
  const [first, second] = rows[0]
  const primaryFirst = (first.variant ?? 'primary') === 'primary'
  const shouldSwap = rows.length === 1 && second && primaryFirst &&
    (second.variant ?? 'primary') !== 'primary'
  const orderedRows: GroupRows = shouldSwap ? [[second, first]] : rows
  const actions = orderedRows.flatMap(row =>
    row.map(action => ({ action, fullRow: row.length === 1 })),
  )

  return (
    <div
      className="blank-button-group"
      data-size={size}
      data-list-item={listItem ? true : undefined}
      data-background={background || undefined}
      data-elevated={elevated || undefined}
    >
      {listItem && <ListItem {...listItem} />}
      <div className="blank-button-group__actions">
        {actions.map(({ action, fullRow }, index) => (
          <Button
            key={index}
            {...action}
            size={size}
            fullWidth
            data-full-row={fullRow || undefined}
          />
        ))}
      </div>
      {disclaimer && <div className="blank-button-group__disclaimer">{disclaimer}</div>}
    </div>
  )
}
