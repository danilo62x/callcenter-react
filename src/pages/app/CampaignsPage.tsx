import { useState } from 'react'
import { Formik, Form } from 'formik'
import * as Yup from 'yup'
import { useTranslation } from 'react-i18next'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useCcStore } from '@/stores/cc'
import { useUiStore } from '@/stores/ui'
import type { Campaign, CampaignStatus, ContactOutcome } from '@/data/types'
import { campaignProgress, queueName } from '@/data/query'
import { formatDate, formatNumber, percent } from '@/lib/format'
import PageHeader from '@/components/app/PageHeader'
import ModalBase from '@/components/ui/ModalBase'
import Badge from '@/components/ui/Badge'
import IconBase from '@/components/ui/IconBase'
import { TextField, SelectField } from '@/components/ui/FormikField'

const STATUS_COLOR: Record<CampaignStatus, 'brand' | 'success' | 'warning' | 'gray'> = {
  running: 'success',
  paused: 'warning',
  scheduled: 'brand',
  completed: 'gray',
}

const OUTCOME_COLOR: Record<ContactOutcome, 'brand' | 'success' | 'warning' | 'error' | 'gray'> = {
  pending: 'gray',
  contacted: 'brand',
  converted: 'success',
  failed: 'error',
}

export default function CampaignsPage() {
  const { t, i18n } = useTranslation()
  usePageTitle(t('campaigns.title'))
  const lang = i18n.language

  const campaigns = useCcStore((s) => s.campaigns)
  const queues = useCcStore((s) => s.queues)
  const contacts = useCcStore((s) => s.contacts)
  const startCampaign = useCcStore((s) => s.startCampaign)
  const pauseCampaign = useCcStore((s) => s.pauseCampaign)
  const addCampaign = useCcStore((s) => s.addCampaign)
  const notify = useUiStore((s) => s.notify)

  const [createOpen, setCreateOpen] = useState(false)
  const [selected, setSelected] = useState<Campaign | null>(null)

  const schema = Yup.object({
    name: Yup.string().required(t('campaigns.form.errors.name')),
    total: Yup.number().min(1, t('campaigns.form.errors.total')).required(t('campaigns.form.errors.total')),
    callerId: Yup.string().required(t('campaigns.form.errors.callerId')),
    queueId: Yup.number().required(),
    startDate: Yup.string().required(),
  })

  const selectedContacts = selected ? contacts.filter((c) => c.campaignId === selected.id) : []

  return (
    <>
      <PageHeader
        title={t('campaigns.title')}
        subtitle={t('campaigns.subtitle')}
        action={
          <button
            type="button"
            onClick={() => setCreateOpen(true)}
            className="flex h-10 items-center gap-2 rounded-lg bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600"
          >
            <IconBase name="plus" size={16} />
            {t('campaigns.newCampaign')}
          </button>
        }
      />

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {campaigns.map((c) => {
          const { progress, conversion } = campaignProgress(c)
          return (
            <div key={c.id} className="surface-card rounded-2xl border p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="text-base font-semibold text-heading">{c.name}</h3>
                  <p className="mt-0.5 text-xs text-muted">
                    {queueName(queues, c.queueId)} · {c.callerId} · {formatDate(c.startDate, lang)}
                  </p>
                </div>
                <Badge color={STATUS_COLOR[c.status]} dot>{t(`campaignStatus.${c.status}`)}</Badge>
              </div>

              <div className="mt-5">
                <div className="mb-1.5 flex items-center justify-between text-xs">
                  <span className="text-muted">{t('campaigns.progress')}</span>
                  <span className="font-medium text-heading">
                    {formatNumber(c.dialed, lang)} / {formatNumber(c.total, lang)} ({percent(progress)})
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-gray-100 dark:bg-gray-800">
                  <div className="h-full rounded-full bg-brand-500" style={{ width: `${progress}%` }} />
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-themed pt-4">
                <div>
                  <p className="text-xs text-muted">{t('campaigns.conversion')}</p>
                  <p className="text-lg font-bold text-success-600 dark:text-success-500">{percent(conversion)}</p>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setSelected(c)}
                    className="rounded-lg border border-themed px-3 py-2 text-xs font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800"
                  >
                    {t('common.details')}
                  </button>
                  {c.status === 'running' ? (
                    <button
                      type="button"
                      onClick={() => {
                        pauseCampaign(c.id)
                        notify(t('campaigns.paused'), 'warning')
                      }}
                      className="flex items-center gap-1.5 rounded-lg border border-themed px-3 py-2 text-xs font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800"
                    >
                      <IconBase name="pause" size={14} /> {t('campaigns.pause')}
                    </button>
                  ) : c.status !== 'completed' ? (
                    <button
                      type="button"
                      onClick={() => {
                        startCampaign(c.id)
                        notify(t('campaigns.started'), 'success')
                      }}
                      className="flex items-center gap-1.5 rounded-lg bg-success-500 px-3 py-2 text-xs font-medium text-white transition hover:bg-success-600"
                    >
                      <IconBase name="play" size={14} /> {t('campaigns.start')}
                    </button>
                  ) : null}
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {/* Create campaign modal */}
      <ModalBase open={createOpen} onClose={() => setCreateOpen(false)} title={t('campaigns.newCampaign')} size="md">
        <Formik
          initialValues={{ name: '', total: 500, callerId: '+55 11 4000-0000', queueId: queues[0]?.id ?? 1, startDate: new Date().toISOString().slice(0, 10) }}
          validationSchema={schema}
          onSubmit={(values, { setSubmitting }) => {
            addCampaign({
              name: values.name,
              status: 'scheduled',
              total: Number(values.total),
              queueId: Number(values.queueId),
              startDate: values.startDate,
              callerId: values.callerId,
            })
            notify(t('campaigns.created'), 'success')
            setSubmitting(false)
            setCreateOpen(false)
          }}
        >
          {() => (
            <Form className="space-y-4">
              <TextField name="name" label={t('campaigns.form.name')} placeholder="Black Friday 2026" />
              <div className="grid grid-cols-2 gap-4">
                <TextField name="total" type="number" label={t('campaigns.form.total')} />
                <TextField name="callerId" label={t('campaigns.form.callerId')} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <SelectField name="queueId" label={t('campaigns.form.queue')}>
                  {queues.map((q) => (
                    <option key={q.id} value={q.id}>{q.name}</option>
                  ))}
                </SelectField>
                <TextField name="startDate" type="date" label={t('campaigns.form.startDate')} />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setCreateOpen(false)} className="rounded-lg border border-themed px-4 py-2 text-sm text-body hover:bg-gray-50 dark:hover:bg-gray-800">
                  {t('common.cancel')}
                </button>
                <button type="submit" className="rounded-lg bg-brand-500 px-4 py-2 text-sm font-medium text-white hover:bg-brand-600">
                  {t('common.create')}
                </button>
              </div>
            </Form>
          )}
        </Formik>
      </ModalBase>

      {/* Campaign contacts modal */}
      <ModalBase open={!!selected} onClose={() => setSelected(null)} title={selected?.name} subtitle={t('campaigns.contactsTitle')} size="lg">
        {selected && (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-themed text-muted">
                  <th className="pb-2 pr-4 font-medium">{t('calls.columns.contact')}</th>
                  <th className="pb-2 pr-4 font-medium">{t('softphone.dialPlaceholder')}</th>
                  <th className="pb-2 pr-4 font-medium">{t('calls.columns.status')}</th>
                  <th className="pb-2 text-right font-medium">{t('campaigns.dialed')}</th>
                </tr>
              </thead>
              <tbody>
                {selectedContacts.map((c) => (
                  <tr key={c.id} className="border-b border-themed last:border-0">
                    <td className="py-2.5 pr-4 font-medium text-heading">{c.name}</td>
                    <td className="py-2.5 pr-4 text-muted">{c.number}</td>
                    <td className="py-2.5 pr-4"><Badge color={OUTCOME_COLOR[c.outcome]} dot>{t(`outcome.${c.outcome}`)}</Badge></td>
                    <td className="py-2.5 text-right text-muted">{c.attempts}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </ModalBase>
    </>
  )
}
