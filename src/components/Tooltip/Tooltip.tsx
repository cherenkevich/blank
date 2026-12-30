import { Popover } from '@base-ui/react/popover'
import type { ReactElement } from 'react'
import { Snackbar } from '../Snackbar/Snackbar'
import type { SnackbarProps } from '../Snackbar/Snackbar'
import './Tooltip.css'
import '../shared/floating-panel.css'

export type TooltipTail = `${'top' | 'bottom'}-${'left' | 'center' | 'right'}` | 'left-center' | 'right-center'

const popupSides = { top: 'bottom', bottom: 'top', left: 'right', right: 'left' } as const

type TooltipProps = {
  trigger: ReactElement
  tail: TooltipTail
  snackbar: SnackbarProps
} & Pick<Popover.Root.Props, 'open' | 'defaultOpen' | 'onOpenChange'>

export function Tooltip({ trigger, tail, snackbar, ...rootProps }: TooltipProps) {
  const edge = tail.slice(0, tail.indexOf('-')) as keyof typeof popupSides
  const side = popupSides[edge]
  const align = tail.endsWith('-left') ? 'start' : tail.endsWith('-right') ? 'end' : 'center'
  const tailOutset = align === 'center' ? 7.5 : 5

  return (
    <Popover.Root {...rootProps}>
      <Popover.Trigger render={trigger} />
      <Popover.Portal>
        <Popover.Positioner
          className="blank-tooltip-positioner"
          side={side}
          align={align}
          sideOffset={tailOutset + 8}
          alignOffset={({ anchor }) => align === 'center' ? 0 : anchor.width / 2}
          collisionPadding={8}
          collisionAvoidance={{ side: 'flip', align: 'shift', fallbackAxisSide: 'none' }}
        >
          <Popover.Popup className="blank-tooltip blank-floating-panel" data-theme="dark" data-inherit-floating="">
            <Snackbar
              {...snackbar}
              title={<Popover.Title render={<div />}>{snackbar.title}</Popover.Title>}
              description={snackbar.description && (
                <Popover.Description render={<div />}>{snackbar.description}</Popover.Description>
              )}
            />
            {!snackbar.actions && !snackbar.onDismiss && (
              <Popover.Close
                className="blank-tooltip__surface-dismiss"
                aria-label={snackbar.dismissLabel ?? 'Dismiss'}
              />
            )}
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  )
}
