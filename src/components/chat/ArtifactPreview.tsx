import { ExternalLink, FileSpreadsheet, FileText, Hash, Presentation } from 'lucide-react'
import { useCallback, useState } from 'react'
import type { Artifact, RichSummary } from '../../types'
import { cn } from '../../lib/utils'
import { FileViewer } from '../files/FileViewer'

export function ArtifactIcon({ artifact, className }: { artifact: Artifact; className?: string }) {
  const Icon = { spreadsheet: FileSpreadsheet, document: FileText, slides: Presentation, findings: Hash }[artifact.kind]
  const tint = { spreadsheet: 'text-green-700', document: 'text-sky-700', slides: 'text-orange-600', findings: 'text-fuchsia-700' }[artifact.kind]
  return <Icon className={cn('size-4', tint, className)} aria-hidden />
}

function NumberTable({
  columns,
  rows,
  totalLabel,
}: {
  columns: [string, string, string]
  rows: { label: string; value: number; note?: string; flagged?: boolean }[]
  totalLabel?: string
}) {
  const total = rows.reduce((s, r) => s + r.value, 0)
  return (
    <div className="overflow-hidden rounded-lg border border-line">
      <table className="w-full text-[13px]">
        <thead className="bg-surface text-xs text-ink-700">
          <tr>
            <th className="px-3 py-2 text-left font-medium">{columns[0]}</th>
            <th className="w-28 px-3 py-2 text-right font-medium">{columns[1]}</th>
            <th className="w-56 px-3 py-2 text-left font-medium">{columns[2]}</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.label} className={cn('border-t border-line', r.flagged && 'bg-amber-50')}>
              <td className="px-3 py-2">
                <span className="flex items-center gap-2">
                  {r.flagged && <span className="size-1.5 rounded-full bg-amber-500" />}
                  {r.label}
                </span>
              </td>
              <td className="px-3 py-2 text-right tabular-nums">{r.value.toLocaleString()}</td>
              <td className={cn('px-3 py-2 text-xs', r.flagged ? 'text-amber-700' : 'text-ink-500')}>{r.note}</td>
            </tr>
          ))}
          {totalLabel && (
            <tr className="border-t border-line bg-surface font-semibold">
              <td className="px-3 py-2">{totalLabel}</td>
              <td className="px-3 py-2 text-right tabular-nums">{total.toLocaleString()}</td>
              <td />
            </tr>
          )}
        </tbody>
      </table>
    </div>
  )
}

/** Full preview of what Desk produced: spreadsheet table, document outline or findings (BB-09). */
export function ArtifactPreview({ artifact }: { artifact: Artifact }) {
  const [viewing, setViewing] = useState(false)
  const close = useCallback(() => setViewing(false), [])
  const verb = artifact.kind === 'findings' ? 'Compiled by Desk' : artifact.kind === 'spreadsheet' ? 'Filled in by Desk' : 'Drafted by Desk'
  return (
    <div className="rounded-xl border border-line bg-white p-4">
      <div className="mb-3 flex items-center gap-2">
        <ArtifactIcon artifact={artifact} />
        <span className="text-[13px] font-medium">{artifact.fileName}</span>
        <span className="text-xs text-ink-400">· {verb.toLowerCase()}</span>
        <button
          type="button"
          onClick={() => setViewing(true)}
          className="ml-auto inline-flex items-center gap-1 text-[13px] text-brand-600 hover:underline"
        >
          {artifact.openLabel} <ExternalLink className="size-3" />
        </button>
      </div>
      {viewing && (
        <FileViewer
          file={{ id: artifact.fileName, name: artifact.fileName, artifact, origin: 'desk', blank: false, meta: verb }}
          onClose={close}
        />
      )}

      {artifact.kind === 'spreadsheet' && <NumberTable columns={artifact.columns} rows={artifact.rows} totalLabel={artifact.totalLabel} />}

      {artifact.kind === 'findings' && (
        <>
          <div className="mb-3 grid grid-cols-3 gap-2">
            {artifact.stats.map((s) => (
              <div key={s.label} className="rounded-lg bg-surface px-3 py-2">
                <div className="text-xs text-ink-500">{s.label}</div>
                <div className="text-base font-semibold">{s.value}</div>
              </div>
            ))}
          </div>
          <NumberTable columns={artifact.columns} rows={artifact.rows} totalLabel="Total" />
        </>
      )}

      {artifact.kind === 'slides' && (
        <div className="grid max-h-80 grid-cols-2 gap-2 overflow-y-auto">
          {artifact.slides.map((s, i) => (
            <div key={s.title} className={cn('aspect-video overflow-hidden rounded-md border p-3', s.flagged ? 'border-amber-300 bg-amber-50' : 'border-line bg-white')}>
              <div className="text-[10px] text-ink-400">{i + 1}</div>
              <div className="text-[12px] font-semibold leading-snug text-ink-900">{s.title}</div>
              <ul className="mt-1 list-disc space-y-0.5 pl-4 text-[11px] leading-snug text-ink-700">
                {s.bullets.slice(0, 3).map((b) => (
                  <li key={b}>{b}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}

      {artifact.kind === 'document' && (
        <div className="max-h-80 overflow-y-auto rounded-lg border border-line px-5 py-4">
          <h4 className="mb-3 text-[15px] font-semibold">{artifact.heading}</h4>
          {artifact.sections.map((s) => (
            <div key={s.title} className={cn('mb-3 last:mb-0', s.flagged && '-mx-2 rounded-md bg-amber-50 px-2 py-1.5')}>
              <div className="text-[13px] font-semibold text-ink-900">{s.title}</div>
              <ul className="mt-1 list-disc space-y-0.5 pl-5 text-[13px] text-ink-700">
                {s.bullets.map((b) => (
                  <li key={b}>{b}</li>
                ))}
              </ul>
              {s.flagged && (
                <div className="mt-1 flex items-center gap-1.5 text-xs text-amber-700">
                  <span className="size-1.5 rounded-full bg-amber-500" />
                  {s.flagged}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export function Summary({ summary }: { summary: RichSummary }) {
  return (
    <p className="text-sm leading-relaxed text-ink-900">
      {summary.before}
      {summary.highlight && <span className="font-medium text-amber-700">{summary.highlight}</span>}
      {summary.after}
    </p>
  )
}
