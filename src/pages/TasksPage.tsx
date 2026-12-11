import { useArrowKeys } from '../lib/useArrowKeys'
import { useCallback, useMemo, useRef, useState } from 'react'
import { Navigate, useNavigate, useSearchParams } from 'react-router'
import { TaskDetailDrawerContent } from '../components/detail/TaskDetail'
import { AddTaskModal } from '../components/tasks/AddTaskModal'
import { FilterBar } from '../components/tasks/FilterBar'
import { ScanSettingsModal } from '../components/tasks/ScanSettingsModal'
import { TaskPageHeader } from '../components/tasks/TaskPageHeader'
import { CompletedDayBoard, DayBoard } from '../components/tasks/DayBoard'
import { BulkActionBar, TaskTable, type Selection } from '../components/tasks/TaskTable'
import { TaskTabs, type TaskTab } from '../components/tasks/TaskTabs'
import { Button } from '../components/ui/Button'
import { Drawer } from '../components/ui/Overlay'
import { useTaskFilters } from '../hooks/useTaskFilters'
import { completedTasks, openTasks, useApp, visibleTasks } from '../store/appStore'
import { confirmDelete } from '../store/confirmStore'
import { toast } from '../store/toastStore'
import type { SourceId } from '../types'

function useSelection(): Selection {
  const [ids, setIds] = useState<Set<string>>(new Set())
  return {
    ids,
    set: (id, on) =>
      setIds((prev) => {
        const next = new Set(prev)
        if (on) next.add(id)
        else next.delete(id)
        return next
      }),
    setAll: (list, on) => setIds(on ? new Set(list) : new Set()),
    clear: () => setIds(new Set()),
  }
}

