import type { ActivityItem, AgentRun, Chip, SourceId, Task } from '../types'
import { at, formatDay, isoDay } from '../lib/time'
import { SOURCE_LABEL } from './sources'
import { getPerson } from './people'

export const idleAgent = (): AgentRun => ({
  state: 'idle',
  step: 0,
  phaseStartedAt: 0,
  revised: false,
  replyEdits: 0,
})

interface SeedInput {
  id: string
  title: string
  description: string
  source: SourceId
  requesterId: string
  deadline: string | null
  deadlineInferred?: string
  requestedAt: number
  foundAt: number
  tag: string
  context: string
  starred?: boolean
  isNew?: boolean
  fromScan?: boolean
  createdBy?: 'desk' | 'me'
  quote?: string
  verb?: string
  attachments?: string[]
  status?: 'todo' | 'completed'
  completedAt?: number
  extraActivity?: ActivityItem[]
}

const VERB: Record<SourceId, string> = {
  outlook: 'emailed you in',
  teams: 'messaged you in',
  slack: 'posted in',
  calendar: 'invited you in',
  'meeting-notes': 'asked in',
  manual: 'added',
}

const NOUN: Record<SourceId, string> = {
  outlook: 'email',
  teams: 'Teams message',
  slack: 'Slack thread',
  calendar: 'meeting invite',
  'meeting-notes': 'meeting notes',
  manual: 'note',
}

export function seedTask(s: SeedInput): Task {
  const requester = getPerson(s.requesterId)
  const createdBy = s.createdBy ?? 'desk'
  const activity: ActivityItem[] = []

  if (createdBy === 'desk' && s.quote) {
    activity.push({
      id: `${s.id}-src`,
      kind: 'source_message',
      at: s.requestedAt,
      personId: s.requesterId,
      source: s.source,
      verb: s.verb ?? VERB[s.source],
      quote: s.quote,
      attachments: s.attachments,
    })
  }

  const chips: Chip[] = [
    { label: `Status · To do${s.deadline ? ` · due ${formatDay(s.deadline)}` : ''}`, tone: 'brand' },
  ]
  if (s.deadlineInferred && s.deadline) {
    chips.push({ label: `Deadline inferred · “${s.deadlineInferred}” → ${formatDay(s.deadline)}`, tone: 'brand' })
  }
  activity.push({
    id: `${s.id}-created`,
    kind: 'created',
    at: s.foundAt,
    by: createdBy,
    text:
      createdBy === 'desk'
        ? `created this task from ${requester.shortName}'s ${NOUN[s.source]}`
        : 'created this task',
    chips,
  })

  if (s.extraActivity) activity.push(...s.extraActivity)

  return {
    id: s.id,
    title: s.title,
    description: s.description,
    source: s.source,
    requesterId: s.requesterId,
    deadline: s.deadline,
    deadlineInferred: s.deadlineInferred,
    foundAt: s.foundAt,
    requestedAt: s.requestedAt,
    assignedDate: s.foundAt,
    tag: s.tag,
    context: s.context,
    status: s.status ?? 'todo',
    starred: s.starred ?? false,
    isNew: s.isNew ?? false,
    fromScan: s.fromScan,
    createdBy,
    assignee: 'me',
    agent: idleAgent(),
    suggestionDismissed: false,
    completedAt: s.completedAt,
    activity,
  }
}

