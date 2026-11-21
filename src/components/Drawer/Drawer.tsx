import { useCallback, useState } from 'react'
import type { ReactNode } from 'react'
import { Drawer as Vaul } from 'vaul'
import { Button } from '../Button/Button'
import './Drawer.css'

type DrawerProps = {
  triggerLabel: string
  title: string
  description?: string
  header?: ReactNode
  children: ReactNode
  footer?: (close: () => void) => ReactNode
}

export function Drawer({ triggerLabel, title, description, header, children, footer }: DrawerProps) {
  const [open, setOpen] = useState(false)
  const [hasOverflow, setHasOverflow] = useState(false)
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
    <Vaul.Root open={open} onOpenChange={setOpen} autoFocus>
      <Vaul.Trigger asChild>
        <Button label={triggerLabel} variant="secondary" />
      </Vaul.Trigger>
      <Vaul.Portal>
        <Vaul.Overlay className="blank-drawer__overlay" />
        <Vaul.Content className="blank-drawer" {...(!description && { 'aria-describedby': undefined })}>
          <Vaul.Title asChild><span hidden>{title}</span></Vaul.Title>
          {description && <Vaul.Description asChild><span hidden>{description}</span></Vaul.Description>}
          <div className="blank-drawer__body" ref={footer ? observeBody : undefined}>
            <div className="blank-drawer__content">
              {header && <div className="blank-drawer__header" data-blank-drawer-drag-header>{header}</div>}
              {children}
            </div>
            <Vaul.Handle className="blank-drawer__handle" preventCycle />
          </div>
          {footer && (
            <footer className="blank-drawer__footer" data-scrollable={hasOverflow || undefined} data-vaul-no-drag>
              {footer(() => setOpen(false))}
            </footer>
          )}
        </Vaul.Content>
      </Vaul.Portal>
    </Vaul.Root>
  )
}
