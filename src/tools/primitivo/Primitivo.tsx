import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import type { CSSProperties, FormEvent, PointerEvent } from 'react'
import { Button } from '../../components/Button/Button'
import { Field } from '../../components/Field/Field'
import { Input } from '../../components/Input/Input'
import { Icon } from '../../components/Icon/Icon'
import { Slider } from '../../components/Slider/Slider'
import { ToastViewport } from '../../components/Toast/Toast'
import { dismissToast, showToast } from '../../components/Toast/notifications'
import { editColorBase, isColorLocked, setColorLock } from './engine/palette-engine.js'
import { normalizeRampName, suggestRampName, uniqueRampName } from './engine/ramp-naming.js'
import { variableNameFor } from './engine/variable-namespace.js'
import { calculatePalette, compactDefinition, harmonies, loadRecipe, recipeFingerprint, storageKey } from './palette'
import type { ColorDefinition, Ramp, Recipe } from './palette'
import { fetchSharedPalette, publishColorPrimitives } from '../../tokens/applied-color-primitives'
import './Primitivo.css'

function clearTouchPress(event: PointerEvent<HTMLElement>) {
  delete event.currentTarget.dataset.touchPressed
}

const touchPress = {
  onPointerDown(event: PointerEvent<HTMLElement>) {
    if (event.pointerType === 'touch' && event.isPrimary) {
      event.currentTarget.dataset.touchPressed = ''
    }
  },
  onPointerUp: clearTouchPress,
  onPointerCancel: clearTouchPress,
  onPointerLeave: clearTouchPress,
}

type ColorControlProps = {
  label: string
  value: string
  onChange: (hex: string) => void
}

function ColorChip({ label, value, onChange }: ColorControlProps) {
  return (
    <div className="primitivo-color-chip-frame">
      <input
        {...touchPress}
        className="primitivo-color-chip"
        style={{ backgroundColor: value }}
        type="color"
        aria-label={`Pick ${label.toLowerCase()}`}
        value={value}
        onInput={event => onChange(event.currentTarget.value.toUpperCase())}
      />
    </div>
  )
}

function canRemoveRamp(ramp?: Ramp) {
  return ramp?.type === 'system' || ramp?.type === 'custom'
}

