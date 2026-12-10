import type { AgentFlow, Artifact } from '../../types'

/** Hero flow, simplified to the Figma "For UT" screens UT-06 → UT-07 → UT-12 → UT-12a: one review, of the reply. */
const rows = [
  { label: 'Corporate Services', value: 42 },
  { label: 'Operations', value: 118 },
  { label: 'Finance', value: 23, note: '2 contractors excluded', flagged: true },
  { label: 'Technology', value: 76 },
  { label: 'Human Resources', value: 19 },
  { label: 'Legal', value: 34 },
]

const artifact: Artifact = {
  kind: 'spreadsheet',
  fileName: 'Q4_manpower_template.xlsx',
  openLabel: 'Open in Excel',
  columns: ['Division', 'Headcount', 'Note'],
  rows,
  totalLabel: 'Total',
}

const revisedArtifact: Artifact = {
  ...artifact,
  rows: rows.map((r) =>
    r.label === 'Finance' ? { label: 'Finance', value: 25, note: 'Includes 2 contractors' } : r,
  ),
}

const replyBody = (total: number, extra: string) =>
  `Hi Jia Hui,\n\nAttached is the Q4 manpower template with headcount by division (${total} in total${extra}). Let me know if you need anything else.\n\nThanks,\nAlvin`

export const headcountFlow: AgentFlow = {
  suggestion: 'the Q4 manpower report and draft your reply',
  prompt:
    'Help me complete my task T042 "Share Q4 headcount numbers with HR", due Mon 1 Dec.\n\nJia Hui from HR emailed on Fri 28 Nov asking for Q4 headcount by division (no grade split). Fill in her attached Q4_manpower_template.xlsx using our HR records, then draft a reply to Jia Hui with the completed file attached.\n\nDon\'t send anything until I\'ve reviewed it.',
  ack: "On it. I'll work through this in three steps and check with you before anything is sent to Jia Hui.",
  steps: [
    {
      active: "Reading Jia Hui's email and the attached template…",
      done: "Read Jia Hui's email and the attached template",
      pending: "Read Jia Hui's email and the attached template",
    },
    {
      active: 'Filling division totals from HR records…',
      done: 'Filled division totals from HR records',
      pending: 'Fill division totals from HR records',
    },
    {
      active: 'Drafting reply to Jia Hui…',
      done: 'Drafted reply to Jia Hui',
      pending: 'Draft reply to Jia Hui for your review',
      paused: 'Draft reply to Jia Hui (after you approve)',
    },
  ],
  artifactNoun: 'Q4 manpower report',
  reviewRowLabel: 'Review the report',
  replyRowLabel: 'Review reply to Jia Hui',
  artifactIntro:
    "I've filled the Q4 manpower report from HR records. Please check the numbers before I draft the reply to Jia Hui.",
  artifact,
  artifactSummary: {
    before: 'Filled headcount for 6 divisions, total 312, using HR records as of 28 Nov. ',
    highlight: '2 contractors in Finance were excluded',
    after: ', so please check before Desk drafts the reply to Jia Hui.',
  },
  questions: [
    'Finance: 2 contractors were excluded because the template asks for permanent staff. Should I include them?',
    'The figures use HR records as of 28 Nov, not end of quarter. Is that okay for Jia Hui?',
  ],
  approveLabel: 'Approve report',
  revision: {
    artifact: revisedArtifact,
    intro:
      "Done. Finance now includes the 2 contractors, so the total is 314. I've updated the file and the reply. I won't send it until you approve.",
    reply: {
      channel: 'Outlook',
      to: 'Jia Hui',
      subject: 'Re: Q4 manpower report',
      body: replyBody(314, ', including 2 contractors in Finance'),
      attachment: 'Q4_manpower_template.xlsx',
    },
  },
  replyIntro:
    "I've filled Jia Hui's Q4 manpower template from HR records (312 in total) and drafted the reply with it attached. I left out 2 contractors in Finance because the template asks for permanent staff. Tell me here if you want them included. I won't send anything until you approve.",
  singleReview: true,
  reply: {
    channel: 'Outlook',
    to: 'Jia Hui',
    subject: 'Re: Q4 manpower report',
    body: replyBody(312, ', permanent staff only'),
    attachment: 'Q4_manpower_template.xlsx',
  },
}
