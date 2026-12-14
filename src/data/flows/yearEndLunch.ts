import { ME_FIRST, ME_FULL } from '../../lib/userName'
import type { AgentFlow, Artifact } from '../../types'
import { byWhen, dayMonth, DUE, EVENT, formatDay, LUNCH_LEAVE } from '../dates'

/** T045: Sarah's year-end lunch headcount. Desk builds a name list from the lunch poll and team calendar. */
const rows = [
  { label: `${ME_FULL}`, value: 1 },
  { label: 'Nur Aisyah Rahim', value: 1, note: 'Halal' },
  { label: 'Kelvin Tan', value: 1 },
  { label: 'Grace Lim', value: 1, note: 'Vegetarian' },
  { label: 'Muthu Kumar', value: 1 },
  { label: 'Hannah Ong', value: 0, note: `On leave ${LUNCH_LEAVE} (team calendar)` },
  { label: 'Benjamin Chua', value: 1 },
  { label: 'Siti Zulaikha', value: 1, note: 'Halal' },
  { label: 'Ryan Goh', value: 0, note: 'No reply to the lunch poll yet', flagged: true },
  { label: 'Mei Ling Chew', value: 0, note: 'No reply to the lunch poll yet', flagged: true },
]

const artifact: Artifact = {
  kind: 'spreadsheet',
  fileName: 'Year_end_lunch_headcount.xlsx',
  openLabel: 'Open in Excel',
  columns: ['Name', 'Pax', 'Dietary / notes'],
  rows,
  totalLabel: 'Total attending',
}

const revisedArtifact: Artifact = {
  ...artifact,
  rows: rows.map((r) => (r.flagged ? { label: r.label, value: 1, note: `Counted in, per ${ME_FIRST}` } : r)),
}

export const yearEndLunchFlow: AgentFlow = {
  suggestion: 'the team headcount list and your reply to Sarah',
  prompt:
    `Help me complete my task T045 "Send squad headcount for year-end lunch", due ${formatDay(DUE.T045)}.\n\nSarah asked on Teams how many from our squad are coming to the year-end lunch on ${dayMonth(EVENT.lunch)}. Put together a name list from the lunch poll replies and the team calendar, with dietary needs, then draft a reply to Sarah with the list attached.\n\nDon't send anything until I've reviewed it.`,
  ack: "On it. I'll build the name list first and check it with you before drafting anything to Sarah.",
  steps: [
    {
      active: "Reading Sarah's Teams message and the lunch poll…",
      done: "Read Sarah's Teams message and the lunch poll",
      pending: "Read Sarah's Teams message and the lunch poll",
    },
    {
      active: 'Checking the team calendar and building the name list…',
      done: 'Checked the team calendar and built the name list',
      pending: 'Check the team calendar and build the name list',
    },
    {
      active: 'Drafting reply to Sarah…',
      done: 'Drafted reply to Sarah',
      pending: 'Draft reply to Sarah for your review',
      paused: 'Draft reply to Sarah (after you approve)',
    },
  ],
  artifactNoun: 'headcount list',
  reviewRowLabel: 'Review the headcount list',
  replyRowLabel: 'Review reply to Sarah',
  artifactIntro: "Here's the team list for the year-end lunch. Please check it before I draft the reply to Sarah.",
  artifact,
  artifactSummary: {
    before: 'Listed 10 team members from the lunch poll and team calendar: 7 attending, 1 on leave. ',
    highlight: "Ryan and Mei Ling haven't replied and aren't counted",
    after: ', so please check before Desk drafts the reply to Sarah.',
  },
  questions: [
    "Ryan and Mei Ling haven't replied to the poll. Should I count them in, or leave them out for now?",
    'Should I include dietary needs (2 halal, 1 vegetarian) in the reply to Sarah?',
  ],
  approveLabel: 'Approve list',
  revision: {
    artifact: revisedArtifact,
    intro:
      "Done. I've counted Ryan and Mei Ling in, so it's 9 attending. Here's the reply to Sarah with the list attached. I won't send it until you approve.",
    reply: {
      channel: 'Teams',
      to: 'Sarah',
      subject: 'Re: Year-end lunch headcount',
      body: `Hi Sarah! We'll have 9 from our team for the year-end lunch on ${dayMonth(EVENT.lunch)} (2 halal, 1 vegetarian). Hannah is on leave that week. Name list attached.\n\nThanks!\n${ME_FIRST}`,
      attachment: 'Year_end_lunch_headcount.xlsx',
    },
  },
  replyIntro: "Here's the reply to Sarah with the name list attached. I won't send it until you approve.",
  reply: {
    channel: 'Teams',
    to: 'Sarah',
    subject: 'Re: Year-end lunch headcount',
    body: `Hi Sarah! 7 from our team confirmed for the year-end lunch on ${dayMonth(EVENT.lunch)} (2 halal, 1 vegetarian). Ryan and Mei Ling haven't confirmed yet, so I'll update you by ${byWhen(DUE.T045)}. Name list attached.\n\nThanks!\n${ME_FIRST}`,
    attachment: 'Year_end_lunch_headcount.xlsx',
  },
}
