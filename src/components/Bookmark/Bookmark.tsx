import type { ComponentPropsWithoutRef } from 'react'
import { Icon } from '../Icon/Icon'
import './Bookmark.css'

export type BookmarkProps = Pick<ComponentPropsWithoutRef<'input'>,
  'id' | 'name' | 'value' | 'checked' | 'defaultChecked' | 'disabled' | 'onChange' | 'aria-describedby'
> & { 'aria-label': string }

export function Bookmark(props: BookmarkProps) {
  return (
    <span className="blank-bookmark">
      <input {...props} className="blank-bookmark__input" type="checkbox" />
      <span className="blank-bookmark__artwork" aria-hidden="true">
        <span className="blank-bookmark__outline"><Icon name="bookmark" variant="stroke" /></span>
        <span className="blank-bookmark__fill"><Icon name="bookmark" variant="fill" /></span>
      </span>
    </span>
  )
}
