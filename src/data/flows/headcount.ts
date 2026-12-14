import { ME_FIRST } from '../../lib/userName'
import type { AgentFlow, Artifact } from '../../types'
import { isoWork } from '../../lib/time'
import { dayMonth, DUE, formatDay } from '../dates'

/** Hero flow, simplified to the Figma "For UT" screens UT-06 → UT-07 → UT-12 → UT-12a: one review, of the reply. */
const rows = [
  { label: 'Product management', value: 4 },
  { label: 'Design and research', value: 6 },
  { label: 'Engineering · Applications', value: 14 },
  { label: 'Engineering · Payments', value: 11 },
  { label: 'Quality assurance', value: 5, note: '2 vendor testers excluded', flagged: true },
  { label: 'Data and analytics', value: 3 },
]

const artifact: Artifact = {
  kind: 'spreadsheet',
  fileName: 'Q4_manpower_template.xlsx',
  openLabel: 'Open in Excel',
  columns: ['Squad', 'Headcount', 'Note'],
  rows,
  totalLabel: 'Total',
}

const revisedArtifact: Artifact = {
  ...artifact,
  rows: rows.map((r) =>
    r.flagged ? { label: r.label, value: 7, note: 'Includes 2 vendor testers' } : r,
  ),
}

const replyBody = (total: number, extra: string) =>
  `Hi Jia Hui,\n\nAttached is the Q4 manpower template for the SupportGo product team, with headcount by squad (${total} in total${extra}). Let me know if you need anything else.\n\nThanks,\n${ME_FIRST}`

export const headcountFlow: AgentFlow = {
  suggestion: 'the Q4 headcount for your product team and draft your reply',
  prompt:
    `Help me complete my task T042 "Send Q4 product team headcount to HR", due ${formatDay(DUE.T042)}.\n\nJia Hui from HR emailed on ${formatDay(isoWork(-1))} asking for the SupportGo team's Q4 headcount by squad (no grade split). Fill in her attached Q4_manpower_template.xlsx using our HR records and the vendor roster, then draft a reply to Jia Hui with the completed file attached.\n\nDon't send anything until I've reviewed it.`,
  ack: "On it. I'll work through this in three steps and check with you before anything is sent to Jia Hui.",
  steps: [
    {
      active: "Reading Jia Hui's email and the attached template…",
      done: "Read Jia Hui's email and the attached template",
      pending: "Read Jia Hui's email and the attached template",
    },
    {
      active: 'Filling squad totals from HR records…',
      done: 'Filled squad totals from HR records',
      pending: 'Fill squad totals from HR records',
    },
    {
      active: 'Drafting reply to Jia Hui…',
      done: 'Drafted reply to Jia Hui',
      pending: 'Draft reply to Jia Hui for your review',
      paused: 'Draft reply to Jia Hui (after you approve)',
    },
  ],
  artifactNoun: 'Q4 headcount sheet',
  reviewRowLabel: 'Review the report',
  replyRowLabel: 'Review reply to Jia Hui',
  artifactIntro:
    "I've filled the Q4 headcount for the SupportGo team from HR records. Please check the numbers before I draft the reply to Jia Hui.",
  artifact,
  artifactSummary: {
    before: `Filled headcount for 6 squads, total 43, using HR records as of ${dayMonth(isoWork(-1))}. `,
    highlight: '2 vendor testers in QA were excluded',
    after: ', so please check before Desk drafts the reply to Jia Hui.',
  },
  questions: [
    'QA: 2 vendor testers were excluded because the template asks for permanent staff. Should I include them?',
    `The figures use HR records as of ${dayMonth(isoWork(-1))}, not end of quarter. Is that okay for Jia Hui?`,
  ],
  approveLabel: 'Approve report',
  revision: {
    artifact: revisedArtifact,
    intro:
      "Done. QA now includes the 2 vendor testers, so the total is 45. I've updated the file and the reply. I won't send it until you approve.",
    reply: {
      channel: 'Outlook',
      to: 'Jia Hui',
      subject: 'Re: Q4 headcount for SupportGo',
      body: replyBody(45, ', including 2 vendor testers in QA'),
      attachment: 'Q4_manpower_template.xlsx',
    },
  },
  replyIntro:
    "I've filled Jia Hui's Q4 manpower template for the SupportGo team (43 in total) and drafted the reply with it attached. I left out 2 vendor testers in QA because the template asks for permanent staff. Tell me here if you want them included. I won't send anything until you approve.",
  singleReview: true,
  reply: {
    channel: 'Outlook',
    to: 'Jia Hui',
    subject: 'Re: Q4 headcount for SupportGo',
    body: replyBody(43, ', permanent staff only'),
    attachment: 'Q4_manpower_template.xlsx',
  },
}
