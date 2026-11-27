import { useTranslation } from 'react-i18next'
import { usePageTitle } from '@/hooks/usePageTitle'
import IconBase from '@/components/ui/IconBase'

const STATS = [
  { value: '4.2M', key: 'calls' },
  { value: '850+', key: 'clients' },
  { value: '14', key: 'countries' },
  { value: '99.9%', key: 'uptime' },
]
const VALUES = [
  { icon: 'headset', key: 'v1' },
  { icon: 'pie-chart', key: 'v2' },
  { icon: 'shield-check', key: 'v3' },
]

export default function AboutPage() {
  const { t } = useTranslation()
  usePageTitle(t('nav.about'))

  return (
    <div className="mx-auto max-w-5xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-2xl text-center">
        <h1 className="text-3xl font-bold text-heading sm:text-4xl">{t('about.title')}</h1>
        <p className="mt-3 text-muted">{t('about.subtitle')}</p>
      </div>

      <div className="surface-card mt-12 rounded-2xl border p-8">
        <h2 className="text-xl font-semibold text-heading">{t('about.missionTitle')}</h2>
        <p className="mt-3 text-muted">{t('about.mission')}</p>
      </div>

      <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-4">
        {STATS.map((s) => (
          <div key={s.key} className="surface-card rounded-2xl border p-5 text-center">
            <p className="text-2xl font-bold text-heading sm:text-3xl">{s.value}</p>
            <p className="mt-1 text-xs text-muted">{t(`about.stats.${s.key}`)}</p>
          </div>
        ))}
      </div>

      <h2 className="mt-16 text-center text-2xl font-bold text-heading">{t('about.valuesTitle')}</h2>
      <div className="mt-8 grid gap-6 md:grid-cols-3">
        {VALUES.map((v) => (
          <div key={v.key} className="surface-card rounded-2xl border p-6">
            <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-50 text-brand-500 dark:bg-brand-500/15">
              <IconBase name={v.icon} size={24} />
            </span>
            <h3 className="mt-5 text-lg font-semibold text-heading">{t(`about.values.${v.key}.title`)}</h3>
            <p className="mt-2 text-sm text-muted">{t(`about.values.${v.key}.desc`)}</p>
          </div>
        ))}
      </div>
    </div>
  )
}
