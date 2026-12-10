import { ChevronDown, Download, Sparkle } from 'lucide-react'
import { useCallback, useState } from 'react'
import { downloadArtifact } from '../../lib/download'
import { taskFiles, type TaskFile } from '../../lib/taskFiles'
import { cn } from '../../lib/utils'
import { toast } from '../../store/toastStore'
import type { Task } from '../../types'
import { ArtifactIcon } from '../chat/ArtifactPreview'
import { FileViewer } from '../files/FileViewer'
import { IconButton } from '../ui/Button'

const TONE = {
  amber: 'text-amber-700',
  green: 'text-green-700',
  neutral: 'text-ink-500',
}

function FileRow({ file, onOpen }: { file: TaskFile; onOpen: () => void }) {
  return (
    <li className="group flex items-center gap-3 px-3 py-2.5 hover:bg-surface">
      <button type="button" onClick={onOpen} className="flex min-w-0 flex-1 items-center gap-3 text-left">
        <span
          className={cn(
            'relative flex size-9 shrink-0 items-center justify-center rounded-lg ring-1 ring-line',
            file.origin === 'desk' ? 'bg-brand-50' : 'bg-white',
          )}
        >
          <ArtifactIcon artifact={file.artifact} name={file.name} className="size-[18px]" />
          {file.origin === 'desk' && (
            <Sparkle className="absolute -top-1 -right-1 size-3.5 rounded-full bg-white fill-brand-600 p-px text-brand-600" aria-label="Made by Desk" />
          )}
        </span>
        <span className="min-w-0">
          <span className="block truncate text-sm font-medium text-ink-900 group-hover:text-brand-700 group-hover:underline">{file.name}</span>
          <span className="block truncate text-xs text-ink-500">{file.meta}</span>
          {file.status && <span className={cn('block truncate text-xs font-medium', TONE[file.status.tone])}>{file.status.text}</span>}
        </span>
      </button>
      <IconButton
        label={`Download ${file.name}`}
        onClick={() => toast({ text: `Downloaded ${downloadArtifact(file.artifact, file.blank)}`, tone: 'success' })}
      >
        <Download className="size-4" />
      </IconButton>
    </li>
  )
}

/** Files on the task: attachments from the original ask plus anything Desk produced (preview + download). */
export function FilesCard({ task }: { task: Task }) {
  const files = taskFiles(task)
  const [openId, setOpenId] = useState<string | null>(null)
  const [expanded, setExpanded] = useState(true)
  const close = useCallback(() => setOpenId(null), [])
  const open = files.find((f) => f.id === openId)
  if (files.length === 0) return null

  return (
    <section className="rounded-xl border border-line">
      <button
        type="button"
        onClick={() => setExpanded((o) => !o)}
        aria-expanded={expanded}
        className={cn('flex w-full items-center gap-2 px-4 py-3.5', expanded && 'border-b border-line')}
      >
        <h3 className="text-[15px] font-semibold text-ink-900">Files</h3>
        <span className="rounded bg-surface px-1.5 text-xs text-ink-500 ring-1 ring-line">{files.length}</span>
        <ChevronDown className={cn('ml-auto size-4 text-ink-500 transition-transform', !expanded && '-rotate-90')} />
      </button>
      {expanded && (
        <ul className="divide-y divide-line">
          {files.map((f) => (
            <FileRow key={f.id} file={f} onOpen={() => setOpenId(f.id)} />
          ))}
        </ul>
      )}
      {open && <FileViewer file={open} onClose={close} />}
    </section>
  )
}
