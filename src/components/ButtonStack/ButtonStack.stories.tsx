import { Fragment, useLayoutEffect, useRef } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { Icon } from '../Icon/Icon'
import { Image } from '../Image/Image'
import poster from '../../storybook/assets/images/poster.png'
import { Separator } from '../Separator/Separator'
import { ButtonStack } from './ButtonStack'
import type { ButtonStackProps } from './ButtonStack'
import './ButtonStack.stories.css'

const meta = {
  title: 'Blank/Components/Button Stack',
  id: 'blank-components-button-stack',
  component: ButtonStack,
  parameters: { layout: 'fullscreen', componentDemoPadding: 'none', controls: { disable: true } },
} satisfies Meta<typeof ButtonStack>

export default meta

const primary = { label: 'Continue', trailingIcon: <Icon name="arrow-right" variant="stroke" /> }
const secondary = { label: 'Save draft' }
const examples: { id: string; props: ButtonStackProps }[] = [
  { id: 'vertical', props: { primary, secondary } },
  { id: 'single', props: { primary } },
  {
    id: 'horizontal',
    props: { rows: [[primary, { ...secondary, variant: 'secondary' }]] },
  },
  {
    id: 'one-over-two',
    props: {
      rows: [
        [{ ...primary, label: 'Review order' }],
        [
          { label: 'Edit order', variant: 'secondary' },
          { label: 'Save for later', variant: 'secondary' },
        ],
      ],
    },
  },
  { id: 'background', props: { primary, secondary, background: true } },
  {
    id: 'danger',
    props: {
      primary: { label: 'Delete draft', variant: 'danger' },
      secondary: { label: 'Keep draft' },
    },
  },
  {
    id: 'warning',
    props: {
      primary: { label: 'Discard changes', variant: 'warning' },
      secondary: { label: 'Keep editing' },
    },
  },
]

function Examples() {
  const demoRef = useRef<HTMLDivElement>(null)
  const fixedRef = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    const demo = demoRef.current
    const panel = fixedRef.current
    if (!demo || !panel) return

    const reservePanelSpace = () => {
      demo.style.setProperty('--fixed-stack-height', `${panel.getBoundingClientRect().height}px`)
    }

    reservePanelSpace()
    let frame = 0
    const observer = new ResizeObserver(() => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(reservePanelSpace)
    })
    observer.observe(panel, { box: 'border-box' })
    return () => {
      observer.disconnect()
      cancelAnimationFrame(frame)
    }
  }, [])

  return (
    <div ref={demoRef} className="blank-button-stack-demo">
      {examples.map(({ id, props }, index) => (
        <Fragment key={id}>
          {index > 0 && <Separator variant="no-bleed" />}
          <ButtonStack {...props} />
        </Fragment>
      ))}
      <div ref={fixedRef} className="blank-button-stack-demo__fixed">
        <ButtonStack
          primary={{ label: 'Place order' }}
          secondary={{ label: 'Save for later' }}
          listItem={{
            primary: 'Order total',
            lead: <Image src={poster} alt="" size="m" />,
            secondary: 'Includes delivery',
            end: { primary: '€48.00' },
          }}
          layout="horizontal"
          background
          elevated
          disclaimer="You can review your details before submitting."
        />
      </div>
    </div>
  )
}

export const Variants: StoryObj<typeof meta> = {
  name: 'Button Stack',
  args: { primary, secondary },
  render: () => <Examples />,
}
