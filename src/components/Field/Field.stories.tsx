import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { Icon } from '../Icon/Icon'
import { Button } from '../Button/Button'
import { Checkbox } from '../Checkbox/Checkbox'
import { Radio } from '../Radio/Radio'
import { Input } from '../Input/Input'
import { Field, FieldRow } from './Field'
import './Field.stories.css'

const meta = {
  title: 'Blank/Components/Field',
  component: Field,
  parameters: { layout: 'padded', controls: { disable: true } },
} satisfies Meta<typeof Field>
export default meta
type Story = StoryObj<typeof meta>

function Examples() {
  const [error, setError] = useState<string>()
  return (
    <div style={{ display: 'grid', gap: 'var(--blank-spacing-32)' }}>
      <Field label="Label" hint="Description">
        {props => <Input {...props} placeholder="Placeholder" leadingIcon={<Icon name="email-2" variant="stroke" />} />}
      </Field>
      <Field label="Email" required hint="We’ll use this to contact you." error={error}>
        {props => <Input {...props} name="email" type="email" autoComplete="email" placeholder="you@example.com"
          onBlur={event => setError(event.currentTarget.validity.valid ? undefined : 'Enter a valid email address.')}
          onChange={event => { if (event.currentTarget.validity.valid) setError(undefined) }} />}
      </Field>
      <Field label="Email" required error="Enter a valid email address.">
        {props => <Input {...props} type="email" defaultValue="hello@" />}
      </Field>
      <Field label="Tell us a little about yourself, your interests, and the things you enjoy doing in your free time" hint="Share a few words about your interests, hobbies, or the things you enjoy doing in your free time." hintIcon={<Icon name="circle-info" variant="stroke" />}>
        {props => <Input {...props} as="textarea" placeholder="Write something…" maxLength={300} />}
      </Field>
      <FieldRow>
        <Field label="City">{props => <Input {...props} autoComplete="address-level2" placeholder="Prague" />}</Field>
        <Field label="Postal code">{props => <Input {...props} autoComplete="postal-code" placeholder="110 00" />}</Field>
      </FieldRow>
      <FieldRow columns={[2, 1]}>
        <Field label="Street">{props => <Input {...props} autoComplete="address-line1" placeholder="Street name" />}</Field>
        <Field label="Number">{props => <Input {...props} placeholder="12" />}</Field>
      </FieldRow>
      <Field label="Country" hint="Choose your country of residence." hintIcon={<Icon name="circle-info" variant="stroke" />}>
        {props => <Input {...props} as="select" autoComplete="country-name"><option>Czechia</option><option>France</option></Input>}
      </Field>
      <Field hint="A control can have its own accessible name.">
        {props => <Input {...props} aria-label="Search" placeholder="Search" />}
      </Field>
      <Field label="Updates" hint="You can unsubscribe at any time.">
        {props => <Checkbox {...props} name="updates" label="Send me product updates, helpful tips, and occasional news about new features and improvements" />}
      </Field>
      <Field hint="Choose as many topics as you like.">
        {({ id, ...props }) => (
          <fieldset className="blank-field-demo__group" id={id} aria-describedby={props['aria-describedby']}>
            <legend className="blank-field__label">Interests</legend>
            <div className="blank-field-demo__options">
              <Checkbox {...props} name="interests" value="design" label="Design, illustration, and the small details that make everyday products more enjoyable to use" defaultChecked />
              <Checkbox {...props} name="interests" value="technology" label="Technology, useful new tools, and practical ideas for making creative work easier" />
              <Checkbox {...props} name="interests" value="travel" label="Travel" />
            </div>
          </fieldset>
        )}
      </Field>
      <Field label="Delivery" hint="Standard delivery is available for this address.">
        {props => <Radio {...props} name={`${props.id}-delivery`} value="standard" label="Standard delivery" defaultChecked />}
      </Field>
      <Field hint="Choose how often you’d like to hear from us.">
        {({ id, ...props }) => (
          <fieldset className="blank-field-demo__group" id={id} aria-describedby={props['aria-describedby']}>
            <legend className="blank-field__label">Email frequency</legend>
            <div className="blank-field-demo__options">
              <Radio {...props} name={`${id}-frequency`} value="weekly" label="Weekly" defaultChecked />
              <Radio {...props} name={`${id}-frequency`} value="monthly" label="Monthly" />
              <Radio {...props} name={`${id}-frequency`} value="important" label="Only important updates" />
            </div>
          </fieldset>
        )}
      </Field>
      <Button label="Continue" size="l" fullWidth />
    </div>
  )
}

export const Variants: Story = { name: 'Field', args: { children: () => null }, render: () => <Examples /> }
