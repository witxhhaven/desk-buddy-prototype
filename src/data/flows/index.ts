import type { AgentFlow, Artifact, ReplyDraft, Task } from '../../types'
import { formatDay } from '../../lib/time'
import { getPerson } from '../people'
import { SOURCE_LABEL } from '../sources'
import { budgetFlow } from './budget'
import { headcountFlow } from './headcount'
import { loginComplaintsFlow } from './loginComplaints'
import { optionsPaperFlow } from './optionsPaper'
import { yearEndLunchFlow } from './yearEndLunch'

/** Fully scripted flows; every other task gets a generic flow built from its data. */
const SCRIPTED: Record<string, AgentFlow> = {
  T042: headcountFlow,
  T038: budgetFlow,
  T041: optionsPaperFlow,
  T043: loginComplaintsFlow,
  T045: yearEndLunchFlow,
}

export function isScripted(taskId: string): boolean {
  return taskId in SCRIPTED
}

export function getFlow(task: Task): AgentFlow {
  return SCRIPTED[task.id] ?? buildGenericFlow(task)
}

/** The reply currently on the table: user edits win, then the revised draft, then the original. */
export function getReply(task: Task, flow: AgentFlow = getFlow(task)): ReplyDraft {
  const base = task.agent.revised && flow.revision ? flow.revision.reply : flow.reply
  return task.agent.replyOverride ? { ...base, body: task.agent.replyOverride } : base
}

export function getReviewedArtifact(task: Task, flow: AgentFlow = getFlow(task)): Artifact {
  return task.agent.revised && flow.revision ? flow.revision.artifact : flow.artifact
}

function buildGenericFlow(task: Task): AgentFlow {
  const requester = getPerson(task.requesterId)
  const toMe = task.requesterId === 'me'
  const who = toMe ? 'you' : requester.shortName
  const src = SOURCE_LABEL[task.source]
  const due = task.deadline ? `, due ${formatDay(task.deadline)}` : ''
  const fileName = `${task.title.replace(/[^a-z0-9]+/gi, '_').replace(/_+$/, '')}_draft.docx`
  const channel = task.source === 'teams' ? 'Teams' : task.source === 'slack' ? 'Slack' : 'Outlook'
  const replyTo = toMe ? 'Team' : requester.shortName

  const reply = {
    channel,
    to: replyTo,
    subject: `Re: ${task.title}`,
    body: `Hi ${replyTo},\n\nFollowing up on "${task.title}". I've attached a first cut for your review. Let me know if anything needs changing.\n\nThanks,\nAlvin`,
    attachment: fileName,
  }

  return {
    suggestion: 'a first cut of this and a draft reply',
    prompt: `Help me complete my task ${task.id} "${task.title}"${due}.\n\n${task.description}\n\nDon't send anything until I've reviewed it.`,
    ack: `On it. I'll prepare a first cut and check with you before anything is sent to ${who}.`,
    steps: [
      {
        active: `Reading the ${src.toLowerCase()} context…`,
        done: `Read the ${src.toLowerCase()} context`,
        pending: `Read the ${src.toLowerCase()} context`,
      },
      { active: 'Preparing a first cut…', done: 'Prepared a first cut', pending: 'Prepare a first cut' },
      {
        active: `Drafting reply to ${replyTo}…`,
        done: `Drafted reply to ${replyTo}`,
        pending: `Draft reply to ${replyTo} for your review`,
        paused: `Draft reply to ${replyTo} (after you approve)`,
      },
    ],
    artifactNoun: 'first cut',
    reviewRowLabel: 'Review the first cut',
    replyRowLabel: `Review reply to ${replyTo}`,
    artifactIntro: "Here's a first cut. Please check it before I draft the reply.",
    artifact: {
      kind: 'document',
      fileName,
      openLabel: 'Open in Word',
      heading: task.title,
      sections: [
        { title: 'What was asked', bullets: [task.description] },
        {
          title: 'Proposed approach',
          bullets: [
            'Confirm scope and owners with the requester',
            'Prepare the deliverable using the latest records',
            `Share back by ${task.deadline ? formatDay(task.deadline) : 'end of week'}`,
          ],
          flagged: 'Desk made assumptions about scope. Please check.',
        },
      ],
    },
    artifactSummary: {
      before: 'Prepared a first cut based on the original ask. ',
      highlight: 'Some scope assumptions need your check',
      after: ' before Desk drafts the reply.',
    },
    questions: [
      'Is the scope above what was asked, or should I narrow it?',
      `Should the reply go to ${replyTo} only, or copy anyone else?`,
    ],
    approveLabel: 'Approve first cut',
    replyIntro: `Here's the reply to ${replyTo}. I won't send it until you approve.`,
    reply,
  }
}
