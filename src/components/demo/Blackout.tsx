import { useEffect, useState } from 'react'

/**
 * Prototype shortcut: Shift + B blacks out the whole screen (e.g. between test sessions).
 * Shift + B again, Escape or a click brings it back. Ignored while typing in a field.
 */
export function Blackout() {
  const [on, setOn] = useState(false)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement | null
      const typing = el && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName))
      if (e.shiftKey && !e.metaKey && !e.ctrlKey && !e.altKey && e.code === 'KeyB' && !typing) {
        e.preventDefault()
        setOn((v) => !v)
      } else if (e.key === 'Escape' && on) {
        e.stopImmediatePropagation()
        setOn(false)
      }
    }
    // Capture phase, so Escape here doesn't also close a drawer or modal underneath.
    window.addEventListener('keydown', onKey, true)
    return () => window.removeEventListener('keydown', onKey, true)
  }, [on])

  if (!on) return null
  return <div aria-hidden className="fixed inset-0 z-[9999] cursor-none bg-black" onClick={() => setOn(false)} />
}
