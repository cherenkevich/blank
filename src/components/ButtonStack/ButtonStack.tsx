import type { ReactNode } from 'react'
import { Button } from '../Button/Button'
import type { ButtonProps, ButtonVariant } from '../Button/Button'
import { ListItem } from '../ListItem/ListItem'
import type { ListItemProps } from '../ListItem/ListItem'
import './ButtonStack.css'

type StackAction = Omit<Extract<ButtonProps, { label: string }>, 'size' | 'variant' | 'fullWidth'>

type StackRowAction = StackAction & { variant?: Extract<ButtonVariant, 'primary' | 'secondary' | 'danger' | 'warning'> }
type StackRow = readonly [StackRowAction] | readonly [StackRowAction, StackRowAction]
type StackRows = readonly [StackRow] | readonly [StackRow, StackRow]

type StackActions =
  | {
      rows: StackRows
      primary?: never
      secondary?: never
      layout?: never
    }
  | {
      rows?: never
      primary: StackAction & { variant?: Exclude<StackRowAction['variant'], 'secondary'> }
      secondary?: StackAction
      layout?: 'vertical' | 'horizontal'
    }

export type ButtonStackProps = StackActions & {
  background?: boolean
  elevated?: boolean
  listItem?: ListItemProps
  disclaimer?: ReactNode
}

function getRows(props: StackActions): StackRows {
  if (props.rows) return props.rows

  const { primary, secondary, layout } = props
  if (!secondary) return [[primary]]

  const alternate: StackRowAction = { ...secondary, variant: 'secondary' }
  return layout === 'horizontal' ? [[primary, alternate]] : [[primary], [alternate]]
}

export function ButtonStack(props: ButtonStackProps) {
  const { background = false, elevated = false, listItem, disclaimer } = props
  const rows = getRows(props)
  const [first, second] = rows[0]
  const primaryFirst = (first.variant ?? 'primary') === 'primary'
  const shouldSwap = rows.length === 1 && second && primaryFirst &&
    (second.variant ?? 'primary') !== 'primary'
  const orderedRows: StackRows = shouldSwap ? [[second, first]] : rows
  const actions = orderedRows.flatMap(row =>
    row.map(action => ({ action, fullRow: row.length === 1 })),
  )

  return (
    <div
      className="blank-button-stack"
      data-list-item={listItem ? true : undefined}
      data-background={background || undefined}
      data-elevated={elevated || undefined}
    >
      {listItem && <ListItem {...listItem} />}
      <div className="blank-button-stack__actions">
        {actions.map(({ action, fullRow }, index) => (
          <Button
            key={index}
            {...action}
            size="l"
            fullWidth
            data-full-row={fullRow || undefined}
          />
        ))}
      </div>
      {disclaimer && <div className="blank-button-stack__disclaimer">{disclaimer}</div>}
    </div>
  )
}
