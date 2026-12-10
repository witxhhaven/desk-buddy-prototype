import type { AgentFlow, Artifact, ReplyDraft, Task } from '../../types'
import { formatDay } from '../../lib/time'
import { getPerson } from '../people'
import { SOURCE_LABEL } from '../sources'
import { budgetFlow } from './budget'
import { headcountFlow } from './headcount'
import { loginComplaintsFlow } from './loginComplaints'
import { savedDraftsPrdFlow } from './savedDraftsPrd'
import { riskRegisterFlow } from './riskRegister'
import { roadmapFlow } from './roadmap'
import { townhallFlow } from './townhall'
import { yearEndLunchFlow } from './yearEndLunch'

/** Tasks that produce a file (spreadsheet, report or deck). Every other task is reply-only: Desk drafts a reply, no file. */
const SCRIPTED: Record<string, AgentFlow> = {
  T042: headcountFlow,
  T033: riskRegisterFlow,
  T035: roadmapFlow,
  T039: townhallFlow,
  T038: budgetFlow,
  T041: savedDraftsPrdFlow,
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

/** Reply drafts for reply-only tasks: approvals, confirmations and nominations need an answer, not a document. */
const REPLIES: Record<string, string> = {
  T036:
    'Hi Jason,\n\nThanks for the draft. A few comments on the analytics tool paper:\n• Section 3: please add the data residency requirement (hosted in Singapore, Government Cloud).\n• Section 5: the 3-year cost should include the vendor onboarding fee.\n• I am waiting on Finance for the updated cost figures, and will send the final numbers once I have them.\n\nThanks,\nAlvin',
  T044:
    'Hi Wei Ming,\n\nThanks for the revised terms. We are ok with the 99.5% monthly uptime clause, provided planned maintenance stays outside 7am–11pm and the service credits in clause 8.2 stay as drafted.\n\nPlease send the final version for signing.\n\nThanks,\nAlvin',
  T046:
    'Hi Rachel,\n\nThanks for writing these up. The acceptance criteria for the eligibility checker look good, with 2 changes:\n• Show the result in plain language ("You may qualify for…"), not as a score.\n• Residents should be able to check without logging in. Only applying needs login.\n\nHappy for the squad to take it into sprint planning on Wed.\n\nThanks,\nAlvin',
}

function buildGenericFlow(task: Task): AgentFlow {
  const requester = getPerson(task.requesterId)
  const toMe = task.requesterId === 'me'
  const who = toMe ? 'you' : requester.shortName
  const src = SOURCE_LABEL[task.source]
  const due = task.deadline ? `, due ${formatDay(task.deadline)}` : ''
  const channel = task.source === 'teams' ? 'Teams' : task.source === 'slack' ? 'Slack' : 'Outlook'
  const replyTo = toMe ? 'Team' : requester.shortName

  const reply = {
    channel,
    to: replyTo,
    subject: `Re: ${task.title}`,
    body:
      REPLIES[task.id] ??
      `Hi ${replyTo},\n\nThanks for the note on "${task.title}". Confirming I've got this and will get back to you${task.deadline ? ` by ${formatDay(task.deadline)}` : ' shortly'}.\n\nThanks,\nAlvin`,
  }

  return {
    replyOnly: true,
    suggestion: `drafting your reply to ${who}`,
    prompt: `Help me complete my task ${task.id} "${task.title}"${due}.\n\n${task.description}\n\nDraft a reply for me. Don't send anything until I've reviewed it.`,
    ack: `On it. I'll check the details and draft a reply. Nothing goes to ${who} until you approve.`,
    steps: [
      {
        active: `Reading the ${src.toLowerCase()} message…`,
        done: `Read the ${src.toLowerCase()} message`,
        pending: `Read the ${src.toLowerCase()} message`,
      },
      { active: 'Checking the details…', done: 'Checked the details', pending: 'Check the details' },
      {
        active: `Drafting reply to ${replyTo}…`,
        done: `Drafted reply to ${replyTo}`,
        pending: `Draft reply to ${replyTo} for your review`,
      },
    ],
    // Reply-only flows never show these; the type still needs them.
    artifactNoun: 'reply',
    reviewRowLabel: `Review reply to ${replyTo}`,
    replyRowLabel: `Review reply to ${replyTo}`,
    artifactIntro: '',
    artifact: { kind: 'document', fileName: '', openLabel: '', heading: task.title, sections: [] },
    artifactSummary: { before: '' },
    questions: [],
    approveLabel: 'Approve',
    replyIntro: `Here's the reply to ${replyTo}. I won't send it until you approve.`,
    reply,
  }
}