/** The 8 open tasks shown in UT-05, plus a few completed ones for the Completed tab. */
export function initialTasks(): Task[] {
  return [
    seedTask({
      id: 'T038',
      title: 'Send updated budget figures to Finance',
      description:
        'Finance needs the revised FY26 ops budget after the vendor contract changes. Update the budget sheet with the new contract values and send it to Marcus before the Tue 2 Dec budget committee.',
      source: 'outlook',
      requesterId: 'marcus',
      deadline: isoDay(1),
      deadlineInferred: 'before committee on Tue',
      requestedAt: at(-4, 10, 5),
      foundAt: at(-4, 10, 30),
      tag: 'Finance',
      context: '“Could you send me the updated ops budget figures? Need them before committee on Tue.”',
      quote:
        'Hi Alvin, could you send me the updated ops budget figures with the new vendor contract values? Need them before committee on Tue.',
      attachments: ['FY26_Ops_Budget_v3.xlsx'],
      extraActivity: [
        {
          id: 'T038-linked',
          kind: 'change',
          at: at(-3, 14, 20),
          by: 'desk',
          text: "linked a related Teams message from Marcus instead of creating a duplicate",
          chips: [{ label: '“Also include the cleaning contract pls”', tone: 'neutral' }],
        },
      ],
    }),
    seedTask({
      id: 'T041',
      title: 'Options paper for Director',
      description:
        'Daniel asked for a short options paper on how to handle the Q1 service desk backlog, with 2–3 options, costs and a recommendation, ahead of the Wed 3 Dec management meeting.',
      source: 'meeting-notes',
      requesterId: 'daniel',
      deadline: isoDay(2),
      deadlineInferred: 'for Wednesday’s meeting',
      requestedAt: at(-3, 16, 0),
      foundAt: at(0, 8, 15),
      tag: 'Ops',
      context: '“Can you put together a short options paper on the backlog?”',
      isNew: true,
      verb: 'asked in',
      quote:
        'Alvin — can you put together a short options paper on the backlog? Two or three options, rough costs, and what you would recommend. I want to take it to Wednesday’s meeting.',
      attachments: ['Weekly sync – transcript.docx'],
    }),
    seedTask({
      id: 'T042',
      title: 'Share Q4 headcount numbers with HR',
      description:
        'HR is finalising the Q4 manpower report and needs headcount by division (no grade split). Fill in Q4_manpower_template.xlsx and send it back to Jia Hui by Mon 1 Dec.',
      source: 'outlook',
      requesterId: 'jiahui',
      deadline: isoDay(0),
      deadlineInferred: 'by Mon',
      requestedAt: at(-3, 17, 47),
      foundAt: at(0, 8, 30),
      tag: 'HR',
      context: '“Can you send Q4 headcount by division by Mon?”',
      isNew: true,
      quote:
        'Hi Alvin, HR is finalising the Q4 manpower report. Can you send these by Mon? The headcount by division is enough.',
      attachments: ['Q4_manpower_template.xlsx'],
    }),
    seedTask({
      id: 'T043',
      title: 'Look into the login complaints',
      description:
        'Several users in #product-ops reported being logged out of the staff portal since the 27 Nov release. No explicit ask, but Priya tagged you. Find out what is going on and update the thread.',
      source: 'slack',
      requesterId: 'priya',
      deadline: null,
      requestedAt: at(-3, 11, 15),
      foundAt: at(0, 8, 15),
      tag: 'Product',
      context: '“Complaints about people being kicked out of the portal… someone should look into this”',
      isNew: true,
      quote:
        '@Alvin we’re getting quite a few complaints about people being kicked out of the portal since last week’s release 😕 someone should probably look into this',
    }),
    seedTask({
      id: 'T035',
      title: 'Approve December leave roster',
      description:
        'Rachel shared the December leave roster for the service desk team (6 people). Check coverage over 22 Dec – 2 Jan and approve it or flag gaps.',
      source: 'teams',
      requesterId: 'rachel',
      deadline: isoDay(1),
      requestedAt: at(-4, 9, 40),
      foundAt: at(-4, 10, 30),
      tag: 'Team',
      context: '“Can you approve the Dec leave roster by Tue so I can lock it in?”',
      quote: 'Hi Alvin, here’s the Dec leave roster for the team. Can you approve by Tue so I can lock it in?',
      attachments: ['Dec_leave_roster.xlsx'],
    }),
    seedTask({
      id: 'T036',
      title: 'Comments on procurement paper',
      description:
        'Jason wants your comments on the draft procurement paper for the helpdesk tooling renewal. Blocked until Finance shares the updated cost figures.',
      source: 'outlook',
      requesterId: 'jason',
      deadline: isoDay(2),
      requestedAt: at(-5, 15, 10),
      foundAt: at(-4, 8, 30),
      tag: 'Procurement',
      context: '“Would appreciate your comments on the procurement paper by Wed.”',
      quote:
        'Hi Alvin, attaching the draft procurement paper for the helpdesk tooling renewal. Would appreciate your comments by Wed.',
      attachments: ['Procurement_paper_draft_v2.docx'],
      extraActivity: [
        {
          id: 'T036-blocked',
          kind: 'change',
          at: at(-3, 9, 0),
          by: 'desk',
          text: 'marked this as blocked after reading the thread',
          chips: [{ label: 'Blocked · waiting on Finance cost figures', tone: 'amber' }],
        },
      ],
    }),
    seedTask({
      id: 'T033',
      title: 'Update risk register for Q4',
      description:
        'From the monthly ops review: refresh the Q4 risk register, update ratings for the 3 vendor risks and add the portal outage risk.',
      source: 'meeting-notes',
      requesterId: 'daniel',
      deadline: isoDay(3),
      requestedAt: at(-7, 14, 0),
      foundAt: at(-6, 8, 30),
      tag: 'Ops',
      context: '“Alvin to update the Q4 risk register, including the new portal risk.”',
      verb: 'asked in',
      quote: 'Action: Alvin to update the Q4 risk register, including the new portal risk, by next Thursday.',
    }),
    seedTask({
      id: 'T039',
      title: 'Prepare slides for Monday townhall',
      description: 'Five slides on the service desk wins this quarter for the Monday townhall.',
      source: 'manual',
      requesterId: 'me',
      deadline: isoDay(3),
      requestedAt: at(-3, 9, 0),
      foundAt: at(-3, 9, 0),
      tag: 'Comms',
      context: 'Five slides on the service desk wins this quarter',
      createdBy: 'me',
    }),

    // ---- Completed ----
    seedTask({
      id: 'T030',
      title: 'Submit November overtime claims',
      description: 'Consolidate and submit the team’s November overtime claims.',
      source: 'outlook',
      requesterId: 'rachel',
      deadline: isoDay(-3),
      requestedAt: at(-8, 9, 0),
      foundAt: at(-8, 9, 30),
      tag: 'Team',
      context: '“Reminder to submit the Nov OT claims by Friday!”',
      quote: 'Reminder to submit the Nov OT claims by Friday!',
      status: 'completed',
      completedAt: at(-3, 16, 20),
    }),
    seedTask({
      id: 'T031',
      title: 'Reply to vendor on onboarding dates',
      description: 'Confirm onboarding dates with the new cleaning vendor.',
      source: 'outlook',
      requesterId: 'wei',
      deadline: isoDay(-4),
      requestedAt: at(-6, 11, 0),
      foundAt: at(-6, 12, 30),
      tag: 'Procurement',
      context: '“Could you confirm if 8 Dec works for onboarding?”',
      quote: 'Could you confirm if 8 Dec works for onboarding?',
      status: 'completed',
      completedAt: at(-4, 10, 2),
    }),
    seedTask({
      id: 'T032',
      title: 'Share townhall photos with Comms',
      description: 'Send the townhall photo folder link to Sarah.',
      source: 'teams',
      requesterId: 'sarah',
      deadline: null,
      requestedAt: at(-5, 15, 0),
      foundAt: at(-5, 15, 30),
      tag: 'Comms',
      context: '“Do you have the townhall photos? Can share the folder?”',
      quote: 'Hey, do you have the townhall photos? Can share the folder?',
      status: 'completed',
      completedAt: at(-5, 17, 40),
    }),
    seedTask({
      id: 'T034',
      title: 'Confirm attendance for ops offsite',
      description: 'RSVP for the 12 Dec ops offsite.',
      source: 'calendar',
      requesterId: 'daniel',
      deadline: isoDay(-2),
      requestedAt: at(-6, 9, 0),
      foundAt: at(-6, 9, 30),
      tag: 'Ops',
      context: 'Ops offsite · Fri 12 Dec · 9am–5pm',
      quote: 'Ops offsite · Fri 12 Dec · 9am–5pm',
      status: 'completed',
      completedAt: at(-2, 9, 15),
    }),
  ]
}

