import { ME_FIRST, ME_FULL } from '../../lib/userName'
import type { AgentFlow, Artifact } from '../../types'
import { dayMonth, DUE, EVENT, formatDay, weekdayLong } from '../dates'

/** T039: Sarah needs a short deck on SupportGo for the townhall. Desk drafts the slides. */
const slides = [
  { title: 'SupportGo: our year in review', bullets: [`Product update for the ${weekdayLong(EVENT.townhall)} townhall`, `${ME_FULL}, Product Manager`] },
  {
    title: 'What we shipped',
    bullets: ['Online applications for 3 more grant schemes', 'Forms prefilled from existing government records', 'Live payment status, so residents stop calling to ask'],
  },
  {
    title: 'What changed for residents',
    bullets: ['182,000 applications submitted in the app this year', 'Average time to apply down from 25 to 9 minutes', 'Satisfaction 4.3 / 5'],
    flagged: 'The satisfaction score is from the September survey. Newer Q4 results may be available.',
  },
  {
    title: 'What residents told us',
    bullets: [`Some were logged out mid-application after the 3.1 release. A fix ships on ${dayMonth(EVENT.fix311)}`, 'Many asked for the app in Malay, Chinese and Tamil'],
  },
  {
    title: 'What’s next (Q1–Q2)',
    bullets: ['App in 4 languages', 'Faster payouts through the new payment gateway (Jan)', 'Close the remaining accessibility findings'],
  },
]

const artifact: Artifact = {
  kind: 'slides',
  fileName: 'SupportGo_townhall_update.pptx',
  openLabel: 'Open in PowerPoint',
  heading: `${weekdayLong(EVENT.townhall)} townhall`,
  slides,
}

const revised: Artifact = {
  ...artifact,
  slides: slides.map((s) => (s.flagged ? { title: s.title, bullets: s.bullets.map((b) => (b.startsWith('Satisfaction') ? 'Satisfaction 4.3 / 5 (Sep survey)' : b)) } : s)),
}

const body = `Hi Sarah,\n\nHere are the 5 SupportGo slides for ${weekdayLong(EVENT.townhall)}'s townhall: what we shipped, the impact for residents, what they told us and what's next.\n\nLet me know if you need them in the townhall template.\n\nThanks,\n${ME_FIRST}`

export const townhallFlow: AgentFlow = {
  suggestion: 'a first draft of the townhall slides and your reply to Sarah',
  prompt:
    `Help me complete my task T039 "Prepare SupportGo slides for ${weekdayLong(EVENT.townhall)} townhall", due ${formatDay(DUE.T039)}.\n\nSarah from Comms asked on Teams for about 5 slides on SupportGo for ${weekdayLong(EVENT.townhall)}'s townhall: what we shipped this year and what's next. Draft the deck from our release notes and app stats, then draft a reply to Sarah with it attached.\n\nDon't send anything until I've reviewed it.`,
  ack: "On it. I'll draft the slides first and check them with you before anything goes to Sarah.",
  steps: [
    {
      active: 'Reading release notes and this year’s app stats…',
      done: 'Read release notes and this year’s app stats',
      pending: 'Read release notes and this year’s app stats',
    },
    { active: 'Drafting the slides…', done: 'Drafted 5 slides', pending: 'Draft the slides' },
    {
      active: 'Drafting reply to Sarah…',
      done: 'Drafted reply to Sarah',
      pending: 'Draft reply to Sarah for your review',
      paused: 'Draft reply to Sarah (after you approve)',
    },
  ],
  artifactNoun: 'townhall slides',
  reviewRowLabel: 'Review the slides',
  replyRowLabel: 'Review reply to Sarah',
  artifactIntro: "Here's a first draft of the 5 townhall slides. Please check the numbers before I draft the reply to Sarah.",
  artifact,
  artifactSummary: {
    before: 'Drafted 5 slides: shipped, impact, feedback and what’s next. ',
    highlight: 'The satisfaction score is from the September survey',
    after: ', so please check before Desk drafts the reply to Sarah.',
  },
  questions: [
    'The 4.3 / 5 satisfaction score is from September. Keep it and label it "Sep survey", or drop it?',
    'Should the login issue stay on the "What residents told us" slide for an all-staff audience?',
  ],
  approveLabel: 'Approve slides',
  revision: {
    artifact: revised,
    intro: "Updated. The satisfaction score is now labelled \"Sep survey\". Here's the reply to Sarah. I won't send it until you approve.",
    reply: { channel: 'Teams', to: 'Sarah', subject: `SupportGo slides for ${weekdayLong(EVENT.townhall)} townhall`, body, attachment: 'SupportGo_townhall_update.pptx' },
  },
  replyIntro: "Here's the reply to Sarah with the slides attached. I won't send it until you approve.",
  reply: { channel: 'Teams', to: 'Sarah', subject: `SupportGo slides for ${weekdayLong(EVENT.townhall)} townhall`, body, attachment: 'SupportGo_townhall_update.pptx' },
}
