import { useLayoutEffect, useRef } from 'react'
import type { ComponentPropsWithRef, ComponentPropsWithoutRef, ReactNode } from 'react'
import { Icon } from '../Icon/Icon'
import { Spinner } from '../Spinner/Spinner'
import './Input.css'

export type InputSize = 's' | 'm' | 'l'

export type InputAffixSelect = Pick<ComponentPropsWithoutRef<'select'>, 'name' | 'value' | 'defaultValue' | 'onChange' | 'disabled'> & {
  'aria-label': string
  children: ReactNode
}

type InputAppearance = {
  size?: InputSize
  invalid?: boolean
  leadingIcon?: ReactNode
  trailingIcon?: ReactNode
  prefix?: ReactNode
  suffix?: ReactNode
  prefixSelect?: InputAffixSelect
  suffixSelect?: InputAffixSelect
  tags?: ReactNode
  help?: ReactNode
  loading?: boolean
  clearAction?: { label: string; onClear?: () => void }
}

type TextInputProps = { as?: 'input' } & Omit<ComponentPropsWithRef<'input'>, 'size' | 'prefix' | 'children'>
type SelectInputProps = { as: 'select' } & Omit<ComponentPropsWithRef<'select'>, 'size' | 'prefix' | 'multiple'>

export type InputProps = InputAppearance & (TextInputProps | SelectInputProps)

function SelectionChevron() {
  return (
    <span className="blank-input__chevron">
      <Icon name="chevron-grabber-vertical" variant="stroke" />
    </span>
  )
}

function AffixSelect(props: InputAffixSelect) {
  return (
    <span className="blank-input__select blank-input__select--affix">
      <select {...props} />
      <SelectionChevron />
    </span>
  )
}

function renderControl(props: TextInputProps | SelectInputProps, canClear: boolean) {
  if (props.as === 'select') {
    const { as: Select, ...nativeProps } = props
    return <Select {...nativeProps} data-input-control="" />
  }

  const { as: Text = 'input', placeholder, ...nativeProps } = props
  return <Text {...nativeProps} placeholder={placeholder || (canClear ? ' ' : undefined)} data-input-control="" />
}

export function Input({
  size = 'm',
  invalid,
  leadingIcon,
  trailingIcon,
  prefix,
  suffix,
  prefixSelect,
  suffixSelect,
  tags,
  help,
  loading,
  clearAction,
  className,
  disabled,
  'aria-invalid': ariaInvalid = invalid || undefined,
  ...control
}: InputProps) {
  const layout = useRef<HTMLDivElement>(null)
  const start = useRef<HTMLDivElement>(null)
  const end = useRef<HTMLDivElement>(null)
  const focusedBeforeClear = useRef<HTMLElement | null>(null)
  const hasError = ariaInvalid !== undefined && ariaInvalid !== false && ariaInvalid !== 'false'
  const isSelect = control.as === 'select'
  const canClear = !!clearAction && !isSelect && !control.readOnly

  useLayoutEffect(() => {
    const surface = layout.current
    const leading = start.current
    const trailing = end.current
    if (!surface || !leading || !trailing) return

    // The native control spans the grid. Reserve text space for the live widths of its overlays.
    const measure = () => {
      surface.style.setProperty('--input-start-width', `${leading.getBoundingClientRect().width}px`)
      surface.style.setProperty('--input-end-width', `${trailing.getBoundingClientRect().width}px`)
    }
    measure()

    const observer = new ResizeObserver(measure)
    observer.observe(leading)
    observer.observe(trailing)
    return () => observer.disconnect()
  }, [])

  return (
    <fieldset
      className={['blank-input', className].filter(Boolean).join(' ')}
      data-size={size}
      data-invalid={hasError || undefined}
      disabled={disabled}
    >
      <div className="blank-input__layout" ref={layout}>
        <div className="blank-input__overlay blank-input__overlay--start" ref={start}>
          {leadingIcon != null && <span className="blank-input__icon">{leadingIcon}</span>}
          {prefixSelect ? <AffixSelect {...prefixSelect} /> : prefix != null && <span className="blank-input__affix">{prefix}</span>}
          {tags != null && <div className="blank-input__tags">{tags}</div>}
        </div>
        {renderControl({ ...control, disabled, 'aria-invalid': ariaInvalid, 'aria-busy': loading || control['aria-busy'] }, canClear)}
        <div className="blank-input__overlay blank-input__overlay--end" ref={end}>
          {loading && (
            <span className="blank-input__icon">
              <Spinner size={size === 's' ? 's' : 'm'} tone="inherit" decorative />
            </span>
          )}
          {canClear && (
            <span
              className="blank-input__icon blank-input__clear"
              onMouseDown={event => {
                if (event.button === 0) event.preventDefault()
              }}
              onPointerCancel={() => { focusedBeforeClear.current = null }}
            >
              <Icon
                name="cross-medium"
                variant="stroke"
                strokeWidth={1.5}
                aria-label={clearAction.label}
                onPointerDown={event => {
                  if (event.button !== 0 || !event.isPrimary) return
                  focusedBeforeClear.current = layout.current?.querySelector<HTMLElement>('[data-input-control]:focus') ?? null
                  event.preventDefault()
                }}
                onClick={event => {
                  const previousFocus = event.detail > 0 ? focusedBeforeClear.current : null
                  focusedBeforeClear.current = null
                  if (clearAction.onClear) {
                    clearAction.onClear()
                  } else {
                    const input = layout.current?.querySelector<HTMLInputElement>('input[data-input-control]')
                    if (input) {
                      // Bypass React’s value tracker so uncontrolled consumers receive onChange.
                      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set?.call(input, '')
                      input.dispatchEvent(new Event('input', { bubbles: true }))
                    }
                  }
                  if (previousFocus && !previousFocus.matches(':focus')) {
                    previousFocus.focus({ preventScroll: true })
                  }
                }}
              />
            </span>
          )}
          {trailingIcon != null && <span className="blank-input__icon">{trailingIcon}</span>}
          {help != null && <span className="blank-input__icon">{help}</span>}
          {suffixSelect ? <AffixSelect {...suffixSelect} /> : suffix != null && <span className="blank-input__affix">{suffix}</span>}
          {isSelect && <SelectionChevron />}
        </div>
      </div>
    </fieldset>
  )
}
