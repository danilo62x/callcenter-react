import { useTranslation } from 'react-i18next'
import type { Agent } from '@/data/types'
import { formatDurationShort } from '@/lib/format'
import Avatar from '@/components/ui/Avatar'
import IconBase from '@/components/ui/IconBase'
import StatusDot from './StatusDot'

interface Props {
  agent: Agent
  queueName?: string
}

export default function AgentCard({ agent, queueName }: Props) {
  const { t } = useTranslation()
  return (
    <div className="surface-card flex items-center gap-3 rounded-xl border p-3">
      <Avatar src={agent.avatar} name={agent.name} size="md" />
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <p className="truncate text-sm font-semibold text-heading">{agent.name}</p>
          <StatusDot status={agent.status} size="sm" />
        </div>
        <p className="text-xs text-muted">
          {t('statuses.' + agent.status)}
          {queueName ? ` · ${queueName}` : ''}
        </p>
      </div>
      <div className="hidden shrink-0 text-right sm:block">
        <span className="flex items-center justify-end gap-1 text-xs text-muted">
          <IconBase name="hash" size={12} /> {agent.extension}
        </span>
        <span className="text-xs text-muted">
          {agent.callsToday} · {agent.aht ? formatDurationShort(agent.aht) : '—'}
        </span>
      </div>
    </div>
  )
}
