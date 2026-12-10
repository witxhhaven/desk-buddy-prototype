import type { Task } from '../types'
import { getFlow } from '../data/flows'

export type AgentUiKind = 'idle' | 'busy' | 'review' | 'done'

export interface AgentUi {
  kind: AgentUiKind
  stepsLabel: string
}

/** Derives the list, drawer and chat labels from a task's agent run. */
export function agentUi(task: Task): AgentUi {
  const { state, step } = task.agent
  const flow = getFlow(task)
  const total = flow.steps.length

  switch (state) {
    case 'working':
      return {
        kind: 'busy',
        stepsLabel: `Working on it · ${step + 1} of ${total} steps`,
      }
    case 'drafting':
      return {
        kind: 'busy',
        stepsLabel: `Working on it · ${total} of ${total} steps`,
      }
    case 'review_artifact':
      return {
        kind: 'review',
        stepsLabel: `Paused for your review · ${total - 1} of ${total} steps`,
      }
    case 'review_reply':
      return {
        kind: 'review',
        stepsLabel: `Paused for your review · ${total} of ${total} steps`,
      }
    case 'done':
      return { kind: 'done', stepsLabel: `Done · ${total} of ${total} steps` }
    default:
      return { kind: 'idle', stepsLabel: '' }
  }
}

/** For the Status filter on the list. */
export function statusBucket(task: Task): 'Not started' | 'Desk Buddy working' | 'Needs your review' | 'Completed' {
  if (task.status === 'completed') return 'Completed'
  const k = agentUi(task).kind
  if (k === 'busy') return 'Desk Buddy working'
  if (k === 'review') return 'Needs your review'
  return 'Not started'
}
