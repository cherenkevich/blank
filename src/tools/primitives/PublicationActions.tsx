import { useEffect } from 'react'
import { ButtonGroup } from '../../components/ButtonGroup/ButtonGroup'
import { PublicationPin } from './PublicationPin'
import './Primitives.css'

type PublicationActionsProps = {
  loaded: boolean
  changed: boolean
  confirming: boolean
  enteringPin: boolean
  pending: 'save' | 'reset' | 'load' | null
  status: string
  onConfirm: (confirm: boolean) => void
  onBack: () => void
  reset: () => void
  save: (pin?: string) => Promise<void>
}

export function PublicationActions({
  loaded, changed, confirming, enteringPin, pending, status, onConfirm, onBack, reset, save,
}: PublicationActionsProps) {
  useEffect(() => {
    if (!confirming || enteringPin || pending) return

    function handleEscape(event: KeyboardEvent) {
      if (event.key === 'Escape' && !event.defaultPrevented) onConfirm(false)
    }

    document.addEventListener('keydown', handleEscape)
    return () => document.removeEventListener('keydown', handleEscape)
  }, [confirming, enteringPin, pending, onConfirm])

  return (
    <>
      {enteringPin ? (
        <PublicationPin pending={Boolean(pending)} onBack={onBack}
          onPublish={save} />
      ) : confirming ? (
        <ButtonGroup key="confirmation" size="s" layout="horizontal"
          secondary={{ label: 'Cancel', disabled: Boolean(pending), onClick: () => onConfirm(false) }}
          primary={{ label: 'Publish', loading: pending === 'save', disabled: Boolean(pending), onClick: () => void save() }} />
      ) : (
        <ButtonGroup key="actions" size="s" layout="horizontal"
          secondary={{ label: 'Reset', disabled: Boolean(pending) || (loaded && !changed), loading: pending === 'reset', onClick: reset }}
          primary={{ label: 'Apply', disabled: !changed || !loaded || Boolean(pending), onClick: () => onConfirm(true) }} />
      )}
      <p className="primitives-status" role="status">{status}</p>
    </>
  )
}
