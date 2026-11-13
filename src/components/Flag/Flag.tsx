import type { ComponentProps } from 'react'
import { getFlagUrl } from './flagAssets'
import './Flag.css'

export type FlagProps = Omit<ComponentProps<'img'>, 'src' | 'srcSet' | 'width' | 'height'> & {
  code: string
  size?: number
}

export function Flag({ code, size = 24, alt = '', className, ...props }: FlagProps) {
  return (
    <img
      {...props}
      className={className ? `blank-flag ${className}` : 'blank-flag'}
      src={getFlagUrl(code)}
      width={size}
      height={size}
      alt={alt}
    />
  )
}
