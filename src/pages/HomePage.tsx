import { ArrowUp, LayoutGrid, Paperclip, SlidersHorizontal } from 'lucide-react'
import { useState } from 'react'
import { cn } from '../lib/utils'

const NOT_IN_PROTOTYPE = 'Not part of this prototype (Task feature only)'

const PROMPTS = ['Write a job description', 'Create an onboarding plan', 'Draft a difficult email reply', 'Analyse public feedback']

/** Desk's start page: the first screen you see. Only the layout is real; chat itself is not part of this prototype. */
export function HomePage() {
  const [text, setText] = useState('')
  return (
    <div className="flex min-h-full flex-col items-center justify-center px-10 pb-24">
      <div className="w-full max-w-[640px]">
        <h1 className="mb-6 flex items-center justify-center gap-3 text-[32px] font-normal tracking-tight text-ink-900">
          <span className="size-8 shrink-0 rounded-full bg-ink-300/60" aria-hidden />
          Off your Desk, onto mine
        </h1>

        <div className="rounded-2xl border border-line bg-white px-4 pt-3.5 pb-3 shadow-sm">
          <textarea
            value={text}
            rows={2}
            onChange={(e) => setText(e.target.value)}
            placeholder="Ask me anything…"
            className="w-full resize-none text-[15px] placeholder:text-ink-400 focus:outline-none"
          />
          <div className="mt-2 flex items-center gap-4 text-ink-500">
            <Paperclip className="size-4" aria-hidden />
            <span className="relative">
              <SlidersHorizontal className="size-4" aria-hidden />
              <span className="absolute -top-2 -right-2.5 flex size-4 items-center justify-center rounded-full bg-brand-600 text-[9px] font-semibold text-white">
                7
              </span>
            </span>
            <button
              type="button"
              aria-label="Send"
              title={NOT_IN_PROTOTYPE}
              disabled={!text.trim()}
              className={cn(
                'ml-auto flex size-9 items-center justify-center rounded-full transition-colors',
                text.trim() ? 'cursor-not-allowed bg-ink-300 text-white' : 'bg-surface text-ink-400',
              )}
            >
              <ArrowUp className="size-4" />
            </button>
          </div>
        </div>

        <p className="mt-2.5 text-[13px] text-ink-500">
          Supports data classification up to <span className="font-medium text-ink-700">Confidential (Cloud-Eligible) / Sensitive Normal (C(CE)/SN)</span>
        </p>

        <div className="mt-6 flex flex-wrap gap-2">
          {PROMPTS.map((p) => (
            <span key={p} title={NOT_IN_PROTOTYPE} className="cursor-default rounded-full border border-line px-4 py-1.5 text-[14px] text-ink-900">
              {p}
            </span>
          ))}
          <span title={NOT_IN_PROTOTYPE} className="inline-flex cursor-default items-center gap-1.5 rounded-full border border-line px-4 py-1.5 text-[14px] text-ink-900">
            <LayoutGrid className="size-3.5" aria-hidden />
            Browse all
          </span>
        </div>
      </div>
    </div>
  )
}
