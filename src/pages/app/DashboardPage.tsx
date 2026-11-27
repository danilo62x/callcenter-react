import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import type { ApexOptions } from 'apexcharts'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useAuthStore } from '@/stores/auth'
import { useCcStore } from '@/stores/cc'
import { computeMetrics, callsByHour, byDirection, queueStats, queueName } from '@/data/query'
import { formatDurationShort, percent } from '@/lib/format'
import PageHeader from '@/components/app/PageHeader'
import StatsCard from '@/components/ui/StatsCard'
import ApexChart from '@/components/ui/ApexChart'
import QueueCard from '@/components/cc/QueueCard'
import AgentCard from '@/components/cc/AgentCard'

export default function DashboardPage() {
  const { t } = useTranslation()
  usePageTitle(t('dashboard.title'))
  const user = useAuthStore((s) => s.user)
  const calls = useCcStore((s) => s.calls)
  const queues = useCcStore((s) => s.queues)
  const agents = useCcStore((s) => s.agents)

  const m = computeMetrics(calls, queues, agents)
  const hours = callsByHour()
  const dir = byDirection(calls)
  const qStats = queueStats(queues, calls)
  const liveAgents = [...agents]
    .sort((a, b) => {
      const order = { 'on-call': 0, available: 1, paused: 2, offline: 3 }
      return order[a.status] - order[b.status]
    })
    .slice(0, 6)

  const byHourOptions: ApexOptions = {
    chart: { stacked: false },
    xaxis: { categories: hours.map((h) => h.hour) },
    fill: { type: 'gradient', gradient: { opacityFrom: 0.4, opacityTo: 0.05 } },
    legend: { show: true, position: 'top' },
    colors: ['#12b76a', '#465fff'],
  }

  const dirOptions: ApexOptions = {
    labels: [t('direction.inbound'), t('direction.outbound')],
    legend: { position: 'bottom' },
    colors: ['#12b76a', '#465fff'],
    plotOptions: { pie: { donut: { size: '68%' } } },
  }

  const queueLabels = queues.map((q) => q.name)
  const queueOptions: ApexOptions = {
    labels: queueLabels,
    legend: { position: 'bottom' },
    colors: queues.map((q) => q.color),
    plotOptions: { pie: { donut: { size: '68%' } } },
  }
  const queueSeries = queues.map((q) => calls.filter((c) => c.queueId === q.id).length)

  return (
    <>
      <PageHeader title={t('dashboard.title')} subtitle={t('dashboard.welcome', { name: user?.name ?? '' })} />

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <StatsCard title={t('dashboard.kpis.callsToday')} value={m.callsToday} icon="phone" accent="brand" trend="up" trendValue="8%" />
        <StatsCard title={t('dashboard.kpis.waiting')} value={m.waiting} icon="clock" accent="warning" />
        <StatsCard title={t('dashboard.kpis.aht')} value={formatDurationShort(m.aht)} icon="headset" accent="info" />
        <StatsCard title={t('dashboard.kpis.serviceLevel')} value={percent(m.serviceLevel)} icon="check-circle" accent="success" trend="up" trendValue="3%" />
      </div>

      <div className="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-3">
        <div className="surface-card rounded-2xl border p-5 xl:col-span-2">
          <h3 className="text-base font-semibold text-heading">{t('dashboard.byHourTitle')}</h3>
          <p className="text-sm text-muted">{t('dashboard.byHourSubtitle')}</p>
          <div className="mt-4">
            <ApexChart
              type="area"
              height={300}
              series={[
                { name: t('direction.inbound'), data: hours.map((h) => h.inbound) },
                { name: t('direction.outbound'), data: hours.map((h) => h.outbound) },
              ]}
              options={byHourOptions}
            />
          </div>
        </div>

        <div className="surface-card rounded-2xl border p-5">
          <h3 className="text-base font-semibold text-heading">{t('dashboard.directionTitle')}</h3>
          <div className="mt-4">
            <ApexChart type="donut" height={300} series={[dir.inbound, dir.outbound]} options={dirOptions} />
          </div>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-3">
        <div className="surface-card rounded-2xl border p-5">
          <h3 className="text-base font-semibold text-heading">{t('dashboard.queueTitle')}</h3>
          <div className="mt-4">
            <ApexChart type="donut" height={300} series={queueSeries} options={queueOptions} />
          </div>
        </div>

        <div className="xl:col-span-2">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-base font-semibold text-heading">{t('dashboard.liveQueues')}</h3>
            <Link to="/app/filas" className="text-sm font-medium text-brand-600 hover:text-brand-700">{t('common.viewAll')}</Link>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {qStats.slice(0, 4).map((s) => (
              <QueueCard key={s.queue.id} queue={s.queue} />
            ))}
          </div>
        </div>
      </div>

      <div className="mt-5">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-base font-semibold text-heading">{t('dashboard.liveAgents')}</h3>
          <Link to="/app/agentes" className="text-sm font-medium text-brand-600 hover:text-brand-700">{t('common.viewAll')}</Link>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {liveAgents.map((a) => (
            <AgentCard key={a.id} agent={a} queueName={queueName(queues, a.queueId)} />
          ))}
        </div>
      </div>
    </>
  )
}
