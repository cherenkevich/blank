import { Fragment, useLayoutEffect, useRef } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { Icon } from '../Icon/Icon'
import { Image } from '../Image/Image'
import poster from '../../storybook/assets/images/poster.png'
import { Separator } from '../Separator/Separator'
import { ButtonGroup } from './ButtonGroup'
import type { ButtonGroupProps } from './ButtonGroup'
import './ButtonGroup.stories.css'

const meta = {
  title: 'Blank/Components/Button Group',
  id: 'blank-components-button-group',
  component: ButtonGroup,
  parameters: { layout: 'fullscreen', componentDemoPadding: 'none', controls: { disable: true } },
} satisfies Meta<typeof ButtonGroup>

export default meta

const primary = { label: 'Continue', trailingIcon: <Icon name="arrow-right" variant="stroke" /> }
const secondary = { label: 'Save draft' }
const examples: { id: string; props: ButtonGroupProps }[] = [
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
  { id: 'continue-save-draft', props: { primary, secondary } },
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
      demo.style.setProperty('--fixed-group-height', `${panel.getBoundingClientRect().height}px`)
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
    <div ref={demoRef} className="blank-button-group-demo">
      {examples.map(({ id, props }, index) => (
        <Fragment key={id}>
          {index > 0 && <Separator variant="no-bleed" />}
          <ButtonGroup {...props} />
        </Fragment>
      ))}
      <div style={{ padding: 'var(--blank-spacing-12)' }}>
        <ButtonGroup size="s" layout="horizontal" primary={{ label: 'Apply' }} secondary={{ label: 'Reset' }} />
      </div>
      <div ref={fixedRef} className="blank-button-group-demo__fixed">
        <ButtonGroup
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
  name: 'Button Group',
  args: { primary, secondary },
  render: () => <Examples />,
}