function RampEditor({ ramp, hex, locked, otherNames, tint, onColorChange, onTintChange, onSave, onLockChange, onClose, onRemove, swapDock }: {
  ramp?: Ramp
  hex: string
  locked?: boolean
  otherNames: string[]
  tint?: number
  onColorChange: (hex: string) => void
  onTintChange: (tint: number) => void
  onSave: (name: string, animate: boolean) => void
  onLockChange: (locked: boolean) => void
  onClose: (animate: boolean) => void
  onRemove: (animate: boolean) => void
  swapDock: (updateView: () => void, animate: boolean) => void
}) {
  const [name, setName] = useState<string | null>(null)
  const [error, setError] = useState('')
  const [confirmingRemove, setConfirmingRemove] = useState(false)
  const confirmationRef = useRef<HTMLDivElement>(null)
  const removeId = useId()
  const animateSubmit = useRef(false)
  const visibleName = name ?? ramp?.name ?? uniqueRampName(suggestRampName(hex), otherNames)
  const editableColor = !ramp || ramp.anchorColor !== null
  const disabledName = Boolean(ramp && !canRemoveRamp(ramp))

  useLayoutEffect(() => {
    if (confirmingRemove) confirmationRef.current?.querySelector('button')?.focus()
  }, [confirmingRemove])

  function backFromConfirmation(animate = false) {
    swapDock(() => {
      setConfirmingRemove(false)
      requestAnimationFrame(() => document.getElementById(removeId)?.focus())
    }, animate)
  }

  function submit(event: FormEvent) {
    event.preventDefault()
    const animate = animateSubmit.current
    animateSubmit.current = false
    if (disabledName && ramp) {
      onSave(ramp.name, animate)
      return
    }
    const normalizedName = normalizeRampName(visibleName)
    if (normalizedName === 'base' || !normalizedName || otherNames.includes(normalizedName)) {
      setError(normalizedName ? 'That scale name is already in use or reserved.' : 'Enter a name with letters or numbers.')
      return
    }
    onSave(normalizedName, animate)
  }

  if (confirmingRemove) {
    return (
      <div className="primitivo-action-pair" role="group" aria-label={`Remove ${ramp?.name}`} ref={confirmationRef}
        onKeyDown={event => {
          if (event.key === 'Escape') {
            event.preventDefault()
            backFromConfirmation()
          }
        }}>
        <Button label="Back" size="s" variant="secondary" fullWidth onClick={event => backFromConfirmation(event.detail > 0)} />
        <Button label="Remove scale" size="s" variant="danger" fullWidth onClick={event => onRemove(event.detail > 0)} />
      </div>
    )
  }

  return (
    <form className="primitivo-editor" onSubmit={submit} aria-label={ramp ? `Edit ${ramp.name}` : 'Add color'}>
      <div className={editableColor ? 'primitivo-color-field' : undefined}>
        {editableColor && <ColorChip label="Base color" value={hex} onChange={onColorChange} />}
        <Field error={error}>
          {props => <Input {...props} size="s" aria-label="Scale name" value={visibleName} disabled={disabledName} invalid={Boolean(error)} onChange={event => {
            setName(event.target.value)
            setError('')
          }} />}
        </Field>
      </div>
      {tint !== undefined && <Slider label="Neutral tint" size="s" value={tint} min={0} max={100}
        formatValue={value => `${value}%`} onValueChange={onTintChange} />}
      <div className="primitivo-actions">
        <Button icon={<Icon name="arrow-left" variant="stroke" />} aria-label="Cancel" title="Cancel"
          size="s" variant="secondary" onClick={event => onClose(event.detail > 0)} />
        {locked !== undefined &&
          <Button icon={<Icon name={locked ? 'lock' : 'unlocked'} variant="stroke" />}
            aria-label="Lock base color" aria-pressed={locked} title={locked ? 'Unlock base color' : 'Lock base color'}
            size="s" variant="secondary" onClick={() => onLockChange(!locked)} />}
        {canRemoveRamp(ramp) &&
          <Button id={removeId} icon={<Icon name="trash-can" variant="stroke" />} aria-label="Remove" title="Remove"
            size="s" variant="danger" onClick={event => swapDock(() => setConfirmingRemove(true), event.detail > 0)} />}
        <Button label={ramp ? 'Save' : 'Add scale'} size="s" type="submit" fullWidth
          onClick={event => { animateSubmit.current = event.detail > 0 }} />
      </div>
    </form>
  )
}

