import type { previewCuts } from './model'

export const tags = ['UI', 'Display', 'Text'] as const
export type Tag = typeof tags[number]
export type FamilyTags = Record<string, Tag[]>

// Editorial defaults. Explicit local choices always take precedence.
// UI requires a foundry recommendation, a product commission or a verified
// component review. Screen reading, coding and signage alone do not qualify.
const candidates: Record<string, string[]> = {
  'bold monday': ['IBM Plex Sans'], // https://github.com/IBM/plex
  'commercial-type': ['Graphik'],
  'llc contrast foundry (llc cofo)': ['CoFo Sans'],
  dinamo: ['ABC Areal'], // https://abcdinamo.com/news/areal-a-refresh-of-arial-made-for-are-na
  'evil martians': ['Martian Grotesk'], // https://evilmartians.com/products/martian-grotesk
  'pangram-pangram': ['PP Neue Montreal'], // https://pangrampangram.com/blogs/journal/best-digital-fonts
  rsms: ['Inter'],
  vercel: ['Geist'], // https://vercel.com/blog/introducing-geist-serif
  'yep! type foundry': ['Innovator Grotesk'], // https://yeptype.com/fonts/innovator-grotesk
}

// Earlier versions saved every suggested family alongside personal choices.
// Ignore withdrawn suggestions in those bulk snapshots, never in per-cut edits.
const withdrawn: Record<string, string[]> = {
  brownfox: ['Formular', 'Gerbera'],
  colophon: ['DM Sans', 'Apercu Pro', 'Basis Grotesque Pro'],
  'commercial-type': ['Styrene B'],
  cstm: ['Navigo'],
  dinamo: ['ABC Diatype'],
  fragtype: ['Instrument Sans'],
  'grilli-type': ['GT America'],
  'indian type foundry': ['Satoshi'],
  klim: ['Geograph', 'National 2', 'Söhne'],
  'swiss typefaces': ['Suisse Intl', 'Euclid Square', 'Suisse Sign', 'Suisse Screen'],
}

function familyKeys(groups: Record<string, string[]>) {
  return Object.entries(groups).flatMap(([id, names]) =>
    names.map(name => JSON.stringify([id, name.toLowerCase()])))
}

const uiSuggestions = familyKeys(candidates)
const withdrawnKeys = new Set(familyKeys(withdrawn))

function readSnapshot(raw: string | null) {
  const snapshot = JSON.parse(raw ?? '{}')
  if (uiSuggestions.every(key => Object.hasOwn(snapshot, key))) {
    for (const key of withdrawnKeys) {
      if (Array.isArray(snapshot[key])) snapshot[key] = snapshot[key].filter((tag: string) => tag !== 'UI')
    }
  }
  return snapshot
}

// A family qualifies when any of its catalogued cuts serves that purpose.
// Text means sustained reading. Druk Text is small display type.
const familyUses: Record<string, Record<string, Tag[]>> = {
  rsms: { Inter: ['Display', 'Text'] },
  'commercial-type': {
    Austin: ['Display'],
    Canela: ['UI', 'Display', 'Text'],
    'Dala Floda': ['Display'],
    Druk: ['Display'],
    'Giorgio Sans': ['Display'],
    Graphik: ['Display', 'Text'],
    'Guardian Egyptian': ['Display', 'Text'],
    Lyon: ['Display', 'Text'],
    Publico: ['Display', 'Text'],
    'Publico Text Mono': ['Display'],
    Stag: ['Display'],
    'Stag Sans': ['Display', 'Text'],
    'Styrene A': ['Display'],
    'Styrene B': ['Text'],
  },
  'llc contrast foundry (llc cofo)': {
    'CoFo Chimera': ['Display'],
    'CoFo Gothic': ['Display'],
    'CoFo Peshka Variable V0.1': ['Display'],
    'CoFo Robert': ['Text'],
    'CoFo Sans': ['Text'],
    'CoFo Sans Mono': ['Text'],
    'CoFo Sans Pixel': ['Display'],
    'CoFo Sans Semi-Mono': ['Text'],
    'CoFo Sona': ['Display', 'Text'],
  },
}

