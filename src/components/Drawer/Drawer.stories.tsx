import { useId, useRef, useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { Button } from '../Button/Button'
import { ButtonStack } from '../ButtonStack/ButtonStack'
import { Checkbox } from '../Checkbox/Checkbox'
import { ListItem } from '../ListItem/ListItem'
import { PageHeader } from '../PageHeader/PageHeader'
import { Drawer } from './Drawer'

const meta = {
  title: 'Blank/Components/Drawer',
  parameters: { layout: 'padded', controls: { disable: true } },
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

const cities = [
  'Amsterdam', 'Athens', 'Barcelona', 'Berlin', 'Copenhagen', 'Dublin',
  'Helsinki', 'Lisbon', 'London', 'Madrid', 'Oslo', 'Paris', 'Prague',
  'Rome', 'Stockholm', 'Vienna', 'Warsaw', 'Zürich',
]

function CityPicker() {
  const formId = useId()
  const form = useRef<HTMLFormElement>(null)
  const [saved, setSaved] = useState<FormDataEntryValue[]>(['Prague'])
  const header = { title: 'Favorite cities', description: 'Choose which cities to save.' }

  return (
    <Drawer
      triggerLabel="Long list"
      {...header}
      header={<PageHeader as="h2" {...header} />}
      footer={close => (
        <ButtonStack rows={[[
          { label: 'Cancel', variant: 'secondary', onClick: close },
          {
            label: 'Apply',
            onClick: () => {
              if (form.current) setSaved(new FormData(form.current).getAll('city'))
              close()
            },
          },
        ]]} />
      )}
    >
      <form ref={form}>
        {cities.map((city, index) => {
          const id = `${formId}-${index}`
          return (
            <ListItem
              key={city}
              primary={city}
              action={{ controlId: id }}
              separator={index < cities.length - 1}
              trail={<Checkbox id={id} aria-label={city} name="city" value={city} defaultChecked={saved.includes(city)} />}
            />
          )
        })}
      </form>
    </Drawer>
  )
}

export const Variants: Story = {
  name: 'Drawer',
  render: () => (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--blank-spacing-12)' }}>
      <Drawer
        triggerLabel="Message"
        title="Changes saved"
        description="Your preferences are up to date."
        header={<PageHeader as="h2" title="Changes saved" description="Your preferences are up to date." />}
        footer={close => (
          <div style={{ padding: '0 var(--blank-spacing-24) var(--blank-spacing-24)' }}>
            <Button label="OK" fullWidth onClick={close} />
          </div>
        )}
      >
        {null}
      </Drawer>
      <Drawer
        triggerLabel="Short list"
        title="Delivery details"
        header={<PageHeader as="h2" title="Delivery details" description="Your shipment is on its way." />}
        footer={close => <ButtonStack primary={{ label: 'Done', onClick: close }} />}
      >
        <ListItem primary="Estimated arrival" secondary="Thursday, 26 November" separator />
        <ListItem primary="Delivery method" secondary="Standard delivery" />
      </Drawer>
      <CityPicker />
    </div>
  ),
}
