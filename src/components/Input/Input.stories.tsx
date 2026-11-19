import { useState } from 'react'
import { Combobox } from '@base-ui/react/combobox'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { Badge } from '../Badge/Badge'
import { Flag } from '../Flag/Flag'
import { Icon } from '../Icon/Icon'
import { Menu, MenuItem } from '../Menu/Menu'
import { Input } from './Input'
import type { InputProps } from './Input'
import './Input.stories.css'

const meta = {
  title: 'Blank/Components/Input',
  component: Input,
  parameters: { layout: 'padded', controls: { disable: true } },
} satisfies Meta<typeof Input>

export default meta
type Story = StoryObj<typeof meta>

function TagInput() {
  const [tags, setTags] = useState(['Design', 'Product'])
  const [draft, setDraft] = useState('')

  return (
    <Input
      aria-label="Add a tag"
      placeholder="Add a tag"
      value={draft}
      onChange={event => setDraft(event.currentTarget.value)}
      onKeyDown={event => {
        if (event.nativeEvent.isComposing) return
        const text = event.currentTarget.value
        if (event.key === 'Backspace' && !text && tags.length && !event.repeat
            && !event.altKey && !event.ctrlKey && !event.metaKey) {
          event.preventDefault()
          setTags(current => current.slice(0, -1))
          return
        }
        if (event.key !== 'Enter' || event.nativeEvent.keyCode === 229) return
        const value = text.trim()
        if (!value) return
        event.preventDefault()
        setTags(current => current.includes(value) ? current : [...current, value])
        setDraft('')
      }}
      tags={tags.length ? tags.map(value => (
        <Badge
          key={value}
          size="s"
          tone="inverted"
          label={value}
          dismiss={{
            label: `Remove ${value}`,
            onDismiss: () => setTags(current => current.filter(tag => tag !== value)),
          }}
        />
      )) : undefined}
    />
  )
}

function InvalidInput(props: InputProps) {
  const [invalid, setInvalid] = useState(true)

  return <Input {...props} invalid={invalid} onChange={() => setInvalid(false)} />
}

const sampleFields = [
  { label: 'Flight number', value: 'KL 1352', prefix: '#' },
  { label: 'Altitude', value: '1800', suffix: 'm', inputMode: 'numeric' },
  { label: 'Profile handle', value: 'northstudio', prefix: '@' },
  { label: 'Volume', value: '750', suffix: 'ml', inputMode: 'decimal' },
  { label: 'Support email', value: 'hello@example.com', type: 'email', trailingIcon: <Icon name="email-2" variant="stroke" /> },
  { label: 'Article title', value: 'A weekend in Lisbon' },
  { label: 'Upload limit', value: '25', suffix: 'MB', inputMode: 'numeric' },
  { label: 'Reference code', value: 'AB-2704', leadingIcon: <Icon name="tag" variant="stroke" /> },
  { label: 'Exchange rate', value: '1.08', prefix: '≈', suffix: 'USD', inputMode: 'decimal' },
  { label: 'Team search', value: 'Design', type: 'search', leadingIcon: <Icon name="magnifying-glass" variant="stroke" /> },
  { label: 'Package width', value: '32', suffix: 'cm', inputMode: 'decimal' },
  { label: 'Domain', value: 'example.org', prefix: 'https://' },
  { label: 'Discount', value: '15', suffix: '%', inputMode: 'numeric' },
] satisfies Array<{ label: string; value: string } & Partial<InputProps>>

const sizes = ['s', 'm', 'l'] as const

function GeneratedExamples() {
  return [false, true].flatMap((filled, valueIndex) =>
    sizes.flatMap((_, round) =>
      sampleFields.map(({ label, value, ...props }, index) => {
        const size = sizes[(round + index) % sizes.length]
        const state = (index + round + valueIndex) % 6
        const Example = state === 1 ? InvalidInput : Input
        const accessibleLabel = `${label}, ${size.toUpperCase()}, ${filled ? 'filled' : 'empty'}`

        return (
          <Example
            {...props}
            key={accessibleLabel}
            aria-label={accessibleLabel}
            placeholder={label}
            defaultValue={filled ? value : undefined}
            size={size}
            disabled={state === 0}
            loading={state === 2}
          />
        )
      }),
    ),
  )
}

const phoneCountries = [
  { code: 'cz', callingCode: '+420', name: 'Czechia' },
  { code: 'nl', callingCode: '+31', name: 'Netherlands' },
  { code: 'pt', callingCode: '+351', name: 'Portugal' },
]

function PhoneInput() {
  const [country, setCountry] = useState(phoneCountries[0])

  return (
    <Input
      aria-label="Phone number"
      type="tel"
      placeholder="Phone number"
      prefixSelect={{
        'aria-label': 'Calling code',
        leadingIcon: <Flag code={country.code} />,
        value: country.code,
        onChange: event => setCountry(phoneCountries[event.currentTarget.selectedIndex]),
        children: phoneCountries.map(({ code, callingCode, name }) => (
          <option key={code} value={code} aria-label={`${name} ${callingCode}`}>{callingCode}</option>
        )),
      }}
    />
  )
}

