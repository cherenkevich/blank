import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { Badge } from '../Badge/Badge'
import { Icon } from '../Icon/Icon'
import { Input } from './Input'
import './Input.stories.css'

const meta = {
  title: 'Blank/Components/Input',
  component: Input,
  parameters: { layout: 'padded', controls: { disable: true } },
} satisfies Meta<typeof Input>

export default meta
type Story = StoryObj<typeof meta>

const sizes = ['l', 'm', 's'] as const
const states = [
  { label: 'Enabled' },
  { label: 'Disabled', disabled: true },
  { label: 'Invalid', invalid: true },
]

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
        const value = draft.trim()
        if (event.key !== 'Enter' || event.nativeEvent.isComposing || !value) return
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

function InvalidInput({ size }: { size: typeof sizes[number] }) {
  const [invalid, setInvalid] = useState(true)

  return (
    <Input
      aria-label={`Email address, ${size.toUpperCase()}`}
      size={size}
      placeholder="Email address"
      invalid={invalid}
      onChange={() => setInvalid(false)}
      leadingIcon={<Icon name="email-2" variant="stroke" />}
    />
  )
}

function Examples() {
  return (
    <section className="input-demo__examples" aria-label="Input examples">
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
      <Input
        aria-label="Phone number"
        type="tel"
        placeholder="Phone number"
        prefixSelect={{
          'aria-label': 'Calling code',
          children: <><option>+420</option><option>+31</option><option>+351</option></>,
        }}
      />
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
      <Input aria-label="Checking availability" placeholder="Checking availability…" loading />
      <TagInput />
    </section>
  )
}

export const Variants: Story = {
  render: () => (
    <div className="input-demo">
      <div className="input-demo__matrix">
        {states.map(({ label, disabled, invalid }) => (
          <section className="input-demo__states" key={label} aria-label={label}>
            {sizes.map(size => invalid ? <InvalidInput key={size} size={size} /> : (
              <Input
                key={size}
                aria-label={`${label}, ${size.toUpperCase()}`}
                size={size}
                placeholder="Email address"
                disabled={disabled}
                leadingIcon={<Icon name="email-2" variant="stroke" />}
              />
            ))}
          </section>
        ))}
      </div>
      <Examples />
    </div>
  ),
}
