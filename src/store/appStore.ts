import { ME_FULL } from '../lib/userName'
import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import { immer } from 'zustand/middleware/immer'
import type { AgentFlow, AgentState, Chat, ChatMessage, Source, Task } from '../types'
import { DEFAULT_INSTRUCTIONS, INITIAL_SOURCES, type ScanScheduleId } from '../data/sources'
import { idleAgent, initialTasks, scanPool, seedTask } from '../data/tasks'
import { getFlow, getReply } from '../data/flows'
import { getPerson } from '../data/people'
import { at, formatDay, isoDay, now } from '../lib/time'
import { uid } from '../lib/utils'
import { toast } from './toastStore'
import { appLocation, appPathname, navigateTo } from '../lib/nav'

/* ------------------------------------------------------------------ */
/* Timings (ms at 1x speed)                                            */
/* ------------------------------------------------------------------ */
export const TIMING = {
  step1: 2500,
  step2: 3500,
  drafting: 3000,
  fetch: 9000,
  scan: 3000,
  connect: 600,
}

export type OnboardingStep = 'welcome' | 'sources' | 'schedule' | 'instructions' | 'fetching' | 'done'

export interface NewTaskInput {
  title: string
  description: string
  deadline: string | null
  requesterId: string
  tag: string
}

export type TaskPatch = Partial<Pick<Task, 'title' | 'description' | 'deadline' | 'requesterId' | 'tag'>>

interface AppState {
  /** pausedAt: set while the scan is paused (click the progress bar). */
  onboarding: { step: OnboardingStep; fetchStartedAt: number; pausedAt?: number | null }
  sources: Source[]
  instructions: string
  instructionsEditedAt: number
  schedule: ScanScheduleId
  tasks: Task[]
  chats: Chat[]
  scan: { lastScanAt: number; scanningSince: number | null; poolUsed: string[]; mergedDuplicate: boolean }
  speed: number
  /** Prototype setting: simulated load (overlay + spinner) between task details and chat. */
  simulateLoading: boolean
  setSimulateLoading: (on: boolean) => void
  /** Task list layout chosen from the ⋮ menu. */
  taskView: 'list' | 'day'
  setTaskView: (v: 'list' | 'day') => void

  // onboarding
  setOnboardingStep: (step: OnboardingStep) => void
  connectSource: (id: Source['id']) => void
  disconnectSource: (id: Source['id']) => void
  setSourceStatus: (id: Source['id'], status: Source['status']) => void
  startFetch: (instructions: string | null) => void
  skipOnboarding: () => void
  /** Scanning page: click the bar to pause / resume. */
  toggleFetchPause: () => void
  /** Scanning page →: end the scan now. */
  finishFetch: () => void
  /** Scanning page ←: cancel the scan and go back to the instructions step. */
  cancelFetch: () => void
  /** Task list ←: run the scanning page again (prototype walkthrough). */
  replayFetch: () => void

  // settings
  saveScanSettings: (instructions: string, schedule: ScanScheduleId) => void
  setSchedule: (schedule: ScanScheduleId) => void

  // tasks
  toggleStar: (id: string) => void
  setStarred: (ids: string[], starred: boolean) => void
  markDone: (id: string, silent?: boolean) => void
  reopen: (id: string) => void
  deleteTask: (id: string, silent?: boolean) => void
  restoreTask: (id: string) => void
  updateTask: (id: string, patch: TaskPatch) => void
  addTask: (input: NewTaskInput) => string
  postComment: (id: string, text: string, attachments: string[]) => void
  dismissSuggestion: (id: string) => void
  markSeen: (id: string) => void

  // agent
  askDeskBuddy: (id: string, notify?: boolean) => string
  markChatRead: (chatId: string) => void
  approveArtifact: (id: string, note?: string) => void
  editReply: (id: string, body: string) => void
  sendAndComplete: (id: string) => void
  sendChatMessage: (chatId: string, text: string) => void

  // scan & engine
  scanNow: () => void
  tick: () => void

  // demo
  setSpeed: (n: number) => void
  jumpAgent: (taskId: string, target: AgentState) => void
  resetAll: () => void
  restartOnboarding: () => void
  /** Fresh task list and no Desk runs, keeping onboarding, sources and settings. */
  resetTasks: () => void
}

