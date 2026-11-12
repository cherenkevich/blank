import type { ComponentPropsWithoutRef } from 'react'
import './Md.css'

export function Md({ className, ...props }: ComponentPropsWithoutRef<'div'>) {
  return <div {...props} className={className ? `blank-md ${className}` : 'blank-md'} />
}
