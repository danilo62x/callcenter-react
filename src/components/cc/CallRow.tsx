import { useTranslation } from 'react-i18next'
import type { Call } from '@/data/types'
import { formatDuration, formatTime } from '@/lib/format'
import Avatar from '@/components/ui/Avatar'
import DirectionIcon from './DirectionIcon'
import StatusPill from './StatusPill'

interface Props {
  call: Call
  lang?: string
  onClick?: () => void
  /** compact variant for sidebars / panels */
  compact?: boolean
}

/** A single call line — used in panels and recent-call lists. */
export default function CallRow({ call, lang = 'pt-BR', onClick, compact = false }: Props) {
  const { t } = useTranslation()
  const display = call.contactName || call.number

  return (
    <button
      type="button"
      onClick={onClick}
      className="flex w-full items-center gap-3 rounded-lg px-2 py-2.5 text-left transition hover:bg-gray-50 dark:hover:bg-white/5"
    >
      <Avatar name={call.contactName || '#'} size="sm" />
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <DirectionIcon direction={call.direction} size={14} />
          <p className="truncate text-sm font-medium text-heading">{display}</p>
        </div>
        <p className="truncate text-xs text-muted">
          {call.contactName ? call.number : formatTime(call.startedAt, lang)}
        </p>
      </div>
      <div className="shrink-0 text-right">
        {compact ? (
          <span className="text-xs font-medium text-muted">{formatDuration(call.duration)}</span>
        ) : (
          <StatusPill status={call.status} />
        )}
      </div>
    </button>
  )
}