/* ------------------------------------------------------------------ */
/* Helpers that mutate immer drafts                                     */
/* ------------------------------------------------------------------ */

type Draft = AppState

function findTask(s: Draft, id: string) {
  return s.tasks.find((t) => t.id === id)
}

function findChat(s: Draft, id?: string) {
  return id ? s.chats.find((c) => c.id === id) : undefined
}

function msg<K extends ChatMessage['kind']>(
  kind: K,
  extra: Omit<Extract<ChatMessage, { kind: K }>, 'id' | 'kind' | 'at'>,
): ChatMessage {
  return { id: uid('m'), kind, at: now(), ...extra } as ChatMessage
}

function touchAgentActivity(task: Task, t: number) {
  const item = task.activity.find((a) => a.kind === 'agent')
  if (item) item.at = t
}

function doAssign(s: Draft, task: Task): string {
  const t = now()
  const flow = getFlow(task)
  const chatId = uid('chat')
  s.chats.unshift({
    id: chatId,
    title: task.title,
    taskId: task.id,
    createdAt: t,
    messages: [
      { id: uid('m'), kind: 'user', at: t, text: flow.prompt, onBehalf: true },
      { id: uid('m'), kind: 'assistant', at: t + 1, text: flow.ack },
      { id: uid('m'), kind: 'tracker', at: t + 2 },
    ],
  })
  task.assignee = 'desk'
  task.suggestionDismissed = true
  task.agent = { ...idleAgent(), state: 'working', step: 0, phaseStartedAt: t, chatId, assignedAt: t }
  task.activity.push(
    { id: uid('a'), kind: 'assigned', at: t, chips: [{ label: 'Assign to · Me → Desk Buddy', tone: 'neutral' }] },
    { id: uid('a'), kind: 'agent', at: t + 1 },
  )
  return chatId
}

/** True when the user is already looking at this task's chat, drawer or full page, so no alert is needed. */
function isViewingTask(taskId: string, chatId?: string) {
  if (typeof window === 'undefined') return false
  const { pathname, search } = appLocation()
  if (chatId && pathname === `/chat/${chatId}`) return true
  if (pathname === `/tasks/${taskId}`) return true
  return pathname === '/tasks' && new URLSearchParams(search).get('task') === taskId
}

/** Review events raised inside a tick; toasted once the state update has landed. */
let pendingReviews: { taskId: string; chatId: string; what: string }[] = []

function flagForReview(s: Draft, task: Task, what: string) {
  const chat = findChat(s, task.agent.chatId)
  if (!chat || isViewingTask(task.id, chat.id)) return
  chat.unread = true
  pendingReviews.push({ taskId: task.id, chatId: chat.id, what })
}

const skipsFileReview = (flow: AgentFlow) => Boolean(flow.singleReview || flow.replyOnly)

/** Single-review and reply-only flows skip the file check: the file counts as approved and Desk goes on to draft the reply. */
function skipArtifactReview(task: Task) {
  const t = now()
  task.agent.artifactApprovedAt = t
  task.agent.step = 2
  task.agent.state = 'drafting'
  task.agent.phaseStartedAt = t
  touchAgentActivity(task, t)
}

function toReviewArtifact(s: Draft, task: Task) {
  const t = now()
  const flow = getFlow(task)
  task.agent.state = 'review_artifact'
  task.agent.step = 2
  task.agent.phaseStartedAt = t
  touchAgentActivity(task, t)
  const chat = findChat(s, task.agent.chatId)
  chat?.messages.push(msg('assistant', { text: flow.artifactIntro }), msg('artifact_review', {}))
  flagForReview(s, task, `the ${flow.artifactNoun}`)
}

function doApprove(s: Draft, task: Task, note?: string) {
  const t = now()
  const flow = getFlow(task)
  const chat = findChat(s, task.agent.chatId)
  if (note && chat) chat.messages.push(msg('user', { text: note }))
  task.agent.artifactApprovedAt = t
  if (chat) chat.unread = false
  task.agent.revised = Boolean(note && flow.revision)
  task.agent.state = 'drafting'
  task.agent.phaseStartedAt = t
  touchAgentActivity(task, t)
}

