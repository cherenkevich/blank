import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import type { CSSProperties, FormEvent, PointerEvent } from 'react'
import { Button } from '../../components/Button/Button'
import { Field } from '../../components/Field/Field'
import { Input } from '../../components/Input/Input'
import { Slider } from '../../components/Slider/Slider'
import { ToastViewport } from '../../components/Toast/Toast'
import { dismissToast, showToast } from '../../components/Toast/notifications'
import { SHADE_STEPS, canResetColor, editColorBase, resetColorOverride } from './engine/palette-engine.js'
import { normalizeRampName, suggestRampName, uniqueRampName } from './engine/ramp-naming.js'
import { variableNameFor } from './engine/variable-namespace.js'
import { calculatePalette, compactDefinition, harmonies, loadRecipe, storageKey, swatchTextColor } from './palette'
import type { ColorDefinition, Ramp, Recipe } from './palette'
import { applyColorPrimitives } from '../../tokens/applied-color-primitives'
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
    <input
      {...touchPress}
      className="primitivo-color-chip"
      style={{ backgroundColor: value }}
      type="color"
      aria-label={`Pick ${label.toLowerCase()}`}
      value={value}
      onChange={event => onChange(event.target.value.toUpperCase())}
    />
  )
}

function RampEditor({ ramp, definition, otherNames, onSave, onClose, onReset, onRemove }: {
  ramp?: Ramp
  definition?: ColorDefinition
  otherNames: string[]
  onSave: (name: string, hex: string) => void
  onClose: () => void
  onReset: () => void
  onRemove: () => void
}) {
  const [name, setName] = useState<string | null>(null)
  const [hex, setHex] = useState(ramp?.anchorColor ?? '#4F8CFF')
  const [error, setError] = useState('')
  const visibleName = name ?? ramp?.name ?? uniqueRampName(suggestRampName(hex), otherNames)
  const editableColor = !ramp || ramp.anchorColor !== null

  function submit(event: FormEvent) {
    event.preventDefault()
    const normalizedName = normalizeRampName(visibleName)
    if (normalizedName === 'base' || !normalizedName || otherNames.includes(normalizedName)) {
      setError(normalizedName ? 'That scale name is already in use or reserved.' : 'Enter a name with letters or numbers.')
      return
    }
    onSave(normalizedName, hex)
  }

  return (
    <form className="primitivo-editor" onSubmit={submit} aria-label={ramp ? `Edit ${ramp.name}` : 'Add color'}>
      <div className={editableColor ? 'primitivo-color-field' : undefined}>
        {editableColor && <ColorChip label="Base color" value={hex} onChange={setHex} />}
        <Field error={error}>
          {props => <Input {...props} size="s" aria-label="Scale name" value={visibleName} invalid={Boolean(error)} onChange={event => {
            setName(event.target.value)
            setError('')
          }} />}
        </Field>
      </div>
      <div className={ramp ? 'primitivo-actions' : 'primitivo-action-pair'}>
        <Button label={ramp ? 'Save scale' : 'Add scale'} size="s" type="submit" fullWidth={!ramp} />
        <Button label="Cancel" size="s" variant="secondary" fullWidth={!ramp} onClick={() => onClose()} />
        {definition && canResetColor(definition) &&
          <Button label="Reset base" size="s" variant="secondary" onClick={onReset} />}
        {ramp && ramp.type !== 'neutral' && ramp.id !== 'brand-primary' &&
          <Button label="Remove scale" size="s" variant="danger" onClick={onRemove} />}
      </div>
    </form>
  )
}

