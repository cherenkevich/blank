import { useEffect, useState } from 'react'
import './PublicationPin.css'

type PublicationPinProps = {
  pending: boolean
  onBack: () => void
  onPublish: (pin: string) => Promise<void>
}

export function PublicationPin({ pending, onBack, onPublish }: PublicationPinProps) {
  const [pin, setPin] = useState('')

  useEffect(() => {
    function handleEscape(event: KeyboardEvent) {
      if (event.key === 'Escape' && !event.defaultPrevented && !pending) onBack()
    }

    document.addEventListener('keydown', handleEscape)
    return () => document.removeEventListener('keydown', handleEscape)
  }, [onBack, pending])

  return (
    <div className="publication-pin">
      <input aria-label="Enter publication PIN" type="password" inputMode="numeric" autoComplete="off"
        value={pin} readOnly={pending}
        onChange={event => {
          const next = event.currentTarget.value.replace(/[^0-9]/g, '').slice(0, 4)
          setPin(next)
          if (next.length === 4) {
            void onPublish(next).finally(() => setPin(''))
          }
        }} />
      {Array.from({ length: 4 }, (_, index) => (
        <span key={index} aria-hidden="true" data-current={index === pin.length}>
          {index < pin.length ? '•' : ''}
        </span>
      ))}
    </div>
  )
}
