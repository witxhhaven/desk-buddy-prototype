import type { AgentFlow, Artifact } from '../../types'
import { dayMonth, EVENT, FILE } from '../dates'

const artifact: Artifact = {
  kind: 'findings',
  fileName: 'Login_complaints_findings.xlsx',
  openLabel: 'Open in Excel',
  stats: [
    { label: 'Complaints', value: '37' },
    { label: 'Since', value: `3.1 release (${dayMonth(EVENT.release31)})` },
    { label: 'On Safari / iOS', value: '82%' },
  ],
  columns: ['Issue', 'Reports', 'Likely cause'],
  rows: [
    { label: 'Logged out mid-application', value: 21, note: 'Session timeout shortened in 3.1', flagged: true },
    { label: 'SSO loop on sign in', value: 9, note: 'Safari blocking 3rd-party cookies' },
    { label: 'OTP not arriving', value: 5, note: 'Telco delay, unrelated' },
    { label: 'Other', value: 2 },
  ],
}

/** Priya's export of the raw complaints (hotline, app feedback, email), attached to her Slack message. */
const EXPORT = FILE.complaints
const complaintsExport: Artifact = {
  kind: 'spreadsheet',
  fileName: EXPORT,
  openLabel: 'Open in Excel',
  columns: ['What residents said', 'Reports', 'Device · channel'],
  rows: [
    { label: 'Kicked out while uploading documents', value: 8, note: 'iPhone · hotline' },
    { label: 'Logged out halfway through the form, lost everything', value: 7, note: 'iPhone · app feedback' },
    { label: 'Had to log in 3 times to finish one application', value: 6, note: 'Android · app feedback' },
    { label: 'Login page keeps reloading', value: 5, note: 'iPhone Safari · hotline' },
    { label: 'OTP SMS came too late', value: 5, note: 'Android · hotline' },
    { label: 'Sign-in loops back to the start', value: 4, note: 'Mac Safari · email' },
    { label: 'Blank page after logging in', value: 2, note: 'Android · app feedback' },
  ],
  totalLabel: 'Total complaints',
}

const body = (extra: string) =>
  `Hi Priya, I looked into the login complaints. There are 37 reports since the ${dayMonth(EVENT.release31)} release, mostly on Safari / iOS:\n• 21 are being logged out mid-application after about 5 minutes. This lines up with the session timeout change in 3.1.\n• 9 are stuck in an SSO loop, likely Safari blocking third-party cookies.\n• 5 are OTP delays, which are unrelated.\n\n${extra}`

export const loginComplaintsFlow: AgentFlow = {
  suggestion: 'investigating the complaints and drafting an update for #supportgo-ops',
  prompt:
    'Help me complete my task T043 "Look into SupportGo login complaints".\n\nPriya tagged me in #supportgo-ops about residents being logged out of the SupportGo app since last week\'s release. Go through the thread and Priya\'s complaints export, summarise what\'s happening, and draft a reply to the thread.\n\nDon\'t post anything until I\'ve reviewed it.',
  ack: "On it. I'll go through the thread and related reports, then check with you before anything is posted in #supportgo-ops.",
  steps: [
    {
      active: 'Reading the #supportgo-ops thread and related reports…',
      done: 'Read the #supportgo-ops thread and 37 related reports',
      pending: 'Read the #supportgo-ops thread and related reports',
    },
    {
      active: 'Grouping complaints by issue…',
      done: 'Grouped complaints by issue',
      pending: 'Group complaints by issue',
    },
    {
      active: 'Drafting reply in #supportgo-ops…',
      done: 'Drafted reply in #supportgo-ops',
      pending: 'Draft reply to Priya for your review',
      paused: 'Draft reply to Priya (after you approve)',
    },
  ],
  artifactNoun: 'summary of the complaints',
  reviewRowLabel: 'Review findings',
  replyRowLabel: 'Review reply in #supportgo-ops',
  artifactIntro:
    `Here's what I found. Most complaints point to the session timeout change in the ${dayMonth(EVENT.release31)} release. Please check before I draft the reply.`,
  artifact,
  sourceFiles: { [EXPORT]: complaintsExport },
  artifactSummary: {
    before: 'Grouped 37 complaints into 4 issues. ',
    highlight: '21 match the session timeout change in 3.1',
    after: ', so please check before Desk drafts the reply in #supportgo-ops.',
  },
  questions: [
    'Should I tag the engineering on-call (@supportgo-oncall) in the reply so they pick up the timeout issue?',
    'Do you want me to suggest a workaround to residents (sign in with Chrome / Edge) in the meantime?',
  ],
  approveLabel: 'Approve findings',
  revision: {
    artifact,
    intro:
      "Got it. I've tagged @supportgo-oncall and added the workaround. Here's the reply for #supportgo-ops. I won't post it until you approve.",
    reply: {
      channel: 'Slack',
      to: '#supportgo-ops · Priya',
      subject: 'Thread: login complaints',
      body: body(
        "@supportgo-oncall could you take a look at the 3.1 timeout setting? In the meantime, residents can use Chrome or Edge as a workaround. I'll keep this thread updated.",
      ),
    },
  },
  replyIntro: "Here's the reply for the #supportgo-ops thread. I won't post it until you approve.",
  reply: {
    channel: 'Slack',
    to: '#supportgo-ops · Priya',
    subject: 'Thread: login complaints',
    body: body("I'll raise the timeout setting with engineering and update this thread."),
  },
}
