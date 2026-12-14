import { ME_FIRST } from '../../lib/userName'
import type { AgentFlow, Artifact } from '../../types'
import { DUE, formatDay } from '../dates'

/** T035: Daniel wants the Q1–Q2 SupportGo roadmap updated for the steering committee. */
const rows = [
  { label: 'Save and continue later', value: 6, note: 'Q1 · Applications squad' },
  { label: 'New payment gateway', value: 5, note: 'Jan–Feb · Payments squad' },
  { label: 'App in 4 languages', value: 8, note: 'Q1 · translation vendor not signed yet', flagged: true },
  { label: 'Accessibility fixes (8 open findings)', value: 3, note: 'Q1 · Design + QA' },
  { label: 'Eligibility checker', value: 4, note: 'Q2 · Applications squad' },
]

const artifact: Artifact = {
  kind: 'spreadsheet',
  fileName: 'SupportGo_roadmap_Q1-Q2.xlsx',
  openLabel: 'Open in Excel',
  columns: ['Feature', 'Effort (sprints)', 'When · who'],
  rows,
  totalLabel: 'Total sprints',
}

const revised: Artifact = {
  ...artifact,
  rows: rows.map((r) => (r.flagged ? { label: r.label, value: r.value, note: 'Moved to Q2 · after vendor contract' } : r)),
}

const body = (extra: string) =>
  `Hi Daniel,\n\nAttached is the updated Q1–Q2 roadmap for SupportGo for the steering committee. Save and continue later and the new payment gateway lead Q1${extra}.\n\nHappy to walk the committee through it.\n\nThanks,\n${ME_FIRST}`

export const roadmapFlow: AgentFlow = {
  suggestion: 'updating the roadmap and drafting your note to Daniel',
  prompt:
    `Help me complete my task T035 "Update Q1–Q2 roadmap for the steering committee", due ${formatDay(DUE.T035)}.\n\nDaniel emailed asking for the SupportGo roadmap to be updated for next week's steering committee. Use the backlog, squad capacity and the PRD for Save and continue later to update the roadmap sheet, then draft a note to Daniel with it attached.\n\nDon't send anything until I've reviewed it.`,
  ack: "On it. I'll update the roadmap first and check the timing with you before anything goes to Daniel.",
  steps: [
    {
      active: 'Reading the backlog, squad capacity and Daniel’s email…',
      done: 'Read the backlog, squad capacity and Daniel’s email',
      pending: 'Read the backlog, squad capacity and Daniel’s email',
    },
    { active: 'Updating the roadmap…', done: 'Updated the roadmap', pending: 'Update the roadmap' },
    {
      active: 'Drafting note to Daniel…',
      done: 'Drafted note to Daniel',
      pending: 'Draft note to Daniel for your review',
      paused: 'Draft note to Daniel (after you approve)',
    },
  ],
  artifactNoun: 'roadmap',
  reviewRowLabel: 'Review the roadmap',
  replyRowLabel: 'Review note to Daniel',
  artifactIntro: "I've updated the Q1–Q2 roadmap. Please check the timing for translations before I draft the note to Daniel.",
  artifact,
  artifactSummary: {
    before: 'Planned 5 features over 26 sprints. ',
    highlight: 'App in 4 languages is in Q1, but the translation vendor isn’t signed yet',
    after: ', so please check before Desk drafts the note to Daniel.',
  },
  questions: [
    'App in 4 languages depends on a translation vendor that isn’t signed yet. Keep it in Q1, or move it to Q2?',
    'The plan needs 26 sprints and the squads have about 24. Is that ok, or should something move out?',
  ],
  approveLabel: 'Approve roadmap',
  revision: {
    artifact: revised,
    intro: "Updated. App in 4 languages now starts in Q2, after the vendor contract. Here's the note to Daniel. I won't send it until you approve.",
    reply: {
      channel: 'Outlook',
      to: 'Daniel',
      subject: 'SupportGo roadmap Q1–Q2 for steering committee',
      body: body(', and App in 4 languages moves to Q2 until the translation vendor is signed'),
      attachment: 'SupportGo_roadmap_Q1-Q2.xlsx',
    },
  },
  replyIntro: "Here's the note to Daniel with the roadmap attached. I won't send it until you approve.",
  reply: {
    channel: 'Outlook',
    to: 'Daniel',
    subject: 'SupportGo roadmap Q1–Q2 for steering committee',
    body: body(''),
    attachment: 'SupportGo_roadmap_Q1-Q2.xlsx',
  },
}
