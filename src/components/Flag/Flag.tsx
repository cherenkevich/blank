import type { ComponentProps } from 'react'
import { getFlagUrl } from './flagAssets'

export type FlagProps = Omit<ComponentProps<'img'>, 'src' | 'srcSet' | 'width' | 'height'> & {
  code: string
  size?: number
}

export function Flag({ code, size = 24, alt = '', ...props }: FlagProps) {
  return <img {...props} src={getFlagUrl(code)} width={size} height={size} alt={alt} />
}
