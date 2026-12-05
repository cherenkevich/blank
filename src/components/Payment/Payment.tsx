import type { ComponentProps } from 'react'
import './Payment.css'

export const paymentNames = {
  AmericanExpress: 'American Express',
  ApplePay: 'Apple Pay',
  Cibus: 'Cibus',
  DinaCard: 'DinaCard',
  DinersClub: 'Diners Club',
  Discover: 'Discover',
  GooglePay: 'Google Pay',
  Humo: 'Humo',
  JCB: 'JCB',
  Maestro: 'Maestro',
  MasterCard: 'Mastercard',
  MasterCardElite: 'Mastercard Elite',
  Mbank: 'Mbank',
  MIR: 'MIR',
  MIRSupreme: 'MIR Supreme',
  TROY: 'TROY',
  UnionPay: 'UnionPay',
  UzCard: 'UzCard',
  Visa: 'Visa',
  VisaInfinite: 'Visa Infinite',
} as const

export type PaymentMethod = keyof typeof paymentNames

export type PaymentProps = Omit<ComponentProps<'img'>, 'src' | 'srcSet' | 'width' | 'height'> & {
  method: PaymentMethod
}

/**
 * @default alt paymentNames[method]
 */
export function Payment({ method, alt = paymentNames[method], className, ...props }: PaymentProps) {
  return (
    <img
      {...props}
      className={className ? `blank-payment ${className}` : 'blank-payment'}
      src={`${import.meta.env.BASE_URL}payments/${method}.svg`}
      width={36}
      height={24}
      alt={alt}
    />
  )
}
