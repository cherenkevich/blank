type Reminder = {
  title: string
  note?: string
  tags?: string
  flagged?: boolean
}

type ReminderSection = {
  title: string
  reminders: Reminder[]
}

function section(title: string, entries: (string | Reminder)[]): ReminderSection {
  return { title, reminders: entries.map(entry => typeof entry === 'string' ? { title: entry } : entry) }
}

export const reminderSections = {
  'book-simple': [
    section('This week', [
      { title: 'Practice Czech vowel sounds', note: 'Record a short sample and listen back.', flagged: true },
      'Review the last set of flashcards',
      { title: 'Read one chapter in Czech', tags: '#JustDoIt' },
    ]),
    section('Next up', [
      'Work through a CSS grid exercise',
      { title: 'Write a five-minute talk outline', tags: '#MaybeLater' },
    ]),
  ],
  'basket-1': [
    section('Groceries', [
      { title: 'Coffee beans', note: 'Medium roast for the filter brewer.', flagged: true, tags: '#Buy' },
      'Oat milk', 'Lemons', 'Fresh basil', 'Sourdough', 'Chickpeas',
    ]),
    section('Household', [
      'Dish soap', 'Laundry bags', 'Microfiber cloths', 'Rechargeable batteries', 'Paper filters', 'Hand soap',
    ]),
    section('Next trip', [
      { title: 'Drawer dividers', tags: '#Ikea' },
      'Spare pillowcases', 'Plant saucers', 'Picture hooks', 'Glass jars', 'Packing tape',
    ]),
  ],
  pets: [
    section('General', [
      { title: 'Label the spare keys', flagged: true, tags: '#JustDoIt' },
      { title: 'Photograph the utility meters', note: 'Keep the photos with the handover paperwork.' },
      'Sweep the back steps', 'Measure the door frames', 'Sort the toolbox', 'Check the garden tap',
      'Fill the gaps around the skirting', 'Book a chimney inspection',
    ]),
    section('Living room', [
      { title: 'Choose a reading lamp', tags: '#MaybeLater' },
      'Wash the cushion covers', 'Hang the framed prints', 'Move the bookcase away from the radiator',
      'Replace the curtain hooks', 'Find a tray for the coffee table',
    ]),
    section('Kitchen', [
      { title: 'Replace the sink aerator', flagged: true },
      'Oil the chopping board', 'Check the fridge seal', 'Organize the baking shelf',
      'Label the freezer containers', 'Find a rack for the pot lids', 'Tighten the cupboard hinges', 'Clean the extractor filter',
    ]),
    section('Hallway', [
      { title: 'Measure the alcove for shelves', tags: '#Ikea' },
      'Mount the coat hooks', { title: 'Sort out the shoe rack', tags: '#Misha' }, 'Put a basket by the front door', 'Wash the doormat',
    ]),
    section('Outside', [
      { title: 'Bring the planters under cover', tags: '#JustDoIt' },
      'Check the fence latch', 'Refill the bird feeder', 'Put away the hose', 'Store the folding chairs',
    ]),
  ],
  'birthday-cake': [
    section('Planning', [
      { title: 'Agree on a date for the get-together', flagged: true },
      'Make a guest list', 'Ask about dietary requirements', 'Confirm who can help set up',
      'Pick a backup venue', 'Check transport options', 'Put together a shared budget', 'Send the invitation',
    ]),
    section('Food and drinks', [
      { title: 'Order the cake', note: 'Ask the bakery about a Saturday pickup.', flagged: true },
      'Plan the snacks', 'Pick a vegetarian main', 'Buy sparkling water', 'Prepare a pitcher of lemonade',
      'Get ice', 'Bring serving spoons', 'Pack leftover containers',
    ]),
    section('Supplies', [
      { title: 'Pick up paper napkins', tags: '#Buy' },
      'Find the tablecloths', 'Bring a spare phone charger', 'Check the portable speaker',
      'Pack a bottle opener', 'Bring extra cups', 'Find a roll of string', 'Pack the candles',
    ]),
    section('Set-up', [
      'Lay out the tables', 'Set up a drinks station', 'Mark the food allergens', 'Put up directions at the entrance',
      'Make space for coats', 'Arrange the chairs', 'Check where to plug in the lights', 'Leave a clear path to the door',
    ]),
    section('On the day', [
      { title: 'Pick up the cake on the way', tags: '#JustDoIt' },
      'Put the drinks on ice', 'Send the arrival details', 'Start the playlist', 'Take a group photo',
      'Set aside a slice for the late arrivals', 'Pack the borrowed dishes separately',
    ]),
    section('Afterwards', [
      'Return the borrowed chairs', 'Share the photos', 'Collect the receipts', 'Drop off the leftover food',
      'Wash the tablecloths', 'Thank everyone who helped', 'Save the checklist for next time',
    ]),
  ],
}

export type ReminderListId = keyof typeof reminderSections

export function hasReminders(id: string): id is ReminderListId {
  return Object.hasOwn(reminderSections, id)
}

export const reminderTags = ['All Tags', '#Buy', '#Ikea', '#JustDoIt', '#MaybeLater', '#Misha'] as const
export type ReminderTag = (typeof reminderTags)[number]

export function reminderKey(list: ReminderListId, section: string, reminder: string) {
  return `${list}/${section}/${reminder}`
}
