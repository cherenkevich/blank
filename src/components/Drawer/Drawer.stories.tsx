import { useId, useRef, useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { Button } from '../Button/Button'
import { ButtonGroup } from '../ButtonGroup/ButtonGroup'
import { Checkbox } from '../Checkbox/Checkbox'
import { Field } from '../Field/Field'
import { Icon } from '../Icon/Icon'
import { Input } from '../Input/Input'
import { ListItem } from '../ListItem/ListItem'
import { PageHeader } from '../PageHeader/PageHeader'
import { Segments, type Segment } from '../Segments/Segments'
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

function CityPicker({ localized = false }: { localized?: boolean }) {
  const formId = useId()
  const form = useRef<HTMLFormElement>(null)
  const [saved, setSaved] = useState<FormDataEntryValue[]>(['Prague'])
  const header = localized
    ? { title: 'Избранные города', description: 'Выберите города, которые хотите сохранить.' }
    : { title: 'Favorite cities', description: 'Choose which cities to save.' }

  return (
    <Drawer
      triggerLabel={localized ? header.title : 'Long list'}
      {...header}
      header={<PageHeader as="h2" size="s" {...header} />}
      formProtection={{
        confirmation: localized ? {
          title: 'Закрыть без сохранения?',
          backLabel: 'Вернуться',
          discardLabel: 'Не сохранять',
        } : undefined,
        isDirty: () => {
          if (!form.current) return false
          const cities = new FormData(form.current).getAll('city')
          return cities.length !== saved.length || cities.some((city, index) => city !== saved[index])
        },
      }}
      footer={(_, requestClose) => (
        <ButtonGroup rows={[[
          { label: localized ? 'Отмена' : 'Cancel', variant: 'secondary', onClick: requestClose },
          { label: localized ? 'Применить' : 'Apply', type: 'submit', form: formId },
        ]]} />
      )}
    >
      {close => (
        <form id={formId} ref={form} onSubmit={event => {
          event.preventDefault()
          setSaved(new FormData(event.currentTarget).getAll('city'))
          close()
        }}>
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
      )}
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
        header={<PageHeader as="h2" size="s" title="Changes saved" description="Your preferences are up to date." />}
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
        header={<PageHeader as="h2" size="s" title="Delivery details" description="Your shipment is on its way." />}
        footer={close => <ButtonGroup primary={{ label: 'Done', onClick: close }} />}
      >
        <ListItem primary="Estimated arrival" secondary="Thursday, 26 November" separator />
        <ListItem primary="Delivery method" secondary="Standard delivery" />
      </Drawer>
      <CityPicker />
      <CityPicker localized />
      <ProfileEditor />
      <Drawer
        triggerLabel="Nested drawer"
        title="Order details"
        header={<PageHeader as="h2" size="s" title="Order details" />}
      >
        <div style={{ padding: '0 var(--blank-spacing-24) var(--blank-spacing-24)' }}>
          <Drawer
            nested
            triggerLabel="View delivery address"
            title="Delivery address"
            header={(_, requestClose) => (
              <PageHeader
                as="h2"
                size="s"
                title="Delivery address"
                toolbarStart={
                  <Button
                    aria-label="Back to order details"
                    variant="secondary"
                    icon={<Icon name="arrow-left" variant="stroke" />}
                    onClick={requestClose}
                    data-vaul-no-drag
                  />
                }
              />
            )}
          >
            <ListItem primary="Alex Morgan" secondary="12 Křižíkova, Prague" />
          </Drawer>
        </div>
      </Drawer>
    </div>
  ),
}

function ProfilePreference({ label, name, defaultValue, items }: {
  label: string
  name: string
  defaultValue: string
  items: readonly Segment[]
}) {
  const [value, setValue] = useState(defaultValue)

  return (
    <div data-vaul-no-drag>
      <Segments label={label} layout="fill" items={items} value={value} onValueChange={setValue} />
      <input type="hidden" name={name} value={value} />
    </div>
  )
}

function ProfileEditor() {
  const form = useRef<HTMLFormElement>(null)
  const [saved, setSaved] = useState({
    name: 'Alex Morgan',
    bio: 'Designer and record collector.',
    website: 'https://example.com',
    email: 'alex@example.com',
    grouping: 'artist',
    display: 'details',
    notifications: 'on',
  })
  const header = {
    title: 'Edit profile',
    description: 'Update your profile and how your record collection is displayed.',
  }

  return (
    <Drawer
      triggerLabel={header.title}
      {...header}
      header={<PageHeader as="h2" size="s" {...header} />}
      formProtection={{
        isDirty: () => {
          if (!form.current) return false
          const draft = new FormData(form.current)
          return Object.entries(saved).some(([field, value]) => draft.get(field) !== value)
        },
      }}
    >
      {(close, requestClose) => (
        <form ref={form} onSubmit={event => {
          event.preventDefault()
          const data = new FormData(event.currentTarget)
          setSaved({
            name: String(data.get('name')),
            bio: String(data.get('bio')),
            website: String(data.get('website')),
            email: String(data.get('email')),
            grouping: String(data.get('grouping')),
            display: String(data.get('display')),
            notifications: String(data.get('notifications')),
          })
          close()
        }}>
          <div style={{
            display: 'grid',
            gap: 'var(--blank-spacing-16)',
            paddingInline: 'var(--blank-spacing-24)',
          }}>
            <Field label="Name" required>
              {props => <Input {...props} name="name" autoComplete="name" defaultValue={saved.name} />}
            </Field>
            <Field label="Bio">
              {props => <Input {...props} name="bio" as="textarea" rows={2} defaultValue={saved.bio} />}
            </Field>
            <Field label="Website">
              {props => <Input {...props} name="website" type="url" autoComplete="url" defaultValue={saved.website} />}
            </Field>
            <Field label="Email" required>
              {props => <Input {...props} name="email" type="email" autoComplete="email" defaultValue={saved.email} />}
            </Field>
            <ProfilePreference
              label="Group records"
              name="grouping"
              defaultValue={saved.grouping}
              items={[
                { value: 'artist', label: 'Group by artist' },
                { value: 'none', label: 'Don’t group' },
              ]}
            />
            <ProfilePreference
              label="Record display"
              name="display"
              defaultValue={saved.display}
              items={[
                { value: 'details', label: 'Cover & details' },
                { value: 'cover', label: 'Just cover' },
              ]}
            />
            <ProfilePreference
              label="Email notifications"
              name="notifications"
              defaultValue={saved.notifications}
              items={[
                { value: 'on', label: 'Notifications on' },
                { value: 'off', label: 'Notifications off' },
              ]}
            />
          </div>
          <div
            style={{ paddingBlockEnd: 'max(0px, env(safe-area-inset-bottom) - var(--blank-spacing-24))' }}
            data-vaul-no-drag
          >
            <ButtonGroup
              primary={{ label: 'Save changes', type: 'submit' }}
              secondary={{ label: 'Cancel', onClick: requestClose }}
            />
          </div>
        </form>
      )}
    </Drawer>
  )
}