/** Tasks a "Scan now" can surface. One of them is a duplicate Desk merges instead of adding. */
export function scanPool(): Task[] {
  return [
    seedTask({
      id: 'T044',
      title: 'Reply to vendor on SLA renewal terms',
      description:
        'Wei Ming sent the revised SLA terms for the helpdesk tooling contract and needs your go-ahead on the 99.5% uptime clause by Thu.',
      source: 'outlook',
      requesterId: 'wei',
      deadline: isoDay(3),
      deadlineInferred: 'by Thu',
      requestedAt: 0,
      foundAt: 0,
      tag: 'Procurement',
      context: '“Can you confirm you’re ok with the 99.5% uptime clause by Thu?”',
      isNew: true,
      fromScan: true,
      quote: 'Hi Alvin, attached are the revised SLA terms. Can you confirm you’re ok with the 99.5% uptime clause by Thu?',
      attachments: ['SLA_terms_rev2.pdf'],
    }),
    seedTask({
      id: 'T045',
      title: 'Send team headcount for year-end lunch',
      description: 'Sarah needs final numbers for the year-end team lunch on 19 Dec.',
      source: 'teams',
      requesterId: 'sarah',
      deadline: isoDay(4),
      deadlineInferred: 'by Fri',
      requestedAt: 0,
      foundAt: 0,
      tag: 'Comms',
      context: '“How many from your team are coming for the year-end lunch? Need numbers by Fri”',
      isNew: true,
      fromScan: true,
      quote: 'Hi! How many from your team are coming for the year-end lunch? Need numbers by Fri 🙏',
    }),
    seedTask({
      id: 'T046',
      title: 'Nominate 2 staff for the cyber hygiene workshop',
      description: 'Rachel needs two names from your team for the cyber hygiene workshop on 15 Dec. Nominations close Wed.',
      source: 'outlook',
      requesterId: 'rachel',
      deadline: isoDay(2),
      deadlineInferred: 'by Wed',
      requestedAt: 0,
      foundAt: 0,
      tag: 'Team',
      context: '“Please nominate 2 staff for the cyber hygiene workshop by Wed.”',
      isNew: true,
      fromScan: true,
      quote: 'Hi Alvin, please nominate 2 staff from your team for the cyber hygiene workshop on 15 Dec. Nominations close Wed.',
    }),
  ]
}

export { SOURCE_LABEL }
