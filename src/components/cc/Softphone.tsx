import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useCcStore } from '@/stores/cc'
import { useUiStore } from '@/stores/ui'
import IconBase from '@/components/ui/IconBase'
import CallTimer from './CallTimer'

const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '*', '0', '#']

/**
 * Fake softphone: a dial pad plus active-call controls (mute / hold / transfer
 * / end). All call state lives in the `cc` store; nothing actually places a SIP
 * call — the controls toggle store flags and the timer ticks live.
 */
export default function Softphone() {
  const { t } = useTranslation()
  const [dialed, setDialed] = useState('')

  const activeCall = useCcStore((s) => s.activeCall)
  const startCall = useCcStore((s) => s.startCall)
  const toggleMute = useCcStore((s) => s.toggleMute)
  const toggleHold = useCcStore((s) => s.toggleHold)
  const endCall = useCcStore((s) => s.endCall)
  const clearActiveCall = useCcStore((s) => s.clearActiveCall)
  const notify = useUiStore((s) => s.notify)

  const onCall = activeCall?.status === 'active'

  function press(k: string) {
    setDialed((d) => (d + k).slice(0, 20))
  }
  function backspace() {
    setDialed((d) => d.slice(0, -1))
  }
  function placeCall() {
    if (!dialed) return
    startCall(dialed, { direction: 'outbound' })
    notify(t('softphone.callStarted'), 'success')
  }

  // --- Active call view ---
  if (activeCall && activeCall.status !== 'ended') {
    return (
      <div className="surface-card rounded-2xl border p-6 text-center">
        <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-brand-50 text-brand-500 dark:bg-brand-500/15">
          <IconBase name="phone-call" size={28} />
        </span>
        <p className="mt-4 text-lg font-semibold text-heading">
          {activeCall.contactName || activeCall.number}
        </p>
        <p className="text-sm text-muted">{activeCall.contactName ? activeCall.number : ''}</p>

        <div className="mt-3 flex items-center justify-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-3 py-1 text-sm font-medium text-brand-600 dark:bg-brand-500/15 dark:text-brand-400">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-brand-500" />
            {activeCall.onHold ? t('softphone.onHold') : t('softphone.onCall')}
          </span>
          <CallTimer since={activeCall.connectedAt} paused={activeCall.onHold} className="font-mono text-sm text-heading" />
        </div>

        <div className="mt-6 grid grid-cols-3 gap-3">
          <ControlButton
            icon={activeCall.muted ? 'mic-off' : 'mic'}
            label={activeCall.muted ? t('softphone.unmute') : t('softphone.mute')}
            active={activeCall.muted}
            onClick={toggleMute}
          />
          <ControlButton
            icon="pause"
            label={activeCall.onHold ? t('softphone.resume') : t('softphone.hold')}
            active={activeCall.onHold}
            onClick={toggleHold}
          />
          <ControlButton
            icon="transfer"
            label={t('softphone.transfer')}
            onClick={() => notify(t('softphone.transfer'), 'info')}
          />
        </div>

        <button
          type="button"
          onClick={() => {
            endCall()
            notify(t('softphone.ended'), 'warning')
          }}
          className="mt-4 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-error-500 text-sm font-semibold text-white transition hover:bg-error-600"
        >
          <IconBase name="phone-off" size={18} />
          {t('softphone.end')}
        </button>
      </div>
    )
  }

  // --- Ended view (brief wrap-up prompt) ---
  if (activeCall?.status === 'ended') {
    return (
      <div className="surface-card rounded-2xl border p-6 text-center">
        <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-gray-100 text-gray-500 dark:bg-gray-800">
          <IconBase name="phone-off" size={28} />
        </span>
        <p className="mt-4 text-lg font-semibold text-heading">{t('softphone.ended')}</p>
        <p className="text-sm text-muted">{activeCall.contactName || activeCall.number}</p>
        <button
          type="button"
          onClick={() => {
            clearActiveCall()
            setDialed('')
          }}
          className="mt-5 flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-brand-500 text-sm font-semibold text-white transition hover:bg-brand-600"
        >
          <IconBase name="dialpad" size={18} />
          {t('softphone.dialPlaceholder')}
        </button>
      </div>
    )
  }

  // --- Idle dial pad ---
  return (
    <div className="surface-card rounded-2xl border p-6">
      <div className="flex items-center rounded-xl border border-themed bg-gray-50 px-4 py-3 dark:bg-gray-900">
        <input
          value={dialed}
          onChange={(e) => setDialed(e.target.value.replace(/[^0-9*#+]/g, '').slice(0, 20))}
          placeholder={t('softphone.dialPlaceholder')}
          className="w-full bg-transparent text-center text-2xl font-semibold tracking-widest text-heading outline-none placeholder:text-base placeholder:font-normal placeholder:tracking-normal placeholder:text-muted"
          onKeyDown={(e) => e.key === 'Enter' && placeCall()}
        />
        {dialed && (
          <button type="button" onClick={backspace} className="ml-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200" aria-label="backspace">
            <IconBase name="backspace" size={20} />
          </button>
        )}
      </div>

      <div className="mt-5 grid grid-cols-3 gap-3">
        {KEYS.map((k) => (
          <button
            key={k}
            type="button"
            onClick={() => press(k)}
            className="flex h-14 items-center justify-center rounded-xl border border-themed text-xl font-semibold text-heading transition hover:bg-brand-50 hover:text-brand-600 dark:hover:bg-brand-500/10"
          >
            {k}
          </button>
        ))}
      </div>

      <button
        type="button"
        onClick={placeCall}
        disabled={!dialed}
        className="mt-5 flex h-13 w-full items-center justify-center gap-2 rounded-xl bg-success-500 py-3 text-sm font-semibold text-white transition hover:bg-success-600 disabled:cursor-not-allowed disabled:opacity-40"
      >
        <IconBase name="phone" size={18} />
        {t('softphone.call')}
      </button>
    </div>
  )
}

function ControlButton({
  icon,
  label,
  active,
  onClick,
}: {
  icon: string
  label: string
  active?: boolean
  onClick: () => void
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex flex-col items-center gap-1.5 rounded-xl border px-2 py-3 text-xs font-medium transition ${
        active
          ? 'border-brand-300 bg-brand-50 text-brand-600 dark:border-brand-500/40 dark:bg-brand-500/15 dark:text-brand-400'
          : 'border-themed text-body hover:bg-gray-50 dark:hover:bg-white/5'
      }`}
    >
      <IconBase name={icon} size={20} />
      {label}
    </button>
  )
}
