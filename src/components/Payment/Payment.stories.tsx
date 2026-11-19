import type { Meta, StoryObj } from '@storybook/react-vite'
import { Payment, paymentNames } from './Payment'
import type { PaymentMethod } from './Payment'
import './Payment.stories.css'

const meta = {
  title: 'Blank/Components/Payment',
  component: Payment,
  parameters: { layout: 'fullscreen', controls: { disable: true } },
  args: { method: 'ApplePay' },
} satisfies Meta<typeof Payment>

export default meta
type Story = StoryObj<typeof meta>

const methods = Object.keys(paymentNames) as PaymentMethod[]

export const Variants: Story = {
  name: 'Payment',
  render: () => (
    <ul className="blank-payment-catalog" role="list">
      {methods.map(method => (
        <li key={method}>
          <Payment method={method} alt="" />
          <span>{paymentNames[method]}</span>
        </li>
      ))}
    </ul>
  ),
}
