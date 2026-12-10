import { SCAN_SCHEDULES, type ScanScheduleId } from '../../data/sources'
import { cn } from '../../lib/utils'

/** Scan schedule radio cards, shared by onboarding and Scan settings. */
export function ScheduleOptions({ value, onChange }: { value: ScanScheduleId; onChange: (id: ScanScheduleId) => void }) {
  return (
    <>
      <div className="grid grid-cols-2 gap-2">
        {SCAN_SCHEDULES.map((o) => (
          <label
            key={o.id}
            className={cn(
              'flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-2 text-[13px]',
              value === o.id ? 'border-brand-500 bg-brand-50 text-brand-800' : 'border-line hover:bg-surface',
            )}
          >
            <input type="radio" name="schedule" className="accent-brand-600" checked={value === o.id} onChange={() => onChange(o.id)} />
            {o.label}
          </label>
        ))}
      </div>
      <p className="mt-2 text-xs text-ink-400">Desk only scans during working hours. You can always press Scan now.</p>
    </>
  )
}
