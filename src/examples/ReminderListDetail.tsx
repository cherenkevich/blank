import { useId, useState } from 'react'
import { Button } from '../components/Button/Button'
import { Checkbox } from '../components/Checkbox/Checkbox'
import { FeaturedIcon } from '../components/FeaturedIcon/FeaturedIcon'
import type { FeaturedIconProps } from '../components/FeaturedIcon/FeaturedIcon'
import { Icon } from '../components/Icon/Icon'
import { ListItem } from '../components/ListItem/ListItem'
import { ScrollPageHeader } from '../components/PageHeader/ScrollPageHeader'
import { SectionHeader } from '../components/SectionHeader/SectionHeader'
import { Separator } from '../components/Separator/Separator'
import { hasReminders, reminderKey, reminderSections } from './reminderLists'
import type { ReminderListId } from './reminderLists'

type Reminder = (typeof reminderSections)[ReminderListId][number]['reminders'][number]
type ReminderSection = (typeof reminderSections)[ReminderListId][number]

type TagLinks = {
  tagHref: string
  onTagClick: (tag: string) => void
}

export function ReminderRow({ reminder, checked, onChange, source, currentTag, tagHref, onTagClick }: {
  reminder: Reminder
  source?: string
  currentTag?: string
  checked: boolean
  onChange: (checked: boolean) => void
} & TagLinks) {
  const id = useId()
  const tags = reminder.tags?.split(' ')

  return (
    <div role="listitem">
      <ListItem
        primary={reminder.title}
        secondary={tags ? (
          <>
            {reminder.note && <>{reminder.note}<br /></>}
            {source && <>{source}{' '}</>}
            {tags.map((tag, index) => (
              <span key={tag}>
                {index > 0 && ' '}
                {tag === currentTag ? tag : (
                  <a className="blank-reminders-detail__tag" href={tagHref} onClick={event => {
                    event.preventDefault()
                    onTagClick(tag)
                  }}>
                    {tag}
                  </a>
                )}
              </span>
            ))}
          </>
        ) : reminder.note}
        layout="regular"
        lead={<Checkbox id={id} aria-label={reminder.title} checked={checked} onChange={event => onChange(event.target.checked)} />}
        trail={reminder.flagged && (
          <span className="blank-reminders-detail__flag" role="img" aria-label="Flagged">
            <Icon name="flag-1" variant="fill" />
          </span>
        )}
        action={{ controlId: id }}
      />
    </div>
  )
}

function ReminderGroup({ listId, section, checked, onChange, separator, ...tagLinks }: {
  listId: ReminderListId
  section: ReminderSection
  separator: boolean
  checked: ReadonlySet<string>
  onChange: (key: string, checked: boolean) => void
} & TagLinks) {
  const id = useId()
  const [expanded, setExpanded] = useState(true)

  return (
    <section className="blank-reminders-detail__section" aria-labelledby={`${id}-heading`}>
      <SectionHeader
        id={`${id}-heading`}
        hasSeparator={false}
        action={
          <Icon
            className="blank-reminders__disclosure-trigger"
            name="chevron-down-medium"
            variant="stroke"
            aria-label={section.title}
            aria-expanded={expanded}
            aria-controls={id}
            onClick={() => setExpanded(value => !value)}
          />
        }
      >
        {section.title}
      </SectionHeader>
      <div
        id={id}
        role="list"
        aria-labelledby={`${id}-heading`}
        hidden={!expanded}
        inert={!expanded}
        className="blank-reminders__disclosure-panel"
      >
        {section.reminders.map(reminder => {
          const key = reminderKey(listId, section.title, reminder.title)
          return <ReminderRow key={key} reminder={reminder} checked={checked.has(key)} onChange={value => onChange(key, value)} {...tagLinks} />
        })}
      </div>
      {separator && <Separator variant="no-bleed" position="bottom" />}
    </section>
  )
}

export function ReminderListDetail({ id, color, title, shared, checked, onCheck, onBack, onToolbarAction, ...tagLinks }: {
  id: FeaturedIconProps['name']
  color: FeaturedIconProps['color']
  title: string
  shared?: boolean
  checked: ReadonlySet<string>
  onCheck: (key: string, checked: boolean) => void
  onBack: () => void
  onToolbarAction: (action: 'More options' | 'Search') => void
} & TagLinks) {
  const back = <Button variant="secondary" aria-label="Back to My Lists" onClick={onBack}
    icon={<Icon name="arrow-left" variant="stroke" />} />
  const listActions = (
    <>
      <Button variant="secondary" aria-label="More options" onClick={() => onToolbarAction('More options')}
        icon={<Icon name="dot-grid-1x3-horizontal" variant="stroke" />} />
      <Button variant="secondary" aria-label="Search" onClick={() => onToolbarAction('Search')}
        icon={<Icon name="magnifying-glass" variant="stroke" />} />
    </>
  )

  return (
    <>
      <ScrollPageHeader
        expanded={{
          title,
          toolbarStart: back,
          toolbarEnd: (
            <>
              {shared && (
                <Button variant="secondary" aria-label="People" aria-disabled="true" tabIndex={-1}
                  icon={<Icon name="user-duo" variant="stroke" />} />
              )}
              <Button variant="secondary" aria-label="Share" aria-disabled="true" tabIndex={-1}
                icon={<Icon name="share-os" variant="stroke" />} />
              {listActions}
            </>
          ),
        }}
        compact={{
          toolbarStart: <Icon name="arrow-left" variant="stroke" aria-label="Back to My Lists" onClick={onBack} />,
          toolbarEnd: (
            <>
              <Icon name="dot-grid-1x3-horizontal" variant="stroke" aria-label="More options" onClick={() => onToolbarAction('More options')} />
              <Icon name="magnifying-glass" variant="stroke" aria-label="Search" onClick={() => onToolbarAction('Search')} />
            </>
          ),
        }}
      />
      {hasReminders(id) ? reminderSections[id].map((section, index, sections) => (
        <ReminderGroup
          key={section.title}
          listId={id}
          section={section}
          separator={index < sections.length - 1}
          checked={checked}
          onChange={onCheck}
          {...tagLinks}
        />
      )) : (
        <div className="blank-reminders-detail__empty">
          <FeaturedIcon name={id} color={color} size={80} />
          <p>All Reminders Completed</p>
        </div>
      )}
    </>
  )
}