function toReviewReply(s: Draft, task: Task) {
  const t = now()
  const flow = getFlow(task)
  task.agent.state = 'review_reply'
  task.agent.step = 3
  task.agent.phaseStartedAt = t
  touchAgentActivity(task, t)
  const intro = task.agent.revised && flow.revision ? flow.revision.intro : flow.replyIntro
  findChat(s, task.agent.chatId)?.messages.push(msg('assistant', { text: intro }), msg('reply_draft', { version: 1 }))
  flagForReview(s, task, `your reply to ${getReply(task, flow).to}`)
}

function doSend(s: Draft, task: Task) {
  const t = now()
  const reply = getReply(task)
  task.agent.state = 'done'
  task.agent.sentAt = t
  const sentChat = findChat(s, task.agent.chatId)
  if (sentChat) sentChat.unread = false
  task.status = 'completed'
  task.completedAt = t
  touchAgentActivity(task, t - 2)
  task.activity.push(
    { id: uid('a'), kind: 'approved_send', at: t - 1 },
    {
      id: uid('a'),
      kind: 'sent_complete',
      at: t,
      to: reply.to,
      channel: reply.channel,
      attachment: reply.attachment,
    },
  )
  findChat(s, task.agent.chatId)?.messages.push(
    msg('note', {
      tone: 'green',
      text: `Sent to ${reply.to} in ${reply.channel} · ${task.id} marked as complete`,
    }),
  )
}

function nextTaskId(tasks: Task[]): string {
  // Include scan-pool IDs so a task added by hand never collides with one a later scan adds.
  const max = Math.max(...[...tasks, ...scanPool()].map((t) => Number(t.id.slice(1))), 0)
  return `T${String(max + 1).padStart(3, '0')}`
}

/** Bump SEED_VERSION when the mock tasks change, so saved demos pick up the new data. */
const SEED_VERSION = 17
// The user's name is in the stamp, so renaming in Prototype controls reseeds tasks that quote it.
const seedStamp = () => `${isoDay(0)}#${SEED_VERSION}#${ME_FULL}`

function freshState() {
  return {
    onboarding: { step: 'welcome' as OnboardingStep, fetchStartedAt: 0 },
    sources: INITIAL_SOURCES.map((s) => ({ ...s })),
    instructions: '',
    instructionsEditedAt: at(-3, 18, 0),
    schedule: '3x' as ScanScheduleId,
    tasks: initialTasks(),
    chats: [] as Chat[],
    scan: { lastScanAt: at(0, 8, 0), scanningSince: null, poolUsed: [] as string[], mergedDuplicate: false },
    speed: 1,
    simulateLoading: true,
    taskView: 'list' as 'list' | 'day',
  }
}

/* ------------------------------------------------------------------ */
/* Store                                                               */
/* ------------------------------------------------------------------ */

