import { ME_FIRST } from '../../lib/userName'
import type { AgentFlow, Artifact } from '../../types'
import { BASELINE_MONTH, DUE, EVENT, formatDay, LAST_MONTH, weekdayLong } from '../dates'

/** T041: Daniel wants a short PRD for "Save and continue later" before it goes into the Q1 roadmap. */
const sections = [
  {
    title: 'Problem',
    bullets: [
      'Residents can’t save a grant application and come back to it. If they are logged out or leave, they start again.',
      '38% of applications are started but never submitted. Many residents call the hotline to ask for help.',
    ],
  },
  {
    title: 'Goals and success measures',
    bullets: ['Cut drop-off on applications from 38% to under 20%', 'Reduce “lost my application” hotline calls by half', 'No increase in incomplete or duplicate submissions'],
    flagged: `The 38% baseline is from ${BASELINE_MONTH} analytics. ${LAST_MONTH} data is not in yet.`,
  },
  {
    title: 'Who it’s for',
    bullets: ['Residents applying on mobile, often in several short sessions', 'Caregivers applying on behalf of a family member'],
  },
  {
    title: 'Requirements',
    bullets: [
      'Auto-save every step, and a “Save and continue later” button',
      'Drafts listed on the home screen, with the date they expire',
      'Drafts kept for 30 days, then deleted',
      'Reminder by SMS 3 days before a draft expires',
    ],
  },
  { title: 'Out of scope', bullets: ['Sharing a draft with another person', 'Saving drafts for schemes that close within 7 days'] },
  {
    title: 'Timeline',
    bullets: ['Design and research: Jan', 'Build: Feb–Mar (Applications squad)', 'Launch with the 3.4 release in April'],
  },
]

const artifact: Artifact = {
  kind: 'document',
  fileName: 'PRD_Save_and_continue_later_v1.docx',
  openLabel: 'Open in Word',
  heading: 'PRD: Save and continue later (SupportGo)',
  sections,
}

const revised: Artifact = {
  ...artifact,
  fileName: 'PRD_Save_and_continue_later_v2.docx',
  sections: sections.map((s) => (s.flagged ? { ...s, flagged: undefined, bullets: [...s.bullets, `Baseline (38%) from ${BASELINE_MONTH} analytics, to be updated with ${LAST_MONTH} data`] } : s)),
}

const body = (file: string) =>
  `Hi Daniel,\n\nAttached is a short PRD for "Save and continue later" for ${weekdayLong(DUE.T041)}'s meeting. It covers the problem, success measures, requirements and a timeline to launch with 3.4 in April.\n\nThe main ask is to confirm it goes into the Q1 roadmap for the Applications squad.\n\nBest,\n${ME_FIRST}\n\n(${file})`

export const savedDraftsPrdFlow: AgentFlow = {
  suggestion: 'a first draft of the PRD from the weekly sync notes',
  prompt:
    `Help me complete my task T041 "Draft PRD for Save and continue later feature", due ${formatDay(DUE.T041)}.\n\nDaniel asked in ${weekdayLong(EVENT.weeklySync)}'s weekly sync for a short PRD on letting residents save a SupportGo application and finish it later, before we commit it to the Q1 roadmap. Use the sync transcript, app analytics and hotline feedback to draft it, then draft a cover email to Daniel.\n\nDon't send anything until I've reviewed it.`,
  ack: "On it. I'll pull the analytics and feedback, draft the PRD and check with you before anything goes to Daniel.",
  steps: [
    {
      active: 'Reading the weekly sync transcript, app analytics and hotline feedback…',
      done: 'Read the weekly sync transcript, app analytics and hotline feedback',
      pending: 'Read the weekly sync transcript, app analytics and hotline feedback',
    },
    { active: 'Drafting the PRD…', done: 'Drafted the PRD', pending: 'Draft the PRD' },
    {
      active: 'Drafting cover email to Daniel…',
      done: 'Drafted cover email to Daniel',
      pending: 'Draft cover email to Daniel for your review',
      paused: 'Draft cover email to Daniel (after you approve)',
    },
  ],
  artifactNoun: 'PRD',
  reviewRowLabel: 'Review the PRD',
  replyRowLabel: 'Review email to Daniel',
  artifactIntro: "Here's a first draft of the PRD. Please check the success measures and scope before I draft the cover email to Daniel.",
  artifact,
  artifactSummary: {
    before: 'Drafted a 2-page PRD: problem, success measures, requirements, scope and timeline. ',
    highlight: 'The 38% drop-off baseline is from September',
    after: ', so please check it before Desk drafts the email to Daniel.',
  },
  questions: [
    `The 38% drop-off baseline is from ${BASELINE_MONTH} analytics. Label it as such, or wait for ${LAST_MONTH} data?`,
    'Is 30 days the right time to keep drafts, given the data retention policy?',
  ],
  approveLabel: 'Approve PRD',
  revision: {
    artifact: revised,
    intro: "Updated. The baseline is now labelled as September data. Here's the cover email to Daniel. I won't send it until you approve.",
    reply: {
      channel: 'Outlook',
      to: 'Daniel',
      subject: 'PRD: Save and continue later',
      body: body('PRD_Save_and_continue_later_v2.docx'),
      attachment: 'PRD_Save_and_continue_later_v2.docx',
    },
  },
  replyIntro: "Here's the cover email to Daniel with the PRD attached. I won't send it until you approve.",
  reply: {
    channel: 'Outlook',
    to: 'Daniel',
    subject: 'PRD: Save and continue later',
    body: body('PRD_Save_and_continue_later_v1.docx'),
    attachment: 'PRD_Save_and_continue_later_v1.docx',
  },
}
