import { useLayoutEffect, useRef, useState } from 'react'
import { type Entry, closest, label, weight } from './model'
import { usePreview } from './loading'

const roles = ['heading-l','heading-m','heading-s','heading-xs','body-l','body-m','body-s','body-xs',
  'label-l','label-m','label-s','accent']

function Row({ styles, role, emphasis }: { styles: Entry[]; role: string; emphasis: boolean }) {
  const token = '--blank-typography-' + role + '-'
  const key = token + 'font-weight' + (emphasis ? '-emphasis' : '')
  const node = useRef<HTMLDivElement>(null)
  const [requested, set] = useState(400)
  useLayoutEffect(() => { set(Number(getComputedStyle(node.current!).getPropertyValue(key))) }, [key])
  const item = closest(styles, requested)
  const { ref, family, failed } = usePreview(item)
  const axis = item.axes.wght
  const actual = axis ? Math.min(axis.max, Math.max(axis.min,requested)) : weight(item)
  const fallback = actual !== requested || item.slant !== 'normal' || (!axis && !item.weight)
  return <div ref={node} className="fp-row">
    <small>{role}{emphasis && ' emphasis'} · {requested}{fallback && ' → ' + label(item) + ' (' + actual + ')'}</small>
    <div ref={ref} style={{ fontFamily: family, fontWeight: 'var(' + key + ')',
      fontSize: 'var(' + token + 'font-size)', lineHeight: 'var(' + token + 'line-height)',
      letterSpacing: 'var(' + token + 'letter-spacing)', visibility: family || failed ? 'visible' : 'hidden' }}>
      {failed ? 'Preview unavailable' : 'The quick brown fox jumps over the lazy dog.'}
    </div>
  </div>
}

export function Typography({ styles }: { styles: Entry[] }) {
  return <section><h3>Typography</h3>
    {roles.map(role => <div key={role}>
      <Row styles={styles} role={role} emphasis={false} />
      {/^(body|heading)/.test(role) && <Row styles={styles} role={role} emphasis />}
    </div>)}
  </section>
}
