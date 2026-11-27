import { useTranslation } from 'react-i18next'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useCcStore } from '@/stores/cc'
import { agentStats } from '@/data/query'
import { percent } from '@/lib/format'
import PageHeader from '@/components/app/PageHeader'
import StatsCard from '@/components/ui/StatsCard'
import QueueCard from '@/components/cc/QueueCard'

export default function QueuesPage() {
  const { t } = useTranslation()
  usePageTitle(t('queues.title'))
  const queues = useCcStore((s) => s.queues)
  const agents = useCcStore((s) => s.agents)

  const totalWaiting = queues.reduce((s, q) => s + q.waiting, 0)
  const avgSla = queues.length ? Math.round(queues.reduce((s, q) => s + q.serviceLevel, 0) / queues.length) : 0
  const stats = agentStats(agents)

  return (
    <>
      <PageHeader title={t('queues.title')} subtitle={t('queues.subtitle')} />

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <StatsCard title={t('queues.waiting')} value={totalWaiting} icon="clock" accent="warning" />
        <StatsCard title={t('queues.serviceLevel')} value={percent(avgSla)} icon="check-circle" accent="success" />
        <StatsCard title={t('statuses.available')} value={stats.available} icon="users" accent="brand" />
        <StatsCard title={t('statuses.on-call')} value={stats.onCall} icon="phone" accent="info" />
      </div>

      <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {queues.map((q) => (
          <QueueCard key={q.id} queue={q} />
        ))}
      </div>
    </>
  )
}
