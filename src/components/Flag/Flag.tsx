import type { ComponentProps } from 'react'
import { getFlagUrl } from './flagAssets'
import './Flag.css'

export type FlagProps = Omit<ComponentProps<'img'>, 'src' | 'srcSet' | 'width' | 'height'> & {
  code: string
  size?: number
}

/**
 * @default alt ''
 */
export function Flag({ code, size, alt = '', className, ...props }: FlagProps) {
  return (
    <img
      {...props}
      className={className ? `blank-flag ${className}` : 'blank-flag'}
      src={getFlagUrl(code)}
      data-default-size={size === undefined || undefined}
      width={size ?? 24}
      height={size ?? 24}
      alt={alt}
    />
  )
}
