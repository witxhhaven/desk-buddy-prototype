import { ME_FIRST } from '../../lib/userName'
import type { AgentFlow, Artifact } from '../../types'
import { dayMonth, DUE, EVENT, formatDay } from '../dates'

/** T033: Daniel's action from the steering meeting. Desk lists the top risks for the January launch (no total row). */
const rows = [
  { label: 'Residents get logged out mid-application', value: 16, note: `New · ${ME_FIRST} · fix ships ${dayMonth(EVENT.fix311)}`, flagged: true },
  { label: 'App slows down when the grant opens', value: 15, note: `Engineering · load test by ${dayMonth(EVENT.loadTest)}` },
  { label: 'Payments fail during the gateway switch', value: 12, note: 'Payments squad · run old and new side by side for 2 weeks' },
  { label: 'Vendor developers leave mid-project', value: 9, note: 'Vendor manager · handover notes every sprint' },
  { label: 'Some residents can’t use the app with a screen reader', value: 8, note: 'Design · 6 of 14 issues fixed' },
]

const artifact: Artifact = {
  kind: 'spreadsheet',
  fileName: 'SupportGo_January_launch_risks.xlsx',
  openLabel: 'Open in Excel',
  columns: ['What could go wrong', 'How serious (out of 25)', 'Who · what we’re doing'],
  rows,
}

const revised: Artifact = {
  ...artifact,
  rows: rows.map((r) => (r.flagged ? { label: r.label, value: 20, note: `New · top risk · fix ships ${dayMonth(EVENT.fix311)}` } : r)),
}

const body = (extra: string) =>
  `Hi Daniel,\n\nAttached are the top 5 risks for the January grant launch, with how serious each is and what we're doing about it. I've added the login issue from the 3.1 release${extra}.\n\nThe other one to watch is the app slowing down when the grant opens. We're load testing by ${dayMonth(EVENT.loadTest)}.\n\nThanks,\n${ME_FIRST}`

export const riskRegisterFlow: AgentFlow = {
  suggestion: 'listing the launch risks and drafting your note to Daniel',
  prompt:
    `Help me complete my task T033 "List top risks for the January grant launch", due ${formatDay(DUE.T033)}.\n\nFrom the steering meeting notes: list what could go wrong when the new grant opens in SupportGo in January, how serious each risk is and what we're doing about it. Include the login issue from the 3.1 release. Then draft a short note to Daniel with the list attached.\n\nDon't send anything until I've reviewed it.`,
  ack: "On it. I'll list the risks first and check how serious the login issue is with you before anything goes to Daniel.",
  steps: [
    {
      active: 'Reading the steering meeting notes and the launch plan…',
      done: 'Read the steering meeting notes and the launch plan',
      pending: 'Read the steering meeting notes and the launch plan',
    },
    { active: 'Listing the risks…', done: 'Listed 5 risks', pending: 'List the risks' },
    {
      active: 'Drafting note to Daniel…',
      done: 'Drafted note to Daniel',
      pending: 'Draft note to Daniel for your review',
      paused: 'Draft note to Daniel (after you approve)',
    },
  ],
  artifactNoun: 'launch risks',
  reviewRowLabel: 'Review the launch risks',
  replyRowLabel: 'Review note to Daniel',
  artifactIntro: "Here are the top 5 risks for the January launch. Please check how serious the login issue is before I draft the note to Daniel.",
  artifact,
  artifactSummary: {
    before: 'Listed 5 risks for the January launch. ',
    highlight: 'The login issue is rated 16 out of 25 (medium)',
    after: ', so please confirm before Desk drafts the note to Daniel.',
  },
  questions: [
    'The login issue is rated 16 out of 25. Should it be the top risk, since the grant opens in January?',
    'Send the list to Daniel only, or copy the steering group?',
  ],
  approveLabel: 'Approve list',
  revision: {
    artifact: revised,
    intro: "Updated. The login issue is now the top risk (20 out of 25). Here's the note to Daniel. I won't send it until you approve.",
    reply: {
      channel: 'Outlook',
      to: 'Daniel',
      subject: 'Top risks for the January launch',
      body: body(` as the top risk until the fix ships on ${dayMonth(EVENT.fix311)}`),
      attachment: 'SupportGo_January_launch_risks.xlsx',
    },
  },
  replyIntro: "Here's the note to Daniel with the list attached. I won't send it until you approve.",
  reply: {
    channel: 'Outlook',
    to: 'Daniel',
    subject: 'Top risks for the January launch',
    body: body(''),
    attachment: 'SupportGo_January_launch_risks.xlsx',
  },
}
