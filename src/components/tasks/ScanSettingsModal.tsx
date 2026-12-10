import { ChevronDown, ChevronUp, Sparkle } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { SCAN_SCHEDULES, SKIPPED_ITEMS, SOURCE_LABEL, type ScanScheduleId } from '../../data/sources'
import { formatDay } from '../../lib/time'
import { useApp } from '../../store/appStore'
import { toast } from '../../store/toastStore'
import { InstructionsEditor } from '../onboarding/InstructionsEditor'
import { SourceRow } from '../onboarding/SourceRow'
import { Button } from '../ui/Button'
import { Modal } from '../ui/Overlay'
import { SourceIcon } from '../ui/SourceIcon'

function Section({ title, aside, children }: { title: string; aside?: ReactNode; children: ReactNode }) {
  return (
    <section className="rounded-xl border border-line p-4">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="text-sm font-semibold">{title}</h3>
        {aside && <span className="text-xs text-ink-400">{aside}</span>}
      </div>
      {children}
    </section>
  )
}

/** UT-20 · Scan settings: instructions, sources and schedule. */
export function ScanSettingsModal({ onClose }: { onClose: () => void }) {
  const instructions = useApp((s) => s.instructions)
  const editedAt = useApp((s) => s.instructionsEditedAt)
  const schedule = useApp((s) => s.schedule)
  const sources = useApp((s) => s.sources)
  const connectSource = useApp((s) => s.connectSource)
  const save = useApp((s) => s.saveScanSettings)

  const [draft, setDraft] = useState(instructions)
  const [sched, setSched] = useState<ScanScheduleId>(schedule)
  const [showSkipped, setShowSkipped] = useState(false)
  const dirty = draft !== instructions || sched !== schedule

  return (
    <Modal
      title="Scan settings"
      subtitle={`What Desk looks for when it scans your sources. Set during onboarding on ${formatDay(editedAt).replace(/^\w+ /, '')}.`}
      onClose={onClose}
      footer={
        <>
          <Button size="md" onClick={onClose}>
            Cancel
          </Button>
          <Button
            size="md"
            variant="primary"
            disabled={!dirty}
            onClick={() => {
              save(draft.trim(), sched)
              toast({ text: 'Scan settings saved. They apply from the next scan.', tone: 'success' })
              onClose()
            }}
          >
            Save changes
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <Section title="Instructions for Desk" aside={`Edited ${formatDay(editedAt).replace(/^\w+ /, '')}`}>
          <InstructionsEditor value={draft} onChange={setDraft} showExamples={false} rows={5} />
          <div className="mt-3 flex items-center justify-between text-xs text-ink-500">
            <span className="flex items-center gap-1.5">
              <Sparkle className="size-3 fill-brand-600 text-brand-600" />
              Last scan skipped {SKIPPED_ITEMS.length + 17} items using these instructions
            </span>
            <Button variant="link" size="xs" onClick={() => setShowSkipped((v) => !v)} iconRight={showSkipped ? <ChevronUp className="size-3" /> : <ChevronDown className="size-3" />}>
              {showSkipped ? 'Hide skipped items' : 'See skipped items'}
            </Button>
          </div>
          {showSkipped && (
            <ul className="mt-3 divide-y divide-line rounded-lg bg-surface text-xs">
              {SKIPPED_ITEMS.map((it) => (
                <li key={it.title} className="flex items-center gap-2 px-3 py-2">
                  <SourceIcon source={it.source} className="size-3.5 text-ink-400" />
                  <span className="flex-1 truncate text-ink-700">{it.title}</span>
                  <span className="text-ink-500">{it.reason}</span>
                </li>
              ))}
              <li className="px-3 py-2 text-ink-400">+ 17 more from {SOURCE_LABEL.outlook} and {SOURCE_LABEL.teams}</li>
            </ul>
          )}
        </Section>

        <Section title="Sources">
          <div>
            {sources.map((s) => (
              <SourceRow key={s.id} source={s} compact onConnect={() => connectSource(s.id)} />
            ))}
          </div>
          <span className="mt-2 inline-block cursor-not-allowed text-xs text-brand-600/60" title="Connectors are not part of this prototype">
            Manage in Connectors
          </span>
        </Section>

        <Section title="Schedule">
          <div className="grid grid-cols-2 gap-2">
            {SCAN_SCHEDULES.map((o) => (
              <label
                key={o.id}
                className={`flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-2 text-[13px] ${sched === o.id ? 'border-brand-500 bg-brand-50 text-brand-800' : 'border-line hover:bg-surface'}`}
              >
                <input type="radio" name="schedule" className="accent-brand-600" checked={sched === o.id} onChange={() => setSched(o.id)} />
                {o.label}
              </label>
            ))}
          </div>
          <p className="mt-2 text-xs text-ink-400">Desk only scans during working hours. You can always press Scan now.</p>
        </Section>
      </div>
    </Modal>
  )
}
