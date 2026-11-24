import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import type { KeyboardEvent, PointerEvent } from 'react'
import { flushSync } from 'react-dom'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { Badge } from '../components/Badge/Badge'
import { Button } from '../components/Button/Button'
import { FeaturedIcon } from '../components/FeaturedIcon/FeaturedIcon'
import type { FeaturedIconProps } from '../components/FeaturedIcon/FeaturedIcon'
import { Heading } from '../components/Heading/Heading'
import { Icon } from '../components/Icon/Icon'
import { Island } from '../components/Island/Island'
import { ListItem } from '../components/ListItem/ListItem'
import { MenuItem, MenuPopup, MenuRoot, MenuTrigger } from '../components/Menu/Menu'
import { Subheading } from '../components/Subheading/Subheading'
import { ReminderListDetail } from './ReminderListDetail'
import { ReminderTagDetail } from './ReminderTagDetail'
import { reminderTags } from './reminderLists'
import type { ReminderTag } from './reminderLists'
import './Reminders.css'

const initialLists = [
  { title: 'Today', count: 0, name: 'fire-1', color: 'blue' },
  { title: 'To Learn', count: 5, name: 'book-simple', color: 'green' },
  { title: 'To Buy', count: 18, name: 'basket-1', color: 'red', shared: true },
  { title: 'Ořechovna', count: 32, name: 'pets', color: 'orange', shared: true },
  { title: 'Yet Another Shared List', count: 46, name: 'birthday-cake', color: 'orange', shared: true },
  { title: 'Yet Another Shared List', count: 0, name: 'bubble-2', color: 'yellow', shared: true },
] satisfies readonly (FeaturedIconProps & { title: string; count: number; shared?: boolean })[]

type ReminderActions = {
  onAddList: () => void
  onEditLists: () => void
  onTemplates: () => void
  onListClick: (list: string) => void
  onListToolbarAction: (action: 'More options' | 'Search') => void
  onTagClick: (tag: string) => void
}

type ReminderList = (typeof initialLists)[number]

type RemindersRoute = {
  list: ReminderList['name'] | null
  tag: ReminderTag | null
}

const overviewRoute: RemindersRoute = { list: null, tag: null }

function readRoute(): RemindersRoute {
  return window.history.state?.blankReminders ?? overviewRoute
}