export function Primitivo() {
  const dockRef = useRef<HTMLElement>(null)
  const dockTransition = useRef<ViewTransition>(null)
  const editorRef = useRef<HTMLDivElement>(null)
  const swatchIdPrefix = useId()
  const applyToast = useRef<ReturnType<typeof showToast>>(undefined)
  const [recipe, setRecipe] = useState(() => loadRecipe())
  const [publishedRecipe, setPublishedRecipe] = useState(recipe)
  const [revision, setRevision] = useState<string | null | undefined>(import.meta.env.DEV ? null : undefined)
  const [sharedError, setSharedError] = useState('')
  const [publishing, setPublishing] = useState(false)
  const revisionKey = `${storageKey}:revision`
  const [editor, setEditor] = useState<{
    rampId: string | null
    trigger: HTMLElement
    hex?: string
    tint?: number
    locksBase?: boolean
  } | null>(null)
  const [storageError, setStorageError] = useState(false)
  const { ramps, definitions } = useMemo(() => calculatePalette(recipe), [recipe])
  const publishedFingerprint = useMemo(() => recipeFingerprint(publishedRecipe, calculatePalette(publishedRecipe)), [publishedRecipe])
  const hasChanges = recipeFingerprint(recipe, { ramps, definitions }) !== publishedFingerprint
  const angle = harmonies[recipe.harmony].angle
  const editingRamp = ramps.find(ramp => ramp.id === editor?.rampId)
  const editingDefinition = definitions.find(color => color.id === editingRamp?.id)
  const hex = editor?.hex ?? editingRamp?.anchorColor ?? '#4F8CFF'
  const locked = editingDefinition && editingDefinition.type !== 'brand'
    ? Boolean(editor?.locksBase) || isColorLocked(editingDefinition)
    : undefined
  const tint = editor?.tint
  const editedColor = useMemo(() => {
    if (!editingDefinition || editingRamp?.anchorColor === hex) return undefined
    const edited = editColorBase(editingDefinition, hex)
    return locked === undefined ? edited : setColorLock(edited, locked)
  }, [editingDefinition, editingRamp?.anchorColor, hex, locked])
  const visibleRamps = useMemo(() => {
    if (!editedColor && tint === undefined) return ramps
    return calculatePalette({
      ...recipe,
      neutralTint: tint ?? recipe.neutralTint,
      colorRamps: editedColor
        ? definitions.map(definition => compactDefinition(editedColor.id === definition.id ? editedColor : definition))
        : recipe.colorRamps,
    }).ramps
  }, [definitions, editedColor, ramps, recipe, tint])
  const [pendingPublication, setPendingPublication] = useState<'publish' | 'reset' | null>(null)
  const applying = pendingPublication !== null
  const editorRampId = editor?.rampId

  useLayoutEffect(() => {
    if (editorRampId !== undefined) editorRef.current?.focus()
  }, [editorRampId])

  useEffect(() => {
    if (import.meta.env.DEV) return
    let active = true
    fetchSharedPalette().then(shared => {
      if (!active) return
      let localRevision: string | null = null
      try {
        localRevision = localStorage.getItem(revisionKey)
      } catch {
        // The server palette remains available when browser storage is disabled.
      }
      if (shared) {
        const published = loadRecipe(JSON.stringify(shared.recipe))
        setPublishedRecipe(published)
        if (shared.revision !== localRevision) setRecipe(published)
      }
      setRevision(shared?.revision ?? null)
    }).catch(() => {
      if (active) setSharedError('Could not load the shared palette. Reload to try again.')
    })
    return () => { active = false }
  }, [revisionKey])

  useEffect(() => {
    if (revision === undefined) return
    try {
      localStorage.setItem(storageKey, JSON.stringify(recipe))
      if (revision === null) localStorage.removeItem(revisionKey)
      else localStorage.setItem(revisionKey, revision)
      setStorageError(false)
    } catch {
      setStorageError(true)
    }
  }, [recipe, revision, revisionKey])

  function update(changes: Partial<Recipe>, color?: ColorDefinition) {
    setRecipe(current => {
      const colorRamps = changes.colorRamps ?? definitions
        .filter(definition => !changes.deletedRampIds?.includes(definition.id))
        .map(definition => compactDefinition(color?.id === definition.id ? color : definition))
      const activeIds = new Set(colorRamps.map(definition => definition.id))
      const inactiveBrandColors = current.colorRamps.filter(definition =>
        definition.type === 'brand-derived' && definition.mode === 'manual' && !activeIds.has(definition.id))
      return {
        ...current,
        ...changes,
        colorRamps: [...colorRamps, ...inactiveBrandColors],
        deletedRampIds: (changes.deletedRampIds ?? current.deletedRampIds).filter(id => !activeIds.has(id)),
      }
    })
  }

  function swapDock(updateView: () => void, animate: boolean) {
    dockTransition.current?.skipTransition()
    dockTransition.current = null
    if (!animate || !document.startViewTransition || !matchMedia('(prefers-reduced-motion: no-preference)').matches) {
      updateView()
      return
    }

    const transition = document.startViewTransition(() => {
      if (dockTransition.current === transition && dockRef.current?.isConnected) flushSync(updateView)
    })
    dockTransition.current = transition
    void transition.ready.catch(() => {}) // A newer swap can skip this transition.
    void transition.finished.then(() => {
      if (dockTransition.current === transition) dockTransition.current = null
    })
  }

  function openEditor(rampId: string | null, trigger: HTMLElement, animate: boolean) {
    swapDock(() => setEditor({ rampId, trigger }), animate)
  }

  function closeEditor(fallback = false, animate = false) {
    const trigger = editor?.trigger
    swapDock(() => {
      setEditor(null)
      requestAnimationFrame(() => {
        const target = fallback ? null : trigger?.isConnected ? trigger : document.getElementById(trigger?.id ?? '')
        const focusTarget = target ?? document.getElementById('primitivo-add')
        focusTarget?.focus()
      })
    }, animate)
  }

  function saveRamp(name: string, animate: boolean) {
    if (!editingRamp) {
      const id = `custom-${crypto.randomUUID()}`
      update({
        colorRamps: [...definitions.map(compactDefinition), { id, name, anchorColor: hex, type: 'custom', mode: 'manual', isUserSeed: true }],
        rampNames: { ...recipe.rampNames, [id]: name },
      })
    } else {
      update({
        ...(tint !== undefined && { neutralTint: tint }),
        ...(canRemoveRamp(editingRamp) && { rampNames: { ...recipe.rampNames, [editingRamp.id]: name } }),
      }, editedColor)
    }
    closeEditor(false, animate)
  }

  useEffect(() => () => {
    dockTransition.current?.skipTransition()
    if (applyToast.current !== undefined) dismissToast(applyToast.current)
  }, [])

  function notifyApply(options: Parameters<typeof showToast>[0]) {
    if (!dockRef.current) return
    if (applyToast.current !== undefined) dismissToast(applyToast.current)
    applyToast.current = showToast(options)
  }

  function restoreHomeFocus() {
    requestAnimationFrame(() => {
      const dock = dockRef.current
      const target = dock?.querySelector<HTMLElement>('#primitivo-apply:enabled')
        ?? dock?.querySelector<HTMLElement>('#primitivo-add:enabled')
        ?? dock?.querySelector<HTMLElement>('select:enabled')
      target?.focus()
    })
  }

  function closePublish(animate = false) {
    swapDock(() => {
      setPublishing(false)
      restoreHomeFocus()
    }, animate)
  }

  async function resetPalette() {
    if (!hasChanges || applying) return
    setPendingPublication('reset')
    try {
      const shared = import.meta.env.DEV ? null : await fetchSharedPalette()
      const published = shared ? loadRecipe(JSON.stringify(shared.recipe)) : publishedRecipe
      setPublishedRecipe(published)
      setRecipe(published)
      setRevision(shared?.revision ?? null)
      restoreHomeFocus()
    } catch {
      notifyApply({ title: 'Could not load the published palette.', tone: 'error' })
    } finally {
      setPendingPublication(null)
    }
  }

  async function applyPalette(animate: boolean) {
    if (revision === undefined || !hasChanges || applying) return
    const colors = Object.fromEntries(ramps.flatMap(ramp => ramp.generatedScale.map(shade => [
      variableNameFor(ramp.name, shade.shade), shade.hex,
    ])))
    setPendingPublication('publish')
    try {
      if (import.meta.env.DEV) {
        const response = await fetch('/api/primitivo/apply', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(colors),
        })
        if (!response.ok) throw new Error(await response.text())
      } else {
        const shared = await publishColorPrimitives(recipe, colors, revision)
        setRevision(shared.revision)
      }
      setPublishedRecipe(recipe)
      closePublish(animate)
      notifyApply({
        title: import.meta.env.DEV ? 'Color primitives applied to the workspace.' : 'Palette published and applied to all components.',
        tone: 'success',
      })
    } catch (error) {
      notifyApply({
        title: error instanceof Error ? error.message : 'Could not apply color primitives.',
        tone: 'error',
      })
    } finally {
      setPendingPublication(null)
    }
  }

  return (
    <main className="primitivo" aria-label="Primitives">
      <section className="primitivo-dock" aria-label="Palette settings" ref={dockRef}>
        {publishing ? (
          <div className="primitivo-action-pair" role="group" aria-label="Confirm palette publication"
            onKeyDown={event => {
              if (event.key === 'Escape' && !applying) closePublish()
            }}>
            <Button label="Cancel" size="s" variant="secondary" fullWidth autoFocus disabled={applying}
              onClick={event => closePublish(event.detail > 0)} />
            <Button label="Publish" size="s" fullWidth loading={pendingPublication === 'publish'} disabled={applying}
              onClick={event => void applyPalette(event.detail > 0)} />
          </div>
        ) : editor ? (
          <div ref={editorRef} tabIndex={-1} role="group" aria-label={editingRamp ? `Edit ${editingRamp.name}` : 'Add color'}
            onKeyDown={event => {
              if (event.key === 'Escape' && !event.defaultPrevented) closeEditor()
            }}>
            <RampEditor key={editor.rampId ?? 'new'} ramp={editingRamp} hex={hex} locked={locked}
              tint={editingRamp?.type === 'neutral' ? tint ?? recipe.neutralTint : undefined}
              onColorChange={hex => setEditor(current => current && { ...current, hex, locksBase: hex !== editingRamp?.anchorColor })}
              onTintChange={tint => setEditor(current => current && { ...current, tint })}
              otherNames={ramps.filter(ramp => ramp.id !== editor.rampId).map(ramp => ramp.name)}
              onSave={saveRamp} onClose={animate => closeEditor(false, animate)} swapDock={swapDock}
              onLockChange={locked => {
                setEditor(current => current && { ...current, locksBase: false })
                if (editingDefinition) update({}, setColorLock(editingDefinition, locked))
              }}
              onRemove={animate => {
                if (!editingRamp || !canRemoveRamp(editingRamp)) return
                const { [editingRamp.id]: removedName, ...rampNames } = recipe.rampNames
                void removedName
                update({
                  rampNames,
                  rampOrder: recipe.rampOrder.filter(id => id !== editingRamp.id),
                  deletedRampIds: editingRamp.type === 'custom'
                    ? recipe.deletedRampIds : [...recipe.deletedRampIds, editingRamp.id],
                  colorRamps: definitions.filter(definition => definition.id !== editingRamp.id).map(compactDefinition),
                })
                closeEditor(true, animate)
              }}
            />
          </div>
        ) : (
          <div className="primitivo-settings">
            <div className="primitivo-harmony-row">
              <Input as="select" size="s" aria-label="Harmony" disabled={revision === undefined || applying} value={recipe.harmony}
                onChange={event => {
                  const harmony = event.target.value
                  update({ harmony })
                }}>
                {Object.entries(harmonies).map(([id, scheme]) => <option value={id} key={id}>{scheme.label}</option>)}
              </Input>
              {angle && <Slider label="Angle" aria-label="Harmony angle" size="s" min={angle.min} max={angle.max} disabled={revision === undefined || applying}
                value={recipe.harmonyAngles[recipe.harmony] ?? angle.default} formatValue={value => `${value}°`}
                onValueChange={value => update({ harmonyAngles: { ...recipe.harmonyAngles, [recipe.harmony]: value } })} />}
            </div>
            <div className="primitivo-actions">
              <Button id="primitivo-add" icon={<Icon name="plus-medium" variant="stroke" />} aria-label="Add color" title="Add color"
                size="s" variant="secondary" disabled={revision === undefined || applying || definitions.length >= 116}
                onClick={event => openEditor(null, event.currentTarget, event.detail > 0)} />
              <div className="primitivo-action-pair">
                {hasChanges && <Button label="Reset" size="s" variant="secondary" fullWidth
                  loading={pendingPublication === 'reset'} disabled={applying}
                  onClick={() => void resetPalette()} />}
                <Button id="primitivo-apply" className="primitivo-apply" label="Apply" size="s" fullWidth
                  disabled={revision === undefined || applying || !hasChanges}
                  onClick={event => swapDock(() => setPublishing(true), event.detail > 0)} />
              </div>
            </div>
          </div>
        )}
        <p className="primitivo-status" role="status">{sharedError || (storageError ? 'Browser storage is unavailable. Changes are kept for this session.' : '')}</p>
      </section>
      <section className="primitivo-palette" aria-label="Palette">
        <table className="primitivo-table" aria-label="Color scales and shades">
          <tbody>
            {visibleRamps.map(ramp => {
              const source = ramp.brandSyncName && visibleRamps.find(item => item.name === ramp.brandSyncName)
              const sourceBase = source ? source.generatedScale.find(shade => shade.anchor) : undefined
              const sourceLabel = source ? `, from ${source.name}` : ''
              return (
                <tr key={ramp.id} aria-label={ramp.name}>
                  {ramp.generatedScale.map(shade => {
                    const editSwatch = shade.anchor || (ramp.type === 'neutral' && shade.shade === 500)
                    const label = shade.anchor
                      ? `Edit ${ramp.name}, base color ${shade.hex}, shade ${shade.shade}${sourceLabel}`
                      : `Edit ${ramp.name}`
                    return (
                      <td className="primitivo-swatch-cell" key={shade.shade} aria-label={`Shade ${shade.shade}`}
                        style={{
                          '--swatch-fallback': shade.hex,
                          '--swatch-color': shade.css,
                          '--source-fallback': sourceBase?.hex,
                          '--source-color': sourceBase?.css,
                        } as CSSProperties}>
                        {editSwatch && <button {...touchPress} className="primitivo-swatch-edit" type="button"
                          id={`${swatchIdPrefix}-${ramp.id}`} aria-label={label} title={label}
                          aria-expanded={editorRampId === ramp.id} disabled={revision === undefined || applying || publishing}
                          onClick={event => openEditor(ramp.id, event.currentTarget, event.detail > 0)}>
                          <span className="primitivo-base-dot" aria-hidden="true">
                            {sourceBase && <span className="primitivo-source-dot" />}
                          </span>
                        </button>}
                      </td>
                    )
                  })}
                </tr>
              )
            })}
          </tbody>
        </table>
        <ToastViewport position="top-right" />
      </section>
    </main>
  )
}