/** UT-05 task list, with the drawer (?task=), modals, filters and bulk actions. */
export function TasksPage() {
  const onboarded = useApp((s) => s.onboarding.step === 'done')
  const tasks = useApp((s) => s.tasks)
  const askDeskBuddy = useApp((s) => s.askDeskBuddy)
  const markDone = useApp((s) => s.markDone)
  const deleteTask = useApp((s) => s.deleteTask)
  const restoreTask = useApp((s) => s.restoreTask)
  const reopen = useApp((s) => s.reopen)
  const view = useApp((s) => s.taskView)
  const setStarred = useApp((s) => s.setStarred)
  const replayFetch = useApp((s) => s.replayFetch)
  const navigate = useNavigate()

  const [params, setParams] = useSearchParams()
  const tab: TaskTab = params.get('tab') === 'completed' ? 'completed' : 'mine'
  const openId = params.get('task')
  const [modal, setModal] = useState<'add' | 'settings' | null>(null)
  const filters = useTaskFilters()
  // The filter bar is pinned and can wrap onto more lines, so its height is published as
  // --filters-h for the list header to stick just below it.
  const pageRef = useRef<HTMLDivElement>(null)
  const observer = useRef<ResizeObserver | null>(null)
  const filtersRef = useCallback((el: HTMLDivElement | null) => {
    observer.current?.disconnect()
    if (!el) return
    observer.current = new ResizeObserver(() => pageRef.current?.style.setProperty('--filters-h', `${el.offsetHeight}px`))
    observer.current.observe(el)
  }, [])
  const selection = useSelection()

  const open = openTasks(tasks)
  const done = completedTasks(tasks)
  const list = filters.apply(tab === 'mine' ? open : done)
  const allSources = useMemo(() => [...new Set(visibleTasks(tasks).map((t) => t.source))] as SourceId[], [tasks])
  const drawerTask = openId ? tasks.find((t) => t.id === openId && !t.deletedAt) : undefined

  // Prototype walkthrough: ← steps back to the scanning page, which runs again and returns here.
  useArrowKeys(
    {
      onLeft: () => {
        replayFetch()
        navigate('/onboarding')
      },
    },
    onboarded && !openId && !modal,
  )

  if (!onboarded) return <Navigate to="/onboarding" replace />

  const setParam = (key: string, value: string | null) =>
    setParams(
      (p) => {
        const next = new URLSearchParams(p)
        if (value) next.set(key, value)
        else next.delete(key)
        return next
      },
      { replace: key === 'task' && !value },
    )

  const selected = [...selection.ids].filter((id) => list.some((t) => t.id === id))
  const selectedAllStarred = selected.length > 0 && list.filter((t) => selection.ids.has(t.id)).every((t) => t.starred)

  const bulk = {
    ask: () => {
      const idle = selected.filter((id) => tasks.find((t) => t.id === id)?.agent.state === 'idle')
      idle.forEach((id) => askDeskBuddy(id, false))
      toast({
        text: idle.length
          ? `Desk Buddy is working on ${idle.length} task${idle.length > 1 ? 's' : ''} · we'll let you know when they need you`
          : 'Desk Buddy is already on these',
        tone: 'success',
      })
      selection.clear()
    },
    done: () => {
      selected.forEach((id) => markDone(id, true))
      toast({
        text: `${selected.length} tasks marked as done`,
        tone: 'success',
        action: { label: 'Undo', onClick: () => selected.forEach(reopen) },
      })
      selection.clear()
    },
    del: () =>
      confirmDelete(
        tasks.filter((t) => selected.includes(t.id)).map((t) => t.title),
        () => {
          selected.forEach((id) => deleteTask(id, true))
          toast({
            text: selected.length === 1 ? 'Task deleted' : `${selected.length} tasks deleted`,
            action: { label: 'Undo', onClick: () => selected.forEach(restoreTask) },
          })
          selection.clear()
        },
      ),
  }

  const empty = filters.active ? (
    <div>
      <p className="text-sm text-ink-700">No tasks match these filters.</p>
      <Button variant="link" size="sm" className="mt-1" onClick={filters.clear}>
        Clear filters
      </Button>
    </div>
  ) : tab === 'mine' ? (
    <div>
      <p className="text-base font-medium text-ink-900">You're all caught up</p>
      <p className="mt-1 text-sm text-ink-500">Desk will add new asks here after the next scan.</p>
    </div>
  ) : (
    <p className="text-sm text-ink-500">Completed tasks will show up here.</p>
  )

  return (
    <div ref={pageRef} className="px-4 py-5 sm:px-6 lg:px-10 lg:py-7">
      <TaskPageHeader onAddTask={() => setModal('add')} onOpenSettings={() => setModal('settings')} />
      <TaskTabs
        tab={tab}
        openCount={open.length}
        onChange={(t) => {
          selection.clear()
          setParam('tab', t === 'completed' ? 'completed' : null)
        }}
      />
      {/* Pinned under the phone top bar, at the top from 1024px; bleeds into the page padding so rows don't show at its sides. */}
      <div
        ref={filtersRef}
        className="sticky top-[53px] z-[25] -mx-4 mt-1 bg-white px-4 py-3 sm:-mx-6 sm:px-6 lg:top-0 lg:-mx-10 lg:px-10"
      >
        <FilterBar api={filters} sources={allSources} />
      </div>

      {tab === 'mine' && view === 'day' ? (
        <div>
          {selected.length > 0 && (
            <div className="mt-4 overflow-hidden rounded-lg">
              <BulkActionBar
                count={selected.length}
                onAsk={bulk.ask}
                onDone={bulk.done}
                onDelete={bulk.del}
                onClear={selection.clear}
                showAgentActions
                allStarred={selectedAllStarred}
                onStar={() => setStarred(selected, !selectedAllStarred)}
              />
            </div>
          )}
          <DayBoard className={selected.length > 0 ? 'mt-5' : undefined} tasks={list} selectedIds={selection.ids} onSelect={selection.set} onOpen={(id) => setParam('task', id)} />
        </div>
      ) : tab === 'completed' && view === 'day' ? (
        <CompletedDayBoard tasks={list} onOpen={(id) => setParam('task', id)} />
      ) : (
        <TaskTable
          title={tab === 'mine' ? 'To do' : 'Completed'}
          tasks={list}
          selection={selection}
          onOpen={(id) => setParam('task', id)}
          onBulkAsk={bulk.ask}
          onBulkDone={bulk.done}
          onBulkDelete={bulk.del}
          empty={empty}
          deadlineLabel={tab === 'mine' ? 'Deadline' : 'Completed'}
          sortedByDeadline={filters.sort === 'deadline'}
        />
      )}

      {drawerTask && (
        <Drawer onClose={() => setParam('task', null)}>
          <TaskDetailDrawerContent key={drawerTask.id} task={drawerTask} onClose={() => setParam('task', null)} />
        </Drawer>
      )}
      {modal === 'settings' && <ScanSettingsModal onClose={() => setModal(null)} />}
      {modal === 'add' && (
        <AddTaskModal
          onClose={() => setModal(null)}
          onCreated={(id) => {
            setModal(null)
            setParam('task', id)
          }}
        />
      )}
    </div>
  )
}
