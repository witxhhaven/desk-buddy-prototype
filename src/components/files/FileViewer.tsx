import { Download, MessageSquareText, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { downloadArtifact } from '../../lib/download'
import type { TaskFile } from '../../lib/taskFiles'
import { cn } from '../../lib/utils'
import { toast } from '../../store/toastStore'
import type { Artifact } from '../../types'
import { ArtifactIcon } from '../chat/ArtifactPreview'
import { Button, IconButton } from '../ui/Button'

type SheetArtifact = Extract<Artifact, { kind: 'spreadsheet' | 'findings' }>
type DocArtifact = Extract<Artifact, { kind: 'document' }>
type SlidesArtifact = Extract<Artifact, { kind: 'slides' }>

const COLS = ['A', 'B', 'C', 'D', 'E', 'F', 'G']
const COL_WIDTH = [240, 120, 340, 96, 96, 96, 96]
const MIN_ROWS = 26

interface Cell {
  display: string
  formula?: string
  align?: 'left' | 'right'
  bold?: boolean
  flagged?: boolean
  comment?: string
}

/** Turns the artifact into a sparse grid: header row, data rows, then a SUM row. */
function buildSheet(a: SheetArtifact, blank: boolean): Cell[][] {
  const grid: Cell[][] = []
  if (a.kind === 'findings') {
    for (const s of a.stats) grid.push([{ display: s.label, bold: true }, { display: s.value, align: 'right' }])
    grid.push([])
  }
  const headerRow = grid.length + 1
  grid.push(a.columns.map((c) => ({ display: c, bold: true })))
  for (const r of a.rows) {
    grid.push([
      { display: r.label, flagged: r.flagged && !blank, comment: !blank && r.flagged ? r.note : undefined },
      { display: blank ? '' : r.value.toLocaleString(), align: 'right', flagged: r.flagged && !blank },
      { display: blank ? '' : (r.note ?? ''), flagged: r.flagged && !blank },
    ])
  }
  const first = headerRow + 1
  const last = headerRow + a.rows.length
  const total = a.rows.reduce((s, r) => s + r.value, 0)
  const totalLabel = a.kind === 'spreadsheet' ? a.totalLabel : 'Total'
  if (totalLabel) {
    grid.push([
      { display: totalLabel, bold: true },
      { display: blank ? '' : total.toLocaleString(), formula: `=SUM(B${first}:B${last})`, align: 'right', bold: true },
    ])
  }
  return grid
}

function SheetView({ artifact, blank }: { artifact: SheetArtifact; blank: boolean }) {
  const grid = buildSheet(artifact, blank)
  const [sel, setSel] = useState<{ r: number; c: number }>({ r: 0, c: 0 })
  const rows = Math.max(MIN_ROWS, grid.length + 6)
  const selected = grid[sel.r]?.[sel.c]
  const sheetName = artifact.kind === 'findings' ? 'Findings' : 'Sheet1'

  return (
    <div className="flex h-full flex-col bg-white">
      {/* Mock ribbon */}
      <div className="flex items-center gap-5 border-b border-line bg-[#f3f7f4] px-4 py-2 text-[13px] text-ink-500">
        {['File', 'Home', 'Insert', 'Formulas', 'Data', 'View'].map((t, i) => (
          <span key={t} className={cn(i === 1 && 'font-medium text-green-800 underline decoration-2 underline-offset-[9px]')}>
            {t}
          </span>
        ))}
        <span className="ml-auto rounded bg-white px-2 py-0.5 text-xs text-ink-500 ring-1 ring-line">Read-only preview</span>
      </div>
      {/* Formula bar */}
      <div className="flex items-center border-b border-line text-[13px]">
        <div className="w-20 border-r border-line px-3 py-1.5 font-medium text-ink-700">
          {COLS[sel.c]}
          {sel.r + 1}
        </div>
        <div className="px-2 text-ink-400 italic">fx</div>
        <div className="min-w-0 flex-1 truncate px-2 py-1.5 font-mono text-[12px] text-ink-900">{selected?.formula ?? selected?.display ?? ''}</div>
      </div>
      {/* Grid */}
      <div className="min-h-0 flex-1 overflow-auto">
        <table className="border-separate border-spacing-0 text-[13px]" style={{ tableLayout: 'fixed' }}>
          <colgroup>
            <col style={{ width: 44 }} />
            {COL_WIDTH.map((w, i) => (
              <col key={i} style={{ width: w }} />
            ))}
          </colgroup>
          <thead>
            <tr>
              <th className="sticky top-0 left-0 z-20 border-r border-b border-line bg-surface" />
              {COLS.map((c, ci) => (
                <th
                  key={c}
                  className={cn(
                    'sticky top-0 z-10 border-r border-b border-line bg-surface py-1 text-center text-xs font-normal text-ink-500',
                    ci === sel.c && 'bg-green-100 text-green-900',
                  )}
                >
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {Array.from({ length: rows }, (_, r) => (
              <tr key={r}>
                <td
                  className={cn(
                    'sticky left-0 z-10 border-r border-b border-line bg-surface py-1 text-center text-xs text-ink-500',
                    r === sel.r && 'bg-green-100 text-green-900',
                  )}
                >
                  {r + 1}
                </td>
                {COLS.map((_, c) => {
                  const cell = grid[r]?.[c]
                  const isSel = sel.r === r && sel.c === c
                  return (
                    <td
                      key={c}
                      onClick={() => setSel({ r, c })}
                      title={cell?.comment}
                      className={cn(
                        'relative h-7 cursor-cell truncate border-r border-b border-[#e6e6e6] px-2',
                        cell?.align === 'right' && 'text-right tabular-nums',
                        cell?.bold && 'font-semibold',
                        cell?.flagged && 'bg-amber-50',
                        isSel && 'outline-2 -outline-offset-1 outline-green-700',
                      )}
                    >
                      {cell?.display}
                      {cell?.comment && (
                        <span className="absolute top-0 right-0 size-0 border-t-[7px] border-l-[7px] border-t-amber-500 border-l-transparent" aria-hidden />
                      )}
                    </td>
                  )
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {/* Sheet tabs */}
      <div className="flex items-center gap-1 border-t border-line bg-surface px-3 text-[12px]">
        <span className="border-b-2 border-green-700 bg-white px-3 py-1.5 font-medium text-green-800">{sheetName}</span>
        <span className="px-2 py-1.5 text-ink-400">+</span>
        {blank && <span className="ml-auto text-ink-500">Blank template · values not filled in yet</span>}
      </div>
    </div>
  )
}

function DocView({ artifact }: { artifact: DocArtifact }) {
  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-5 border-b border-line bg-[#f2f5fa] px-4 py-2 text-[13px] text-ink-500">
        {['File', 'Home', 'Insert', 'Layout', 'Review', 'View'].map((t, i) => (
          <span key={t} className={cn(i === 1 && 'font-medium text-sky-800 underline decoration-2 underline-offset-[9px]')}>
            {t}
          </span>
        ))}
        <span className="ml-auto rounded bg-white px-2 py-0.5 text-xs text-ink-500 ring-1 ring-line">Read-only preview</span>
      </div>
      <div className="min-h-0 flex-1 overflow-auto bg-[#e9ebee] px-6 py-8">
        <article className="mx-auto min-h-[900px] w-full max-w-[760px] bg-white px-16 py-14 shadow-md">
          <h1 className="text-[22px] font-semibold text-ink-900">{artifact.heading}</h1>
          <div className="mt-1 text-xs text-ink-400">Draft prepared by Desk</div>
          {artifact.sections.map((s) => (
            <section key={s.title} className="relative mt-6">
              <h2 className="text-[15px] font-semibold text-ink-900">{s.title}</h2>
              <ul className={cn('mt-2 list-disc space-y-1 pl-5 text-[14px] leading-relaxed text-ink-700', s.flagged && 'bg-amber-50/80 py-1')}>
                {s.bullets.map((b) => (
                  <li key={b}>{b}</li>
                ))}
              </ul>
              {s.flagged && (
                <div className="mt-2 flex items-start gap-2 rounded-md border-l-2 border-amber-500 bg-amber-50 px-3 py-2 text-xs text-amber-800">
                  <MessageSquareText className="mt-0.5 size-3.5 shrink-0" />
                  <span>
                    <span className="font-semibold">Desk:</span> {s.flagged}
                  </span>
                </div>
              )}
            </section>
          ))}
        </article>
      </div>
    </div>
  )
}

function SlidesView({ artifact }: { artifact: SlidesArtifact }) {
  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-5 border-b border-line bg-[#fbf3ef] px-4 py-2 text-[13px] text-ink-500">
        {['File', 'Home', 'Insert', 'Design', 'Slide Show', 'View'].map((t, i) => (
          <span key={t} className={cn(i === 1 && 'font-medium text-orange-700 underline decoration-2 underline-offset-[9px]')}>
            {t}
          </span>
        ))}
        <span className="ml-auto rounded bg-white px-2 py-0.5 text-xs text-ink-500 ring-1 ring-line">Read-only preview</span>
      </div>
      <div className="min-h-0 flex-1 space-y-6 overflow-auto bg-[#e9ebee] px-6 py-8">
        {artifact.slides.map((s, i) => (
          <div key={s.title} className="mx-auto w-full max-w-[760px]">
            <div className="mb-1 text-xs text-ink-500">Slide {i + 1}</div>
            <div className="relative aspect-video bg-white px-12 py-10 shadow-md">
              {i === 0 && <div className="mb-2 text-xs font-semibold uppercase tracking-wide text-orange-600">{artifact.heading}</div>}
              <h2 className={cn('font-semibold text-ink-900', i === 0 ? 'text-[28px]' : 'text-[22px]')}>{s.title}</h2>
              <ul className="mt-5 list-disc space-y-2 pl-6 text-[16px] leading-relaxed text-ink-700">
                {s.bullets.map((b) => (
                  <li key={b}>{b}</li>
                ))}
              </ul>
              {s.flagged && (
                <div className="absolute inset-x-12 bottom-6 flex items-start gap-2 rounded-md border-l-2 border-amber-500 bg-amber-50 px-3 py-2 text-xs text-amber-800">
                  <MessageSquareText className="mt-0.5 size-3.5 shrink-0" />
                  <span>
                    <span className="font-semibold">Desk:</span> {s.flagged}
                  </span>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

const STATUS_TONE = {
  amber: 'bg-amber-50 text-amber-800 ring-amber-200',
  green: 'bg-green-50 text-green-700 ring-green-200',
  neutral: 'bg-surface text-ink-700 ring-line',
}

/**
 * Lightbox that simulates opening a file: an Excel-like grid with clickable cells and a
 * formula bar, or a Word-like page. Download saves a real CSV / .doc copy.
 */
export function FileViewer({ file, onClose }: { file: TaskFile; onClose: () => void }) {
  useEffect(() => {
    // Capture phase so Escape closes only the lightbox, not the drawer underneath.
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      e.stopPropagation()
      onClose()
    }
    window.addEventListener('keydown', onKey, true)
    return () => window.removeEventListener('keydown', onKey, true)
  }, [onClose])

  const { artifact } = file
  const download = () => {
    const saved = downloadArtifact(artifact, file.blank)
    toast({ text: `Downloaded ${saved}`, tone: 'success' })
  }

  return createPortal(
    <div className="fixed inset-0 z-[55] flex animate-fade-in items-center justify-center bg-ink-900/60 p-8" onMouseDown={onClose}>
      <div
        role="dialog"
        aria-modal
        aria-label={file.name}
        className="flex h-full max-h-[860px] w-full max-w-[1180px] animate-pop-in flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
        onMouseDown={(e) => e.stopPropagation()}
      >
        <header className="flex items-center gap-3 border-b border-line px-5 py-3">
          <span className="flex size-9 items-center justify-center rounded-lg bg-surface">
            <ArtifactIcon artifact={artifact} name={file.name} className="size-5" />
          </span>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="truncate text-[15px] font-semibold text-ink-900">{file.name}</span>
              {file.status && (
                <span className={cn('rounded-full px-2 py-0.5 text-[11px] font-medium ring-1 ring-inset', STATUS_TONE[file.status.tone])}>
                  {file.status.text}
                </span>
              )}
            </div>
            <div className="text-xs text-ink-500">{file.meta}</div>
          </div>
          <div className="ml-auto flex items-center gap-2">
            <Button variant="primary" size="sm" icon={<Download className="size-3.5" />} onClick={download}>
              Download
            </Button>
            <IconButton label="Close preview" onClick={onClose}>
              <X className="size-4" />
            </IconButton>
          </div>
        </header>
        <div className="min-h-0 flex-1">
          {artifact.kind === 'document' ? (
            <DocView artifact={artifact} />
          ) : artifact.kind === 'slides' ? (
            <SlidesView artifact={artifact} />
          ) : (
            <SheetView artifact={artifact} blank={file.blank} />
          )}
        </div>
        <footer className="border-t border-line px-5 py-2 text-[11px] text-ink-400">
          Prototype preview · Download saves {artifact.kind === 'document' ? 'a Word (.doc) copy of this file' : artifact.kind === 'slides' ? 'a slide-by-slide outline (.doc)' : 'a CSV copy of this file'}
        </footer>
      </div>
    </div>,
    document.body,
  )
}