export function Primitivo() {
  const dockRef = useRef<HTMLElement>(null)
  const tableWrapRef = useRef<HTMLDivElement>(null)
  const middleShadeRef = useRef<HTMLTableCellElement>(null)
  const applyToast = useRef<ReturnType<typeof showToast>>(undefined)
  const [recipe, setRecipe] = useState(loadRecipe)
  const [editor, setEditor] = useState<{ rampId: string | null; trigger: HTMLElement } | null>(null)
  const [storageError, setStorageError] = useState(false)
  const { ramps, definitions } = useMemo(() => calculatePalette(recipe), [recipe])
  const angle = harmonies[recipe.harmony].angle
  const editingRamp = ramps.find(ramp => ramp.id === editor?.rampId)
  const [applying, setApplying] = useState(false)
  const brand = definitions.find(color => color.id === 'brand-primary')?.anchorColor ?? recipe.brand

  useLayoutEffect(() => {
    const viewport = tableWrapRef.current
    const target = middleShadeRef.current
    const stickyHeader = target?.parentElement?.firstElementChild
    if (!viewport || !target || !stickyHeader) return

    const bounds = viewport.getBoundingClientRect()
    const shade = target.getBoundingClientRect()
    const direction = getComputedStyle(viewport).direction === 'rtl' ? -1 : 1
    const center = bounds.left + (bounds.width + direction * stickyHeader.getBoundingClientRect().width) / 2
    viewport.scrollBy({ left: shade.left + shade.width / 2 - center, behavior: 'instant' })
  }, [])

  useLayoutEffect(() => {
    const dock = dockRef.current
    if (!dock) return
    const root = document.documentElement
    const resize = () => root.style.setProperty('--primitivo-dock-height', `${dock.getBoundingClientRect().height}px`)
    let frame = 0
    const observer = new ResizeObserver(() => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(resize)
    })
    resize()
    observer.observe(dock, { box: 'border-box' })
    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
      root.style.removeProperty('--primitivo-dock-height')
    }
  }, [])

  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(recipe))
      setStorageError(false)
    } catch {
      setStorageError(true)
    }
  }, [recipe])

  function update(changes: Partial<Recipe>, color?: ColorDefinition) {
    setRecipe(current => ({
      ...current,
      colorRamps: definitions
        .filter(definition => !changes.deletedRampIds?.includes(definition.id))
        .map(definition => compactDefinition(color?.id === definition.id ? color : definition)),
      ...changes,
    }))
  }

  function closeEditor(fallback = false) {
    const trigger = editor?.trigger
    setEditor(null)
    requestAnimationFrame(() => {
      if (!fallback && trigger?.isConnected) trigger.focus()
      else document.getElementById('primitivo-add')?.focus()
    })
  }

  function saveRamp(name: string, hex: string) {
    if (!editingRamp) {
      const id = `custom-${crypto.randomUUID()}`
      update({
        colorRamps: [...definitions.map(compactDefinition), { id, name, anchorColor: hex, type: 'custom', mode: 'manual', isUserSeed: true }],
        rampNames: { ...recipe.rampNames, [id]: name },
      })
    } else {
      const definition = definitions.find(color => color.id === editingRamp.id)
      const edited = definition && editingRamp.anchorColor !== hex
        ? editColorBase(definition, hex) : definition
      update({ rampNames: { ...recipe.rampNames, [editingRamp.id]: name } }, edited)
    }
    closeEditor()
  }

  useEffect(() => () => {
    if (applyToast.current !== undefined) dismissToast(applyToast.current)
  }, [])

  function notifyApply(options: Parameters<typeof showToast>[0]) {
    if (!dockRef.current) return
    if (applyToast.current !== undefined) dismissToast(applyToast.current)
    applyToast.current = showToast(options)
  }

  async function applyPalette() {
    const colors = Object.fromEntries(ramps.flatMap(ramp => ramp.generatedScale.map(shade => [
      variableNameFor(ramp.name, shade.shade), shade.hex,
    ])))
    setApplying(true)
    try {
      if (import.meta.env.DEV) {
        const response = await fetch('/api/primitivo/apply', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(colors),
        })
        if (!response.ok) throw new Error(await response.text())
      } else {
        applyColorPrimitives(colors)
      }
      notifyApply({
        title: import.meta.env.DEV ? 'Color primitives applied to the workspace.' : 'Color primitives applied in this browser.',
        tone: 'success',
      })
    } catch (error) {
      notifyApply({
        title: error instanceof Error ? error.message : 'Could not apply color primitives.',
        tone: 'error',
      })
    } finally {
      setApplying(false)
    }
  }

  return (
    <main className="primitivo" aria-label="Primitives">
      <section className="primitivo-dock" aria-label="Palette settings" ref={dockRef}>
        {editor && (editor.rampId === null || editingRamp) && (
          <RampEditor key={editor.rampId ?? 'new'} ramp={editingRamp}
            definition={definitions.find(color => color.id === editingRamp?.id)}
            otherNames={ramps.filter(ramp => ramp.id !== editor.rampId).map(ramp => ramp.name)}
            onSave={saveRamp} onClose={closeEditor}
            onReset={() => {
              const definition = definitions.find(color => color.id === editor.rampId)
              if (definition) update({}, resetColorOverride(definition))
              closeEditor()
            }}
            onRemove={() => {
              if (!editingRamp) return
              const { [editingRamp.id]: removedName, ...rampNames } = recipe.rampNames
              void removedName
              update({
                rampNames,
                rampOrder: recipe.rampOrder.filter(id => id !== editingRamp.id),
                deletedRampIds: editingRamp.type === 'custom'
                  ? recipe.deletedRampIds : [...recipe.deletedRampIds, editingRamp.id],
                colorRamps: definitions.filter(definition => definition.id !== editingRamp.id).map(compactDefinition),
              })
              closeEditor(true)
            }}
          />
        )}
        <div className="primitivo-settings">
          <div className="primitivo-base-row">
            <ColorChip label="Brand color" value={brand} onChange={hex => {
              const primary = definitions.find(color => color.id === 'brand-primary')
              if (primary) update({ brand: hex }, editColorBase(primary, hex))
            }} />
            <Slider label="Neutral tint" size="s" value={recipe.neutralTint} min={0} max={100}
              formatValue={value => `${value}%`} onValueChange={neutralTint => update({ neutralTint })} />
          </div>
          <div className="primitivo-harmony-row">
            <Input as="select" size="s" aria-label="Harmony" value={recipe.harmony}
              onChange={event => {
                const harmony = event.target.value
                setEditor(null)
                update({ harmony })
              }}>
              {Object.entries(harmonies).map(([id, scheme]) => <option value={id} key={id}>{scheme.label}</option>)}
            </Input>
            {angle && <Slider label="Angle" aria-label="Harmony angle" size="s" min={angle.min} max={angle.max}
              value={recipe.harmonyAngles[recipe.harmony] ?? angle.default} formatValue={value => `${value}°`}
              onValueChange={value => update({ harmonyAngles: { ...recipe.harmonyAngles, [recipe.harmony]: value } })} />}
          </div>
          <div className="primitivo-action-pair">
            <Button id="primitivo-add" label="Add color" size="s" variant="secondary" fullWidth disabled={definitions.length >= 116}
              onClick={event => setEditor({ rampId: null, trigger: event.currentTarget })} />
            <Button label="Apply" size="s" fullWidth loading={applying} disabled={applying} onClick={() => void applyPalette()} />
          </div>
        </div>
        <p className="primitivo-status" role="status">{storageError ? 'Browser storage is unavailable. Changes are kept for this session.' : ''}</p>
      </section>
      <section aria-label="Palette">
        <div className="primitivo-table-wrap" role="region" aria-label="Color scale table" tabIndex={0} ref={tableWrapRef}>
          <table className="primitivo-table" aria-label="Color scales and shades">
            <thead>
              <tr>
                <th scope="col">{ramps.length} scales</th>
                {SHADE_STEPS.map((step: number) => (
                  <th key={step} scope="col" ref={step === 500 ? middleShadeRef : undefined}>{step}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {ramps.map(ramp => (
                <tr key={ramp.id}>
                  <th scope="row">
                    <button {...touchPress} className="primitivo-ramp-name" type="button" aria-label={`Edit ${ramp.name}`} title={ramp.name}
                      onClick={event => setEditor({ rampId: ramp.id, trigger: event.currentTarget })}>
                      {ramp.name}
                    </button>
                    {ramp.brandSyncName && <span className="primitivo-ramp-meta">From {ramp.brandSyncName}</span>}
                  </th>
                  {ramp.generatedScale.map(shade => {
                    const lightness = `L ${Math.round(shade.l * 1000) / 10}`
                    const chroma = `C ${shade.c.toFixed(3)}`
                    const hue = `H ${Math.round(shade.h * 10) / 10}°`
                    return (
                      <td className="primitivo-swatch-cell" key={shade.shade}
                        style={{
                          '--swatch-fallback': shade.hex,
                          '--swatch-color': shade.css,
                          '--swatch-text': swatchTextColor(shade.hex),
                        } as CSSProperties}>
                        <div className="primitivo-swatch">
                          <span>{lightness}</span>
                          <span>{chroma}</span>
                          <span>{hue}</span>
                        </div>
                      </td>
                    )
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      <ToastViewport />
    </main>
  )
}
