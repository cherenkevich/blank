import { useEffect, useState } from 'react'
import { showToast } from '../components/Toast/notifications'
import { ToastViewport } from '../components/Toast/Toast'
import { PublicationPin } from '../tools/primitives/PublicationPin'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { refreshFontSession } from '../tools/fonts/assignments'
import './Welcome.css'

const meta = {
  title: 'Blank/Blank',
  id: 'welcome',
  parameters: { layout: 'fullscreen', showPreviewTheme: false },
} satisfies Meta

function WelcomeScreen() {
  const [enterPin, setEnterPin] = useState(false)
  const [pending, setPending] = useState(false)
  const [message, setMessage] = useState('')

  useEffect(() => {
    if (!message || enterPin) return
    const timer = window.setTimeout(() => setMessage(''), 2500)
    return () => window.clearTimeout(timer)
  }, [message, enterPin])

  function close() {
    setEnterPin(false)
    setMessage('')
  }

  async function session(pin?: string) {
    if (import.meta.env.DEV && !pin) {
      setEnterPin(true)
      return
    }
    setPending(true)
    setMessage('')
    try {
      const response = await fetch('/api/primitivo/palette?collection=session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: pin ? 'login' : 'logout', pin }),
      })
      const data = await response.json()
      if (!response.ok) setMessage(data.error ?? 'Could not update session.')
      else if (data.result === 'pinRequired') setEnterPin(true)
      else {
        refreshFontSession()
        setEnterPin(false)
        showToast({ title: data.result === 'signedIn' ? 'Signed in' : 'Signed out', tone: 'success' })
      }
    } catch {
      setMessage('Could not reach Blank. Try again.')
    } finally {
      setPending(false)
    }
  }

  return (
    <>
      <main className="blank-welcome">
        {enterPin ? (
          <PublicationPin pending={pending} onBack={close} onPublish={session} />
        ) : <h2>Blank.</h2>}
        <div role="status">{message}</div>
        <button type="button" aria-label={enterPin ? 'Cancel' : 'Sign in or out'}
          disabled={pending} onClick={() => enterPin ? close() : void session()} />
      </main>
      <ToastViewport />
    </>
  )
}

export default meta
export const Welcome: StoryObj<typeof meta> = {
  name: 'Blank',
  render: () => <WelcomeScreen />,
}
