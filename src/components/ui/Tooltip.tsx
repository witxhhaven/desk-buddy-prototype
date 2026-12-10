import type { ReactNode } from 'react'

/** CSS-only hover tooltip with a caret, matching "Tooltip / Requester" in UT-24. */
export function Tooltip({ content, children }: { content: ReactNode; children: ReactNode }) {
  return (
    <span className="group/tt relative inline-flex">
      {children}
      <span
        role="tooltip"
        className="pointer-events-none absolute bottom-full left-1/2 z-50 mb-2 hidden -translate-x-1/2 rounded-md bg-ink-900 px-3 py-2 text-xs whitespace-nowrap text-white shadow-lg group-hover/tt:block group-focus-within/tt:block"
      >
        {content}
        <span className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-ink-900" />
      </span>
    </span>
  )
}