// Family tags are a union. Only show a tag on a particular cut when it applies there.
// New reviews are per cut. Older family snapshots predate these assignments.
const reviewedCuts: Record<string, Record<string, Tag[]>> = {
  'typetype': {
    'TT Wellingtons': ['Display', 'Text'],
  },
  'type salon': {
    'Spektra Condensed': ['Display'],
    'Spektra': ['Display'],
  },
  'superior type': {
    'Lenora Premium': ['Display'],
  },
  'serebryakov': {
    'Displace 2.0': ['Display'],
    'Nekst': ['Display', 'Text'],
  },
  'nikita kanarev': {
    'Archaism': ['Display'],
  },
  'josh puckett': {
    'Allo': ['UI', 'Display', 'Text'],
    'Allo Variable Friendly': ['UI', 'Display', 'Text'],
  },
  'indian type foundry': {
    'Satoshi': ['Display', 'Text'],
  },
  'ilya naumoff': {
    'Stravinsky': ['Display'],
  },
  'good type foundry': {
    'Adieu': ['Display'],
  },
  'georg duffner': {
    'EB Garamond': ['Text'],
  },
  'florian karsten': {
    'FK Screamer': ['Display'],
    'Space Grotesk': ['Display', 'Text'],
  },
  'anna seslavinskaya': {
    'HealthGoth': ['Display'],
  },
  'alexandra korolkova': {
    'Leksa': ['Text'],
    'Leksa Sans': ['Display', 'Text'],
  },
  'abstrkt': {
    'Lineatura': ['Display'],
    'Nowie Vremena': ['Display', 'Text'],
  },
  'daria zorkina': {
    'Flicker': ['Display'],
    'Flicker Distorted 25%': ['Display'],
    'Flicker Distorted 50%': ['Display'],
    'Flicker Distorted 75%': ['Display'],
    'Flicker Distorted 100%': ['Display'],
  },
  'adobe': {
    'Arno Pro': ['Text'],
    'Arno Pro Caption': ['Text'],
    'Arno Pro Display': ['Display'],
    'Arno Pro SmText': ['Text'],
    'Arno Pro Subhead': ['Display'],
  },
  'oh no type company': {
    'Obviously Wide': ['Display'],
    'Degular Text': ['Text'],
    'Degular': ['Display', 'Text'],
    'Degular Display': ['Display'],
    'Degular Mono': ['Text'],
    'Obviously': ['Display'],
    'Vulf Mono': ['Display'],
    'Vulf Sans': ['Display', 'Text'],
  },
  'pangram-pangram': {
    'PP Gosha Sans': ['UI', 'Display', 'Text'],
    'PP Grafier': ['Display', 'Text'],
    'PP Grafier Display': ['Display'],
    'PP Neue Corp': ['Display', 'Text'],
    'PP Neue Corp Wide': ['Display'],
    'PP Neue Corp Tight': ['Display'],
    'PP Neue Corp Narrow': ['Display'],
    'PP Neue Corp Extended': ['Display'],
    'PP Neue Corp Condensed': ['Display'],
    'PP Neue Corp Compressed': ['Display'],
    'PP Neue Corp Compact': ['Display', 'Text'],
    'PP Neue Machina': ['Display'],
    'PP Neue Machina Plain': ['Display', 'Text'],
    'PP Neue Machina Inktrap': ['Display'],
    'PP Neue Montreal': ['UI', 'Display', 'Text'],
    'PP Neue World': ['Display'],
    'PP Neue World Extended': ['Display'],
    'PP Neue World Condensed': ['Display'],
    'PP Pangram Sans': ['Display', 'Text'],
    'PP Pangram Sans Slim': ['Display'],
    'PP Pangram Sans Narrow': ['Display', 'Text'],
    'PP Pangram Sans Condensed': ['Display'],
    'PP Pangram Sans Compressed': ['Display'],
    'PP Pangram Sans Compact': ['Display', 'Text'],
    'PP Pangram Sans Rounded': ['Display'],
    'PP Pangram Sans Rounded Slim': ['Display'],
    'PP Pangram Sans Rounded Narrow': ['Display'],
    'PP Pangram Sans Rounded Compressed': ['Display'],
    'PP Pangram Sans Rounded Compact': ['Display'],
    'PP Right Grotesk Text': ['Text'],
    'PP Right Grotesk': ['Display'],
    'PP Right Grotesk Wide': ['Display'],
    'PP Right Grotesk Tight': ['Display'],
    'PP Right Grotesk Text Wide': ['Text'],
    'PP Right Grotesk Text Spatial': ['Text'],
    'PP Right Grotesk Text Compact': ['Text'],
    'PP Right Grotesk Tall': ['Display'],
    'PP Right Grotesk Spatial': ['Display'],
    'PP Right Grotesk Narrow': ['Display'],
    'PP Right Grotesk Compact': ['Display'],
  },
  'production-type': {
    'Cardinal Classic Mid': ['Text'],
    'Cardinal Classic Long': ['Display'],
    'Cardinal Classic Short': ['Text'],
    'Antique Gothic': ['Display'],
    'Cardinal Classic': ['Display', 'Text'],
    'Cardinal Elite': ['Display'],
    'Cardinal Fruit': ['Display'],
    'Cardinal Photo': ['Display'],
    'Signal': ['Display'],
    'Spectral': ['Text'],
    'Spectral SC': ['Display'],
    'Stratos': ['Display', 'Text'],
    'Tesseract': ['Text'],
    'Tesseract Display': ['Display'],
  },
  'bold monday': {
    'IBM Plex Mono': ['Text'],
    'IBM Plex Serif': ['Display', 'Text'],
    'IBM Plex Sans': ['UI', 'Display', 'Text'],
  },
  'evil martians': {
    'Martian Grotesk': ['UI', 'Display'],
    'Martian Grotesk Condensed': ['Display'],
    'Martian Grotesk Narrow': ['Display', 'Text'],
    'Martian Grotesk Semi Wide': ['Display'],
    'Martian Grotesk Wide': ['Display'],
    'Martian Grotesk Extra Wide': ['Display'],
    'Martian Grotesk Ultra Wide': ['Display'],
    'Martian Mono': ['Text'],
    'Martian Mono Condensed': ['Text'],
    'Martian Mono SemiCondensed': ['Text'],
    'Martian Mono SemiExpanded': ['Text'],
  },
  'vercel': {
    'Geist': ['UI', 'Display', 'Text'],
    'Geist Mono': ['Text'],
    'Geist Pixel': ['Display'],
    'Geist Pixel Circle': ['Display'],
    'Geist Pixel Grid': ['Display'],
    'Geist Pixel Line': ['Display'],
    'Geist Pixel Square': ['Display'],
    'Geist Pixel Triangle': ['Display'],
  },
  'yep! type foundry': {
    'Innovator Grotesk': ['UI'],
  },
  'amelie-dumont': {
    'Ductus': ['Display'],
    'Ductus Mono': ['Display'],
    'FrakturMeta': ['Display'],
    'MetaAccanthis': ['Display'],
    'MetaAccanthisAlternate': ['Display'],
    'MetafrakturLinear': ['Display'],
    'MetatexturaLinear': ['Display'],
  },
  'brownfox': {
    'Activist': ['Display'],
    'Formular': ['Display', 'Text'],
    'Formular Mono': ['Text'],
    'Geometria': ['Display', 'Text'],
    'Gerbera': ['Display', 'Text'],
    'Institut': ['Display'],
  },
  'paratype': {
    'Bodoni PT Text': ['Text'],
    'Bodoni PT Display': ['Display'],
    'Bodoni PT Subhead': ['Display'],
    'Circe': ['Display', 'Text'],
    'Circe Slab C': ['Display', 'Text'],
    'Futura New': ['Display', 'Text'],
    'Futura New Condensed': ['Display'],
  },
  'colophon': {
    'DM Sans 9pt': ['Text'],
    'Apercu Pro': ['Display', 'Text'],
    'Basis Grotesque Pro': ['Display', 'Text'],
    'Mabry Pro': ['Display', 'Text'],
    'DM Sans': ['Text'],
    'DM Serif Text': ['Text'],
    'DM Serif Display': ['Display'],
  },
  'nathan laurent': {
    'Granturismo Condensed': ['Display'],
    'Granturismo Extended': ['Display'],
    'Bilden': ['Display'],
    'Format': ['Display', 'Text'],
    'Frames Part One': ['Display'],
    'Granturismo': ['Display'],
    'Liga Sans': ['Display'],
  },
  'fragtype': {
    'Instrument Sans': ['Display', 'Text'],
    'Instrument Sans Condensed': ['Display'],
    'Instrument Sans SemiCondensed': ['Text'],
    'Outfit': ['Display', 'Text'],
  },
  'kometa typefaces': {
    '( K ) Uniforma': ['Display', 'Text'],
    'Attila Sans Classic Basic': ['Display', 'Text'],
    'Attila Sans Sharp Basic': ['Display'],
    'Attila Sans Uniform Basic': ['Display', 'Text'],
  },
  'monotype': {
    'DIN': ['Display', 'Text'],
    'DIN Condensed': ['Display'],
    'DIN Slab': ['Display', 'Text'],
    'DIN Slab Condensed': ['Display'],
    'Optima LT Pro': ['Display', 'Text'],
  },
  'nick shinn': {
    'Scotch Modern': ['Text'],
    'Scotch Micro': ['Text'],
    'Scotch Modern Display': ['Display'],
  },
  'optimo sarl': {
    'JJannon': ['Text'],
    'JJannon Display': ['Display'],
    'Px Grotesk': ['Display', 'Text'],
  },
  'd0uble zer0': {
    '00 Eckmania': ['Display'],
    '00 Eckmania Display': ['Display'],
    '00 Quatorze': ['Display', 'Text'],
    '00 Quatorze Display': ['Display'],
    '00 Quatorze Mono': ['Text'],
    '00 Quatorze Mono Display': ['Display'],
    '00 Wagram': ['Text'],
    '00 Wagram Display': ['Display'],
    '00 Wagram Fine': ['Display'],
    '00 Wagram Mono': ['Text'],
    '00 Wagram Mono Display': ['Display'],
    '00 Wagram Mono Fine': ['Display'],
    '00 Wagram Mono Slab': ['Text'],
    '00 Wagram Slab': ['Text'],
  },
  'swiss typefaces': {
    'Euclid Circular A': ['Display', 'Text'],
    'Euclid Circular B': ['Display', 'Text'],
    'Euclid Flex': ['Display'],
    'Euclid Square': ['Display', 'Text'],
    'Euclid Triangle': ['Display', 'Text'],
    'SangBleu Empire': ['Display'],
    'SangBleu Kingdom': ['Display', 'Text'],
    'SangBleu Republic': ['Text'],
    'SangBleu Sunrise': ['Display'],
    'SangBleu Versailles': ['Display', 'Text'],
    "Suisse Int'l Condensed": ['Display'],
    "Suisse Int'l Mono": ['Text'],
    'Suisse Intl': ['Display', 'Text'],
    'Suisse Neue': ['Text'],
    'Suisse Screen': ['Text'],
    'Suisse Sign': ['Display'],
    'Suisse Works': ['Text'],
  },
  'tribby type': {
    'Elastic': ['Display'],
  },
  'typothèque de l’esa le 75': {
    'Acte': ['Display'],
    'Briz': ['Display'],
    'Der75': ['Display'],
    'Ductus': ['Display'],
    'FOURMI': ['Display'],
    'Goozette': ['Display'],
    'Marion': ['Display'],
    'Noloice': ['Display'],
    'Panton': ['Display'],
    'Scorpius': ['Display'],
    'simple': ['Display'],
    'SpaceNotoriousRounded': ['Display'],
    'SUPER-CLIP': ['Display'],
    'SuperNotoriousTordue': ['Display'],
    'wavy': ['Display'],
    'Yunik': ['Display'],
  },
  klim: {
    'Calibre': ['Display', 'Text'],
    'Domaine Text': ['Text'],
    'Domaine Display': ['Display'],
    'Domaine Display Condensed': ['Display'],
    'Domaine Display Narrow': ['Display'],
    'Domaine Sans Text': ['Text'],
    'Domaine Sans Display': ['Display'],
    'Domaine Sans Fine': ['Display'],
    'Financier Text': ['Text'],
    'Financier Display': ['Display'],
    'Founders Grotesk Text': ['Text'],
    'Founders Grotesk': ['Display'],
    'Founders Grotesk Condensed': ['Display'],
    'Founders Grotesk X-Condensed': ['Display'],
    'Founders Grotesk Mono': ['Text'],
    'Geograph': ['Display', 'Text'],
    'Manuka': ['Display'],
    'Manuka Condensed': ['Display'],
    'Manuka Slab': ['Display'],
    'Metric': ['Display', 'Text'],
    'National 2': ['Display', 'Text'],
    'National 2 Compressed': ['Display'],
    'National 2 Condensed': ['Display'],
    'National 2 Narrow': ['Text'],
    'Signifier': ['Display', 'Text'],
    'Söhne': ['Display', 'Text'],
    'Söhne Breit': ['Display'],
    'Söhne Schmal': ['Display'],
    'Söhne Mono': ['Text'],
    'Tiempos Text': ['Text'],
    'Tiempos Fine': ['Display'],
  },
  velvetyne: {
    'Abordage': ['Display', 'Text'],
    'AMDAL': ['Display'],
    'Anthony': ['Display'],
    'Basalte': ['Display'],
    'Basalte Fond': ['Display'],
    'Basalte Multicolor': ['Display'],
    'Basalte Volume': ['Display'],
    'Basteleur': ['Display'],
    'CirrusCumulus': ['Display'],
    'Combat': ['Display'],
    'Compagnon': ['Display', 'Text'],
    'Director': ['Text'],
    'Equateur': ['Display'],
    'Feroniapi': ['Display'],
    'FT88': ['Display'],
    'FT88 Expanded': ['Display'],
    'FT88 Gothique': ['Display'],
    'FT88 School': ['Display'],
    'Interlope': ['Display'],
    'jgs': ['Display'],
    'jgs_Font': ['Display'],
    'jgs5': ['Display'],
    'jgs7': ['Display'],
    'Latitude': ['Display'],
    'Lineal': ['Display'],
    'Louise': ['Display'],
    'Outward': ['Display'],
    'PicNic': ['Display'],
    'Pilowlava': ['Display'],
    'Resistance': ['Display'],
    'Sligoil': ['Text'],
    'Steps-Mono': ['Display'],
    'Terminal Grotesque': ['Display'],
    'Terminal Grotesque Open': ['Display'],
    'TINY 5x3': ['Display'],
    'Trickster': ['Display'],
    'Velvelyne': ['Display'],
  },
  typotheque: {
    'Brioni Text Pro': ['Text'],
    'Brioni Pro': ['Display'],
    'Brioni Sans Pro': ['Display', 'Text'],
    'Fedra Sans Condensed Std': ['Text'],
    'Fedra Sans Pro': ['Display', 'Text'],
    'Fedra Serif A Pro': ['Text'],
    'Fedra Serif B Pro': ['Text'],
    'Greta Mono Pro': ['Text'],
    'Greta Text Pro': ['Text'],
    'Greta Display Narrow Pro': ['Display'],
    'Greta Display Pro': ['Display'],
    'Greta Grande Narrow Pro': ['Display'],
    'Greta Grande Pro': ['Display'],
    'Greta Sans Pro': ['Display', 'Text'],
    'Greta Sans Compressed Pro': ['Display'],
    'Karloff Negative Pro': ['Display'],
    'Karloff Neutral Pro': ['Display'],
    'Karloff Positive Pro': ['Display'],
    'Lava Pro': ['Text'],
    'Marlene': ['Text'],
    'Marlene Grande': ['Display'],
    'Parmigiano Text Pro': ['Text'],
    'Parmigiano Caption Pro': ['Text'],
    'Parmigiano Headline Pro': ['Display'],
    'Parmigiano Piccolo Pro': ['Text'],
    'Thema': ['Display', 'Text'],
    'William Text Pro': ['Text'],
    'William Display Pro': ['Display'],
    'William Subhead Pro': ['Display'],
    'William Text Std': ['Display'],
  },
  cstm: {
    'CSTM XPRMNTL 01': ['Display'],
    'CSTM Xprmntl 02': ['Display'],
    'CSTM Xprmntl 03': ['Display'],
    'Kazimir': ['Display'],
    'Kazimir Display': ['Display'],
    'Kazimir Text': ['Text'],
    'Navigo': ['Display', 'Text'],
    'Pilar': ['Display'],
    'Loos': ['Text'],
    'Loos Compressed': ['Display'],
    'Loos Condensed': ['Display'],
    'Loos Wide': ['Display'],
    'Loos ExtraWide': ['Display'],
    'Loos Extended': ['Display'],
    'Maregraphe Caption': ['Text'],
    'Maregraphe Text': ['Text'],
    'Maregraphe Display': ['Display'],
    'Maregraphe Poster': ['Display'],
  },
  dinamo: {
    'Favorit Expanded': ['Display'],
    'Favorit Extended': ['Display'],
    'ABC Areal Mono': ['Text'],
    'ABC Areal Semi Mono': ['Text'],
    'ABC Areal Superfamily': ['Text'],
    'ABC Diatype': ['Display', 'Text'],
    'ABC Diatype Mono': ['Text'],
    'ABC Diatype Semi-Mono': ['Text'],
    'ABC Monument Grotesk': ['Display', 'Text'],
    'ABC Monument Grotesk Mono': ['Text'],
    'ABC Monument Grotesk Semi-Mono': ['Text'],
    'Favorit': ['Display', 'Text'],
    'Favorit Mono': ['Text'],
    'Favorit Pro': ['Display', 'Text'],
    'Whyte Inktrap': ['Display'],
  },
  'grilli-type': {
    'GT Alpina': ['Display', 'Text'],
    'GT Alpina Fine': ['Display'],
    'GT Alpina Typewriter': ['Text'],
    'GT America': ['Display', 'Text'],
    'GT America Extended': ['Display'],
    'GT America Expanded': ['Display'],
    'GT America Condensed': ['Display'],
    'GT America Compressed': ['Display'],
    'GT America Mono': ['Text'],
    'GT Eesti Pro Text': ['Text'],
    'GT Eesti Pro Display': ['Display'],
    'GT Flexa': ['Display', 'Text'],
    'GT Flexa X Expanded': ['Display'],
    'GT Flexa X Compressed': ['Display'],
    'GT Flexa Extended': ['Display'],
    'GT Flexa Expanded': ['Display'],
    'GT Flexa Condensed': ['Display'],
    'GT Flexa Compressed': ['Display'],
    'GT Flexa Mono': ['Text'],
    'GT Pressura': ['Display', 'Text'],
    'GT Pressura Text': ['Text'],
    'GT Pressura Extended Text': ['Text'],
    'GT Pressura Extended': ['Display'],
    'GT Pressura Mono': ['Text'],
    'GT Super Text': ['Text'],
    'GT Super Display': ['Display'],
  },
  djr: {
    'Fern': ['Text'],
    'Fern Text': ['Text'],
    'Fern Micro': ['Text'],
    'Fern Titling Caps': ['Display'],
    'Fit Skyline': ['Display'],
    'Fit Compressed': ['Display'],
    'Fit Extra Condensed': ['Display'],
    'Fit Condensed': ['Display'],
    'Fit': ['Display'],
    'Fit Wide': ['Display'],
    'Fit Extra Wide': ['Display'],
    'Fit Extended': ['Display'],
    'Fit Extra Extended': ['Display'],
    'Fit Ultra Extended': ['Display'],
    'Forma DJR Micro': ['Text'],
    'Forma DJR Text': ['Text'],
    'Forma DJR Deck': ['Display'],
    'Forma DJR Display': ['Display'],
    'Forma DJR Banner': ['Display'],
    'Gimlet': ['Display', 'Text'],
    'Gimlet Text': ['Text'],
    'Gimlet Text Narrow': ['Text'],
    'Gimlet Text Condensed': ['Text'],
    'Gimlet Text Compressed': ['Text'],
    'Gimlet Micro': ['Text'],
    'Gimlet Micro Narrow': ['Text'],
    'Gimlet Micro Condensed': ['Text'],
    'Gimlet Micro Compressed': ['Text'],
    'Gimlet Display': ['Display'],
    'Gimlet Display Narrow': ['Display'],
    'Gimlet Display Condensed': ['Display'],
    'Gimlet Display Compressed': ['Display'],
    'Input Mono': ['Text'],
    'Input Mono Narrow': ['Text'],
    'Input Mono Condensed': ['Text'],
    'Input Mono Compressed': ['Text'],
    'Input Sans': ['Text'],
    'Input Sans Narrow': ['Text'],
    'Input Sans Condensed': ['Text'],
    'Input Sans Compressed': ['Text'],
    'Input Serif': ['Text'],
    'Input Serif Narrow': ['Text'],
    'Input Serif Condensed': ['Text'],
    'Input Serif Compressed': ['Text'],
    'Job Clarendon': ['Display'],
    'Job Clarendon Condensed': ['Display'],
    'Job Clarendon Extra Condensed': ['Display'],
    'Job Clarendon Compressed': ['Display'],
    'Job Clarendon Skyline': ['Display'],
    'Megazoid': ['Display'],
    'Warbler': ['Display', 'Text'],
    'Warbler Text': ['Text'],
    'Warbler Deck': ['Display'],
    'Warbler Display': ['Display'],
    'Warbler Banner': ['Display'],
  },
  'hoefler & co.': {
    'Mercury Display': ['Display'],
    'Mercury Text': ['Text'],
    'Mercury SSm': ['Text'],
  },
  // https://www.typemates.com/news/all-about-variation-gratimo-and-grato
  // https://www.typemates.com/fonts/cera-pro
  typemates: {
    'Cera Pro': ['UI', 'Display', 'Text'],
    'Cera Compact': ['UI', 'Display', 'Text'],
    'Cera Condensed': ['UI', 'Display'],
    'Cera Round': ['UI', 'Display', 'Text'],
    'Cera Round Shine': ['Display'],
    'Cera Brush': ['Display'],
    'Cera Stencil': ['Display'],
    'Gratimo Classic': ['UI', 'Text'],
    'Gratimo Grotesk': ['UI', 'Text'],
    'Grato Classic': ['UI', 'Display'],
    'Grato Grotesk': ['UI', 'Display'],
    'Grato Marker': ['Display'],
  },
  // https://rosettatype.com/articles/2014-11-26-on-skolar-sans/
  'rosetta type foundry': {
    'Skolar PE': ['Text'],
    'Skolar Sans PE': ['UI', 'Text'],
    'Skolar Sans PE Compressed': ['Text'],
    'Skolar Sans PE Condensed': ['Text'],
    'Skolar Sans PE Extended': ['Display', 'Text'],
  },
}

