import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import type { ColumnDef } from '@tanstack/react-table'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useCcStore } from '@/stores/cc'
import { useUiStore } from '@/stores/ui'
import type { Agent, AgentStatus } from '@/data/types'
import { agentStats, queueName } from '@/data/query'
import { formatDurationShort } from '@/lib/format'
import PageHeader from '@/components/app/PageHeader'
import StatsCard from '@/components/ui/StatsCard'
import DataTable from '@/components/ui/DataTable'
import Avatar from '@/components/ui/Avatar'
import IconBase from '@/components/ui/IconBase'
import StatusDot from '@/components/cc/StatusDot'

const STATUSES: AgentStatus[] = ['available', 'on-call', 'paused', 'offline']

export default function AgentsPage() {
  const { t } = useTranslation()
  usePageTitle(t('agents.title'))
  const agents = useCcStore((s) => s.agents)
  const queues = useCcStore((s) => s.queues)
  const setAgentStatus = useCcStore((s) => s.setAgentStatus)
  const notify = useUiStore((s) => s.notify)

  const stats = agentStats(agents)

  const columns = useMemo<ColumnDef<Agent, any>[]>(
    () => [
      {
        header: t('agents.columns.agent'),
        accessorKey: 'name',
        cell: ({ row }) => (
          <div className="flex items-center gap-2.5">
            <Avatar src={row.original.avatar} name={row.original.name} size="sm" />
            <div>
              <p className="font-medium text-heading">{row.original.name}</p>
              <p className="text-xs text-muted">{row.original.email}</p>
            </div>
          </div>
        ),
      },
      {
        header: t('agents.columns.extension'),
        accessorKey: 'extension',
        cell: ({ getValue }) => (
          <span className="flex items-center gap-1 font-mono text-xs text-muted">
            <IconBase name="hash" size={12} /> {getValue() as string}
          </span>
        ),
      },
      {
        header: t('agents.columns.status'),
        accessorKey: 'status',
        cell: ({ getValue }) => {
          const s = getValue() as AgentStatus
          return (
            <span className="inline-flex items-center gap-2">
              <StatusDot status={s} size="sm" />
              <span className="text-sm">{t(`statuses.${s}`)}</span>
            </span>
          )
        },
      },
      {
        header: t('agents.columns.queue'),
        accessorFn: (a) => queueName(queues, a.queueId),
      },
      {
        header: t('agents.columns.calls'),
        accessorKey: 'callsToday',
      },
      {
        header: t('agents.columns.aht'),
        accessorKey: 'aht',
        cell: ({ getValue }) => (getValue() ? formatDurationShort(getValue() as number) : '—'),
      },
      {
        header: t('agents.setStatus'),
        id: 'actions',
        enableSorting: false,
        cell: ({ row }) => (
          <select
            value={row.original.status}
            onChange={(e) => {
              const s = e.target.value as AgentStatus
              setAgentStatus(row.original.id, s)
              notify(t('agents.statusChanged', { status: t(`statuses.${s}`) }), 'success')
            }}
            className="h-9 rounded-lg border border-themed bg-transparent px-2 text-xs text-body focus-ring"
          >
            {STATUSES.map((s) => (
              <option key={s} value={s}>{t(`statuses.${s}`)}</option>
            ))}
          </select>
        ),
      },
    ],
    [queues, setAgentStatus, notify, t]
  )

  return (
    <>
      <PageHeader title={t('agents.title')} subtitle={t('agents.subtitle')} />

      <div className="grid grid-cols-2 gap-5 sm:grid-cols-4">
        <StatsCard title={t('statuses.available')} value={stats.available} icon="users" accent="success" />
        <StatsCard title={t('statuses.on-call')} value={stats.onCall} icon="phone" accent="brand" />
        <StatsCard title={t('statuses.paused')} value={stats.paused} icon="pause" accent="warning" />
        <StatsCard title={t('statuses.offline')} value={stats.offline} icon="phone-off" accent="error" />
      </div>

      <div className="mt-6">
        <DataTable columns={columns} data={agents} pageSize={10} />
      </div>
    </>
  )
}
