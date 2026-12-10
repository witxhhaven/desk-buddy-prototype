/**
 * The wireframes are set in the week of Mon 1 Dec 2025. The prototype keeps the
 * real time of day but pins the calendar date to that Monday, so mock deadlines
 * such as "Tue 2 Dec" always read as tomorrow.
 */
export const DEMO_DATE = new Date(2025, 11, 1) // Mon 1 Dec 2025

const realMidnight = new Date()
realMidnight.setHours(0, 0, 0, 0)
const OFFSET = DEMO_DATE.getTime() - realMidnight.getTime()

export function now(): number {
  return Date.now() + OFFSET
}

/** Timestamp on the demo calendar: dayOffset 0 = Mon 1 Dec. */
export function at(dayOffset: number, hours: number, minutes = 0): number {
  const d = new Date(DEMO_DATE)
  d.setDate(d.getDate() + dayOffset)
  d.setHours(hours, minutes, 0, 0)
  return d.getTime()
}

/** yyyy-mm-dd for a day offset from Mon 1 Dec. */
export function isoDay(dayOffset: number): string {
  const d = new Date(DEMO_DATE)
  d.setDate(d.getDate() + dayOffset)
  return toIso(d)
}

export function toIso(d: Date): string {
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${d.getFullYear()}-${m}-${day}`
}

function parseIso(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number)
  return new Date(y, m - 1, d)
}

const WEEKDAY = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const MONTH = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

/** "Tue 2 Dec" */
export function formatDay(input: string | number): string {
  const d = typeof input === 'string' ? parseIso(input) : new Date(input)
  return `${WEEKDAY[d.getDay()]} ${d.getDate()} ${MONTH[d.getMonth()]}`
}

/** "9:12am" */
export function formatTime(ts: number): string {
  const d = new Date(ts)
  let h = d.getHours()
  const m = String(d.getMinutes()).padStart(2, '0')
  const suffix = h >= 12 ? 'pm' : 'am'
  h = h % 12 || 12
  return `${h}:${m}${suffix}`
}

function dayDiff(ts: number): number {
  const a = new Date(ts)
  a.setHours(0, 0, 0, 0)
  const b = new Date(now())
  b.setHours(0, 0, 0, 0)
  return Math.round((a.getTime() - b.getTime()) / 86_400_000)
}

/** "Today, 9:12am" or "Fri 28 Nov, 6:00pm", as in the activity timeline. */
export function formatStamp(ts: number): string {
  const diff = dayDiff(ts)
  if (diff === 0) return `Today, ${formatTime(ts)}`
  if (diff === -1) return `Yesterday, ${formatTime(ts)}`
  return `${formatDay(ts)}, ${formatTime(ts)}`
}

/** "Fri 28 Nov · 6:00pm" */
export function formatDayTime(ts: number): string {
  return `${formatDay(ts)} · ${formatTime(ts)}`
}

export type DeadlineTone = 'overdue' | 'soon' | 'normal' | 'none'

export function deadlineTone(iso: string | null): DeadlineTone {
  if (!iso) return 'none'
  const diff = dayDiff(parseIso(iso).getTime())
  if (diff < 0) return 'overdue'
  if (diff <= 1) return 'soon'
  return 'normal'
}

export function deadlineValue(iso: string | null): number {
  return iso ? parseIso(iso).getTime() : Number.POSITIVE_INFINITY
}
