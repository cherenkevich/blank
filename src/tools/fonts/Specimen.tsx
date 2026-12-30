import { type ReactNode } from 'react'
import { type Entry, label, weight } from './model'
import { cssWeight, usePreview } from './loading'
import { Typography } from './Typography'

function Sample({ item, children }: { item: Entry; children: ReactNode }) {
  const { ref, family, failed } = usePreview(item)
  return <div ref={ref} style={{ fontFamily: family, fontStyle: item.slant, fontWeight: cssWeight(weight(item)),
    visibility: family || failed ? 'visible' : 'hidden' }}>
    {failed ? <small>This file could not be displayed.</small> : children}
  </div>
}

export function Specimen({ styles, item, select }: { styles: Entry[]; item: Entry; select: (item: Entry) => void }) {
  const axes = Object.entries(item.axes).map(([tag,a]) => tag + ' (' + a.name + ') ' + a.min + '–' + a.max + ', default ' + a.default)
  const fields = {
    Family: item.family, 'Typographic family': item.preferred, Subfamily: item.subfamily,
    Style: item.style || item.subfamily, Manufacturer: item.manufacturer, Designer: item.designer,
    Version: item.version, Weight: item.weight, Slant: item.slant === 'normal' ? 'Upright' : item.slant,
    Glyphs: item.glyphs, File: item.format + ' · ' + item.size.toLocaleString() + ' bytes',
    Path: item.path, 'Variable axes': axes.join(' · '), OpenType: item.features.join(' '),
  }
  return <>
    <header><small>{item.group}{!item.manufacturer && item.group !== 'Unknown foundry' && ' (folder)'}</small>
      <h2>{item.title}{!item.preferred && !item.family && <small>From folder or file name</small>}</h2><small>{label(item)} · {item.format}</small></header>
    {item.file ? <Sample item={item}>
      <div className="fp-aa">Aa</div>
      <div className="fp-alphabet">ABCDEFGHIJKLMNOPQRSTUVWXYZ<br/>abcdefghijklmnopqrstuvwxyz<br/>0123456789 !?.,:; “ ” &amp; @ # % ( )</div>
      <p>The morning train followed the river through a valley of quiet towns. By noon, the last of the fog had lifted and the hills came into view.</p>
    </Sample> : <p>Use {'webkitdirectory' in document.createElement('input') ? 'Rescan' : 'Add files'} to reconnect the files for preview.</p>}
    <section><h3>Styles</h3>{styles.map(style => <div className="fp-row" key={style.id}>
      <button className="fp-link" aria-pressed={style === item} title={style.path} onClick={() => select(style)}>{label(style)} · {style.format}</button>
      {style.file && <Sample item={style}><div className="fp-line">A journey of 1,000 miles</div></Sample>}
    </div>)}</section>
    <section><h3>File details</h3>
      <dl>{Object.entries(fields).map(([name,value]) => <div key={name}><dt>{name}</dt><dd>{value || '—'}</dd></div>)}</dl>
      <details><summary>Character ranges</summary>{item.ranges || '—'}</details>
    </section>
    {item.file && <Typography styles={styles.filter(style => style.file)} />}
  </>
}