const cities = [
  { value: 'prague', label: 'Prague', country: 'Czechia', distance: '0 km' },
  { value: 'brno', label: 'Brno', country: 'Czechia', distance: '186 km' },
  { value: 'bratislava', label: 'Bratislava', country: 'Slovakia', distance: '290 km' },
  { value: 'vienna', label: 'Vienna', country: 'Austria', distance: '252 km' },
  { value: 'paris', label: 'Paris', country: 'France', distance: '882 km' },
  { value: 'prato', label: 'Prato', country: 'Italy', distance: '732 km' },
  { value: 'lisbon', label: 'Lisbon', country: 'Portugal', distance: '2,244 km' },
  { value: 'porto', label: 'Porto', country: 'Portugal', distance: '2,035 km' },
]

function CitySuggestions() {
  return (
    <Combobox.Root items={cities}>
      <Combobox.InputGroup className="input-demo__city">
        <Combobox.Input
          aria-label="Destination city"
          placeholder="Search cities"
          render={<Input />}
        />
      </Combobox.InputGroup>
      <Combobox.Portal>
        <Combobox.Positioner
          className="blank-menu-positioner"
          side="bottom"
          align="start"
          sideOffset={8}
          collisionPadding={8}
          collisionAvoidance={{ side: 'flip', align: 'flip', fallbackAxisSide: 'none' }}
        >
          <Combobox.Popup render={<Menu popup scrollable className="input-demo__suggestions" />}>
            <Combobox.Empty className="input-demo__suggestions-empty">No suggestions</Combobox.Empty>
            <Combobox.List>
              {(city: typeof cities[number], index) => (
                <MenuItem
                  key={city.value}
                  label={city.label}
                  secondary={city.country}
                  icon="map-pin"
                  shortcut={city.distance}
                  shortcutIcon="compass-pointer"
                  render={row => <Combobox.Item value={city} index={index} render={row} />}
                />
              )}
            </Combobox.List>
          </Combobox.Popup>
        </Combobox.Positioner>
      </Combobox.Portal>
    </Combobox.Root>
  )
}

function TextareaExamples() {
  const [invalid, setInvalid] = useState(true)

  return (
    <section className="input-demo__textarea" aria-label="Textarea examples">
      <Input as="textarea" size="s" rows={2} aria-label="Notes, S" placeholder="Notes" />
      <Input
        as="textarea"
        aria-label="Description, M"
        placeholder="Description"
        maxLength={240}
        defaultValue="A weekend in Lisbon"
        leadingIcon={<Icon name="input-form" variant="stroke" />}
      />
      <Input
        as="textarea"
        size="l"
        aria-label="Feedback, L"
        placeholder="Feedback"
        defaultValue="Add more detail."
        invalid={invalid}
        onChange={() => setInvalid(false)}
      />
    </section>
  )
}

function Examples() {
  return (
    <section className="input-demo__examples" aria-label="Input examples">
      <Input aria-label="Project name" placeholder="Project name" size="l" />
      <Input
        aria-label="Destination"
        as="select"
        defaultValue=""
        leadingIcon={<Icon name="magnifying-glass" variant="stroke" />}
      >
        <option value="" disabled>Choose a destination</option>
        <option>Amsterdam</option>
        <option>Prague</option>
        <option>Lisbon</option>
      </Input>
      <Input aria-label="Workspace" defaultValue="Studio North" disabled size="s" />
      <InvalidInput aria-label="Postal code" placeholder="Postal code" inputMode="numeric" size="m" />
      <Input aria-label="Distance" inputMode="decimal" placeholder="Distance" suffix="km" />
      <Input
        aria-label="Budget"
        inputMode="decimal"
        placeholder="Budget"
        prefix="≈"
        suffixSelect={{
          'aria-label': 'Currency',
          children: <><option>USD</option><option>EUR</option><option>CZK</option></>,
        }}
      />
      <Input aria-label="Website" type="url" prefix="https://" placeholder="example.com" size="s" />
      <PhoneInput />
      <Input aria-label="Password" type="password" placeholder="Password" size="l" />
      <Input
        aria-label="Search"
        type="search"
        placeholder="Search"
        defaultValue="Amsterdam"
        leadingIcon={<Icon name="magnifying-glass" variant="stroke" />}
        clearAction={{ label: 'Clear search' }}
      />
      <Input
        aria-label="Email address"
        type="email"
        name="email"
        autoComplete="email"
        placeholder="Email address"
        clearAction={{ label: 'Clear email address' }}
        trailingIcon={<Icon name="email-2" variant="stroke" />}
      />
      <InvalidInput
        aria-label="Discount code"
        defaultValue="SUMMER24"
        size="s"
        leadingIcon={<Icon name="tag" variant="stroke" />}
      />
      <Input aria-label="Temperature" inputMode="decimal" defaultValue="21" suffix="°C" size="s" />
      <Input aria-label="Checking availability" placeholder="Checking availability…" loading />
      <TagInput />
      <Input aria-label="Invoice number" prefix="#" defaultValue="1048" disabled size="l" />
      <Input aria-label="Display name" placeholder="Display name" size="s" />
      <Input aria-label="Username" prefix="@" defaultValue="alex" size="m" />
      <InvalidInput aria-label="Delivery address" placeholder="Delivery address" size="l" />
      <Input aria-label="Weight" inputMode="decimal" placeholder="Weight" suffix="kg" disabled />
      <Input aria-label="Order reference" placeholder="Order reference" size="l" />
      <Input aria-label="Duration" inputMode="numeric" placeholder="Duration" suffix="min" size="s" />
      <GeneratedExamples />
    </section>
  )
}

export const Variants: Story = {
  name: 'Input',
  render: () => (
    <>
      <CitySuggestions />
      <TextareaExamples />
      <Examples />
    </>
  ),
}
