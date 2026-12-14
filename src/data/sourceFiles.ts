import { ME_FIRST, ME_FULL } from '../lib/userName'
import type { Artifact } from '../types'
import { dayMonth, DUE, EVENT, FILE, FY, formatDay, NEXT_FY, weekdayLong } from './dates'

const doc = (fileName: string, heading: string, sections: { title: string; bullets: string[]; flagged?: string }[]): Artifact => ({
  kind: 'document',
  fileName,
  openLabel: 'Open in Word',
  heading,
  sections,
})

/**
 * Previews for files attached to the original asks (emails, Teams, meeting notes), by file name.
 * These are what the requester sent, before Desk does anything.
 */
export const SOURCE_FILES: Record<string, Artifact> = {
  'Weekly sync – transcript.docx': doc('Weekly sync – transcript.docx', `SupportGo weekly sync · ${formatDay(EVENT.weeklySync)}`, [
    { title: 'Attendees', bullets: [`Daniel Rahman (chair), ${ME_FULL}, Rachel Koh, Priya Nair`] },
    {
      title: 'Hotline feedback',
      bullets: [
        'Priya: “Top hotline reason this month is residents who lost a half-done application.”',
        `Rachel: “Most of them were logged out after 3.1. The timeout fix ships on ${dayMonth(EVENT.fix311)}.”`,
      ],
    },
    {
      title: 'Save and continue later',
      bullets: [
        'Daniel: “Even with the fix, people can’t finish in one go. We need save-and-continue.”',
        `Daniel: “${ME_FIRST}, can you write up a short PRD before we commit it to Q1? Problem, success measures, rough timeline. I want it for ${weekdayLong(DUE.T041)}.”`,
      ],
    },
    { title: 'Actions', bullets: [`${ME_FIRST}: PRD for save-and-continue, by ${formatDay(DUE.T041)}`, `Rachel: timeout fix in 3.1.1, ${dayMonth(EVENT.fix311)}`] },
  ]),

  'SLA_terms_rev2.pdf': doc('SLA_terms_rev2.pdf', 'SupportGo hosting renewal · Service levels (rev 2)', [
    { title: 'Clause 8.1 · Availability', bullets: ['Monthly uptime of at least 99.5%, measured at the app’s public endpoints.'] },
    { title: 'Clause 8.2 · Service credits', bullets: ['5% of the monthly fee for each 0.5% below target, capped at 25%.'] },
    { title: 'Clause 8.3 · Planned maintenance', bullets: ['Up to 4 hours a month, with 5 working days’ notice, outside 7am–11pm.'] },
    { title: 'Clause 8.4 · Incident response', bullets: ['Severity 1: respond in 30 minutes, restore in 4 hours.'] },
  ]),

  'Eligibility_checker_user_stories.docx': doc('Eligibility_checker_user_stories.docx', 'Eligibility checker · user stories (draft)', [
    {
      title: 'Story 1 · Check before applying',
      bullets: [
        'As a resident, I want to check if I may qualify for a grant before I apply, so I don’t waste time.',
        'AC: Resident answers up to 6 questions (household size, income, housing type).',
        'AC: Result shows an eligibility score out of 100.',
      ],
      flagged: 'Rachel: not sure about showing a score. Need PM call.',
    },
    {
      title: 'Story 2 · Start an application from the result',
      bullets: ['As a resident, I want to start my application with my answers filled in.', 'AC: Answers carry over to the application form after login.'],
    },
    {
      title: 'Story 3 · Access',
      bullets: ['AC: Resident must log in before using the checker.'],
      flagged: 'Rachel: login adds friction. Check with PM.',
    },
  ]),

  [FILE.steeringNotes]: doc(FILE.steeringNotes, `SupportGo steering committee · ${formatDay(EVENT.steering)}`, [
    { title: 'Updates', bullets: [`3.1 released on ${dayMonth(EVENT.release31)} with live payment status.`, 'Grant for the new scheme opens in January.'] },
    { title: 'Risks discussed', bullets: ['New: residents logged out mid-application after 3.1.', 'Peak load when the new grant opens.'] },
    { title: 'Actions', bullets: [`${ME_FIRST} to send the top risks for the January grant launch, including the login issue, by ${formatDay(DUE.T033)}.`] },
  ]),

  [FILE.budgetV1]: {
    kind: 'spreadsheet',
    fileName: FILE.budgetV1,
    openLabel: 'Open in Excel',
    columns: ['Budget line', `${NEXT_FY} ($k)`, 'Note'],
    rows: [
      { label: 'Cloud hosting', value: 340 },
      { label: 'Vendor development team', value: 1200, note: 'Old contract rate' },
      { label: 'Software licences', value: 110 },
      { label: 'Security testing (VAPT)', value: 90 },
      { label: 'User research and usability testing', value: 60 },
    ],
    totalLabel: 'Total',
  },

  [FILE.marketingAllocation]: {
    kind: 'spreadsheet',
    fileName: FILE.marketingAllocation,
    openLabel: 'Open in Excel',
    columns: ['Budget line', `${FY} budget ($k)`, 'Spent'],
    rows: [
      { label: 'Digital ads (social and search)', value: 120, note: 'TBC by Finance', flagged: true },
      { label: 'Outreach events and roadshows', value: 80, note: 'TBC by Finance', flagged: true },
      { label: 'Video production', value: 50, note: 'TBC by Finance', flagged: true },
      { label: 'Print and collaterals', value: 30, note: 'TBC by Finance', flagged: true },
      { label: 'Translation (4 languages)', value: 20, note: 'TBC by Finance', flagged: true },
    ],
    totalLabel: 'Total budget',
  },

  'SupportGo_roadmap_Q1-Q2_v3.xlsx': {
    kind: 'spreadsheet',
    fileName: 'SupportGo_roadmap_Q1-Q2_v3.xlsx',
    openLabel: 'Open in Excel',
    columns: ['Feature', 'Effort (sprints)', 'When · who'],
    rows: [
      { label: 'New payment gateway', value: 5, note: 'Q1 · Payments squad' },
      { label: 'App in 4 languages', value: 8, note: 'Q1 · Applications squad' },
      { label: 'Accessibility fixes', value: 3, note: 'Q2 · Design + QA' },
    ],
    totalLabel: 'Total sprints',
  },
}
