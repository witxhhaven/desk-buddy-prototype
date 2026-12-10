import type { AgentFlow, Artifact } from '../../types'

const artifact: Artifact = {
  kind: 'findings',
  fileName: 'Login complaints summary',
  openLabel: 'Open in Slack',
  stats: [
    { label: 'Complaints', value: '37' },
    { label: 'Since', value: '27 Nov release' },
    { label: 'On Safari / iOS', value: '82%' },
  ],
  columns: ['Issue', 'Reports', 'Likely cause'],
  rows: [
    { label: 'Logged out after ~5 min idle', value: 21, note: 'Session timeout changed in v4.12', flagged: true },
    { label: 'SSO loop on sign in', value: 9, note: 'Safari blocking 3rd-party cookies' },
    { label: 'MFA code not arriving', value: 5, note: 'Telco delay, unrelated' },
    { label: 'Other', value: 2 },
  ],
}

const body = (extra: string) =>
  `Hi Priya, I looked into the login complaints. There are 37 reports since the 27 Nov release, mostly on Safari / iOS:\n• 21 are being logged out after about 5 minutes idle. This lines up with the session timeout change in v4.12.\n• 9 are stuck in an SSO loop, likely Safari blocking third-party cookies.\n• 5 are MFA delays, which are unrelated.\n\n${extra}`

export const loginComplaintsFlow: AgentFlow = {
  suggestion: 'investigating the complaints and drafting an update for #product-ops',
  prompt:
    'Help me complete my task T043 "Look into the login complaints".\n\nPriya tagged me in #product-ops about users being logged out of the staff portal since last week\'s release. Go through the thread and related reports, summarise what\'s happening, and draft a reply to the thread.\n\nDon\'t post anything until I\'ve reviewed it.',
  ack: "On it. I'll go through the thread and related reports, then check with you before anything is posted in #product-ops.",
  steps: [
    {
      active: 'Reading the #product-ops thread and related reports…',
      done: 'Read the #product-ops thread and 37 related reports',
      pending: 'Read the #product-ops thread and related reports',
    },
    {
      active: 'Grouping complaints by issue…',
      done: 'Grouped complaints by issue',
      pending: 'Group complaints by issue',
    },
    {
      active: 'Drafting reply in #product-ops…',
      done: 'Drafted reply in #product-ops',
      pending: 'Draft reply to Priya for your review',
      paused: 'Draft reply to Priya (after you approve)',
    },
  ],
  artifactNoun: 'summary of the complaints',
  reviewRowLabel: 'Review findings',
  replyRowLabel: 'Review reply in #product-ops',
  artifactIntro:
    "Here's what I found. Most complaints point to the session timeout change in the 27 Nov release. Please check before I draft the reply.",
  artifact,
  artifactSummary: {
    before: 'Grouped 37 complaints into 4 issues. ',
    highlight: '21 match the session timeout change in v4.12',
    after: ', so please check before Desk drafts the reply in #product-ops.',
  },
  questions: [
    'Should I tag the platform team (@platform-oncall) in the reply so they pick up the timeout issue?',
    'Do you want me to suggest a workaround to users (sign in with Chrome / Edge) in the meantime?',
  ],
  approveLabel: 'Approve findings',
  revision: {
    artifact,
    intro:
      "Got it. I've tagged @platform-oncall and added the workaround. Here's the reply for #product-ops. I won't post it until you approve.",
    reply: {
      channel: 'Slack',
      to: '#product-ops · Priya',
      subject: 'Thread: login complaints',
      body: body(
        "@platform-oncall could you take a look at the v4.12 timeout setting? In the meantime, users can sign in with Chrome or Edge as a workaround. I'll keep this thread updated.",
      ),
    },
  },
  replyIntro: "Here's the reply for the #product-ops thread. I won't post it until you approve.",
  reply: {
    channel: 'Slack',
    to: '#product-ops · Priya',
    subject: 'Thread: login complaints',
    body: body("I'll raise the timeout setting with the platform team and update this thread."),
  },
}