function RemindersExample({ onAddList, onEditLists, onTemplates, onListClick, onListToolbarAction, onTagClick }: ReminderActions) {
  const tagsId = useId()
  const [tagsExpanded, setTagsExpanded] = useState(true)

  const [editing, setEditing] = useState(false)
  const [lists, setLists] = useState<ReminderList[]>(initialLists)
  const [route, setRoute] = useState(readRoute)
  const selected = lists.find(list => list.name === route.list)
  const selectedTag = route.tag
  const showingTag = selectedTag !== null
  const [checked, setChecked] = useState<ReadonlySet<string>>(() => new Set())
  const overviewPosition = useRef<{ name: ReminderList['name']; scrollY: number } | null>(null)
  const tagReturnScroll = useRef(0)
  const overviewTag = useRef<string | null>(null)
  const main = useRef<HTMLElement>(null)
  const cancelDrag = useRef<(() => void) | null>(null)

  const transition = useRef<ViewTransition | null>(null)
  const pendingRoute = useRef(route)

  function showRoute(next: RemindersRoute, animate = true) {
    pendingRoute.current = next
    transition.current?.skipTransition()

    if (!animate || !document.startViewTransition || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setRoute(next)
      return
    }

    transition.current = document.startViewTransition(() => {
      if (pendingRoute.current === next) flushSync(() => setRoute(next))
    })
  }

  function navigate(next: RemindersRoute, replace = false) {
    const current = pendingRoute.current
    if (current.list === next.list && current.tag === next.tag) return

    const state = { ...window.history.state, blankReminders: next }
    if (replace) window.history.replaceState(state, '')
    else window.history.pushState(state, '')

    showRoute(next, !replace)
  }

  useEffect(() => {
    const previousRestoration = window.history.scrollRestoration
    window.history.scrollRestoration = 'manual'
    const onPopState = (event: PopStateEvent) => showRoute(readRoute(), !event.hasUAVisualTransition)

    window.addEventListener('popstate', onPopState)
    return () => {
      window.removeEventListener('popstate', onPopState)
      window.history.scrollRestoration = previousRestoration
      transition.current?.skipTransition()
    }
  }, [])

  useEffect(() => () => cancelDrag.current?.(), [editing])

  useLayoutEffect(() => {
    if (showingTag || selected) {
      window.scrollTo(0, showingTag ? 0 : tagReturnScroll.current)
      if (!showingTag) tagReturnScroll.current = 0
      main.current?.focus({ preventScroll: true })
    } else if (overviewTag.current) {
      const tag = overviewTag.current
      overviewTag.current = null
      overviewPosition.current = null
      const badges = main.current?.querySelectorAll<HTMLButtonElement>('.blank-reminders-example__tags button')
      const badge = Array.from(badges ?? []).find(button => button.textContent === tag)
      badge?.focus()
    } else if (overviewPosition.current) {
      const { name, scrollY } = overviewPosition.current
      overviewPosition.current = null
      window.scrollTo(0, scrollY)
      main.current?.querySelector<HTMLButtonElement>(`[data-reminder-list="${name}"] .blank-list-item__action`)?.focus({ preventScroll: true })
    }
  }, [selected, showingTag])

  function openTag(label: string) {
    const tag = reminderTags.find(item => item === label)
    if (!tag || tag === selectedTag) return

    if (!selectedTag) {
      if (selected) tagReturnScroll.current = window.scrollY
      else overviewTag.current = tag
    }
    navigate({ list: route.list, tag }, showingTag)
    onTagClick(tag)
  }

  function checkReminder(key: string, value: boolean) {
    setChecked(current => {
      const next = new Set(current)
      if (value) next.add(key)
      else next.delete(key)
      return next
    })
  }

  function openList(list: ReminderList) {
    const { name, title } = list
    overviewPosition.current = { name, scrollY: window.scrollY }
    onListClick(title)
    navigate({ list: name, tag: null })
  }

  function moveList(name: ReminderList['name'], to: number) {
    setLists(current => {
      const from = current.findIndex(list => list.name === name)
      if (from < 0 || from === to || to < 0 || to >= current.length) return current

      const next = [...current]
      const [list] = next.splice(from, 1)
      next.splice(to, 0, list)
      return next
    })
  }

  function startDrag(event: PointerEvent<HTMLButtonElement>, name: ReminderList['name'], from: number) {
    if (event.button !== 0 || cancelDrag.current) return
    const handle = event.currentTarget
    const row = handle.closest<HTMLElement>('[role="listitem"]')
    const list = row?.parentElement
    if (!row || !list) return

    const rowHeight = row.getBoundingClientRect().height
    const siblings = Array.from(list.querySelectorAll<HTMLElement>(':scope > [role="listitem"]'), element => {
      const { top, height } = element.getBoundingClientRect()
      return { element, center: top + height / 2 + window.scrollY }
    })
    let targetIndex = from

    function indexAt(offset: number) {
      const center = siblings[from].center + offset
      return siblings.filter((sibling, index) => index !== from && sibling.center < center).length
    }

    const { pageY: startY, pointerId } = event
    const controller = new AbortController()
    const options = { signal: controller.signal, capture: true }
    const finish = () => {
      controller.abort()
      delete list.dataset.reordering
      delete row.dataset.dragging
      for (const { element } of siblings) element.style.removeProperty('translate')
      cancelDrag.current = null
      if (handle.hasPointerCapture(pointerId)) handle.releasePointerCapture(pointerId)
    }

    cancelDrag.current = finish
    list.dataset.reordering = 'true'
    row.dataset.dragging = 'true'
    handle.setPointerCapture(pointerId)

    window.addEventListener('pointermove', move => {
      if (move.pointerId !== pointerId) return

      const offset = move.pageY - startY
      row.style.translate = `0 ${offset}px`
      const nextIndex = indexAt(offset)
      if (nextIndex === targetIndex) return

      targetIndex = nextIndex
      siblings.forEach(({ element }, index) => {
        if (index === from) return

        if (index > from && index <= targetIndex) element.style.translate = `0 ${-rowHeight}px`
        else if (index < from && index >= targetIndex) element.style.translate = `0 ${rowHeight}px`
        else element.style.removeProperty('translate')
      })
    }, options)
    window.addEventListener('pointerup', up => {
      if (up.pointerId !== pointerId) return

      const to = indexAt(up.pageY - startY)
      finish()
      moveList(name, to)
    }, options)
    window.addEventListener('pointercancel', cancel => {
      if (cancel.pointerId === pointerId) finish()
    }, options)
    window.addEventListener('keydown', key => {
      if (key.key === 'Escape') finish()
    }, options)
    window.addEventListener('blur', finish, options)
  }

  function handleReorderKey(event: KeyboardEvent<HTMLButtonElement>, name: ReminderList['name'], index: number) {
    if (cancelDrag.current || (event.key !== 'ArrowUp' && event.key !== 'ArrowDown')) return

    event.preventDefault()
    const handle = event.currentTarget
    moveList(name, index + (event.key === 'ArrowUp' ? -1 : 1))
    requestAnimationFrame(() => handle.focus())
  }

  if (selectedTag) {
    return (
      <main ref={main} tabIndex={-1} className="blank-reminders-example blank-reminders-detail">
        <ReminderTagDetail
          tag={selectedTag}
          lists={lists}
          checked={checked}
          onCheck={checkReminder}
          onTagClick={openTag}
          onBack={() => window.history.back()}
          onToolbarAction={onListToolbarAction}
          tagHref={`#${tagsId}`}
        />
      </main>
    )
  }

  if (selected) {
    return (
      <main ref={main} tabIndex={-1} className="blank-reminders-example blank-reminders-detail">
        <ReminderListDetail
          id={selected.name}
          color={selected.color}
          title={selected.title}
          shared={selected.shared}
          checked={checked}
          onCheck={checkReminder}
          onBack={() => window.history.back()}
          onToolbarAction={onListToolbarAction}
          tagHref={`#${tagsId}`}
          onTagClick={openTag}
        />
      </main>
    )
  }

  return (
    <main ref={main} className="blank-reminders-example">
      <Heading
        title="My Lists"
        toolbarStart={<></>}
        toolbarEnd={editing ? (
          <Button variant="secondary" label="Done" onClick={() => setEditing(false)} />
        ) : (
          <>
            <Button
              variant="secondary"
              aria-label="Add list"
              onClick={onAddList}
              icon={<Icon name="plus-medium" variant="stroke" />}
            />
            <MenuRoot>
              <MenuTrigger render={
                <Button
                  variant="secondary"
                  aria-label="More options"
                  icon={<Icon name="dot-grid-1x3-horizontal" variant="stroke" />}
                />
              } />
              <MenuPopup align="end">
                <MenuItem label="Edit Lists" icon="pencil-line" onClick={() => {
                  setEditing(true)
                  onEditLists()
                }} />
                <MenuItem label="Templates" icon="layout-grid-1" onClick={onTemplates} />
              </MenuPopup>
            </MenuRoot>
            <Button variant="secondary" aria-label="Search" aria-disabled="true" tabIndex={-1}
              icon={<Icon name="magnifying-glass" variant="stroke" />} />
          </>
        )}
      />
      {editing && <span id={`${tagsId}-reorder`} hidden>Use the Up and Down arrow keys to move the list.</span>}
      <Island paddingBlockStart={4} paddingBlockEnd={4} role="list" aria-label="My Lists">
        {lists.map((list, index) => {
          const { title, count, shared, name, color } = list
          return (
            <div key={name} role="listitem" data-reminder-list={name}>
              <ListItem
                primary={title}
                secondary={shared ? 'Shared with Daniella Kovalenko' : undefined}
                end={editing ? undefined : { secondary: String(count) }}
                lead={editing ? (
                  <Icon
                    name="minus-small"
                    variant="stroke"
                    tone="danger"
                    aria-label={`Remove ${title}`}
                    onClick={() => {
                      cancelDrag.current?.()
                      setLists(current => current.filter(list => list.name !== name))
                    }}
                  />
                ) : <FeaturedIcon name={name} color={color} />}
                secondLead={editing ? <FeaturedIcon name={name} color={color} /> : undefined}
                trail={editing ? (
                  <button
                    type="button"
                    className="blank-icon-action blank-touch-target blank-reminders-example__reorder"
                    aria-label={`Reorder ${title}`}
                    aria-describedby={`${tagsId}-reorder`}
                    onPointerDown={event => startDrag(event, name, index)}
                    onKeyDown={event => handleReorderKey(event, name, index)}
                  >
                    <Icon name="bars-two" variant="stroke" />
                  </button>
                ) : undefined}
                layout="default"
                edgeToEdge
                action={editing ? undefined : { onClick: () => openList(list) }}
                separator={index < lists.length - 1}
              />
            </div>
          )
        })}
      </Island>

      <Subheading
        as="h3"
        typography="h3"
        hasSeparator={false}
        action={
          <Icon
            className="blank-reminders__disclosure-trigger"
            name="chevron-down-medium"
            variant="stroke"
            aria-label="Tags"
            aria-expanded={tagsExpanded}
            aria-controls={tagsId}
            onClick={() => setTagsExpanded(expanded => !expanded)}
          />
        }
      >
        Tags
      </Subheading>
      <Island
        id={tagsId}
        hidden={!tagsExpanded}
        inert={!tagsExpanded}
        className="blank-reminders-example__tags-island blank-reminders__disclosure-panel"
      >
        <div className="blank-reminders-example__tags" role="group" aria-label="Tags" aria-disabled={editing || undefined}>
          {reminderTags.map(tag => (
            <Badge key={tag} label={tag} size="m" onClick={editing ? undefined : () => openTag(tag)} />
          ))}
        </div>
      </Island>
    </main>
  )
}

const meta = {
  title: 'Blank/Examples/Reminders',
  component: RemindersExample,
  parameters: { layout: 'fullscreen', showPreviewTheme: false },
} satisfies Meta<ReminderActions>

export default meta

export const Reminders: StoryObj<typeof meta> = {
  args: {
    onAddList: fn(),
    onEditLists: fn(),
    onTemplates: fn(),
    onListClick: fn(),
    onListToolbarAction: fn(),
    onTagClick: fn(),
  },
}
