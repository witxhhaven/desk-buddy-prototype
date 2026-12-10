import { CalendarDays, List, MoreVertical, Plus, Settings } from 'lucide-react'
import { useEffect, useState } from 'react'
import { SCAN_SCHEDULES } from '../../data/sources'
import { formatTime, now } from '../../lib/time'
import { useApp } from '../../store/appStore'
import { Button, IconButton } from '../ui/Button'
import { MenuItem, Popover } from '../ui/Popover'
import { Spinner } from '../ui/Spinner'

export function ScanStatus() {
  const scan = useApp((s) => s.scan)
  const schedule = useApp((s) => s.schedule)
  const sources = useApp((s) => s.sources)
  const expired = sources.some((s) => s.status === 'expired')
  const [, force] = useState(0)
  useEffect(() => {
    const id = window.setInterval(() => force((n) => n + 1), 30_000)
    return () => window.clearInterval(id)
  }, [])

  if (scan.scanningSince) {
    return (
      <span className="inline-flex items-center gap-2 text-[13px] text-brand-700">
        <Spinner className="size-3" /> Scanning your sources…
      </span>
    )
  }
  const mins = Math.round((now() - scan.lastScanAt) / 60_000)
  return (
    <span
      className="hidden items-center gap-2 text-[13px] text-ink-700 sm:inline-flex"
      title={`${SCAN_SCHEDULES.find((s) => s.id === schedule)?.label}${mins < 1 ? ' · just now' : ''}`}
    >
      <span className={`size-2 rounded-full ${expired ? 'bg-amber-500' : 'bg-green-600'}`} />
      {/* Starts at this morning's 8am scan; Scan now moves it to the time it finished. */}
      Last scan {formatTime(scan.lastScanAt)}
    </span>
  )
}

/** "Task" title row: scan status, Scan now, + Add task and the ⋮ menu (UT-05, UT-15). */
export function TaskPageHeader({ onAddTask, onOpenSettings }: { onAddTask: () => void; onOpenSettings: () => void }) {
  const scanNow = useApp((s) => s.scanNow)
  const scanning = useApp((s) => s.scan.scanningSince !== null)
  const view = useApp((s) => s.taskView)
  const setView = useApp((s) => s.setTaskView)

  return (
    <header className="flex flex-wrap items-center gap-x-4 gap-y-3">
      <h1 className="text-[26px] font-semibold">Task</h1>
      <div className="ml-auto flex flex-wrap items-center justify-end gap-3">
        <ScanStatus />
        <Button onClick={scanNow} disabled={scanning}>
          Scan now
        </Button>
        <Button variant="primary" onClick={onAddTask} icon={<Plus className="size-3.5" />}>
          Add task
        </Button>
        <Popover
          align="right"
          panelClassName="w-64"
          trigger={(open, toggle) => (
            <IconButton label="More" onClick={toggle} className={open ? 'bg-brand-50 text-brand-700 ring-1 ring-brand-300' : ''}>
              <MoreVertical className="size-4" />
            </IconButton>
          )}
        >
          {(close) => (
            <>
              <MenuItem
                icon={view === 'day' ? <List className="size-4" /> : <CalendarDays className="size-4" />}
                description={view === 'day' ? 'Back to the full task list' : 'Tasks in day columns by deadline'}
                onClick={() => {
                  close()
                  setView(view === 'day' ? 'list' : 'day')
                }}
              >
                {view === 'day' ? 'View as list' : 'View by day'}
              </MenuItem>
              <MenuItem
              icon={<Settings className="size-4" />}
              description="Instructions, sources and schedule"
              onClick={() => {
                close()
                onOpenSettings()
              }}
            >
              Scan settings
              </MenuItem>
            </>
          )}
        </Popover>
      </div>
    </header>
  )
}
