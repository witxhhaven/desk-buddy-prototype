import { ArrowUp, Paperclip, SlidersHorizontal } from 'lucide-react'
import { forwardRef, useState } from 'react'
import { cn } from '../../lib/utils'

/** "Ask me anything…" composer pinned to the bottom of the chat. */
export const ChatComposer = forwardRef<HTMLTextAreaElement, { onSend: (text: string) => void; placeholder?: string }>(function ChatComposer(
  { onSend, placeholder = 'Ask me anything…' },
  ref,
) {
  const [text, setText] = useState('')
  const send = () => {
    if (!text.trim()) return
    onSend(text.trim())
    setText('')
  }
  return (
    <div className="sticky bottom-0 bg-gradient-to-t from-white via-white to-white/0 px-7 pt-6 pb-3">
      <div className="mx-auto max-w-[776px] rounded-2xl border-2 border-brand-500/80 bg-white px-4 pt-3 pb-2.5">
        <textarea
          ref={ref}
          value={text}
          rows={1}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault()
              send()
            }
          }}
          placeholder={placeholder}
          className="max-h-40 w-full resize-none text-[15px] placeholder:text-ink-400 focus:outline-none"
        />
        <div className="mt-2 flex items-center gap-3 text-ink-500">
          <Paperclip className="size-4" aria-hidden />
          <SlidersHorizontal className="size-4" aria-hidden />
          <button
            type="button"
            aria-label="Send"
            onClick={send}
            disabled={!text.trim()}
            className={cn('ml-auto flex size-8 items-center justify-center rounded-full transition-colors', text.trim() ? 'bg-brand-600 text-white' : 'bg-surface text-ink-400')}
          >
            <ArrowUp className="size-4" />
          </button>
        </div>
      </div>
      <p className="mt-2 text-center text-[11px] text-ink-400">Desk is AI and can make mistakes. Please double-check responses.</p>
    </div>
  )
})
