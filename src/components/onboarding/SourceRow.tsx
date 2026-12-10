import type { Source } from '../../types'
import { Button } from '../ui/Button'
import { StatusPill } from '../ui/Chip'
import { SourceTile } from '../ui/SourceIcon'
import { Spinner } from '../ui/Spinner'

/** One connector row: tile, name and description, then status or Connect (UT-02). */
export function SourceRow({
  source,
  onConnect,
  compact,
}: {
  source: Source
  onConnect: () => void
  compact?: boolean
}) {
  return (
    <div className={compact ? 'flex items-center gap-3 py-1.5' : 'flex items-center gap-3 px-3 py-3'}>
      <SourceTile source={source.id} />
      <div className="min-w-0 flex-1">
        <div className="text-sm font-medium text-ink-900">{compact ? source.shortName : source.name}</div>
        {!compact && <div className="text-xs text-ink-500">{source.description}</div>}
      </div>
      {source.status === 'connected' && <StatusPill tone="green">Connected</StatusPill>}
      {source.status === 'connecting' && (
        <span className="inline-flex items-center gap-2 text-xs text-ink-500">
          <Spinner className="size-3" /> Connecting…
        </span>
      )}
      {source.status === 'disconnected' && (
        <Button size="sm" onClick={onConnect}>
          Connect
        </Button>
      )}
      {source.status === 'expired' && (
        <span className="flex items-center gap-2">
          <StatusPill tone="red">Sign-in expired</StatusPill>
          <Button variant="link" size="xs" onClick={onConnect}>
            Sign in again
          </Button>
        </span>
      )}
    </div>
  )
}
