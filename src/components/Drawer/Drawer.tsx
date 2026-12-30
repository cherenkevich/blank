import { useCallback, useRef, useState } from 'react'
import type { ReactElement, ReactNode } from 'react'
import { Drawer as Vaul } from 'vaul'
import { Button } from '../Button/Button'
import { ButtonGroup } from '../ButtonGroup/ButtonGroup'
import { Heading } from '../Heading/Heading'
import './Drawer.css'

type DrawerActions = (close: () => void, requestClose: () => void) => ReactNode

type DiscardConfirmation = {
  title: string
  backLabel: string
  discardLabel: string
}

const defaultDiscardConfirmation: DiscardConfirmation = {
  title: 'Discard changes?',
  backLabel: 'Back',
  discardLabel: 'Don’t save',
}

type DrawerProps = {
  triggerLabel: string
  trigger?: ReactElement
  title: string
  description?: string
  header?: ReactNode | DrawerActions
  nested?: boolean
  /** @default !formProtection */
  autoFocus?: boolean
  children: ReactNode | DrawerActions
  footer?: DrawerActions
  formProtection?: {
    isDirty: () => boolean
    confirmation?: DiscardConfirmation
  }
}

function focusedField(drawer: HTMLElement | null) {
  const active = document.activeElement
  if (active instanceof HTMLElement && drawer?.contains(active) &&
    active.closest('form') && active.matches('input, textarea, select, [contenteditable], [role="radio"], [role="switch"], [role="checkbox"], [role="combobox"], [role="tab"]')) {
    return active
  }
  return null
}

