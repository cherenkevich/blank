import { useLayoutEffect, useRef } from 'react'
import type { ComponentPropsWithRef, MouseEvent, PointerEvent, ReactNode } from 'react'
import { Icon } from '../Icon/Icon'
import { Select } from '../Select/Select'
import type { SelectProps } from '../Select/Select'
import { Spinner } from '../Spinner/Spinner'
import './Input.css'

export type InputSize = 's' | 'm' | 'l'

export type InputAffixSelect = Pick<SelectProps, 'name' | 'value' | 'defaultValue' | 'onChange' | 'disabled' | 'size' | 'leadingIcon'> & {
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
  clearAction?: false | { label: string; onClear?: () => void }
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

function renderControl(props: TextInputProps | SelectInputProps, canClear: boolean) {
  if (props.as === 'select') {
    const { as: NativeSelect, ...nativeProps } = props
    return <NativeSelect {...nativeProps} data-input-control="" />
  }

  const { as: Text = 'input', placeholder, ...nativeProps } = props
  return <Text {...nativeProps} placeholder={placeholder || (canClear ? ' ' : undefined)} data-input-control="" />
}

function useInputLayout(hasTags: boolean) {
  const layout = useRef<HTMLDivElement>(null)
  const start = useRef<HTMLDivElement>(null)
  const end = useRef<HTMLDivElement>(null)
  const tagEntry = useRef<HTMLSpanElement>(null)

  useLayoutEffect(() => {
    const surface = layout.current
    const leading = start.current
    const trailing = end.current
    const entry = tagEntry.current
    if (!surface || !leading || !trailing) return

    // The native control spans the grid. Reserve text space for the live widths of its overlays.
    let leadingWidth = leading.getBoundingClientRect().width
    let trailingWidth = trailing.getBoundingClientRect().width

    const measure = () => {
      const startInset = entry
        ? getComputedStyle(surface).direction === 'rtl'
          ? surface.clientWidth - entry.offsetLeft - entry.offsetWidth
          : entry.offsetLeft
        : leadingWidth
      surface.style.setProperty('--input-start-width', `${startInset}px`)
      if (entry) {
        surface.style.setProperty('--input-entry-top', `${entry.offsetTop}px`)
        surface.style.setProperty('--input-entry-bottom', `${surface.clientHeight - entry.offsetTop - entry.offsetHeight}px`)
      }
      surface.style.setProperty('--input-end-width', `${trailingWidth}px`)
    }
    measure()

    const observer = new ResizeObserver(entries => {
      for (const { target, borderBoxSize } of entries) {
        const width = borderBoxSize[0].inlineSize
        if (target === leading) leadingWidth = width
        if (target === trailing) trailingWidth = width
      }
      measure()
    })
    observer.observe(leading, { box: 'border-box' })
    observer.observe(trailing, { box: 'border-box' })
    if (entry) observer.observe(entry)
    return () => observer.disconnect()
  }, [hasTags])

  return { layout, start, end, tagEntry }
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
  clearAction = { label: 'Clear text' },
  className,
  disabled,
  'aria-invalid': ariaInvalid = invalid || undefined,
  ...control
}: InputProps) {
  const focusedBeforeClear = useRef<HTMLElement | null>(null)
  const hasError = ariaInvalid !== undefined && ariaInvalid !== false && ariaInvalid !== 'false'
  const isSelect = control.as === 'select'
  const hasTags = tags != null
  const { layout, start, end, tagEntry } = useInputLayout(hasTags)
  const canClear = clearAction !== false && !isSelect && !disabled && !control.readOnly
    && ['text', 'search', 'email', 'tel', 'url', 'password', 'number'].includes(control.type ?? 'text')


  function cancelClearPress() {
    focusedBeforeClear.current = null
  }

  function preserveFocusOnMouseDown(event: MouseEvent<HTMLSpanElement>) {
    if (event.button === 0) event.preventDefault()
  }

  function rememberFocusOnClearPress(event: PointerEvent<HTMLButtonElement>) {
    if (event.button !== 0 || !event.isPrimary) return
    focusedBeforeClear.current = layout.current?.querySelector<HTMLInputElement>('input[data-input-control]:focus') ?? null
    event.preventDefault()
  }

  function handleClear(event: MouseEvent<HTMLButtonElement>) {
    const previousFocus = event.detail > 0 ? focusedBeforeClear.current : null
    cancelClearPress()

    if (clearAction && clearAction.onClear) {
      clearAction.onClear()
    } else {
      const input = layout.current?.querySelector<HTMLInputElement>('input[data-input-control]')
      if (input) {
        // Use the native setter so React observes the change when the input event fires.
        Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set?.call(input, '')
        input.dispatchEvent(new Event('input', { bubbles: true }))
      }
    }

    if (previousFocus && !previousFocus.matches(':focus')) {
      previousFocus.focus({ preventScroll: true })
    }
  }

  return (
    <fieldset
      className={['blank-input', className].filter(Boolean).join(' ')}
      data-size={size}
      data-invalid={hasError || undefined}
      disabled={disabled}
    >
      <div className="blank-input__layout" data-tags={hasTags || undefined} ref={layout}>
        <div className="blank-input__overlay blank-input__overlay--start" ref={start}>
          {leadingIcon != null && <span className="blank-input__icon">{leadingIcon}</span>}
          {prefixSelect ? <Select {...prefixSelect} /> : prefix != null && <span className="blank-input__affix">{prefix}</span>}
          {hasTags && (
            <>
              {tags}
              <span className="blank-input__tag-entry" ref={tagEntry} aria-hidden="true" />
            </>
          )}
        </div>
        {renderControl({ ...control, disabled, 'aria-invalid': ariaInvalid, 'aria-busy': loading || control['aria-busy'] }, canClear)}
        <div className="blank-input__overlay blank-input__overlay--end" ref={end}>
          {canClear && (
            <span
              className="blank-input__icon blank-input__clear"
              onMouseDown={preserveFocusOnMouseDown}
              onPointerCancel={cancelClearPress}
            >
              <Icon
                name="cross-medium"
                variant="stroke"
                strokeWidth={1.5}
                aria-label={clearAction.label}
                onPointerDown={rememberFocusOnClearPress}
                onClick={handleClear}
              />
            </span>
          )}
          {loading && (
            <span className="blank-input__icon">
              <Spinner size={size === 's' ? 's' : 'm'} tone="inherit" decorative />
            </span>
          )}
          {trailingIcon != null && <span className="blank-input__icon">{trailingIcon}</span>}
          {help != null && <span className="blank-input__icon">{help}</span>}
          {suffixSelect ? <Select {...suffixSelect} /> : suffix != null && <span className="blank-input__affix">{suffix}</span>}
          {isSelect && <SelectionChevron />}
        </div>
      </div>
    </fieldset>
  )
}
