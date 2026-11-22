import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { Field, FieldRow } from '../Field/Field'
import { Button } from '../Button/Button'
import { Slider } from './Slider'

const meta = {
  title: 'Blank/Components/Slider',
  component: Slider,
  parameters: { layout: 'padded', controls: { disable: true } },
} satisfies Meta<typeof Slider>
export default meta
type Story = StoryObj<typeof meta>

function Examples() {
  const [opacity, setOpacity] = useState(0.5)
  return (
    <div style={{ display: 'grid', gap: 'var(--blank-spacing-32)' }}>
      <Field hint="Drag anywhere to adjust. Click to snap to a mark. Use Enter or F2 to type a precise number.">
        {props => <Slider {...props} label="Opacity" min={0} max={1} step={0.01} value={opacity} onValueChange={setOpacity} formatValue={number => number.toFixed(2)} />}
      </Field>
      <Slider label="Volume" defaultValue={65} formatValue={number => `${number}%`} />
      <Slider label="Brightness" size="s" defaultValue={40} formatValue={number => `${number}%`} />
      <Slider label="Zoom" size="l" min={25} max={200} step={5} defaultValue={100} formatValue={number => `${number}%`} />
      <Slider label="Balance" size="xs" defaultValue={50} formatValue={number => `${number}%`} />
      <Slider label="Exposure" min={-2} max={2} step={0.1} defaultValue={0} formatValue={number => `${number > 0 ? '+' : ''}${number.toFixed(1)}`} />
      <FieldRow>
        <Slider label="Shadows" defaultValue={25} />
        <Slider label="Highlights" defaultValue={75} />
      </FieldRow>
      <Slider label="Minimum" min={30} max={70} defaultValue={30} />
      <Slider label="Maximum" min={100} max={150} defaultValue={150} />
      <Field label="Output limit" error="Choose a limit within your plan.">
        {props => <Slider {...props} label="Limit" defaultValue={80} formatValue={number => `${number}%`} />}
      </Field>
      <Slider label="Unavailable" defaultValue={50} disabled />
      <Slider label="A longer setting name that stays readable in compact layouts" defaultValue={35} />
      <Slider label="Continuous clicks" min={0} max={1} step={0.01} defaultValue={0.35} snapOnClick={false} ticks={false} />
      <form style={{ display: 'grid', gap: 'var(--blank-spacing-12)' }} onSubmit={event => event.preventDefault()}>
        <Field hint="Use arrow keys for small adjustments, Home/End for the bounds, or Enter to type a value.">
          {props => <Slider {...props} name="playbackSpeed" label="Playback speed" min={0.5} max={2} step={0.05} defaultValue={1} formatValue={number => `${number.toFixed(2)}×`} />}
        </Field>
        <Button label="Reset speed" variant="secondary" size="s" type="reset" />
      </form>
    </div>
  )
}

export const Variants: Story = { name: 'Slider', args: { label: 'Opacity' }, render: () => <Examples /> }
