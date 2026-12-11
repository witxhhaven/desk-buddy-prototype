import { byWhen, dayMonth, dayMonthCompact, DEMO_DATE, dueIso, formatDay, isoWork, monthName, weekday, weekdayLong } from '../lib/time'

/**
 * The scenario's dates, laid out around the real today so the mock data always reads naturally.
 * Deadlines are calendar days from today (moved off weekends) and give a fixed mix:
 * 1 overdue, 3 due within 3 days (T036 always due today), the rest later. Past events use working days.
 */
export const DUE = {
  T035: dueIso(-1), // the one overdue task
  T042: dueIso(5),
  T038: dueIso(2),
  T041: dueIso(3),
  T036: dueIso(0), // due today; on a weekend, the Monday after
  T039: dueIso(8),
  T033: dueIso(10),
  // Scan pool
  T046: dueIso(7),
  T044: dueIso(5),
  T045: dueIso(9),
  // Completed
  T030: isoWork(-2),
  T031: isoWork(-3),
  T034: isoWork(-1),
}

/** Named events in the story. */
export const EVENT = {
  release31: isoWork(-6), // 3.1 goes live
  steering: isoWork(-5), // steering committee meeting
  weeklySync: isoWork(-2), // the sync where Daniel asks for the PRD
  financeAsOf: isoWork(-2), // Marcus's actuals cut-off
  fix311: isoWork(5), // 3.1.1 timeout fix
  devOnboarding: isoWork(5), // new vendor developers start
  townhall: dueIso(11),
  lunch: dueIso(18),
  loadTest: dueIso(14),
}

export const YEAR = DEMO_DATE.getFullYear()
/** "FY2026": the current financial year. */
export const FY = `FY${YEAR}`
/** "FY27": next year's budget. */
export const NEXT_FY = `FY${String(YEAR + 1).slice(2)}`
export const LAST_MONTH = monthName(-1)
export const BASELINE_MONTH = monthName(-3)

const shift = (iso: string, days: number) => {
  const [y, m, d] = iso.split('-').map(Number)
  return new Date(y, m - 1, d + days)
}
const lunchLeaveFrom = shift(EVENT.lunch, -4)
const lunchLeaveTo = shift(EVENT.lunch, 4)
/** "15–23 Dec": Hannah's leave around the lunch. */
export const LUNCH_LEAVE = `${lunchLeaveFrom.getDate()}–${dayMonth(lunchLeaveTo.getTime())}`

/** File names that carry a date or year. */
export const FILE = {
  complaints: `SupportGo_login_complaints_${dayMonthCompact(EVENT.release31)}-${dayMonthCompact(isoWork(0))}.xlsx`,
  steeringNotes: `Steering meeting notes – ${dayMonth(EVENT.steering)}.docx`,
  budgetV1: `SupportGo_${NEXT_FY}_budget_v1.xlsx`,
  budgetV2: `SupportGo_${NEXT_FY}_budget_v2.xlsx`,
  marketingAllocation: `Marketing_budget_${FY}_allocation.xlsx`,
  marketingReport: `Marketing_budget_utilisation_${FY}.xlsx`,
}

export { byWhen, dayMonth, formatDay, weekday, weekdayLong }
