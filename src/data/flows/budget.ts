import type { AgentFlow, Artifact } from '../../types'

const rows = [
  { label: 'Helpdesk tooling', value: 420, note: '+8% after renewal' },
  { label: 'Cleaning contract', value: 186, note: 'New vendor rate, full year', flagged: true },
  { label: 'Security services', value: 240 },
  { label: 'Facilities maintenance', value: 310 },
  { label: 'Training & development', value: 85 },
]

const artifact: Artifact = {
  kind: 'spreadsheet',
  fileName: 'FY26_Ops_Budget_v4.xlsx',
  openLabel: 'Open in Excel',
  columns: ['Budget line', 'FY26 ($k)', 'Note'],
  rows,
  totalLabel: 'Total',
}

const revised: Artifact = {
  ...artifact,
  rows: rows.map((r) =>
    r.label === 'Cleaning contract'
      ? { label: r.label, value: 172, note: 'Pro-rated: old rate until 31 Dec' }
      : r,
  ),
}

const body = (total: string, line: string) =>
  `Hi Marcus,\n\nAttached are the updated FY26 ops budget figures with the new vendor contract values (total $${total}k). ${line}\n\nHappy to walk the committee through it on Tue.\n\nThanks,\nAlvin`

export const budgetFlow: AgentFlow = {
  suggestion: 'updating the budget sheet and drafting your reply to Marcus',
  prompt:
    'Help me complete my task T038 "Send updated budget figures to Finance", due Tue 2 Dec.\n\nMarcus from Finance emailed on Thu 27 Nov asking for the updated ops budget with the new vendor contract values, and followed up on Teams to include the cleaning contract. Update FY26_Ops_Budget_v3.xlsx, then draft a reply to Marcus with the file attached.\n\nDon\'t send anything until I\'ve reviewed it.',
  ack: "On it. I already have a first draft from this morning's scan, so I'll check it against the latest contracts and show you before anything goes to Marcus.",
  steps: [
    {
      active: "Reading Marcus's email and the linked Teams message…",
      done: "Read Marcus's email and the linked Teams message",
      pending: "Read Marcus's email and the linked Teams message",
    },
    {
      active: 'Updating budget lines with new contract values…',
      done: 'Updated budget lines with new contract values',
      pending: 'Update budget lines with new contract values',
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
    "I've updated the FY26 ops budget with the new contract values. Please check the cleaning line before I draft the reply to Marcus.",
  artifact,
  artifactSummary: {
    before: 'Updated 5 budget lines, total $1,241k. ',
    highlight: 'The cleaning contract uses the new vendor rate for the full year',
    after: ', so please confirm before Desk drafts the reply to Marcus.',
  },
  questions: [
    'Cleaning contract: the new rate only starts on 1 Jan. Should I pro-rate December at the old rate?',
    'Marcus asked for "figures". Should I attach the full sheet, or paste a summary table in the email?',
  ],
  approveLabel: 'Approve sheet',
  revision: {
    artifact: revised,
    intro:
      "Updated. The cleaning contract is now pro-rated at $172k, so the total is $1,227k. Here's the reply to Marcus. I won't send it until you approve.",
    reply: {
      channel: 'Outlook',
      to: 'Marcus',
      subject: 'Re: Updated ops budget figures',
      body: body('1,227', 'The cleaning contract is pro-rated, with the new rate from 1 Jan.'),
      attachment: 'FY26_Ops_Budget_v4.xlsx',
    },
  },
  replyIntro: "Here's the reply to Marcus with the sheet attached. I won't send it until you approve.",
  reply: {
    channel: 'Outlook',
    to: 'Marcus',
    subject: 'Re: Updated ops budget figures',
    body: body('1,241', 'The cleaning contract is included at the new vendor rate, as you asked on Teams.'),
    attachment: 'FY26_Ops_Budget_v4.xlsx',
  },
}
