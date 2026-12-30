export const sampleOnly = new Set(['ornm', 'nalt', 'crcy', 'dpng'])

const names = new Map(Object.entries({
  ornm: 'Ornaments', nalt: 'Alternate numerals', crcy: 'Currency', dpng: 'Dingbats',
  zero: 'Slashed zero', salt: 'Stylistic alternates', dlig: 'Discretionary ligatures',
  hlig: 'Historical ligatures', smcp: 'Small caps', c2sc: 'Capitals to small caps',
  pcap: 'Petite caps', c2pc: 'Capitals to petite caps', swsh: 'Swashes',
  cswh: 'Contextual swashes', titl: 'Titling alternates', hist: 'Historical forms', unic: 'Unicase',
}))

export function previewFeatures(features: string[]) {
  const available = new Set(features)
  return [
    ...[...names.keys()].filter(tag => available.has(tag)),
    ...[...available].filter(tag => /^ss(0[1-9]|1\d|20)$/.test(tag)).sort(),
    ...[...available].filter(tag => /^cv(?!00)\d\d$/.test(tag)).sort(),
  ]
}

export function featureLabel(tag: string, label?: string) {
  return label || names.get(tag) || tag
}

const exclusive = [['smcp', 'pcap'], ['c2sc', 'c2pc'], ['smcp', 'c2sc'], ['c2sc', 'pcap']]

export function toggleFeature(settings: Record<string, boolean>, tag: string) {
  const next = { ...settings, [tag]: !settings[tag] }
  if (next[tag]) {
    for (const other of exclusive.filter(group => group.includes(tag)).flat()) {
      if (other !== tag) delete next[other]
    }
  }
  return next
}
