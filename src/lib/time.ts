/**
 * Dates are live: "today" is the real date and the mock data is laid out around it
 * (see src/data/dates.ts), so deadlines and requested dates always read naturally.
 */
export const DEMO_DATE = new Date()
DEMO_DATE.setHours(0, 0, 0, 0)

export function now(): number {
  return Date.now()
}

/** Timestamp dayOffset calendar days from today. */
export function at(dayOffset: number, hours: number, minutes = 0): number {
  const d = new Date(DEMO_DATE)
  d.setDate(d.getDate() + dayOffset)
  d.setHours(hours, minutes, 0, 0)
  return d.getTime()
}

/** yyyy-mm-dd for a calendar day offset from today. */
export function isoDay(dayOffset: number): string {
  const d = new Date(DEMO_DATE)
  d.setDate(d.getDate() + dayOffset)
  return toIso(d)
}

const isWeekend = (offset: number) => {
  const day = new Date(DEMO_DATE.getTime() + offset * 86_400_000).getDay()
  return day === 0 || day === 6
}

/** Calendar offset of the nth working day from today (0 = today, -1 = previous working day). */
export function workday(n: number): number {
  let offset = 0
  const step = n < 0 ? -1 : 1
  for (let left = Math.abs(n); left > 0; ) {
    offset += step
    if (!isWeekend(offset)) left--
  }
  return offset
}

/** Timestamp on the nth working day from today. */
export function atWork(n: number, hours: number, minutes = 0): number {
  return at(workday(n), hours, minutes)
}

/** yyyy-mm-dd for the nth working day from today. */
export function isoWork(n: number): string {
  return isoDay(workday(n))
}

/**
 * Deadline n calendar days from today, moved off weekends: past ones back to Fri, ones due within
 * 3 days back to Fri (if that's not before today), later ones on to Mon.
 */
export function dueIso(n: number): string {
  let offset = n
  if (isWeekend(offset)) {
    let back = offset
    while (isWeekend(back)) back--
    if (n < 0 || (n <= 3 && back >= 0)) offset = back
    else while (isWeekend(offset)) offset++
  }
  return isoDay(offset)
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

/** "Tue" */
export function weekday(input: string | number): string {
  const d = typeof input === 'string' ? parseIso(input) : new Date(input)
  return WEEKDAY[d.getDay()]
}

const WEEKDAY_LONG = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
/** "Tuesday" */
export function weekdayLong(input: string | number): string {
  const d = typeof input === 'string' ? parseIso(input) : new Date(input)
  return WEEKDAY_LONG[d.getDay()]
}

/** "2 Dec" */
export function dayMonth(input: string | number): string {
  const d = typeof input === 'string' ? parseIso(input) : new Date(input)
  return `${d.getDate()} ${MONTH[d.getMonth()]}`
}

/** "2Dec", for file names. */
export function dayMonthCompact(input: string | number): string {
  return dayMonth(input).replace(' ', '')
}

/** Short month name, monthOffset months from this one ("Nov" for -1 in December). */
export function monthName(monthOffset = 0): string {
  const d = new Date(DEMO_DATE)
  d.setDate(1)
  d.setMonth(d.getMonth() + monthOffset)
  return MONTH[d.getMonth()]
}

/** How a person would write a deadline: "Tue" within the week, "Tue 16 Dec" further out. */
export function byWhen(iso: string): string {
  return Math.abs(dayDiff(parseIso(iso).getTime())) <= 6 ? weekday(iso) : formatDay(iso)
}

/** "Tue 2 Dec" */
export function formatDay(input: string | number): string {
  const d = typeof input === 'string' ? parseIso(input) : new Date(input)
  return `${WEEKDAY[d.getDay()]} ${d.getDate()} ${MONTH[d.getMonth()]}`
}

/** "Fri, 11 Dec": deadlines and completion dates in the task list, day board and details. */
export function formatDate(input: string | number): string {
  return formatDay(input).replace(' ', ', ')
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
  if (diff <= 3) return 'soon'
  return 'normal'
}

/** "Due today", "Due tomorrow", "Due in 5 days", "1 day overdue", "3 days overdue". */
export function deadlineHint(iso: string): string {
  const diff = dayDiff(parseIso(iso).getTime())
  if (diff === 0) return 'Due today'
  if (diff === 1) return 'Due tomorrow'
  if (diff > 1) return `Due in ${diff} days`
  return `${-diff} day${diff === -1 ? '' : 's'} overdue`
}

/** List label: "1 day overdue", "Due today", "Tomorrow", "In 5 days". */
export function deadlineRelative(iso: string): string {
  const diff = dayDiff(parseIso(iso).getTime())
  if (diff === 0) return 'Due today'
  if (diff === 1) return 'Tomorrow'
  if (diff > 1) return `In ${diff} days`
  return `${-diff} day${diff === -1 ? '' : 's'} overdue`
}

export function deadlineValue(iso: string | null): number {
  return iso ? parseIso(iso).getTime() : Number.POSITIVE_INFINITY
}
