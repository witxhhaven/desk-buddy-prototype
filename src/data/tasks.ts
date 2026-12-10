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
/** A later message on the same task from someone else, plus Desk's note that it attached it. */
function followUp(
  taskId: string,
  n: number,
  m: { personId: string; source: SourceId; verb: string; quote: string; at: number; attachments?: string[] },
  note: { text: string; chip: Chip; at?: number },
): ActivityItem[] {
  return [
    { id: `${taskId}-u${n}`, kind: 'source_message', ...m },
    { id: `${taskId}-u${n}-desk`, kind: 'change', at: note.at ?? m.at + 15 * 60_000, by: 'desk', text: note.text, chips: [note.chip] },
  ]
}

/** Inputs from other people and sources that Desk linked to existing tasks after they were created. */
function followUps(): Record<string, ActivityItem[]> {
  return {
    T041: followUp(
      'T041',
      1,
      {
        personId: 'priya',
        source: 'slack',
        verb: 'posted in',
        quote: 'FYI for the save-and-continue PRD: the hotline logged 126 calls in Nov from residents who lost a half-done application. Top reason by far.',
        at: at(-1, 10, 20),
      },
      { text: "added Priya's hotline numbers to this task", chip: { label: 'New input · 126 hotline calls in Nov', tone: 'brand' } },
    ),
    T043: followUp(
      'T043',
      1,
      {
        personId: 'rachel',
        source: 'teams',
        verb: 'messaged you in',
        quote: 'We reproduced the logouts. The session timeout dropped from 30 to 5 minutes in 3.1. Fix is going into 3.1.1 on 8 Dec.',
        at: at(-1, 16, 5),
      },
      { text: "linked Rachel's Teams message to this task", chip: { label: 'Cause found · fix on 8 Dec', tone: 'green' } },
    ),
    T035: followUp(
      'T035',
      1,
      {
        personId: 'wei',
        source: 'outlook',
        verb: 'emailed you in',
        quote: 'Heads up: signing for the translation vendor contract has moved to mid-Feb. Their team can start 2 weeks after signing.',
        at: at(-1, 11, 40),
      },
      { text: "linked Wei Ming's email because it affects the roadmap", chip: { label: 'May delay: App in 4 languages', tone: 'amber' } },
    ),
    T036: followUp(
      'T036',
      1,
      {
        personId: 'marcus',
        source: 'teams',
        verb: 'replied in',
        quote: 'Updated cost figures for the analytics tool will be ready on Tue. 3-year estimate is around $180k.',
        at: at(-1, 15, 30),
      },
      { text: "linked Marcus's reply to this task", chip: { label: 'Finance figures expected Tue', tone: 'neutral' } },
    ),
    T039: followUp(
      'T039',
      1,
      {
        personId: 'priya',
        source: 'slack',
        verb: 'posted in',
        quote: 'The Q4 user survey has closed. Satisfaction is 4.4 / 5, up from 4.3 in September.',
        at: at(0, 7, 40),
      },
      { text: 'linked newer survey results that could go into the slides', chip: { label: 'New input · satisfaction 4.4 / 5', tone: 'brand' } },
    ),
  }
}

