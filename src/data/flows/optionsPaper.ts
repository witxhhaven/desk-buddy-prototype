import type { AgentFlow, Artifact } from '../../types'

const sections = [
  {
    title: 'Background',
    bullets: [
      'Service desk backlog grew from 140 to 410 open tickets since September.',
      'Median resolution time is up from 2 to 6 working days.',
    ],
  },
  {
    title: 'Option A: Overtime and 2 temp staff for 3 months',
    bullets: ['Est. cost $48k', 'Clears the backlog in about 8 weeks', 'Does not fix the root cause'],
  },
  {
    title: 'Option B: Outsource L1 tickets',
    bullets: ['Est. cost $95k a year', 'Frees 2 FTE for L2 work', 'Needs a 6-week procurement'],
    flagged: "Costs are based on last year's vendor quote and may be out of date.",
  },
  {
    title: 'Option C: Self-service knowledge base and password reset',
    bullets: ['Est. cost $60k one-off', 'Deflects about 30% of tickets', 'Takes 3 months to deliver'],
  },
  {
    title: 'Recommendation',
    bullets: ['Do A now to clear the backlog, and start C in parallel to cut future volume.'],
  },
]

const artifact: Artifact = {
  kind: 'document',
  fileName: 'Backlog_options_paper_v1.docx',
  openLabel: 'Open in Word',
  heading: 'Options to address the service desk backlog',
  sections,
}

const revised: Artifact = {
  ...artifact,
  fileName: 'Backlog_options_paper_v2.docx',
  sections: sections.map((s) =>
    s.flagged ? { ...s, flagged: undefined, bullets: [...s.bullets, 'Cost marked as indicative, pending an RFQ'] } : s,
  ),
}

const body = (file: string) =>
  `Hi Daniel,\n\nAttached is a short options paper on the service desk backlog for Wednesday's meeting. It covers three options with rough costs, and recommends Option A now with Option C in parallel.\n\nHappy to talk it through before the meeting.\n\nBest,\nAlvin\n\n(${file})`

export const optionsPaperFlow: AgentFlow = {
  suggestion: 'a first draft of the options paper from the weekly sync notes',
  prompt:
    'Help me complete my task T041 "Options paper for Director", due Wed 3 Dec.\n\nDaniel asked in Friday\'s weekly sync for a short options paper on the service desk backlog: 2–3 options, rough costs and a recommendation. Use the sync transcript and our ticket stats to draft it, then draft a cover email to Daniel.\n\nDon\'t send anything until I\'ve reviewed it.',
  ack: "On it. I'll pull the numbers, draft the paper and check with you before anything goes to Daniel.",
  steps: [
    {
      active: 'Reading the weekly sync transcript and ticket stats…',
      done: 'Read the weekly sync transcript and ticket stats',
      pending: 'Read the weekly sync transcript and ticket stats',
    },
    {
      active: 'Drafting the options paper…',
      done: 'Drafted the options paper',
      pending: 'Draft the options paper',
    },
    {
      active: 'Drafting cover email to Daniel…',
      done: 'Drafted cover email to Daniel',
      pending: 'Draft cover email to Daniel for your review',
      paused: 'Draft cover email to Daniel (after you approve)',
    },
  ],
  artifactNoun: 'options paper',
  reviewRowLabel: 'Review the options paper',
  replyRowLabel: 'Review email to Daniel',
  artifactIntro:
    "Here's a first draft of the options paper. Please check the options and the recommendation before I draft the cover email to Daniel.",
  artifact,
  artifactSummary: {
    before: 'Drafted a 1-page paper with 3 options and a recommendation (A now, C in parallel). ',
    highlight: "Option B's cost is from last year's vendor quote",
    after: ', so please check it before Desk drafts the email to Daniel.',
  },
  questions: [
    "Option B uses last year's vendor quote ($95k). Should I mark it as indicative, or leave it out?",
    'Are you comfortable recommending A + C, or do you want to stay neutral for Daniel to decide?',
  ],
  approveLabel: 'Approve paper',
  revision: {
    artifact: revised,
    intro:
      "Updated. Option B's cost is now marked as indicative, pending an RFQ. Here's the cover email to Daniel. I won't send it until you approve.",
    reply: {
      channel: 'Outlook',
      to: 'Daniel',
      subject: 'Options paper: service desk backlog',
      body: body('Backlog_options_paper_v2.docx'),
      attachment: 'Backlog_options_paper_v2.docx',
    },
  },
  replyIntro: "Here's the cover email to Daniel with the paper attached. I won't send it until you approve.",
  reply: {
    channel: 'Outlook',
    to: 'Daniel',
    subject: 'Options paper: service desk backlog',
    body: body('Backlog_options_paper_v1.docx'),
    attachment: 'Backlog_options_paper_v1.docx',
  },
}
