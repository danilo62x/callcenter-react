import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { ColumnDef } from '@tanstack/react-table'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useCcStore } from '@/stores/cc'
import type { Call, CallDirection, CallStatus } from '@/data/types'
import { filterCalls, agentName, queueName } from '@/data/query'
import { formatDuration, formatTime } from '@/lib/format'
import PageHeader from '@/components/app/PageHeader'
import DataTable from '@/components/ui/DataTable'
import Drawer from '@/components/ui/Drawer'
import Badge from '@/components/ui/Badge'
import Avatar from '@/components/ui/Avatar'
import IconBase from '@/components/ui/IconBase'
import DirectionIcon from '@/components/cc/DirectionIcon'
import StatusPill from '@/components/cc/StatusPill'
import RecordingPlayer from '@/components/cc/RecordingPlayer'
import DispositionForm from '@/components/cc/DispositionForm'

const STATUSES: CallStatus[] = ['ringing', 'in-progress', 'completed', 'abandoned', 'missed']

export default function CallsPage() {
  const { t, i18n } = useTranslation()
  usePageTitle(t('calls.title'))
  const lang = i18n.language

  const calls = useCcStore((s) => s.calls)
  const queues = useCcStore((s) => s.queues)
  const agents = useCcStore((s) => s.agents)
  const filters = useCcStore((s) => s.callFilters)
  const setFilters = useCcStore((s) => s.setCallFilters)
  const resetFilters = useCcStore((s) => s.resetCallFilters)
  const setCallDisposition = useCcStore((s) => s.setCallDisposition)

  const [selected, setSelected] = useState<Call | null>(null)

  const rows = useMemo(() => filterCalls(calls, filters), [calls, filters])

  const selectClass =
    'h-10 rounded-lg border border-themed bg-transparent px-3 text-sm text-body focus-ring'

  const columns = useMemo<ColumnDef<Call, any>[]>(
    () => [
      {
        header: t('calls.columns.contact'),
        accessorKey: 'contactName',
        cell: ({ row }) => {
          const c = row.original
          return (
            <div className="flex items-center gap-2.5">
              <Avatar name={c.contactName || '#'} size="sm" />
              <div>
                <p className="font-medium text-heading">{c.contactName || t('calls.noContact')}</p>
                <p className="text-xs text-muted">{c.number}</p>
              </div>
            </div>
          )
        },
      },
      {
        header: t('calls.columns.direction'),
        accessorKey: 'direction',
        cell: ({ getValue }) => <DirectionIcon direction={getValue() as CallDirection} withLabel />,
      },
      {
        header: t('calls.columns.agent'),
        accessorFn: (c) => agentName(agents, c.agentId),
      },
      {
        header: t('calls.columns.queue'),
        accessorFn: (c) => queueName(queues, c.queueId),
      },
      {
        header: t('calls.columns.status'),
        accessorKey: 'status',
        cell: ({ getValue }) => <StatusPill status={getValue() as CallStatus} />,
      },
      {
        header: t('calls.columns.duration'),
        accessorKey: 'duration',
        cell: ({ getValue }) => <span className="font-mono text-xs">{formatDuration(getValue() as number)}</span>,
      },
      {
        header: t('calls.columns.time'),
        accessorKey: 'startedAt',
        cell: ({ getValue }) => formatTime(getValue() as string, lang),
      },
      {
        header: '',
        id: 'actions',
        enableSorting: false,
        cell: ({ row }) => (
          <button
            type="button"
            onClick={() => setSelected(row.original)}
            className="text-brand-600 hover:text-brand-700"
            aria-label={t('common.details')}
          >
            <IconBase name="chevron-right" size={18} />
          </button>
        ),
      },
    ],
    [agents, queues, lang, t]
  )

  return (
    <>
      <PageHeader title={t('calls.title')} subtitle={t('calls.subtitle')} />

      {/* Filter bar */}
      <div className="surface-card mb-5 flex flex-wrap items-center gap-3 rounded-xl border p-4">
        <span className="flex items-center gap-1.5 text-sm font-medium text-muted">
          <IconBase name="filter" size={16} />
        </span>
        <select className={selectClass} value={filters.direction} onChange={(e) => setFilters({ direction: e.target.value as CallDirection | '' })}>
          <option value="">{t('calls.filters.direction')}: {t('common.all')}</option>
          <option value="inbound">{t('direction.inbound')}</option>
          <option value="outbound">{t('direction.outbound')}</option>
        </select>
        <select className={selectClass} value={filters.status} onChange={(e) => setFilters({ status: e.target.value as CallStatus | '' })}>
          <option value="">{t('calls.filters.status')}: {t('common.all')}</option>
          {STATUSES.map((s) => (
            <option key={s} value={s}>{t(`callStatus.${s}`)}</option>
          ))}
        </select>
        <select className={selectClass} value={filters.queueId} onChange={(e) => setFilters({ queueId: e.target.value ? Number(e.target.value) : '' })}>
          <option value="">{t('calls.filters.queue')}: {t('common.all')}</option>
          {queues.map((q) => (
            <option key={q.id} value={q.id}>{q.name}</option>
          ))}
        </select>
        <select className={selectClass} value={filters.period} onChange={(e) => setFilters({ period: e.target.value as any })}>
          <option value="">{t('calls.filters.period')}: {t('common.all')}</option>
          <option value="today">{t('common.today')}</option>
          <option value="7d">{t('common.last7')}</option>
          <option value="30d">{t('common.last30')}</option>
        </select>
        <button
          type="button"
          onClick={resetFilters}
          className="ml-auto rounded-lg border border-themed px-3 py-2 text-sm text-body transition hover:bg-gray-50 dark:hover:bg-gray-800"
        >
          {t('common.clear')}
        </button>
      </div>

      <DataTable columns={columns} data={rows} pageSize={10} />

      <Drawer open={!!selected} onClose={() => setSelected(null)} title={t('calls.detailTitle')} width="max-w-lg">
        {selected && (
          <div className="space-y-6">
            <div className="flex items-center gap-3">
              <Avatar name={selected.contactName || '#'} size="lg" />
              <div className="flex-1">
                <p className="text-lg font-semibold text-heading">{selected.contactName || t('calls.noContact')}</p>
                <p className="text-sm text-muted">{selected.number}</p>
              </div>
              <DirectionIcon direction={selected.direction} size={22} />
            </div>

            <div className="grid grid-cols-2 gap-3 text-sm">
              <Detail label={t('calls.columns.status')}><StatusPill status={selected.status} /></Detail>
              <Detail label={t('calls.columns.queue')}>{queueName(queues, selected.queueId)}</Detail>
              <Detail label={t('calls.columns.agent')}>{agentName(agents, selected.agentId)}</Detail>
              <Detail label={t('calls.columns.duration')}><span className="font-mono">{formatDuration(selected.duration)}</span></Detail>
              <Detail label={t('calls.waitTime')}><span className="font-mono">{formatDuration(selected.waitTime)}</span></Detail>
              <Detail label={t('calls.columns.time')}>{formatTime(selected.startedAt, lang)}</Detail>
            </div>

            {selected.hasRecording && (
              <div>
                <p className="mb-2 text-sm font-medium text-heading">{t('calls.recording')}</p>
                <RecordingPlayer duration={selected.duration} />
              </div>
            )}

            <div>
              <p className="mb-2 text-sm font-medium text-heading">{t('calls.transcript')}</p>
              <pre className="surface-card whitespace-pre-wrap rounded-xl border p-4 text-xs leading-relaxed text-muted">
                {t('calls.transcriptMock')}
              </pre>
            </div>

            <div>
              <p className="mb-3 text-sm font-medium text-heading">{t('disposition.label')}</p>
              {selected.disposition && (
                <div className="mb-3">
                  <Badge color="success" icon="check">{t(`disposition.${selected.disposition}`)}</Badge>
                </div>
              )}
              <DispositionForm
                key={selected.id}
                initialDisposition={selected.disposition}
                initialNotes={selected.notes}
                onSubmit={(d, n) => {
                  setCallDisposition(selected.id, d, n)
                  setSelected({ ...selected, disposition: d, notes: n })
                }}
              />
            </div>
          </div>
        )}
      </Drawer>
    </>
  )
}

function Detail({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="surface-card rounded-lg border p-3">
      <p className="text-xs text-muted">{label}</p>
      <div className="mt-1 font-medium text-heading">{children}</div>
    </div>
  )
}
