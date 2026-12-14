// Core domain types for the Desk Buddy prototype.

export type SourceId = 'outlook' | 'teams' | 'google' | 'slack' | 'calendar' | 'meeting-notes' | 'manual'

export type ConnectionStatus = 'connected' | 'disconnected' | 'expired' | 'connecting'

export interface Source {
  id: Exclude<SourceId, 'manual'>
  name: string // e.g. "M365 Outlook"
  shortName: string // e.g. "Outlook"
  chipLabel: string // label on task rows, e.g. "Teams chat"
  description: string
  status: ConnectionStatus
}

export interface Person {
  id: string
  name: string
  shortName: string // e.g. "Jia Hui"
  initials: string
  role: string
}

export type TaskStatus = 'todo' | 'completed'

/** Where Desk Buddy is in its work on a task. */
export type AgentState =
  | 'idle'
  | 'working' // running steps 1..n-1
  | 'review_artifact' // paused for the user to check the first cut
  | 'drafting' // drafting the reply after approval
  | 'review_reply' // reply drafted, waiting for "Send and Mark as Done"
  | 'done'

export interface AgentRun {
  state: AgentState
  /** Index of the active step (0-based). */
  step: number
  phaseStartedAt: number
  chatId?: string
  assignedAt?: number
  artifactApprovedAt?: number
  /** User asked for a change while reviewing the artifact. */
  revised: boolean
  /** Edited reply body, if the user changed the draft by hand. */
  replyOverride?: string
  replyEdits: number
  sentAt?: number
}

export type Chip = { label: string; tone?: 'brand' | 'green' | 'amber' | 'neutral' }

export type ActivityItem =
  | {
      id: string
      kind: 'source_message'
      at: number
      personId: string
      source: SourceId
      verb: string // "emailed you in"
      quote: string
      attachments?: string[]
    }
  | { id: string; kind: 'created'; at: number; by: 'desk' | 'me'; text: string; chips?: Chip[] }
  | { id: string; kind: 'assigned'; at: number; chips: Chip[] }
  /** Live item that renders the current agent state. */
  | { id: string; kind: 'agent'; at: number }
  | { id: string; kind: 'approved_send'; at: number }
  | { id: string; kind: 'sent_complete'; at: number; to: string; channel: string; attachment?: string }
  | { id: string; kind: 'comment'; at: number; text: string; attachments?: string[] }
  | { id: string; kind: 'change'; at: number; by: 'desk' | 'me'; text: string; chips?: Chip[] }

export interface Task {
  id: string // "T042"
  title: string
  description: string
  source: SourceId
  requesterId: string
  /** ISO date (yyyy-mm-dd) or null when no date was stated */
  deadline: string | null
  deadlineInferred?: string // e.g. "by Mon"
  foundAt: number
  requestedAt: number
  assignedDate: number
  tag: string
  context: string // meta line under the title
  status: TaskStatus
  starred: boolean
  isNew: boolean
  /** Surfaced by a "Scan now" in this session: only these get the NEW label. */
  fromScan?: boolean
  createdBy: 'desk' | 'me'
  assignee: 'me' | 'desk'
  agent: AgentRun
  suggestionDismissed: boolean
  completedAt?: number
  deletedAt?: number
  activity: ActivityItem[]
}

/* ---------- Chat ---------- */

export type ChatMessage =
  | { id: string; kind: 'user'; at: number; text: string; onBehalf?: boolean }
  | { id: string; kind: 'assistant'; at: number; text: string }
  | { id: string; kind: 'tracker'; at: number }
  | { id: string; kind: 'artifact_review'; at: number }
  | { id: string; kind: 'reply_draft'; at: number; version: number }
  | { id: string; kind: 'note'; at: number; text: string; tone: 'green' | 'neutral' }

export interface Chat {
  id: string
  title: string
  taskId?: string
  createdAt: number
  messages: ChatMessage[]
  /** Desk posted something that needs the user while they were elsewhere. */
  unread?: boolean
}

/* ---------- Agent flow scripts ---------- */

export interface FlowStep {
  active: string // "Filling division totals from HR records…"
  done: string // "Filled division totals from HR records"
  pending: string // "Draft reply to Jia Hui for your review"
  paused?: string // "Draft reply to Jia Hui (after you approve)"
}

export type Artifact =
  | {
      kind: 'spreadsheet'
      fileName: string
      openLabel: string
      columns: [string, string, string]
      rows: { label: string; value: number; note?: string; flagged?: boolean }[]
      /** Omit for sheets where a sum makes no sense (e.g. risk ratings). */
      totalLabel?: string
    }
  | {
      kind: 'document'
      fileName: string
      openLabel: string
      heading: string
      sections: { title: string; bullets: string[]; flagged?: string }[]
    }
  | {
      kind: 'slides'
      fileName: string
      openLabel: string
      heading: string
      slides: { title: string; bullets: string[]; flagged?: string }[]
    }
  | {
      kind: 'findings'
      fileName: string
      openLabel: string
      stats: { label: string; value: string }[]
      columns: [string, string, string]
      rows: { label: string; value: number; note?: string; flagged?: boolean }[]
    }

export interface ReplyDraft {
  channel: string // "Outlook"
  to: string
  subject: string
  body: string
  attachment?: string
}

/** Summary text with an optional highlighted part, shown in the activity card. */
export interface RichSummary {
  before: string
  highlight?: string
  after?: string
}

export interface AgentFlow {
  /** Shown in the activity suggestion banner: "Desk Buddy can help with …" */
  suggestion: string
  prompt: string
  ack: string
  steps: FlowStep[]
  artifactNoun: string // "Q4 manpower report"
  reviewRowLabel: string // "Review the report"
  replyRowLabel: string // "Review reply to Jia Hui"
  artifactIntro: string
  artifact: Artifact
  artifactSummary: RichSummary
  questions: string[]
  approveLabel: string // "Approve report"
  /** Applied when the user types a change instead of approving as-is. */
  revision?: { artifact: Artifact; intro: string; reply: ReplyDraft }
  replyIntro: string
  reply: ReplyDraft
  /** Figma "For UT" flow (UT-06 → UT-07 → UT-12 → UT-12a): no separate review of the file. Desk fills it,
   *  drafts the reply with it attached, and you review once. Changes asked in chat apply `revision`. */
  singleReview?: boolean
  /** No file at all: Desk only drafts a reply for you to review (approvals, confirmations, nominations). */
  replyOnly?: boolean
  /** Previews for files attached to the original ask, by file name (e.g. a complaints export). */
  sourceFiles?: Record<string, Artifact>
}