const cutUses: Record<string, Record<string, Tag[]>> = {
  rsms: { Inter: ['UI', 'Text'], 'Inter Display': ['Display'] },
  'commercial-type': {
    Canela: ['Display'],
    'Canela Condensed': ['Display'],
    'Canela Deck': ['Display'],
    'Canela Text': ['UI', 'Text'],
    Druk: ['Display'],
    'Druk Wide': ['Display'],
    'Druk Condensed': ['Display'],
    'Druk XCondensed': ['Display'],
    'Druk XXCondensed': ['Display'],
    'Druk Text': ['Display'],
    'Druk Text Wide': ['Display'],
    Graphik: ['UI', 'Display', 'Text'],
    'Graphik Compact': ['UI'],
    'Guardian Egyptian': ['Display'],
    'Guardian Text Egyptian': ['Text'],
    'Lyon Display': ['Display'],
    'Lyon Text': ['Text'],
    'Publico Banner': ['Display'],
    'Publico Headline': ['Display'],
    'Publico Text': ['Text'],
  },
}

export const abbreviations: Record<Tag, string> = { UI: 'UI', Display: 'D', Text: 'T' }

const oldCutKey = 'blank.fonts.cut-tags'
const cutKey = 'blank.fonts.cut-tags.v2'

// Retiring Neutral left empty overrides indistinguishable from manual clears.
// Reset those once for catalogued cuts. Keep the original snapshot for recovery.
function catalogKeys() {
  const keys = new Set(uiSuggestions)
  for (const source of [familyUses, cutUses, reviewedCuts]) {
    for (const [id, entries] of Object.entries(source)) {
      for (const name of Object.keys(entries)) keys.add(JSON.stringify([id, name.toLowerCase()]))
    }
  }
  return keys
}

