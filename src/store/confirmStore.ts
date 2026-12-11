import type { ReactNode } from 'react'
import { create } from 'zustand'

export interface ConfirmRequest {
  title: string
  body?: ReactNode
  confirmLabel?: string
  onConfirm: () => void
}

interface ConfirmState {
  request: ConfirmRequest | null
  open: (r: ConfirmRequest) => void
  close: () => void
}

/** One confirmation dialog for the whole app, rendered by <ConfirmDialog> in the shell. */
export const useConfirm = create<ConfirmState>((set) => ({
  request: null,
  open: (request) => set({ request }),
  close: () => set({ request: null }),
}))

export const confirmAction = (r: ConfirmRequest) => useConfirm.getState().open(r)

/** "Delete this task?" for one task, "Delete 3 tasks?" for several. */
export function confirmDelete(titles: string[], onConfirm: () => void) {
  const one = titles.length === 1
  confirmAction({
    title: one ? 'Delete this task?' : `Delete ${titles.length} tasks?`,
    body: one
      ? `“${titles[0]}” will be removed from your list.`
      : `These ${titles.length} tasks will be removed from your list.`,
    confirmLabel: one ? 'Delete task' : `Delete ${titles.length} tasks`,
    onConfirm,
  })
}
