import type { ComponentPropsWithoutRef } from 'react'

export type SelectionInputProps = Pick<ComponentPropsWithoutRef<'input'>,
  'id' | 'name' | 'value' | 'checked' | 'defaultChecked' | 'disabled' | 'required' | 'onChange' | 'aria-describedby'
> & (
  | { label: string; 'aria-label'?: never }
  | { label?: never; 'aria-label': string }
)
