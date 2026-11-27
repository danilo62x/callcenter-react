import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { usePageTitle } from '@/hooks/usePageTitle'
import IconBase from '@/components/ui/IconBase'

const FEATURES = [
  { icon: 'layers', key: 'queues' },
  { icon: 'phone-outgoing', key: 'dialer' },
  { icon: 'headset', key: 'softphone' },
  { icon: 'activity', key: 'metrics' },
  { icon: 'voicemail', key: 'recording' },
  { icon: 'link', key: 'integrations' },
]

const STEPS = ['s1', 's2', 's3']
const FAQ = ['q1', 'q2', 'q3']
const STATS = [
  { value: '4.2M', key: 'calls' },
  { value: '8k+', key: 'agents' },
  { value: '91%', key: 'sla' },
  { value: '99.9%', key: 'uptime' },
]

export default function LandingPage() {
  const { t } = useTranslation()
  usePageTitle()

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 -z-10">
          <div className="absolute -top-40 left-1/2 h-[28rem] w-[28rem] -translate-x-1/2 rounded-full bg-brand-200/40 blur-3xl dark:bg-brand-500/10" />
        </div>
        <div className="mx-auto max-w-7xl px-4 pb-16 pt-16 sm:px-6 lg:px-8 lg:pt-24">
          <div className="mx-auto max-w-3xl text-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-themed bg-card-bg px-3 py-1 text-xs font-medium text-brand-600 surface-card">
              <span className="h-1.5 w-1.5 rounded-full bg-brand-500" />
              {t('landing.hero.badge')}
            </span>
            <h1 className="mt-6 text-4xl font-bold tracking-tight text-heading sm:text-5xl lg:text-6xl">
              {t('landing.hero.title')}
            </h1>
            <p className="mx-auto mt-5 max-w-2xl text-lg text-muted">{t('landing.hero.subtitle')}</p>
            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link
                to="/login"
                className="flex h-12 items-center justify-center gap-2 rounded-lg bg-brand-500 px-6 text-sm font-semibold text-white shadow-theme-md transition hover:bg-brand-600"
              >
                {t('landing.hero.ctaPrimary')}
                <IconBase name="arrow-right" size={18} />
              </Link>
              <Link
                to="/contato"
                className="flex h-12 items-center justify-center rounded-lg border border-themed bg-card-bg px-6 text-sm font-semibold text-body transition hover:bg-gray-50 surface-card dark:hover:bg-gray-800"
              >
                {t('landing.hero.ctaSecondary')}
              </Link>
            </div>
            <p className="mt-4 text-xs text-muted">{t('landing.hero.noCard')}</p>
          </div>

          {/* Stats band */}
          <div className="mt-16 grid grid-cols-2 gap-4 sm:grid-cols-4">
            {STATS.map((s) => (
              <div key={s.key} className="surface-card rounded-2xl border p-5 text-center">
                <p className="text-2xl font-bold text-heading sm:text-3xl">{s.value}</p>
                <p className="mt-1 text-xs text-muted">{t(`landing.stats.${s.key}`)}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-bold text-heading">{t('landing.features.title')}</h2>
          <p className="mt-3 text-muted">{t('landing.features.subtitle')}</p>
        </div>
        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((f) => (
            <div key={f.key} className="surface-card rounded-2xl border p-6 transition hover:shadow-theme-md">
              <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-50 text-brand-500 dark:bg-brand-500/15">
                <IconBase name={f.icon} size={24} />
              </span>
              <h3 className="mt-5 text-lg font-semibold text-heading">{t(`landing.features.items.${f.key}.title`)}</h3>
              <p className="mt-2 text-sm text-muted">{t(`landing.features.items.${f.key}.desc`)}</p>
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="border-y border-themed bg-card-bg surface-card">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-bold text-heading">{t('landing.how.title')}</h2>
            <p className="mt-3 text-muted">{t('landing.how.subtitle')}</p>
          </div>
          <div className="mt-12 grid gap-8 md:grid-cols-3">
            {STEPS.map((s, i) => (
              <div key={s} className="text-center">
                <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-brand-500 text-lg font-bold text-white">
                  {i + 1}
                </span>
                <h3 className="mt-5 text-lg font-semibold text-heading">{t(`landing.how.steps.${s}.title`)}</h3>
                <p className="mt-2 text-sm text-muted">{t(`landing.how.steps.${s}.desc`)}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
        <h2 className="text-center text-3xl font-bold text-heading">{t('landing.faqTitle')}</h2>
        <div className="mt-10 space-y-4">
          {FAQ.map((q) => (
            <div key={q} className="surface-card rounded-2xl border p-6">
              <h3 className="text-base font-semibold text-heading">{t(`landing.faq.${q}`)}</h3>
              <p className="mt-2 text-sm text-muted">{t(`landing.faq.${q.replace('q', 'a')}`)}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
        <div className="overflow-hidden rounded-3xl bg-brand-500 px-6 py-14 text-center">
          <h2 className="text-3xl font-bold text-white">{t('landing.cta.title')}</h2>
          <p className="mx-auto mt-3 max-w-xl text-brand-50">{t('landing.cta.subtitle')}</p>
          <Link
            to="/registro"
            className="mt-8 inline-flex h-12 items-center justify-center rounded-lg bg-white px-6 text-sm font-semibold text-brand-600 transition hover:bg-brand-50"
          >
            {t('landing.cta.button')}
          </Link>
        </div>
      </section>
    </>
  )
}