export function initialTasks(): Task[] {
  const updates = followUps()
  return withFollowUps(updates, [
    seedTask({
      id: 'T038',
      title: 'Send FY26 app budget estimates to Finance',
      description: 'Finance needs the SupportGo FY26 budget estimates (hosting, vendor team, licences, security testing) after the new vendor contract. Update the budget sheet and send it to Marcus before the Tue 2 Dec budget committee.',
      source: 'outlook',
      requesterId: 'marcus',
      deadline: isoDay(1),
      deadlineInferred: 'before committee on Tue',
      requestedAt: at(-4, 10, 5),
      foundAt: at(-4, 10, 30),
      tag: 'Finance',
      context: '“Could you send me the SupportGo FY26 budget estimates? Need them before committee on Tue.”',
      quote: 'Hi Alvin, could you send me the SupportGo FY26 budget estimates with the new vendor contract rate? Need them before committee on Tue.',
      attachments: ['SupportGo_FY26_budget_v1.xlsx'],
      extraActivity: [
        {
          id: 'T038-linked',
          kind: 'change',
          at: at(-3, 14, 20),
          by: 'desk',
          text: "linked a related Teams message from Marcus instead of creating a duplicate",
          chips: [{ label: '“Please also use the new vendor contract rate”', tone: 'neutral' }],
        },
      ],
    }),
    seedTask({
      id: 'T041',
      title: 'Draft PRD for “Save and continue later” feature',
      description: 'Daniel wants a short PRD on letting residents save a SupportGo application and finish it later, before it goes into the Q1 roadmap. Problem, success measures, requirements and timeline, ahead of the Wed 3 Dec management meeting.',
      source: 'meeting-notes',
      requesterId: 'daniel',
      deadline: isoDay(2),
      deadlineInferred: 'for Wednesday’s meeting',
      requestedAt: at(-3, 16, 0),
      foundAt: at(-3, 18, 0),
      tag: 'Product',
      context: '“Can you write up a short PRD for save-and-continue before we commit it to Q1?”',
      isNew: true,
      verb: 'asked in',
      quote: 'Alvin — residents keep losing their applications when they get logged out. Can you write up a short PRD for save-and-continue before we commit it to Q1? Problem, success measures and rough timeline. I want to take it to Wednesday’s meeting.',
      attachments: ['Weekly sync – transcript.docx'],
    }),
    seedTask({
      id: 'T042',
      title: 'Send Q4 product team headcount to HR',
      description: 'HR is finalising the Q4 manpower report and needs the SupportGo team’s headcount by squad (no grade split). Fill in Q4_manpower_template.xlsx and send it back to Jia Hui by Mon 1 Dec.',
      source: 'outlook',
      requesterId: 'jiahui',
      deadline: isoDay(0),
      deadlineInferred: 'by Mon',
      requestedAt: at(-3, 17, 47),
      foundAt: at(0, 8, 30),
      tag: 'HR',
      context: '“Can you send Q4 headcount for the SupportGo team by squad by Mon?”',
      isNew: true,
      quote: 'Hi Alvin, HR is finalising the Q4 manpower report. Can you send the SupportGo team’s headcount by Mon? By squad is enough.',
      attachments: ['Q4_manpower_template.xlsx'],
    }),
    seedTask({
      id: 'T043',
      title: 'Look into SupportGo login complaints',
      description: 'Residents have been reporting in #supportgo-ops that they get logged out of the SupportGo app mid-application since the 27 Nov release (3.1). No explicit ask, but Priya tagged you. Find out what is going on and update the thread.',
      source: 'slack',
      requesterId: 'priya',
      deadline: null,
      requestedAt: at(-3, 11, 15),
      foundAt: at(-3, 11, 45),
      tag: 'Product',
      context: '“Residents are being logged out mid-application since 3.1. Could someone look into this?”',
      isNew: true,
      quote: '@Alvin we are receiving a number of complaints from residents being logged out of SupportGo mid-application since the 3.1 release. Could someone look into this?',
      attachments: ['SupportGo_login_complaints_27Nov-1Dec.xlsx'],
    }),
    seedTask({
      id: 'T035',
      title: 'Update Q1–Q2 roadmap for the steering committee',
      description: 'Daniel needs the SupportGo Q1–Q2 roadmap updated for next week’s steering committee, including Save and continue later and the new payment gateway. Update the roadmap sheet with effort and squads, and send it to Daniel by Tue.',
      source: 'outlook',
      requesterId: 'daniel',
      deadline: isoDay(1),
      requestedAt: at(-4, 9, 40),
      foundAt: at(-4, 10, 30),
      tag: 'Product',
      context: '“Can you update the Q1–Q2 roadmap for steering committee by Tue?”',
      quote: 'Hi Alvin, can you update the SupportGo Q1–Q2 roadmap for next week’s steering committee by Tue? Please include save-and-continue and the payment gateway.',
      attachments: ['SupportGo_roadmap_Q1-Q2_v3.xlsx'],
    }),
    seedTask({
      id: 'T036',
      title: 'Comment on the analytics tool procurement paper',
      description: 'Jason wants your comments on the draft procurement paper for the SupportGo analytics tool. Waiting on Finance for the updated cost figures.',
      source: 'outlook',
      requesterId: 'jason',
      deadline: isoDay(2),
      requestedAt: at(-5, 15, 10),
      foundAt: at(-4, 8, 30),
      tag: 'Procurement',
      context: '“Would appreciate your comments on the analytics tool paper by Wed.”',
      quote: 'Hi Alvin, attaching the draft procurement paper for the SupportGo analytics tool. Would appreciate your comments by Wed.',
      attachments: ['Analytics_tool_procurement_draft_v2.docx'],
      extraActivity: [
        {
          id: 'T036-blocked',
          kind: 'change',
          at: at(-3, 9, 0),
          by: 'desk',
          text: 'noted this is waiting on Finance after reading the thread',
          chips: [{ label: 'Waiting on Finance cost figures', tone: 'amber' }],
        },
      ],
    }),
    seedTask({
      id: 'T033',
      title: 'List top risks for the January grant launch',
      description: 'Daniel wants a short list of what could go wrong when the new grant opens in SupportGo in January: how serious each risk is and what we’re doing about it. Include the login issue from the 3.1 release.',
      source: 'meeting-notes',
      requesterId: 'daniel',
      deadline: isoDay(3),
      requestedAt: at(-7, 14, 0),
      foundAt: at(-6, 8, 30),
      tag: 'Product',
      context: '“Alvin to list the top risks for the January launch, including the login issue.”',
      verb: 'asked in',
      quote: 'Action: Alvin to send the top risks for the January grant launch, including the login issue, by next Thursday.',
      attachments: ['Steering meeting notes – 24 Nov.docx'],
    }),
    seedTask({
      id: 'T039',
      title: 'Prepare SupportGo slides for Monday townhall',
      description: 'Sarah from Comms needs about 5 slides on SupportGo for the Monday all-staff townhall: what the team shipped this year and what’s next.',
      source: 'teams',
      requesterId: 'sarah',
      deadline: isoDay(3),
      requestedAt: at(-3, 8, 42),
      foundAt: at(-3, 9, 0),
      quote: 'Hi Alvin, could you send me about 5 slides on SupportGo for Monday’s townhall? Please cover what the team delivered this year and what is next.',
      tag: 'Comms',
      context: '“Could you send me about 5 slides on SupportGo for Monday’s townhall?”',
    }),

    // ---- Completed ----
    seedTask({
      id: 'T030',
      title: 'Publish 3.1 release notes in the app',
      description: 'Write and publish the “What’s new” notes for the 3.1 release (live payment status, prefilled forms).',
      source: 'slack',
      requesterId: 'priya',
      deadline: isoDay(-3),
      requestedAt: at(-8, 9, 0),
      foundAt: at(-8, 9, 30),
      tag: 'Product',
      context: '“Can we get the 3.1 release notes into the app before Friday?”',
      quote: 'Can we get the 3.1 release notes into the app before Friday?',
      status: 'completed',
      completedAt: at(-3, 16, 20),
    }),
    seedTask({
      id: 'T031',
      title: 'Confirm onboarding date for new vendor developers',
      description: 'Confirm the onboarding date for the 2 new vendor developers joining the SupportGo squad.',
      source: 'outlook',
      requesterId: 'wei',
      deadline: isoDay(-4),
      requestedAt: at(-6, 11, 0),
      foundAt: at(-6, 12, 30),
      tag: 'Procurement',
      context: '“Could you confirm if 8 Dec works for onboarding the 2 new developers?”',
      quote: 'Could you confirm if 8 Dec works for onboarding the 2 new developers?',
      status: 'completed',
      completedAt: at(-4, 10, 2),
    }),
    seedTask({
      id: 'T032',
      title: 'Share the release demo recording with Comms',
      description: 'Send Sarah the link to the SupportGo 3.1 demo recording.',
      source: 'teams',
      requesterId: 'sarah',
      deadline: null,
      requestedAt: at(-5, 15, 0),
      foundAt: at(-5, 15, 30),
      tag: 'Comms',
      context: '“Do you have the 3.1 demo recording? Can share the link?”',
      quote: 'Hey, do you have the 3.1 demo recording? Can share the link?',
      status: 'completed',
      completedAt: at(-5, 17, 40),
    }),
    seedTask({
      id: 'T034',
      title: 'Sign off designs for the payment status screen',
      description: 'Review and sign off the final designs for the live payment status screen before build starts.',
      source: 'teams',
      requesterId: 'rachel',
      deadline: isoDay(-2),
      requestedAt: at(-6, 9, 0),
      foundAt: at(-6, 9, 30),
      tag: 'Product',
      context: '“Final designs for payment status are up. Can you sign off?”',
      quote: 'Final designs for the payment status screen are up in the design file. Can you sign off so we can start build?',
      status: 'completed',
      completedAt: at(-2, 9, 15),
    }),
  ])
}

