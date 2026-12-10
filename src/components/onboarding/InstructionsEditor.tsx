import { Plus } from 'lucide-react'
import { INSTRUCTION_EXAMPLES } from '../../data/sources'
import { TextArea } from '../ui/Field'

export const INSTRUCTIONS_MAX = 1000

/** Instructions textarea with "Add an example" chips. Used in onboarding (UT-03) and Scan settings (UT-20). */
export function InstructionsEditor({
  value,
  onChange,
  showExamples = true,
  rows = 5,
  autoFocus,
}: {
  value: string
  onChange: (v: string) => void
  showExamples?: boolean
  rows?: number
  autoFocus?: boolean
}) {
  const addExample = (ex: string) => {
    const sep = value.trim() ? (value.endsWith('\n') ? '' : '\n') : ''
    onChange(`${value}${sep}${ex}.`.slice(0, INSTRUCTIONS_MAX))
  }
  return (
    <div>
      <TextArea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        maxLength={INSTRUCTIONS_MAX}
        rows={rows}
        autoFocus={autoFocus}
        placeholder={'e.g. Look out for direct asks from my director and HR, anything with a deadline…\n\nIgnore newsletters and emails where I\'m only CC\'d.'}
        aria-label="Instructions for Desk"
      />
      {showExamples && (
        <div className="mt-4">
          <div className="mb-2 text-xs font-medium text-ink-500">Add an example</div>
          <div className="flex flex-wrap gap-2">
            {INSTRUCTION_EXAMPLES.map((ex) => (
              <button
                key={ex}
                type="button"
                onClick={() => addExample(ex)}
                disabled={value.includes(ex)}
                className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white px-3 py-1.5 text-xs text-ink-700 hover:border-brand-300 hover:bg-brand-50 disabled:opacity-40"
              >
                <Plus className="size-3 text-brand-600" />
                {ex}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
