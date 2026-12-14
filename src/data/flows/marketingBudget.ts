import { ME_FIRST } from '../../lib/userName'
import type { AgentFlow, Artifact } from '../../types'
import { dayMonth, DUE, EVENT, FILE, FY, formatDay, YEAR } from '../dates'

/** T036: Jason's report on this year's marketing budget utilisation. Desk uses the actuals Marcus (Finance) sent on Teams,
 *  fills the report and drafts the reply with it attached: one review, of the reply. */
const lines = [
  { label: 'Digital ads (social and search)', spent: 112, budget: 120 },
  { label: 'Outreach events and roadshows', spent: 64, budget: 80 },
  { label: 'Video production', spent: 50, budget: 50 },
  { label: 'Print and collaterals', spent: 18, budget: 30 },
  { label: 'Translation (4 languages)', spent: 9, budget: 20, note: `Rollout moved to ${YEAR + 1}` },
]

const artifact: Artifact = {
  kind: 'spreadsheet',
  fileName: FILE.marketingReport,
  openLabel: 'Open in Excel',
  columns: ['Budget line', 'Spent ($k)', 'Utilisation'],
  rows: lines.map((l) => ({
    label: l.label,
    value: l.spent,
    note: `${Math.round((l.spent / l.budget) * 100)}% of $${l.budget}k${l.note ? ` · ${l.note}` : ''}`,
  })),
  totalLabel: 'Total spent (84% of $300k)',
}

export const marketingBudgetFlow: AgentFlow = {
  suggestion: 'the budget utilisation report and your reply to Jason',
  prompt:
    `Help me complete my task T036 "Send ${FY} marketing budget spend report", due ${formatDay(DUE.T036)}.\n\nJason asked for a report on how much of the SupportGo marketing budget we have used in ${FY}. Use the actual spend Marcus from Finance sent on Teams, then draft a reply to Jason with the report attached.\n\nDon't send anything until I've reviewed it.`,
  ack: "On it. I'll use Marcus's figures to build the report and draft the reply to Jason. Nothing goes out until you approve.",
  steps: [
    {
      active: "Reading Jason's email and the budget allocation…",
      done: "Read Jason's email and the budget allocation",
      pending: "Read Jason's email and the budget allocation",
    },
    {
      active: "Adding Finance's actual spend from Marcus's Teams reply…",
      done: "Added Finance's actual spend from Marcus's Teams reply",
      pending: "Add Finance's actual spend from Marcus's Teams reply",
    },
    {
      active: 'Drafting reply to Jason…',
      done: 'Drafted reply to Jason',
      pending: 'Draft reply to Jason for your review',
    },
  ],
  artifactNoun: 'utilisation report',
  reviewRowLabel: 'Review the report',
  replyRowLabel: 'Review reply to Jason',
  artifactIntro: '',
  artifact,
  artifactSummary: { before: '' },
  questions: [],
  approveLabel: 'Approve',
  replyIntro:
    `I've built the ${FY} marketing budget utilisation report from Marcus's figures ($253k spent of $300k, 84%) and drafted the reply to Jason with it attached. I won't send anything until you approve.`,
  singleReview: true,
  reply: {
    channel: 'Outlook',
    to: 'Jason',
    subject: `Re: Marketing budget utilisation ${FY}`,
    body:
      `Hi Jason,\n\nAttached is the report on the SupportGo marketing budget utilisation for ${FY}, using Finance's actual spend as of ${dayMonth(EVENT.financeAsOf)}.\n\n• We have spent $253k of the $300k budget (84%).\n• Video production is fully used, and digital ads are at 93%.\n• Translation (45%) and print (60%) are under-used, as the 4-language rollout moved to ${YEAR + 1}.\n\nHappy to walk you through it.\n\nThanks,\n${ME_FIRST}`,
    attachment: FILE.marketingReport,
  },
}
