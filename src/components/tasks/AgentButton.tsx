import type { MouseEvent } from 'react'
import { FileSearch, Sparkle } from 'lucide-react'
import { useNavigate } from 'react-router'
import { agentUi } from '../../lib/agentStatus'
import { useApp } from '../../store/appStore'
import type { Task } from '../../types'
import { Button } from '../ui/Button'
import { Spinner } from '../ui/Spinner'

/**
 * Multi-state agent button used in rows and the detail header:
 * "✦ Ask Desk Buddy" → "Buddy is on it…" → "✦ Ready to review" → disabled after completion.
 * Assigning runs in the background: you stay where you are and get a toast with an
 * "Open chat" link; review states open the chat when clicked.
 */
export function AgentButton({
  task,
  size = 'sm',
  className,
}: {
  task: Task
  size?: 'xs' | 'sm'
  className?: string
}) {
  const askDeskBuddy = useApp((s) => s.askDeskBuddy)
  const navigate = useNavigate()
  const ui = agentUi(task)
  const completed = task.status === 'completed'

  const go = () => askDeskBuddy(task.id)
  const openChat = () => task.agent.chatId && navigate(`/chat/${task.agent.chatId}`)

  const stop = (fn: () => void) => (e: MouseEvent) => {
    e.stopPropagation()
    fn()
  }

  if (completed) {
    return (
      <Button size={size} className={className} variant="agent" disabled icon={<Sparkle className="size-3.5 fill-current" />}>
        Ask Desk Buddy
      </Button>
    )
  }
  if (ui.kind === 'busy') {
    return (
      <Button size={size} className={className} variant="agent-busy" onClick={stop(openChat)} icon={<Spinner className="size-3" />} title="Open the chat to follow along">
        Buddy is on it …
      </Button>
    )
  }
  if (ui.kind === 'review') {
    return (
      <Button size={size} className={className} variant="review" onClick={stop(openChat)} icon={<FileSearch className="size-3.5" />}>
        Ready to review
      </Button>
    )
  }
  return (
    <Button size={size} className={className} variant="agent" onClick={stop(go)} icon={<Sparkle className="size-3.5 fill-current" />}>
      Ask Desk Buddy
    </Button>
  )
}
