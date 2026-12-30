import { Button } from '../../components/Button/Button'
import type { Entry } from './model'
import { Icon } from '../../components/Icon/Icon'
import { useChipScroll } from './useChipScroll'
import { featureLabel, toggleFeature } from './featureNames'

type Settings = Record<string, boolean>
export function FeatureBar({ item, family, settings, updateSettings, features, labels }: {
  item: Entry; family?: string; settings: Settings; updateSettings: (next: Settings) => void
  features: string[]; labels?: Record<string, string>
}) {
  const allCaps = item.features.includes('smcp') && item.features.includes('c2sc')
  const filtered = Object.values(settings).some(Boolean)
  const bar = useChipScroll(filtered)
  return <>
    {features.length > 0 &&
      <div {...bar} className="fp-features" role="group" aria-label="OpenType">
        <Button className="fp-reset" aria-hidden={!filtered} tabIndex={filtered ? 0 : -1} size="xs" variant="secondary"
          aria-label="Reset OpenType" icon={<Icon name="cross-medium" variant="stroke" />} onClick={() => updateSettings({})} />
        {family && labels && features.map(tag => {
          const combined = allCaps && tag === 'c2sc'
          const pressed = !!settings[tag]
          const name = combined ? 'All small caps' : featureLabel(tag, item.featureNames?.[tag])
          const title = name === tag ? tag : name + ' (' + tag + ')'
          const sample = tag === 'smcp' || combined ? 'Tt' : labels[tag]
          return <Button key={tag} title={title} aria-label={title} size="xs" label={sample || tag}
            className={sample ? 'fp-glyphs' : undefined}
            style={sample ? { '--fp-family': family, fontStyle: item.slant, fontFeatureSettings: combined ? '"smcp", "c2sc"' : `"${tag}"` } as React.CSSProperties : undefined}
            aria-pressed={pressed} variant={pressed ? 'primary' : 'outline'}
            onClick={() => updateSettings(toggleFeature(settings, tag))} />
        })}
      </div>
    }
  </>
}
