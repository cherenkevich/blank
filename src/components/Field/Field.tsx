import { useId } from 'react'
import type { ComponentPropsWithRef, CSSProperties, ReactNode } from 'react'
import './Field.css'

export type FieldControlProps = {
  id: string
  required: boolean
  'aria-invalid': true | undefined
  'aria-describedby': string | undefined
}

export type FieldProps = Omit<ComponentPropsWithRef<'div'>, 'children'> & {
  label?: ReactNode
  controlId?: string
  /** @default false */
  required?: boolean
  hint?: ReactNode
  hintIcon?: ReactNode
  error?: ReactNode
  children: (props: FieldControlProps) => ReactNode
}

export function Field({ label, controlId, required = false, hint, hintIcon, error, children, className, ...props }: FieldProps) {
  const generatedId = useId()
  const id = controlId ?? generatedId
  const invalid = error != null && error !== false && error !== ''
  const message = invalid ? error : hint
  const hasMessage = message != null && message !== false && message !== ''
  const messageId = `${generatedId}-message`

  return (
    <div {...props} className={['blank-field', className].filter(Boolean).join(' ')} data-invalid={invalid || undefined}>
      {label != null && (
        <div>
          <label className="blank-field__label" htmlFor={id}>
            {label}{required && <span className="blank-field__required" aria-hidden="true"> *</span>}
          </label>
        </div>
      )}
      <div className="blank-field__control">
        {children({ id, required, 'aria-invalid': invalid || undefined, 'aria-describedby': hasMessage ? messageId : undefined })}
      </div>
      <div className="blank-field__message" aria-live="polite" aria-atomic="true">
        {hasMessage && <div className="blank-field__message-content" id={messageId}>
          {!invalid && hintIcon != null && <span className="blank-field__hint-icon" aria-hidden="true">{hintIcon}</span>}
          <span className="blank-field__message-text">{message}</span>
        </div>}
      </div>
    </div>
  )
}

export type FieldRowProps = ComponentPropsWithRef<'div'> & {
  /** Relative column widths, such as [1, 1] or [2, 1]. Defaults to equal widths. */
  columns?: readonly number[]
}

export function FieldRow({ columns, className, style, ...props }: FieldRowProps) {
  const template = columns?.length ? columns.map(value => `minmax(0, ${Number.isFinite(value) && value > 0 ? value : 1}fr)`).join(' ') : undefined
  return <div {...props} className={['blank-field-row', className].filter(Boolean).join(' ')} style={{ ...style, '--field-columns': template } as CSSProperties} />
}
