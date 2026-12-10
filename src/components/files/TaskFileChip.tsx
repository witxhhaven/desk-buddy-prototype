import { useCallback, useState } from 'react'
import { taskFiles } from '../../lib/taskFiles'
import type { Task } from '../../types'
import { FileChip } from '../ui/Chip'
import { FileViewer } from './FileViewer'

/**
 * A file chip inside an activity node. If the task knows this file, the chip opens the
 * file viewer; otherwise it stays a plain label (e.g. mock comment attachments).
 * `prefer` picks between the requester's original and Desk's filled-in copy when both share a name.
 */
export function TaskFileChip({
  task,
  name,
  prefer,
  suffix,
  className,
}: {
  task: Task
  name: string
  prefer: 'source' | 'desk'
  suffix?: string
  className?: string
}) {
  const [open, setOpen] = useState(false)
  const close = useCallback(() => setOpen(false), [])
  const matches = taskFiles(task).filter((f) => f.name === name)
  const file = matches.find((f) => f.origin === prefer) ?? matches[0]
  if (!file) return <FileChip name={name} suffix={suffix} className={className} />
  return (
    <>
      <FileChip name={name} suffix={suffix} className={className} onClick={() => setOpen(true)} />
      {open && <FileViewer file={file} onClose={close} />}
    </>
  )
}
