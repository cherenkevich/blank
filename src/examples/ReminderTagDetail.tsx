import { useLayoutEffect, useRef } from 'react'
import { Button } from '../components/Button/Button'
import { Icon } from '../components/Icon/Icon'
import { PageHeader } from '../components/PageHeader/PageHeader'
import { Tabs } from '../components/Tabs/Tabs'
import { ReminderRow } from './ReminderListDetail'
import { hasReminders, reminderKey, reminderSections, reminderTags } from './reminderLists'
import type { ReminderTag } from './reminderLists'

export function ReminderTagDetail({ tag, lists, checked, onCheck, onTagClick, onBack, onToolbarAction, tagHref }: {
  tag: ReminderTag
  lists: readonly { name: string; title: string }[]
  checked: ReadonlySet<string>
  onCheck: (key: string, checked: boolean) => void
  onTagClick: (tag: string) => void
  onBack: () => void
  onToolbarAction: (action: 'More options' | 'Search') => void
  tagHref: string
}) {
  const tabs = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    const scroller = tabs.current?.querySelector('.blank-tabs__scroller')
    const activeTab = scroller?.querySelector('[role="tab"][aria-selected="true"]')
    if (!scroller || !activeTab) return

    const viewport = scroller.getBoundingClientRect()
    const tab = activeTab.getBoundingClientRect()
    if (tab.left >= viewport.left && tab.right <= viewport.right) return

    scroller.scrollBy({ left: tab.left + tab.width / 2 - (viewport.left + viewport.width / 2), behavior: 'instant' })
  }, [])

  const tagged = lists.flatMap(({ name, title }) => {
    if (!hasReminders(name)) return []

    return reminderSections[name].flatMap(section => section.reminders.flatMap(reminder => reminder.tags ? [{
      key: reminderKey(name, section.title, reminder.title),
      reminder,
      source: title,
    }] : []))
  })

  return (
    <>
      <PageHeader
        title={tag}
        toolbarStart={
          <Button variant="secondary" aria-label="Back" onClick={onBack}
            icon={<Icon name="arrow-left" variant="stroke" />} />
        }
        toolbarEnd={
          <>
            <Button variant="secondary" aria-label="More options" onClick={() => onToolbarAction('More options')}
              icon={<Icon name="dot-grid-1x3-horizontal" variant="stroke" />} />
            <Button variant="secondary" aria-label="Search" onClick={() => onToolbarAction('Search')}
              icon={<Icon name="magnifying-glass" variant="stroke" />} />
          </>
        }
      />
      <div ref={tabs}>
        <Tabs
          label="Tags"
          value={tag}
          onValueChange={value => { if (typeof value === 'string') onTagClick(value) }}
          items={reminderTags.map(value => ({
            value,
            label: value,
            content: (
              <div className="blank-reminders-tag__results" role="list" aria-label={value}>
                {tagged.filter(({ reminder }) => value === 'All Tags' || reminder.tags?.split(' ').includes(value))
                  .map(({ key, reminder, source }) => (
                    <ReminderRow key={key} reminder={reminder} source={source} currentTag={value} checked={checked.has(key)}
                      onChange={value => onCheck(key, value)} tagHref={tagHref} onTagClick={onTagClick} />
                  ))}
              </div>
            ),
          }))}
        />
      </div>
    </>
  )
}
