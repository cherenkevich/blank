import type { ComponentPropsWithoutRef } from 'react'
import './Island.css'

type IslandPadding = 0 | 4 | 8 | 24

export type IslandProps = ComponentPropsWithoutRef<'div'> & {
  paddingBlockStart?: IslandPadding
  paddingBlockEnd?: IslandPadding
}

export function Island({ className, paddingBlockStart, paddingBlockEnd, style, ...props }: IslandProps) {
  return (
    <div
      {...props}
      className={className ? `blank-island ${className}` : 'blank-island'}
      style={{
        ...style,
        paddingBlockStart: paddingBlockStart === undefined ? style?.paddingBlockStart : `var(--blank-spacing-${paddingBlockStart})`,
        paddingBlockEnd: paddingBlockEnd === undefined ? style?.paddingBlockEnd : `var(--blank-spacing-${paddingBlockEnd})`,
      }}
    />
  )
}