function withFollowUps(updates: Record<string, ActivityItem[]>, tasks: Task[]): Task[] {
  return tasks.map((t) => (updates[t.id] ? { ...t, activity: [...t.activity, ...updates[t.id]] } : t))
}

/** Tasks a "Scan now" can surface. One of them is a duplicate Desk merges instead of adding. */
export function scanPool(): Task[] {
  return [
    seedTask({
      id: 'T044',
      title: 'Confirm uptime SLA for the SupportGo hosting renewal',
      description: 'Wei Ming sent the revised SLA terms for the SupportGo hosting contract renewal and needs your go-ahead on the 99.5% uptime clause by Thu.',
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
      quote: 'Hi Alvin, attached are the revised SLA terms for the SupportGo hosting renewal. Can you confirm you’re ok with the 99.5% uptime clause by Thu?',
      attachments: ['SLA_terms_rev2.pdf'],
    }),
    seedTask({
      id: 'T045',
      title: 'Send squad headcount for year-end lunch',
      description: 'Sarah needs final numbers from the SupportGo squad for the year-end lunch on 19 Dec.',
      source: 'teams',
      requesterId: 'sarah',
      deadline: isoDay(4),
      deadlineInferred: 'by Fri',
      requestedAt: 0,
      foundAt: 0,
      tag: 'Comms',
      context: '“How many from your squad are attending the year-end lunch? I need numbers by Friday.”',
      isNew: true,
      fromScan: true,
      quote: 'Hi Alvin, how many from your squad are attending the year-end lunch? I need numbers by Friday.',
    }),
    seedTask({
      id: 'T046',
      title: 'Confirm acceptance criteria for the eligibility checker',
      description: 'Rachel wrote up the user stories and acceptance criteria for the eligibility checker and needs your sign-off before sprint planning on Wed.',
      source: 'teams',
      requesterId: 'rachel',
      deadline: isoDay(2),
      deadlineInferred: 'by Wed',
      requestedAt: 0,
      foundAt: 0,
      attachments: ['Eligibility_checker_user_stories.docx'],
      tag: 'Product',
      context: '“Can you confirm the acceptance criteria for the eligibility checker before sprint planning Wed?”',
      isNew: true,
      fromScan: true,
      quote: 'Hi Alvin, I’ve written up the user stories for the eligibility checker. Can you confirm the acceptance criteria before sprint planning on Wed?',
    }),
  ]
}

export { SOURCE_LABEL }
