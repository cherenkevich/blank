import type { ComponentPropsWithoutRef } from 'react'
import './Markdown.css'

export function Markdown({ className, ...props }: ComponentPropsWithoutRef<'div'>) {
  return <div {...props} className={className ? `blank-markdown ${className}` : 'blank-markdown'} />
}
