import { ME_FIRST } from '../../lib/userName'
import type { AgentFlow, Artifact } from '../../types'
import { isoWork } from '../../lib/time'
import { byWhen, DUE, FILE, formatDay, NEXT_FY } from '../dates'

const rows = [
  { label: 'Cloud hosting', value: 380, note: '+12% for the new grant scheme load' },
  { label: 'Vendor development team', value: 1450, note: 'New contract rate, full year', flagged: true },
  { label: 'Software licences', value: 120 },
  { label: 'Security testing (VAPT)', value: 90, note: '2 rounds' },
  { label: 'User research and usability testing', value: 60 },
]

const artifact: Artifact = {
  kind: 'spreadsheet',
  fileName: FILE.budgetV2,
  openLabel: 'Open in Excel',
  columns: ['Budget line', `${NEXT_FY} ($k)`, 'Note'],
  rows,
  totalLabel: 'Total',
}

const revised: Artifact = {
  ...artifact,
  rows: rows.map((r) =>
    r.flagged ? { label: r.label, value: 1390, note: 'Pro-rated: old rate until 31 Mar' } : r,
  ),
}

const body = (total: string, line: string) =>
  `Hi Marcus,\n\nAttached are the ${NEXT_FY} budget estimates for SupportGo (total $${total}k). ${line}\n\nHappy to walk the committee through it on ${byWhen(DUE.T038)}.\n\nThanks,\n${ME_FIRST}`

export const budgetFlow: AgentFlow = {
  suggestion: 'updating the SupportGo budget sheet and drafting your reply to Marcus',
  prompt:
    `Help me complete my task T038 "Send ${NEXT_FY} app budget estimates to Finance", due ${formatDay(DUE.T038)}.\n\nMarcus from Finance emailed on ${formatDay(isoWork(-3))} asking for the SupportGo ${NEXT_FY} budget estimates, and followed up on Teams to include the new vendor contract. Update ${FILE.budgetV1}, then draft a reply to Marcus with the file attached.\n\nDon't send anything until I've reviewed it.`,
  ack: "On it. I already have a first draft from this morning's scan, so I'll check it against the latest contracts and show you before anything goes to Marcus.",
  steps: [
    {
      active: "Reading Marcus's email and the linked Teams message…",
      done: "Read Marcus's email and the linked Teams message",
      pending: "Read Marcus's email and the linked Teams message",
    },
    {
      active: 'Updating budget lines with the new vendor contract…',
      done: 'Updated budget lines with the new vendor contract',
      pending: 'Update budget lines with the new vendor contract',
    },
    {
      active: 'Drafting reply to Marcus…',
      done: 'Drafted reply to Marcus',
      pending: 'Draft reply to Marcus for your review',
      paused: 'Draft reply to Marcus (after you approve)',
    },
  ],
  artifactNoun: 'updated budget sheet',
  reviewRowLabel: 'Review the budget sheet',
  replyRowLabel: 'Review reply to Marcus',
  artifactIntro:
    `I've updated the SupportGo ${NEXT_FY} budget. Please check the vendor development line before I draft the reply to Marcus.`,
  artifact,
  artifactSummary: {
    before: 'Updated 5 budget lines, total $2,100k. ',
    highlight: 'The vendor team uses the new contract rate for the full year',
    after: ', so please confirm before Desk drafts the reply to Marcus.',
  },
  questions: [
    'Vendor team: the new contract rate only starts on 1 Apr. Should I pro-rate Q1 at the old rate?',
    'Marcus asked for "estimates". Should I attach the full sheet, or paste a summary table in the email?',
  ],
  approveLabel: 'Approve sheet',
  revision: {
    artifact: revised,
    intro:
      "Updated. The vendor team is now pro-rated at $1,390k, so the total is $2,040k. Here's the reply to Marcus. I won't send it until you approve.",
    reply: {
      channel: 'Outlook',
      to: 'Marcus',
      subject: `Re: SupportGo ${NEXT_FY} budget estimates`,
      body: body('2,040', 'The vendor team is pro-rated, with the new contract rate from 1 Apr.'),
      attachment: FILE.budgetV2,
    },
  },
  replyIntro: "Here's the reply to Marcus with the sheet attached. I won't send it until you approve.",
  reply: {
    channel: 'Outlook',
    to: 'Marcus',
    subject: `Re: SupportGo ${NEXT_FY} budget estimates`,
    body: body('2,100', 'The vendor team is included at the new contract rate, as you asked on Teams.'),
    attachment: FILE.budgetV2,
  },
}
