/**
 * The signed-in user's name, set in Prototype controls and kept in its own localStorage key.
 * Blank (or never set) means the default, Alvin. Read once at load: changing it reloads the page.
 */
const KEY = 'desk-buddy-user-name'
export const DEFAULT_NAME = 'Alvin'

export function storedName(): string {
  try {
    return localStorage.getItem(KEY) ?? ''
  } catch {
    return ''
  }
}

export function saveName(name: string) {
  localStorage.setItem(KEY, name.trim())
}

const raw = storedName().trim().replace(/\s+/g, ' ')
const isDefault = !raw || raw.toLowerCase() === DEFAULT_NAME.toLowerCase()

/** Full name, e.g. "Alvin Leu" (attendee lists, slides). */
export const ME_FULL = isDefault ? 'Alvin Leu' : raw
/** Name in greetings and sign-offs: "Alvin" by default, otherwise exactly what was typed (e.g. "Qing yu"). */
export const ME_FIRST = isDefault ? DEFAULT_NAME : raw
export const ME_INITIALS = (ME_FULL.split(' ').length > 1
  ? ME_FULL.split(' ')[0][0] + ME_FULL.split(' ').slice(-1)[0][0]
  : ME_FULL.slice(0, 2)
).toUpperCase()