export function Drawer({ triggerLabel, trigger, title, description, header, nested, autoFocus, children, footer, formProtection }: DrawerProps) {
  const Root = nested ? Vaul.NestedRoot : Vaul.Root
  const confirmation = formProtection?.confirmation ?? defaultDiscardConfirmation
  const focusFirstControl = autoFocus ?? !formProtection
  const [open, setOpen] = useState(false)
  const [hasOverflow, setHasOverflow] = useState(false)
  const [confirmOpen, setConfirmOpen] = useState(false)
  const contentRef = useRef<HTMLDivElement>(null)
  const pointerField = useRef<HTMLElement | null>(null)
  const returnFocus = useRef<HTMLElement | null>(null)
  const discarding = useRef(false)
  const close = () => setOpen(false)

  const preventDismissal = useCallback((field: HTMLElement | null) => {
    if (confirmOpen) return true
    if (formProtection?.isDirty()) {
      const active = document.activeElement
      returnFocus.current = field ?? (active instanceof HTMLElement && contentRef.current?.contains(active) ? active : null)
      discarding.current = false
      setConfirmOpen(true)
      return true
    }
    return Boolean(formProtection && field)
  }, [confirmOpen, formProtection])

  const requestClose = () => {
    if (!preventDismissal(null)) close()
  }

  const attachContent = useCallback((content: HTMLDivElement | null) => {
    contentRef.current = content
    if (!content || !formProtection) return

    const guardSwipe = (event: Event) => {
      const field = focusedField(content) ?? pointerField.current
      if (preventDismissal(field)) {
        event.preventDefault()
        field?.focus({ preventScroll: true })
      }
    }
    content.addEventListener('blank-drawer-swipe-dismiss', guardSwipe)
    return () => {
      content.removeEventListener('blank-drawer-swipe-dismiss', guardSwipe)
      contentRef.current = null
    }
  }, [formProtection, preventDismissal])
  const observeBody = useCallback((body: HTMLDivElement | null) => {
    const content = body?.firstElementChild
    if (!body || !content) return

    const measure = () => setHasOverflow(body.scrollHeight > body.clientHeight)
    const observer = new ResizeObserver(measure)
    observer.observe(body)
    observer.observe(content)
    measure()
    return () => observer.disconnect()
  }, [])

  return (
    <Root open={open} onOpenChange={setOpen} autoFocus={focusFirstControl}>
      <Vaul.Trigger asChild>
        {trigger ?? <Button label={triggerLabel} variant="secondary" />}
      </Vaul.Trigger>
      <Vaul.Portal>
        <Vaul.Overlay
          className={nested ? 'blank-drawer__overlay blank-drawer__overlay--nested' : 'blank-drawer__overlay'}
          onPointerDownCapture={() => {
            if (formProtection) pointerField.current = focusedField(contentRef.current)
          }}
          onMouseDown={event => {
            if (formProtection && focusedField(contentRef.current)) event.preventDefault()
          }}
        />
        <Vaul.Content
          ref={attachContent}
          className="blank-drawer"
          onPointerDownCapture={() => {
            if (formProtection) pointerField.current = focusedField(contentRef.current)
          }}
          onMouseDown={event => {
            if (formProtection && event.target instanceof Element &&
              event.target.closest('[data-blank-drawer-drag-header]') &&
              !event.target.closest('[data-vaul-no-drag]') && focusedField(contentRef.current)) {
              event.preventDefault()
            }
          }}
          onEscapeKeyDown={event => {
            if (formProtection && preventDismissal(focusedField(contentRef.current))) event.preventDefault()
          }}
          onPointerDownOutside={event => {
            const originalEvent = event.detail.originalEvent
            const onBackdrop = originalEvent.target instanceof Element &&
              originalEvent.target.matches('.blank-drawer__overlay')
            const field = focusedField(contentRef.current) ?? (onBackdrop ? pointerField.current : null)
            if (formProtection && preventDismissal(field)) {
              event.preventDefault()
              field?.focus({ preventScroll: true })
            }
          }}
          onOpenAutoFocus={event => {
            if (!focusFirstControl && event.target instanceof HTMLElement) {
              event.target.focus({ preventScroll: true })
            }
          }}
          {...(!description && { 'aria-describedby': undefined })}
        >
          <div className="blank-drawer__handle" data-blank-drawer-drag-header aria-hidden="true" />
          <Vaul.Title asChild><span hidden>{title}</span></Vaul.Title>
          {description && <Vaul.Description asChild><span hidden>{description}</span></Vaul.Description>}
          <div className="blank-drawer__body" ref={footer ? observeBody : undefined}>
            <div className="blank-drawer__content">
              {header && (
                <div className="blank-drawer__header" data-blank-drawer-drag-header>
                  {typeof header === 'function' ? header(close, requestClose) : header}
                </div>
              )}
              {typeof children === 'function' ? children(close, requestClose) : children}
            </div>
          </div>
          {footer && (
            <footer className="blank-drawer__footer" data-scrollable={hasOverflow || undefined} data-vaul-no-drag>
              {footer(close, requestClose)}
            </footer>
          )}
        </Vaul.Content>
      </Vaul.Portal>
      {formProtection && (
        <Vaul.Root open={confirmOpen} onOpenChange={setConfirmOpen} autoFocus>
          <Vaul.Portal>
            <Vaul.Overlay className="blank-drawer__overlay blank-drawer__overlay--confirmation" />
            <Vaul.Content
              className="blank-drawer blank-drawer--confirmation"
              aria-describedby={undefined}
              onCloseAutoFocus={event => {
                event.preventDefault()
                if (discarding.current) return
                const target = returnFocus.current?.isConnected ? returnFocus.current : contentRef.current
                target?.focus({ preventScroll: true })
              }}
            >
              <div className="blank-drawer__handle" data-blank-drawer-drag-header aria-hidden="true" />
              <div className="blank-drawer__body">
                <div className="blank-drawer__header" data-blank-drawer-drag-header>
                  <Vaul.Title asChild><span hidden>{confirmation.title}</span></Vaul.Title>
                  <Heading as="h2" size="s" title={confirmation.title} />
                </div>
                <ButtonGroup rows={[[
                  { label: confirmation.backLabel, variant: 'secondary', onClick: () => setConfirmOpen(false) },
                  { label: confirmation.discardLabel, variant: 'danger', onClick: () => {
                    discarding.current = true
                    setConfirmOpen(false)
                    close()
                  } },
                ]]} />
              </div>
            </Vaul.Content>
          </Vaul.Portal>
        </Vaul.Root>
      )}
    </Root>
  )
}
