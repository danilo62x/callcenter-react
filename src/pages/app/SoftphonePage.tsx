import { useTranslation } from 'react-i18next'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useCcStore } from '@/stores/cc'
import { useUiStore } from '@/stores/ui'
import { CURRENT_AGENT_ID } from '@/data/mock'
import type { AgentStatus, Disposition } from '@/data/types'
import { formatDurationShort } from '@/lib/format'
import PageHeader from '@/components/app/PageHeader'
import Softphone from '@/components/cc/Softphone'
import DispositionForm from '@/components/cc/DispositionForm'
import CallRow from '@/components/cc/CallRow'
import StatusDot from '@/components/cc/StatusDot'
import Avatar from '@/components/ui/Avatar'
import IconBase from '@/components/ui/IconBase'

const STATUS_OPTIONS: AgentStatus[] = ['available', 'paused', 'offline']

export default function SoftphonePage() {
  const { t, i18n } = useTranslation()
  usePageTitle(t('softphone.title'))
  const lang = i18n.language

  const activeCall = useCcStore((s) => s.activeCall)
  const calls = useCcStore((s) => s.calls)
  const queues = useCcStore((s) => s.queues)
  const agents = useCcStore((s) => s.agents)
  const setAgentStatus = useCcStore((s) => s.setAgentStatus)
  const setCallDisposition = useCcStore((s) => s.setCallDisposition)
  const startCall = useCcStore((s) => s.startCall)
  const notify = useUiStore((s) => s.notify)

  const me = agents.find((a) => a.id === CURRENT_AGENT_ID) ?? agents[0]

  // Contact data for the active call (look up any prior calls from same number).
  const contactNumber = activeCall?.number
  const history = contactNumber
    ? calls.filter((c) => c.number === contactNumber && c.id !== activeCall?.id).slice(0, 4)
    : []

  // Next in queue: most recent ringing inbound calls.
  const nextInQueue = calls.filter((c) => c.status === 'ringing' && c.direction === 'inbound').slice(0, 5)

  function handleDisposition(disposition: Disposition, notes: string) {
    if (activeCall) setCallDisposition(activeCall.id, disposition, notes)
    notify(t('softphone.dispositionSaved'), 'success')
  }

  return (
    <>
      <PageHeader title={t('softphone.title')} subtitle={t('softphone.subtitle')} />

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-[380px_1fr]">
        {/* Left: softphone + my status */}
        <div className="space-y-5">
          <Softphone />

          <div className="surface-card rounded-2xl border p-5">
            <div className="flex items-center gap-3">
              <Avatar src={me.avatar} name={me.name} size="md" />
              <div className="flex-1">
                <p className="text-sm font-semibold text-heading">{me.name}</p>
                <p className="flex items-center gap-1.5 text-xs text-muted">
                  <IconBase name="hash" size={12} /> {me.extension}
                </p>
              </div>
              <StatusDot status={me.status} />
            </div>
            <p className="mt-4 mb-2 text-xs font-medium uppercase tracking-wide text-muted">{t('softphone.myStatus')}</p>
            <div className="flex gap-2">
              {STATUS_OPTIONS.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setAgentStatus(me.id, s)}
                  className={`flex-1 rounded-lg border px-2 py-2 text-xs font-medium transition ${
                    me.status === s
                      ? 'border-brand-300 bg-brand-50 text-brand-600 dark:border-brand-500/40 dark:bg-brand-500/15 dark:text-brand-400'
                      : 'border-themed text-body hover:bg-gray-50 dark:hover:bg-white/5'
                  }`}
                >
                  {t(`statuses.${s}`)}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right: contact data, notes/disposition, next in queue */}
        <div className="space-y-5">
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            <div className="surface-card rounded-2xl border p-5">
              <h3 className="text-base font-semibold text-heading">{t('softphone.contactData')}</h3>
              {activeCall ? (
                <div className="mt-4 flex items-center gap-3">
                  <Avatar name={activeCall.contactName || '#'} size="lg" />
                  <div>
                    <p className="text-base font-semibold text-heading">
                      {activeCall.contactName || t('softphone.unknownContact')}
                    </p>
                    <p className="text-sm text-muted">{activeCall.number}</p>
                  </div>
                </div>
              ) : (
                <p className="mt-4 text-sm text-muted">{t('softphone.idle')}</p>
              )}

              <div className="mt-5">
                <p className="mb-2 text-xs font-medium uppercase tracking-wide text-muted">{t('softphone.history')}</p>
                {history.length === 0 ? (
                  <p className="text-sm text-muted">{t('softphone.noHistory')}</p>
                ) : (
                  <div className="-mx-2">
                    {history.map((c) => (
                      <CallRow key={c.id} call={c} lang={lang} compact />
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="surface-card rounded-2xl border p-5">
              <h3 className="mb-4 text-base font-semibold text-heading">{t('disposition.label')}</h3>
              <DispositionForm
                key={activeCall?.id ?? 'idle'}
                initialDisposition={''}
                initialNotes={''}
                onSubmit={handleDisposition}
                disabled={!activeCall}
              />
            </div>
          </div>

          <div className="surface-card rounded-2xl border p-5">
            <h3 className="text-base font-semibold text-heading">{t('softphone.nextInQueue')}</h3>
            {nextInQueue.length === 0 ? (
              <p className="mt-4 text-sm text-muted">{t('softphone.queueEmpty')}</p>
            ) : (
              <ul className="mt-4 divide-y divide-themed">
                {nextInQueue.map((c) => {
                  const q = queues.find((qq) => qq.id === c.queueId)
                  return (
                    <li key={c.id} className="flex items-center gap-3 py-3">
                      <span className="flex h-9 w-9 items-center justify-center rounded-full bg-warning-50 text-warning-600 dark:bg-warning-500/15">
                        <IconBase name="phone-incoming" size={16} />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium text-heading">{c.contactName || c.number}</p>
                        <p className="text-xs text-muted">
                          {q?.name} · {t('softphone.waitingSince')} {formatDurationShort(c.waitTime)}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => startCall(c.number, { contactName: c.contactName, direction: 'inbound', queueId: c.queueId })}
                        className="flex h-9 items-center gap-1.5 rounded-lg bg-success-500 px-3 text-xs font-medium text-white transition hover:bg-success-600"
                      >
                        <IconBase name="phone" size={14} />
                        {t('softphone.answer')}
                      </button>
                    </li>
                  )
                })}
              </ul>
            )}
          </div>
        </div>
      </div>
    </>
  )
}
