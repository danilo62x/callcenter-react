import { useTranslation } from 'react-i18next'
import type { Queue } from '@/data/types'
import { formatDurationShort, percent } from '@/lib/format'
import IconBase from '@/components/ui/IconBase'

interface Props {
  queue: Queue
}

function slaColor(level: number) {
  if (level >= 90) return 'bg-success-500'
  if (level >= 80) return 'bg-warning-500'
  return 'bg-error-500'
}

export default function QueueCard({ queue }: Props) {
  const { t } = useTranslation()
  return (
    <div className="surface-card rounded-2xl border p-5">
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          <span
            className="flex h-10 w-10 items-center justify-center rounded-xl text-white"
            style={{ backgroundColor: queue.color }}
          >
            <IconBase name="headset" size={20} />
          </span>
          <div>
            <p className="text-sm font-semibold text-heading">{queue.name}</p>
            <p className="text-xs text-muted">
              {queue.agents} {t('queues.agents').toLowerCase()}
            </p>
          </div>
        </div>
        <div className="text-right">
          <p className="text-2xl font-bold text-heading">{queue.waiting}</p>
          <p className="text-xs text-muted">{t('queues.waiting').toLowerCase()}</p>
        </div>
      </div>

      <div className="mt-4">
        <div className="mb-1.5 flex items-center justify-between text-xs">
          <span className="text-muted">{t('queues.serviceLevel')}</span>
          <span className="font-medium text-heading">{percent(queue.serviceLevel)}</span>
        </div>
        <div className="h-2 w-full overflow-hidden rounded-full bg-gray-100 dark:bg-gray-800">
          <div className={`h-full rounded-full ${slaColor(queue.serviceLevel)}`} style={{ width: `${queue.serviceLevel}%` }} />
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-themed pt-3 text-xs text-muted">
        <span className="inline-flex items-center gap-1">
          <IconBase name="clock" size={13} />
          {t('queues.longestWait')}: {queue.longestWait ? formatDurationShort(queue.longestWait) : '—'}
        </span>
        <span>
          SLA &lt; {queue.slaTarget}s
        </span>
      </div>
    </div>
  )
}
