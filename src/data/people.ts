import type { Person } from '../types'

/** All names are fictional mock data. "me" is the signed-in user from the wireframes. */
export const ME_ID = 'me'

export const PEOPLE: Person[] = [
  { id: ME_ID, name: 'Alvin Leu', shortName: 'You', initials: 'AL', role: 'Ops Lead' },
  { id: 'jiahui', name: 'Jia Hui Tan', shortName: 'Jia Hui', initials: 'JH', role: 'HR Business Partner' },
  { id: 'marcus', name: 'Marcus Teo', shortName: 'Marcus', initials: 'MT', role: 'Finance Manager' },
  { id: 'daniel', name: 'Daniel Rahman', shortName: 'Daniel', initials: 'DR', role: 'Director, Operations' },
  { id: 'priya', name: 'Priya Nair', shortName: 'Priya', initials: 'PR', role: 'Product Ops' },
  { id: 'rachel', name: 'Rachel Koh', shortName: 'Rachel', initials: 'RK', role: 'Team Lead, Service Desk' },
  { id: 'jason', name: 'Jason Ho', shortName: 'Jason', initials: 'JH', role: 'Procurement Officer' },
  { id: 'wei', name: 'Lim Wei Ming', shortName: 'Wei Ming', initials: 'LW', role: 'Vendor Manager' },
  { id: 'sarah', name: 'Sarah Lee', shortName: 'Sarah', initials: 'SL', role: 'Comms' },
]

export function getPerson(id: string): Person {
  return PEOPLE.find((p) => p.id === id) ?? PEOPLE[0]
}
