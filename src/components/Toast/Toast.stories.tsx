import { useEffect, useRef } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { Button } from '../Button/Button'
import { dismissToast, showToast } from './notifications'
import { ToastViewport } from './Toast'
import type { ToastOptions } from './Toast'

const meta = {
  title: 'Blank/Components/Toast',
  component: ToastViewport,
  parameters: { layout: 'centered', controls: { disable: true } },
} satisfies Meta<typeof ToastViewport>

export default meta

const titles = ['Changes saved', 'Your changes were saved and are ready for your team to review']
const descriptions = [
  undefined,
  'Your team can review them now.',
  'Your changes are available to everyone with access to this project. You can return to the draft and make more edits at any time.',
]
const tones = ['neutral', 'info', 'success'] as const

function pick<T>(options: readonly T[]): T {
  return options[Math.floor(Math.random() * options.length)]
}

function Examples() {
  const ids = useRef<ReturnType<typeof showToast>[]>([])

  useEffect(() => {
    const demoIds = ids.current
    return () => demoIds.forEach(dismissToast)
  }, [])

  function notify(layout: ToastOptions['layout']) {
    const options: ToastOptions = {
      layout,
      title: pick(titles),
      description: pick(descriptions),
      tone: pick(tones),
      action: Math.random() < 0.5 ? { label: 'Got it', onClick: () => {} } : undefined,
    }
    ids.current.push(showToast(options))
  }

  return (
    <>
      <div style={{ display: 'grid', justifyItems: 'start', gap: 'var(--blank-spacing-8)' }}>
        <Button size="s" variant="secondary" label="Show a toast" onClick={() => notify('vertical')} />
        <Button size="s" variant="secondary" label="Show an inline toast" onClick={() => notify('hug')} />
      </div>
      <ToastViewport />
    </>
  )
}

export const Variants: StoryObj<typeof meta> = {
  name: 'Toast',
  render: () => <Examples />,
}
