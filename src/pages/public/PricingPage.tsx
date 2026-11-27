import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { usePageTitle } from '@/hooks/usePageTitle'
import IconBase from '@/components/ui/IconBase'

const PLANS = [
  { key: 'starter', price: 29, popular: false },
  { key: 'pro', price: 59, popular: true },
  { key: 'enterprise', price: 99, popular: false },
]
const FEATS = ['f1', 'f2', 'f3', 'f4']

export default function PricingPage() {
  const { t } = useTranslation()
  usePageTitle(t('nav.pricing'))

  return (
    <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-2xl text-center">
        <h1 className="text-3xl font-bold text-heading sm:text-4xl">{t('pricing.title')}</h1>
        <p className="mt-3 text-muted">{t('pricing.subtitle')}</p>
      </div>

      <div className="mt-12 grid gap-6 lg:grid-cols-3">
        {PLANS.map((p) => (
          <div
            key={p.key}
            className={`surface-card relative flex flex-col rounded-2xl border p-7 ${
              p.popular ? 'border-brand-500 shadow-theme-lg ring-1 ring-brand-500' : ''
            }`}
          >
            {p.popular && (
              <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-brand-500 px-3 py-1 text-xs font-semibold text-white">
                {t('pricing.popular')}
              </span>
            )}
            <h3 className="text-lg font-semibold text-heading">{t(`pricing.plans.${p.key}.name`)}</h3>
            <p className="mt-1 text-sm text-muted">{t(`pricing.plans.${p.key}.desc`)}</p>
            <div className="mt-5 flex items-end gap-1">
              <span className="text-4xl font-bold text-heading">${p.price}</span>
              <span className="mb-1 text-sm text-muted">{t('pricing.perAgent')}</span>
            </div>
            <ul className="mt-6 flex-1 space-y-3">
              {FEATS.map((f) => (
                <li key={f} className="flex items-center gap-2 text-sm text-body">
                  <IconBase name="check-circle" size={16} className="text-success-500" />
                  {t(`pricing.plans.${p.key}.${f}`)}
                </li>
              ))}
            </ul>
            <Link
              to="/registro"
              className={`mt-7 flex h-11 items-center justify-center rounded-lg text-sm font-semibold transition ${
                p.popular
                  ? 'bg-brand-500 text-white hover:bg-brand-600'
                  : 'border border-themed text-body hover:bg-gray-50 dark:hover:bg-gray-800'
              }`}
            >
              {t('pricing.cta')}
            </Link>
          </div>
        ))}
      </div>
    </div>
  )
}
