import type { CSSProperties } from 'react'
import { Badge } from '../../components/Badge/Badge'
import { Button } from '../../components/Button/Button'
import type { ButtonVariant } from '../../components/Button/Button'
import { Checkbox } from '../../components/Checkbox/Checkbox'
import { Date } from '../../components/Date/Date'
import { GhostButton } from '../../components/GhostButton/GhostButton'
import { Icon } from '../../components/Icon/Icon'
import { Input } from '../../components/Input/Input'
import { Island } from '../../components/Island/Island'
import { ListItem } from '../../components/ListItem/ListItem'
import { Menu } from '../../components/Menu/Menu'
import { Segments } from '../../components/Segments/Segments'
import { Select } from '../../components/Select/Select'
import { Slider } from '../../components/Slider/Slider'
import { Tabs } from '../../components/Tabs/Tabs'
import { Toast } from '../../components/Toast/Toast'
import { Toggle } from '../../components/Toggle/Toggle'

const buttons = [
  ['primary', 'Primary'],
  ['secondary', 'Secondary'],
  ['tertiary', 'Tertiary'],
  ['floating', 'Floating'],
  ['warning', 'Warning'],
  ['danger', 'Danger'],
] as const satisfies readonly (readonly [ButtonVariant, string])[]

export function ThemePreview({ darkStyles }: { darkStyles?: CSSProperties }) {
  const floatingContentStyles = { ...darkStyles, '--blank-color-layer-floating': 'inherit' } as CSSProperties
  const emailIcon = <Icon name="email-1" variant="stroke" />

  return (
    <section className="themes-preview" aria-label="Component previews" tabIndex={0}>
      {buttons.map(([variant, label]) => (
        <Button key={variant} variant={variant} label={label} size="s" />
      ))}
      <Button label="Disabled" size="s" disabled />

      <Badge kind="compact-label" value="3" size="s" tone="attention" />
      <span className="themes-preview-brand"><Badge label="Pro" tone="filled" size="s" /></span>
      <Badge label="Draft" tone="filled" size="s" />
      <Badge label="Ready" tone="colored" color="green" size="s" />
      <Badge label="Beta" size="s" />
      <Badge label="VIP" tone="always-inverted" size="s" />
      <Badge label="Live" tone="inverted" size="s" />

      <Date month="Nov" day={22} />
      <div className="themes-preview-field themes-preview-input">
        <Input size="s" type="email" aria-label="Empty email" placeholder="Email" leadingIcon={emailIcon} />
      </div>
      <div className="themes-preview-field themes-preview-input">
        <Input size="s" type="email" aria-label="Valid email" defaultValue="a@b.co" leadingIcon={emailIcon} />
      </div>
      <div className="themes-preview-field themes-preview-input">
        <Input size="s" type="email" aria-label="Missing email" placeholder="Required" leadingIcon={emailIcon} invalid />
      </div>
      <div className="themes-preview-field themes-preview-input">
        <Input size="s" type="email" aria-label="Invalid email" defaultValue="blank" leadingIcon={emailIcon} invalid />
      </div>

      <div className="themes-preview-field themes-preview-input">
        <Input size="s" type="email" aria-label="Disabled email" placeholder="Disabled" leadingIcon={emailIcon} disabled />
      </div>

      <GhostButton label="Details" size="s" />
      <div className="themes-preview-field">
        <Island>
          <ListItem edgeToEdge lead={<Icon name="circle-person" variant="stroke" />} primary="Profile" secondary="Basic" hasChevron />
        </Island>
      </div>
      <Menu className="themes-preview-menu" style={floatingContentStyles} aria-label="Preview menu" role="group">
        <Button className="blank-menu__action" label="Copy" variant="tertiary" />
        <Button className="blank-menu__action" label="Share" variant="tertiary" />
      </Menu>
      <div>
        <Segments label="Preview segments" size="s" items={[
          { value: 'day', label: 'Day' },
          { value: 'week', label: 'Week' },
        ]} />
      </div>
      <Select size="s" aria-label="Preview select" defaultValue="small">
        <option value="small">Small</option>
        <option value="large">Large</option>
      </Select>
      <div className="themes-preview-field">
        <Slider label="Level" size="s" defaultValue={60} />
      </div>
      <div className="themes-preview-field">
        <Slider label="Limit" size="s" defaultValue={80} invalid />
      </div>
      <Tabs label="Preview tabs" size="s" defaultValue="all" items={[
        { value: 'all', label: 'All', content: null },
        { value: 'saved', label: 'Saved', content: null },
      ]} />
      <div data-theme="dark" style={floatingContentStyles}>
        <Toast title="Saved" layout="hug" tone="success" />
      </div>
      <Checkbox aria-label="Unchecked preview checkbox" />
      <Checkbox aria-label="Checked preview checkbox" defaultChecked />
      <Checkbox aria-label="Invalid checked preview checkbox" defaultChecked invalid />
      <Checkbox aria-label="Invalid unchecked preview checkbox" invalid />
      <Checkbox aria-label="Disabled checked preview checkbox" defaultChecked disabled />
      <Toggle aria-label="Preview toggle" size="m" defaultChecked />
      <Toggle aria-label="Disabled preview toggle" size="m" disabled />
    </section>
  )
}
