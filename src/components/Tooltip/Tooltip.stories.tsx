import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { Button } from '../Button/Button'
import { GhostButton } from '../GhostButton/GhostButton'
import { Icon } from '../Icon/Icon'
import { Image } from '../Image/Image'
import cover from '../../storybook/assets/images/poster.png'
import { Tooltip } from './Tooltip'
import type { TooltipTail } from './Tooltip'
import './Tooltip.stories.css'

const meta = {
  title: 'Blank/Components/Tooltip',
  component: Tooltip,
  parameters: { controls: { disable: true } },
} satisfies Meta<typeof Tooltip>

export default meta

const positions = ['left', 'center', 'right'] as const
const sideTails = ['left-center', 'right-center'] as const

function Examples() {
  const [active, setActive] = useState<TooltipTail | null>(null)
  const close = () => setActive(null)
  const change = (tail: TooltipTail, open: boolean) => {
    setActive(current => open ? tail : current === tail ? null : current)
  }
  const examples = {
    left: {
      title: 'Cover updated',
      description: 'Your new cover is live.',
      leading: <Image src={cover} alt="" size={48} />,
      onDismiss: close,
    },
    center: {
      title: 'Sharing settings',
      description: 'Choose who can view the file.',
      leading: <Icon name="circle-info" variant="stroke" />,
      actions: <GhostButton label="Got it" hasChevron={false} onClick={close} />,
    },
    right: {
      title: 'Only visible to you',
      layout: 'hug',
    },
  } as const

  function renderEdge(edge: 'top' | 'bottom') {
    return (
      <div className="blank-tooltip-demo__row" role="group" aria-label={edge === 'top' ? 'Top tails' : 'Bottom tails'}>
        {positions.map(position => {
          const tail = `${edge}-${position}` as const
          return (
            <Tooltip
              key={tail}
              tail={tail}
              open={active === tail}
              onOpenChange={open => change(tail, open)}
              trigger={<Button size="s" variant="secondary" label={position} aria-label={tail.replace('-', ' ')} />}
              snackbar={examples[position]}
            />
          )
        })}
      </div>
    )
  }

  return (
    <div className="blank-tooltip-demo">
      {renderEdge('top')}
      <div className="blank-tooltip-demo__row" role="group" aria-label="Side tails">
        {sideTails.map((tail, index) => (
          <Tooltip
            key={tail}
            tail={tail}
            open={active === tail}
            onOpenChange={open => change(tail, open)}
            trigger={<Button size="s" variant="secondary" label={index === 0 ? 'Left tail' : 'Right tail'} />}
            snackbar={examples.right}
          />
        ))}
      </div>
      {renderEdge('bottom')}
    </div>
  )
}

export const Variants: StoryObj<typeof Tooltip> = { name: 'Tooltip', render: () => <Examples /> }
