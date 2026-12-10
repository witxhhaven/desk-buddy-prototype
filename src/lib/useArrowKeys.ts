import { useEffect, useRef } from 'react'

const TEXT_INPUT_TYPES = new Set(['text', 'search', 'email', 'url', 'tel', 'password', 'number', 'date', 'time'])

/** True while the user is typing, so ← → should move the text cursor instead. */
function isTyping(el: Element | null) {
  if (!(el instanceof HTMLElement)) return false
  if (el.isContentEditable || el instanceof HTMLTextAreaElement || el instanceof HTMLSelectElement) return true
  return el instanceof HTMLInputElement && TEXT_INPUT_TYPES.has(el.type)
}

/** ← and → as page-level shortcuts (prototype walkthrough). Ignored while typing or when a modal or drawer is open. */
export function useArrowKeys(handlers: { onLeft?: () => void; onRight?: () => void }, enabled = true) {
  const ref = useRef(handlers)
  ref.current = handlers

  useEffect(() => {
    if (!enabled) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return
      if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return
      if (isTyping(document.activeElement)) return
      if (document.querySelector('[aria-modal="true"], [aria-modal=""]')) return
      const fn = e.key === 'ArrowLeft' ? ref.current.onLeft : ref.current.onRight
      if (!fn) return
      e.preventDefault()
      fn()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [enabled])
}