export const useApp = create<AppState>()(
  persist(
    immer((set, get) => ({
      ...freshState(),

      /* ---------------- onboarding ---------------- */
      setOnboardingStep: (step) =>
        set((s) => {
          s.onboarding.step = step
        }),

      connectSource: (id) => {
        set((s) => {
          const src = s.sources.find((x) => x.id === id)
          if (src) src.status = 'connecting'
        })
        window.setTimeout(() => {
          set((s) => {
            const src = s.sources.find((x) => x.id === id)
            if (src) src.status = 'connected'
          })
        }, TIMING.connect / get().speed)
      },

      disconnectSource: (id) =>
        set((s) => {
          const src = s.sources.find((x) => x.id === id)
          if (src) src.status = 'disconnected'
        }),

      setSourceStatus: (id, status) =>
        set((s) => {
          const src = s.sources.find((x) => x.id === id)
          if (src) src.status = status
        }),

      startFetch: (instructions) =>
        set((s) => {
          if (instructions !== null) {
            s.instructions = instructions
            s.instructionsEditedAt = now()
          }
          s.onboarding = { step: 'fetching', fetchStartedAt: now() }
          // Nothing connected during setup: the demo still scans the usual Outlook and Teams.
          if (!s.sources.some((x) => x.status === 'connected'))
            for (const x of s.sources) if (x.id === 'outlook' || x.id === 'teams') x.status = 'connected'
        }),

      toggleFetchPause: () =>
        set((s) => {
          const o = s.onboarding
          if (o.step !== 'fetching') return
          if (o.pausedAt) {
            o.fetchStartedAt += now() - o.pausedAt
            o.pausedAt = null
          } else o.pausedAt = now()
        }),

      finishFetch: () =>
        set((s) => {
          if (s.onboarding.step !== 'fetching') return
          s.onboarding = { step: 'fetching', fetchStartedAt: now() - TIMING.fetch / s.speed, pausedAt: null }
        }),

      cancelFetch: () =>
        set((s) => {
          s.onboarding = { step: 'instructions', fetchStartedAt: 0, pausedAt: null }
        }),

      replayFetch: () =>
        set((s) => {
          s.onboarding = { step: 'fetching', fetchStartedAt: now(), pausedAt: null }
        }),

      skipOnboarding: () =>
        set((s) => {
          s.onboarding = { step: 'done', fetchStartedAt: 0 }
          // Skipping straight to the list: show the usual Outlook and Teams as connected.
          if (!s.sources.some((x) => x.status === 'connected'))
            for (const x of s.sources) if (x.id === 'outlook' || x.id === 'teams') x.status = 'connected'
          if (!s.instructions) s.instructions = DEFAULT_INSTRUCTIONS
        }),

      setSchedule: (schedule) =>
        set((s) => {
          s.schedule = schedule
        }),

      saveScanSettings: (instructions, schedule) =>
        set((s) => {
          if (instructions !== s.instructions) s.instructionsEditedAt = now()
          s.instructions = instructions
          s.schedule = schedule
        }),

      /* ---------------- tasks ---------------- */
      setStarred: (ids, starred) =>
        set((s) => {
          for (const t of s.tasks) if (ids.includes(t.id)) t.starred = starred
        }),

      toggleStar: (id) =>
        set((s) => {
          const t = findTask(s, id)
          if (t) t.starred = !t.starred
        }),

      markDone: (id, silent) => {
        set((s) => {
          const t = findTask(s, id)
          if (!t || t.status === 'completed') return
          t.status = 'completed'
          t.completedAt = now()
          t.activity.push({
            id: uid('a'),
            kind: 'change',
            at: now(),
            by: 'me',
            text: 'marked this as done',
            chips: [{ label: 'To do → Completed', tone: 'green' }],
          })
        })
        if (!silent) {
          toast({
            text: `${id} marked as done`,
            tone: 'success',
            action: { label: 'Undo', onClick: () => get().reopen(id) },
          })
        }
      },

      reopen: (id) =>
        set((s) => {
          const t = findTask(s, id)
          if (!t) return
          t.status = 'todo'
          t.completedAt = undefined
          if (t.agent.state === 'done') t.agent = { ...t.agent, state: 'idle' }
          t.activity.push({
            id: uid('a'),
            kind: 'change',
            at: now(),
            by: 'me',
            text: 'reopened this task',
            chips: [{ label: 'Completed → To do', tone: 'brand' }],
          })
        }),

      deleteTask: (id, silent) => {
        set((s) => {
          const t = findTask(s, id)
          if (t) t.deletedAt = now()
        })
        if (!silent) {
          toast({ text: `${id} deleted`, action: { label: 'Undo', onClick: () => get().restoreTask(id) } })
        }
      },

      restoreTask: (id) =>
        set((s) => {
          const t = findTask(s, id)
          if (t) t.deletedAt = undefined
        }),

      updateTask: (id, patch) =>
        set((s) => {
          const t = findTask(s, id)
          if (!t) return
          const ts = now()
          const log = (text: string, from: string, to: string) =>
            t.activity.push({
              id: uid('a'),
              kind: 'change',
              at: ts,
              by: 'me',
              text,
              chips: [{ label: `${from} → ${to}`, tone: 'neutral' }],
            })
          if (patch.title !== undefined && patch.title !== t.title) {
            t.activity.push({ id: uid('a'), kind: 'change', at: ts, by: 'me', text: 'renamed this task' })
            t.title = patch.title
            const chat = findChat(s, t.agent.chatId)
            if (chat) chat.title = patch.title
          }
          if (patch.description !== undefined && patch.description !== t.description) {
            t.activity.push({ id: uid('a'), kind: 'change', at: ts, by: 'me', text: 'edited the description' })
            t.description = patch.description
          }
          if (patch.deadline !== undefined && patch.deadline !== t.deadline) {
            log(
              'changed the deadline',
              t.deadline ? formatDay(t.deadline) : 'No date',
              patch.deadline ? formatDay(patch.deadline) : 'No date',
            )
            t.deadline = patch.deadline
          }
          if (patch.requesterId !== undefined && patch.requesterId !== t.requesterId) {
            log('changed who requested this', getPerson(t.requesterId).shortName, getPerson(patch.requesterId).shortName)
            t.requesterId = patch.requesterId
          }
          if (patch.tag !== undefined && patch.tag !== t.tag) {
            log('changed the tag', t.tag || 'None', patch.tag || 'None')
            t.tag = patch.tag
          }
        }),

      addTask: (input) => {
        const id = nextTaskId(get().tasks)
        const ts = now()
        set((s) => {
          const task = seedTask({
            id,
            title: input.title,
            description: input.description,
            source: 'manual',
            requesterId: input.requesterId,
            deadline: input.deadline,
            requestedAt: ts,
            foundAt: ts,
            tag: input.tag,
            context: input.description.trim(),
            createdBy: 'me',
            isNew: false,
          })
          s.tasks.unshift(task)
        })
        toast({ text: `${id} added to your list`, tone: 'success' })
        return id
      },

      postComment: (id, text, attachments) =>
        set((s) => {
          const t = findTask(s, id)
          if (t) t.activity.push({ id: uid('a'), kind: 'comment', at: now(), text, attachments })
        }),

      dismissSuggestion: (id) =>
        set((s) => {
          const t = findTask(s, id)
          if (t) t.suggestionDismissed = true
        }),

      markSeen: (id) =>
        set((s) => {
          const t = findTask(s, id)
          if (t) t.isNew = false
        }),

      /* ---------------- agent ---------------- */
      askDeskBuddy: (id, notify = true) => {
        const existing = findTask(get(), id)
        if (existing?.agent.chatId && existing.agent.state !== 'idle') return existing.agent.chatId
        let chatId = ''
        set((s) => {
          const t = findTask(s, id)
          if (t) chatId = doAssign(s, t)
        })
        if (chatId && notify) {
          toast({
            text: `Desk Buddy is working on ${id} · we'll let you know when it needs you`,
            action: { label: 'Open chat', onClick: () => navigateTo(`/chat/${chatId}`) },
          })
        }
        return chatId
      },

      markChatRead: (chatId) => {
        if (!get().chats.find((c) => c.id === chatId)?.unread) return
        set((s) => {
          const c = findChat(s, chatId)
          if (c) c.unread = false
        })
      },

      approveArtifact: (id, note) =>
        set((s) => {
          const t = findTask(s, id)
          if (t && t.agent.state === 'review_artifact') doApprove(s, t, note)
        }),

      editReply: (id, body) =>
        set((s) => {
          const t = findTask(s, id)
          if (!t) return
          t.agent.replyOverride = body
          t.agent.replyEdits += 1
        }),

      sendAndComplete: (id) => {
        const task = findTask(get(), id)
        if (!task || task.agent.state !== 'review_reply') return
        const reply = getReply(task)
        set((s) => {
          const t = findTask(s, id)
          if (t) doSend(s, t)
        })
        toast({ text: `Sent to ${reply.to} · ${id} marked as complete`, tone: 'success' })
      },

      sendChatMessage: (chatId, text) =>
        set((s) => {
          const chat = findChat(s, chatId)
          if (!chat) return
          const task = chat.taskId ? findTask(s, chat.taskId) : undefined
          const state = task?.agent.state
          if (task && state === 'review_artifact') {
            doApprove(s, task, text)
            return
          }
          chat.messages.push(msg('user', { text }))
          if (task && state === 'review_reply') {
            const flow = getFlow(task)
            if (flow.singleReview && flow.revision && !task.agent.revised) {
              // First change asked in chat applies the scripted revision (e.g. include the contractors).
              task.agent.revised = true
              task.agent.replyEdits += 1
              chat.messages.push(msg('assistant', { text: flow.revision.intro }), msg('reply_draft', { version: task.agent.replyEdits + 1 }))
              return
            }
            // Prototype: the wording change is acknowledged and a new draft version shown.
            // The user can also edit the draft directly in the card.
            task.agent.replyEdits += 1
            chat.messages.push(
              msg('assistant', { text: "Updated the wording. Here's the new draft. I still won't send it until you approve." }),
              msg('reply_draft', { version: task.agent.replyEdits + 1 }),
            )
            return
          }
          const answer =
            state === 'working' || state === 'drafting'
              ? "Noted. I'll factor that in as I work on this."
              : state === 'done'
                ? 'This task is already complete. Want me to follow up on anything else?'
                : 'Got it. (This is a prototype, so free-form chat replies are mocked.)'
          chat.messages.push(msg('assistant', { text: answer }))
        }),

      /* ---------------- scan & engine ---------------- */
      scanNow: () => {
        if (get().scan.scanningSince) return
        set((s) => {
          s.scan.scanningSince = now()
        })
      },

      tick: () => {
        const s0 = get()
        const speed = s0.speed
        const t = now()
        const elapsed = (since: number) => (t - since) * speed

        const needsFetchDone = s0.onboarding.step === 'fetching' && !s0.onboarding.pausedAt && elapsed(s0.onboarding.fetchStartedAt) >= TIMING.fetch
        const needsScanDone = s0.scan.scanningSince !== null && elapsed(s0.scan.scanningSince) >= TIMING.scan
        const agentUpdates = s0.tasks.some((task) => {
          if (task.status !== 'todo' || task.deletedAt) return false
          const e = elapsed(task.agent.phaseStartedAt)
          if (task.agent.state === 'working') {
            return (task.agent.step === 0 && e >= TIMING.step1) || e >= TIMING.step1 + TIMING.step2
          }
          return task.agent.state === 'drafting' && e >= TIMING.drafting
        })
        if (!needsFetchDone && !needsScanDone && !agentUpdates) return

        let scanResult: { added: string[]; merged: boolean } | null = null
        const readyFromFetch = needsFetchDone

        set((s) => {
          if (needsFetchDone) {
            s.onboarding.step = 'done'
            // The onboarding scan leaves "Last scan 8am" as is; only Scan now updates it.
          }
          if (needsScanDone) {
            const pool = scanPool().filter((p) => !s.scan.poolUsed.includes(p.id))
            const added: string[] = []
            for (const p of pool) {
              const fresh = { ...p, requestedAt: t - 40 * 60_000, foundAt: t, assignedDate: t }
              fresh.activity = p.activity.map((a) => ({ ...a, at: a.kind === 'source_message' ? t - 40 * 60_000 : t }))
              s.tasks.unshift(fresh)
              s.scan.poolUsed.push(p.id)
              added.push(p.id)
            }
            let merged = false
            if (!s.scan.mergedDuplicate) {
              const budget = findTask(s, 'T038')
              if (budget && budget.status === 'todo' && !budget.deletedAt) {
                budget.activity.push({
                  id: uid('a'),
                  kind: 'change',
                  at: t,
                  by: 'desk',
                  text: "merged a duplicate ask from Marcus's follow-up email into this task",
                  chips: [{ label: 'Duplicate merged · Outlook', tone: 'neutral' }],
                })
                merged = true
              }
              s.scan.mergedDuplicate = true
            }
            s.scan.scanningSince = null
            s.scan.lastScanAt = t
            scanResult = { added, merged }
          }
          for (const task of s.tasks) {
            if (task.status !== 'todo' || task.deletedAt) continue
            const e = elapsed(task.agent.phaseStartedAt)
            if (task.agent.state === 'working') {
              if (e >= TIMING.step1 + TIMING.step2) {
                if (skipsFileReview(getFlow(task))) skipArtifactReview(task)
                else toReviewArtifact(s, task)
              }
              else if (e >= TIMING.step1 && task.agent.step === 0) {
                task.agent.step = 1
                touchAgentActivity(task, t)
              }
            } else if (task.agent.state === 'drafting' && e >= TIMING.drafting) {
              toReviewReply(s, task)
            }
          }
        })

        const reviews = pendingReviews
        pendingReviews = []
        for (const r of reviews) {
          toast({
            text: `${r.taskId} is ready for your review · ${r.what}`,
            tone: 'review',
            action: { label: 'Review', onClick: () => navigateTo(`/tasks?task=${r.taskId}`) },
          })
        }

        if (readyFromFetch && !appPathname().startsWith('/onboarding')) {
          toast({
            text: 'Desk Buddy finished fetching. Your tasks are ready.',
            tone: 'success',
            action: { label: 'View tasks', onClick: () => navigateTo('/tasks') },
          })
        }
        if (scanResult) {
          const { added, merged } = scanResult as { added: string[]; merged: boolean }
          const parts = [added.length ? `${added.length} new task${added.length > 1 ? 's' : ''} found` : 'No new tasks found']
          if (merged) parts.push('1 duplicate merged into T038')
          toast({ text: parts.join(' · '), tone: added.length ? 'success' : 'neutral' })
        }
      },

      /* ---------------- demo ---------------- */
      setTaskView: (v) =>
        set((s) => {
          s.taskView = v
        }),

      setSpeed: (n) =>
        set((s) => {
          s.speed = n
        }),

      setSimulateLoading: (on) =>
        set((s) => {
          s.simulateLoading = on
        }),

      jumpAgent: (taskId, target) => {
        set((s) => {
          const idx = s.tasks.findIndex((x) => x.id === taskId)
          if (idx < 0) return
          const old = s.tasks[idx]
          s.chats = s.chats.filter((c) => c.id !== old.agent.chatId)
          const seed = initialTasks().find((x) => x.id === taskId)
          const task: Task = seed ?? { ...old, status: 'todo', agent: idleAgent(), assignee: 'me', activity: old.activity.filter((a) => !['assigned', 'agent', 'approved_send', 'sent_complete'].includes(a.kind)) }
          task.isNew = old.isNew
          task.starred = old.starred
          s.tasks[idx] = task
          const live = s.tasks[idx]
          if (target === 'idle') return
          doAssign(s, live)
          if (target === 'working') {
            live.agent.step = 1
            live.agent.phaseStartedAt = now() - TIMING.step1 / s.speed
            return
          }
          if (skipsFileReview(getFlow(live))) {
            skipArtifactReview(live)
            if (target === 'review_artifact' || target === 'drafting') return
          } else {
            toReviewArtifact(s, live)
            if (target === 'review_artifact') return
            doApprove(s, live)
            if (target === 'drafting') return
          }
          toReviewReply(s, live)
          if (target === 'review_reply') return
          doSend(s, live)
        })
        // Demo jumps land on the task already, so skip the review toasts.
        pendingReviews = []
      },

      resetAll: () => set(() => ({ ...freshState() })),

      resetTasks: () => {
        const fresh = freshState()
        set((s) => {
          s.tasks = fresh.tasks
          s.chats = fresh.chats
          s.scan = fresh.scan
        })
        pendingReviews = []
      },

      restartOnboarding: () =>
        set((s) => {
          s.onboarding = { step: 'welcome', fetchStartedAt: 0 }
          s.sources = INITIAL_SOURCES.map((x) => ({ ...x }))
        }),
    })),
    {
      name: 'desk-buddy-prototype-v1',
      storage: createJSONStorage(() => localStorage),
      // Older saves still list sources that onboarding no longer offers; keep only the current ones, with current wording.
      merge: (persisted, current) => {
        const p = (persisted ?? {}) as Partial<AppState>
        const sources = p.sources
          ? INITIAL_SOURCES.map((d) => ({ ...d, status: p.sources!.find((x) => x.id === d.id)?.status ?? d.status }))
          : current.sources
        // Dates are live, so a save from an earlier day gets a fresh task list laid out around today.
        const stale = (persisted as { seededOn?: string } | null)?.seededOn !== seedStamp()
        const fresh = stale ? { tasks: current.tasks, chats: current.chats, scan: current.scan } : {}
        return { ...current, ...p, sources, ...fresh }
      },
      partialize: (s) => ({
        seededOn: seedStamp(),
        onboarding: s.onboarding,
        sources: s.sources,
        instructions: s.instructions,
        instructionsEditedAt: s.instructionsEditedAt,
        schedule: s.schedule,
        tasks: s.tasks,
        chats: s.chats,
        scan: s.scan,
        speed: s.speed,
        simulateLoading: s.simulateLoading,
        taskView: s.taskView,
      }),
    },
  ),
)

/* ------------------------------------------------------------------ */
/* Selectors                                                           */
/* ------------------------------------------------------------------ */

export const visibleTasks = (tasks: Task[]) => tasks.filter((t) => !t.deletedAt)
export const openTasks = (tasks: Task[]) => visibleTasks(tasks).filter((t) => t.status === 'todo')
export const completedTasks = (tasks: Task[]) => visibleTasks(tasks).filter((t) => t.status === 'completed')