export function migrateTag(tag: string) {
  return tag === 'Quirky' || tag === 'Headlines' ? 'Display' : tag
}

function storedTags(values: string[]) {
  const migrated = values.map(migrateTag)
  return tags.filter(tag => migrated.includes(tag))
}

export function readCutTags(): FamilyTags {
  const result: FamilyTags = {}
  try {
    const current = localStorage.getItem(cutKey)
    const saved = JSON.parse(current ?? localStorage.getItem(oldCutKey) ?? '{}')
    const reset = current === null ? catalogKeys() : undefined
    for (const [key, values] of Object.entries(saved)) {
      if (!Array.isArray(values)) continue
      if (reset?.has(key) && values.every(value => value === 'Neutral')) continue
      result[key] = storedTags(values)
    }
  } catch {
    // The catalog works without local storage.
  }
  return result
}

export function taggedCuts(
  foundry: string, cuts: ReturnType<typeof previewCuts>, legacy: Tag[] | undefined, overrides: FamilyTags,
) {
  const reviewed = reviewedCuts[foundry]
  const known = reviewed ?? cutUses[foundry]
  const assigned = new Set(cuts.flatMap(cut => known?.[cut.name] ?? []))
  return cuts.map(cut => {
    const key = JSON.stringify([foundry, cut.name.toLowerCase()])
    const defaults = known?.[cut.name] ?? []
    // Old Cera edits belonged to the single preview, now Cera Pro.
    const saved = overrides[key] ?? (foundry === 'typemates' && cut.name === 'Cera Pro'
      ? overrides[JSON.stringify([foundry, 'cera'])] : undefined)
    const selected = saved ?? tags.filter(tag => {
      if (defaults.includes(tag)) return !!reviewed || !legacy || legacy.includes(tag)
      return cut.primary && !assigned.has(tag) && legacy?.includes(tag)
    })
    return { ...cut, key, selected }
  })
}

