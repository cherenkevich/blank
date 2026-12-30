import { useId, useState, type CSSProperties } from 'react'
import { usePreview } from './loading'
import { readingStyle, weight, type Entry } from './model'
import { Badge } from '../../components/Badge/Badge'
import { Button } from '../../components/Button/Button'
import { Input } from '../../components/Input/Input'
import { Island } from '../../components/Island/Island'
import { ListItem } from '../../components/ListItem/ListItem'
import { Radio } from '../../components/Radio/Radio'
import { Segments } from '../../components/Segments/Segments'
import { Snackbar } from '../../components/Snackbar/Snackbar'

const menu = [
  { value: 'coffee', label: 'Coffee', drinks: [
    { name: 'Flat white', detail: 'Double shot, steamed milk', price: '€4.50' },
    { name: 'Espresso', detail: 'Single shot', price: '€2.80' },
  ] },
  { value: 'tea', label: 'Tea', drinks: [
    { name: 'Earl Grey', detail: 'Black tea, bergamot', price: '€3.50' },
    { name: 'Jasmine', detail: 'Green tea, jasmine flowers', price: '€3.80' },
  ] },
]

export function CafeSample({ family, item, styles, fontFeatureSettings }: {
  family?: string; item: Entry; styles: Entry[]; fontFeatureSettings: string
}) {
  const regular = item.axes.wght ? Math.max(item.axes.wght.min, Math.min(400, item.axes.wght.max)) : weight(item)
  const heavier = styles.filter(face => (face.slant ?? 'normal') === (item.slant ?? 'normal')
    && (face.axes.wght?.max ?? weight(face)) > regular)
  const emphasis = heavier.length ? readingStyle(heavier, Math.max(500, regular + 1)) : item
  const { family: emphasisFamily } = usePreview(emphasis, 'eager')
  const group = useId()
  const [category, setCategory] = useState(menu[0])
  const [choice, setChoice] = useState(0)
  const [name, setName] = useState('')
  const [added, setAdded] = useState(false)
  const drink = category.drinks[choice]
  return <Island className="fp-cafe" role="group" aria-label="Café menu preview"
    style={{ '--fp-family': family, '--fp-emphasis': emphasisFamily ?? family, fontFeatureSettings, visibility: family ? 'visible' : 'hidden' } as CSSProperties}>
    <Segments label="Drinks" layout="fill" items={menu} value={category.value}
      onValueChange={value => {
        setCategory(menu.find(item => item.value === value)!)
        setChoice(0)
        setAdded(false)
      }}
      sharedPanel={category.drinks.map(({ name, detail, price }, index) => {
        const id = group + index
        return <ListItem key={name} primary={name} secondary={detail} end={{ primary: price }}
          separator={index === 0} edgeToEdge action={{ controlId: id }}
          primaryIcon={index === 0 ? <Badge kind="compact-label" size="s" value="Popular" /> : undefined}
          lead={<Radio name={group} id={id} value={name} aria-label={name} checked={choice === index}
            onChange={() => { setChoice(index); setAdded(false) }} />} />
      })} />
    <Input aria-label="Name for pickup" placeholder="Name for pickup" autoComplete="off" value={name}
      onChange={event => { setName(event.target.value); setAdded(false) }} />
    <Button fullWidth label={added ? 'Remove from order' : 'Add to order · ' + drink.price}
      onClick={() => setAdded(!added)} />
    <div role="status">
      {added ? <Snackbar tone="positive" title={drink.name + ' added'}
        description={name.trim() ? 'Pickup for ' + name.trim() : 'Pick up at the counter'} />
        : <Snackbar tone="neutral" title="Pickup at the counter" description="Ready in 5–10 minutes" />}
    </div>
  </Island>
}
