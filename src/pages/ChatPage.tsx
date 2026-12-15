import { useEffect, useRef } from 'react'
import { Navigate, useParams } from 'react-router'
import { ChatComposer } from '../components/chat/ChatComposer'
import { ChatHeader } from '../components/chat/ChatHeader'
import { AssistantText, MessageView, TypingIndicator } from '../components/chat/Messages'
import { useApp } from '../store/appStore'

/** Task chat opened by "Draft with Desk" (BB-06, BB-09, BB-11). */
export function ChatPage() {
  const { chatId } = useParams()
  const chat = useApp((s) => s.chats.find((c) => c.id === chatId))
  const task = useApp((s) => (chat?.taskId ? s.tasks.find((t) => t.id === chat.taskId) : undefined))
  const sendChatMessage = useApp((s) => s.sendChatMessage)
  const markChatRead = useApp((s) => s.markChatRead)
  const composerRef = useRef<HTMLTextAreaElement>(null)
  const endRef = useRef<HTMLDivElement>(null)

  const msgCount = chat?.messages.length ?? 0
  const agentState = task?.agent.state
  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })
  }, [msgCount, agentState])
  const unread = chat?.unread
  useEffect(() => {
    if (chatId && unread) markChatRead(chatId)
  }, [chatId, unread, markChatRead])
  const markSeen = useApp((s) => s.markSeen)
  const taskId = task?.id
  useEffect(() => {
    if (taskId && useApp.getState().tasks.find((t) => t.id === taskId)?.isNew) markSeen(taskId)
  }, [taskId, markSeen])

  if (!chat) return <Navigate to="/tasks" replace />

  const lastDraftId = [...chat.messages].reverse().find((m) => m.kind === 'reply_draft')?.id
  const busy = task && task.status === 'todo' && (agentState === 'working' || agentState === 'drafting')
  const placeholder =
    agentState === 'review_artifact'
      ? 'Tell Desk what to change, or approve above…'
      : agentState === 'review_reply'
        ? 'Tell Desk how to change the wording…'
        : 'Ask me anything…'

  return (
    <div className="flex min-h-full flex-col">
      <ChatHeader title={chat.title} task={task} />
      <div className="mx-auto w-full max-w-[776px] flex-1 space-y-6 px-2 py-8">
        {chat.messages.map((m) => (
          <MessageView
            key={m.id}
            message={m}
            task={task}
            isLatestDraft={m.id === lastDraftId}
            onRequestChanges={() => composerRef.current?.focus()}
          />
        ))}
        {busy && agentState === 'drafting' && (
          <div>
            <AssistantText text="Drafting the reply…" />
            <TypingIndicator />
          </div>
        )}
        <div ref={endRef} className="scroll-mb-52" />
      </div>
      <ChatComposer ref={composerRef} placeholder={placeholder} onSend={(text) => sendChatMessage(chat.id, text)} />
    </div>
  )
}