const previousKey = 'blank.fonts.ui-tags'
const storageKey = 'blank.fonts.family-tags'

export function readTags(): FamilyTags {
  const result: FamilyTags = {}
  for (const key of uiSuggestions) result[key] = ['UI']
  for (const [id, families] of Object.entries(familyUses)) {
    for (const [name, uses] of Object.entries(families)) {
      const key = JSON.stringify([id, name.toLowerCase()])
      result[key] = tags.filter(tag => uses.includes(tag) || result[key]?.includes(tag))
    }
  }
  try {
    const saved = readSnapshot(localStorage.getItem(previousKey))
    const legacy = JSON.parse(localStorage.getItem('blank.fonts.tags') ?? '{}')
    for (const [key, values] of Object.entries(legacy)) {
      if (!Array.isArray(values)) continue
      result[key] = tags.filter(tag => result[key]?.includes(tag) ||
        (tag === 'UI' && values.includes('UX')) || (tag === 'Display' && values.map(migrateTag).includes(tag)))
    }
    for (const [key, values] of Object.entries(saved)) {
      if (!Array.isArray(values)) continue
      // Older snapshots could only express choices about UI and Quirky.
      const migrated = storedTags(values)
      result[key] = tags.filter(tag => migrated.includes(tag) || (tag !== 'UI' && result[key]?.includes(tag)))
    }
  } catch {
    // Defaults are also available when browser storage is blocked.
  }
  try {
    const saved = readSnapshot(localStorage.getItem(storageKey))
    for (const [key, values] of Object.entries(saved)) {
      if (Array.isArray(values) && !values.every(value => value === 'Neutral')) result[key] = storedTags(values)
    }
  } catch {
    // Keep the editorial defaults and any older choices.
  }
  return result
}

export function saveTags(values: FamilyTags) {
  localStorage.setItem(cutKey, JSON.stringify(values))
}

export function migrateStoredTags() {
  try {
    if (localStorage.getItem(cutKey) === null && localStorage.getItem(oldCutKey) !== null) {
      saveTags(readCutTags())
    }
    localStorage.removeItem('blank.fonts.neutral-reviewed')
    for (const key of [cutKey, storageKey, previousKey, 'blank.fonts.tags']) {
      const raw = localStorage.getItem(key)
      if (!raw || !/Neutral|Quirky|Headlines/.test(raw)) continue
      const records = JSON.parse(raw)
      for (const [family, values] of Object.entries(records)) {
        if (Array.isArray(values)) records[family] = [...new Set(values.filter(tag => tag !== 'Neutral').map(migrateTag))]
      }
      localStorage.setItem(key, JSON.stringify(records))
    }
  } catch {
    // readTags also filters retired tags when storage is read-only.
  }
}
