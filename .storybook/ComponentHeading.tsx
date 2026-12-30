import type { ReactElement, ReactNode } from 'react'
import { Button } from '../src/components/Button/Button'
import { Icon } from '../src/components/Icon/Icon'
import { ScrollHeading } from '../src/components/Heading/ScrollHeading'
import { ThemeButton } from './ThemeButton'

const componentInfo: Record<string, { description: string; badge?: string }> = {
  Avatar: { description: 'Identify a person with a photo or initials. Add a status dot when availability matters.' },
  Avatars: { description: 'Show who belongs to a group in a compact stack. Use the overflow count when more people are involved.' },
  Badge: { description: 'Label an item, show a count, or signal a status. A label can include a count or a dot of its own.', badge: 'Status' },
  Bookmark: { description: 'Let people save an item for later and see whether it is already saved.' },
  Button: { description: 'Trigger an action with a text label or an icon. Choose its emphasis to reflect its place in the flow.' },
  Checkbox: { description: 'Let people make independent choices. Use the mixed state when only some items in a group are selected.', badge: 'Form' },
  Counter: { description: 'Show a number in a label or compact pill. Use it for quantities such as unread items or results.' },
  Date: { description: 'Show the month and day in a compact tile. Use it at the start of an event or schedule row.' },
  Drawer: { description: 'Open a short bottom sheet or scroll through a longer one with actions at the bottom.' },
  'Featured Icon': { description: 'Place an icon on a circular surface. Use color to distinguish categories or highlight a meaningful symbol.' },
  Flag: { description: 'Identify a country or region with a flag. Pair it with a name when the flag alone may be ambiguous.' },
  Field: { description: 'Pair any form control with a label, required marker, and supporting text or validation error.', badge: 'Form' },
  'Ghost Button': { description: 'Offer a lightweight action near text or inside a compact row. An icon or chevron can clarify what happens next.' },
  Icon: { description: 'Browse the Blank icon catalog in stroke and fill. Use the search and categories to find a symbol.' },
  Image: { description: 'Show logos and thumbnails in list rows or use a standalone image that fills its container.', badge: 'Media' },
  Input: { description: 'Collect text, selections, or tags in a form. Add help or validation feedback where people enter a value.', badge: 'Form' },
  'List Item': { description: 'Present a record or setting in a row. Add supporting text, media, controls, or a separate action as needed.' },
  Markdown: {
    description: 'Format longer content with headings, paragraphs, lists, links, and code using Blank typography.',
  },
  Menu: { description: 'Group actions behind a trigger. Use a menu for choices that do not need to stay visible on the page.' },
  'Heading': { description: 'Introduce a screen with its main title and a short description. Add navigation and related actions above the title.', badge: 'Layout' },
  Payment: { description: 'Show the logo for a payment method or card network.' },
  Radii: { description: 'None keeps corners square. Auto uses a quarter of the size, rounded up to an even pixel and capped at 12 px. Full rounds the ends completely.' },
  Radio: { description: 'Let people select one option from a group. Use clear labels so the choices can be compared at a glance.', badge: 'Form' },
  'Subheading': { description: 'Introduce a section on a page. A badge can add context and a trailing action can open related options.' },
  Segments: { description: 'Switch between a small set of related views or modes. Keep the choices visible and highlight the selection.' },
  Select: { description: 'Choose one value from a compact list of options. The current selection stays visible next to its label.' },
  Separator: { description: 'Divide related rows or sections with a line. Use an inset that aligns with the surrounding content.' },
  Snackbar: { description: 'Show a short message in place, with room for details or a related action.', badge: 'Feedback' },
  Slider: { description: 'Adjust a numeric setting by dragging its surface, clicking the track, or editing the value directly.', badge: 'Form' },
  Spinner: { description: 'Show that an operation is still in progress. Match the spinner size to the surrounding content or control.' },
  Tabs: { description: 'Navigate between related views on the same screen. Each tab opens its own panel.' },
  Toast: { description: 'Show temporary feedback about an action. Include a follow-up action when there is something the user can do next.', badge: 'Feedback' },
  Tooltip: { description: 'Click a button to see a contextual message with the corresponding pointer.' },
  Toggle: { description: 'Turn a setting on or off. The switch shows the current state and applies the change immediately.', badge: 'Form' },
}

export function ComponentHeading({
  name, title, dark, onThemeChange, description, action, back,
}: { name: string; title?: string | ReactElement; description?: ReactNode; action?: ReactNode; back?: { label: string; onClick: () => void }; dark: boolean; onThemeChange: (dark: boolean) => void }) {
  const info = componentInfo[name]
  const badge = info?.badge

  function goBack() {
    const url = new URL('./', window.location.href)
    url.searchParams.set('path', '/story/welcome--welcome')
    if (dark) url.searchParams.set('globals', 'blankTheme:dark')
    const destination = window.top ?? window
    destination.location.assign(url.href)
  }

  return (
    <div className="blank-component-heading">
      <ScrollHeading
        expanded={{
          title: title ?? name,
          description: description ?? info?.description,
          badge: badge ? { label: badge } : undefined,
          toolbarStart: (
            <Button
              aria-label={back?.label ?? 'Back to Welcome'}
              variant="secondary"
              icon={<Icon name="arrow-left" variant="stroke" />}
              onClick={back?.onClick ?? goBack}
            />
          ),
          toolbarEnd: <>{action}<ThemeButton dark={dark} onChange={onThemeChange} /></>,
        }}
        compact={{
          toolbarStart: <Icon name="arrow-left" variant="stroke" aria-label={back?.label ?? 'Back to Welcome'} onClick={back?.onClick ?? goBack} />,
        }}
      />
    </div>
  )
}
