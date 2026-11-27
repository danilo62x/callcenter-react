import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useAuthStore } from '@/stores/auth'
import { useCcStore } from '@/stores/cc'
import { useUiStore } from '@/stores/ui'
import PageHeader from '@/components/app/PageHeader'
import Tabs from '@/components/ui/Tabs'
import SwitchToggle from '@/components/ui/SwitchToggle'
import Avatar from '@/components/ui/Avatar'
import IconBase from '@/components/ui/IconBase'

export default function SettingsPage() {
  const { t } = useTranslation()
  usePageTitle(t('settings.title'))
  const user = useAuthStore((s) => s.user)
  const updateProfile = useAuthStore((s) => s.updateProfile)
  const queues = useCcStore((s) => s.queues)
  const notify = useUiStore((s) => s.notifySuccess)

  const [tab, setTab] = useState(0)
  const [name, setName] = useState(user?.name ?? '')
  const [email, setEmail] = useState(user?.email ?? '')
  const [extension, setExtension] = useState(user?.extension ?? '')

  const [autoAnswer, setAutoAnswer] = useState(true)
  const [recording, setRecording] = useState(true)
  const [queueAlerts, setQueueAlerts] = useState(true)
  const [slaAlerts, setSlaAlerts] = useState(true)
  const [campaignAlerts, setCampaignAlerts] = useState(false)
  const [myQueues, setMyQueues] = useState<number[]>(queues.slice(0, 2).map((q) => q.id))

  const field = 'h-11 w-full rounded-lg border border-themed bg-transparent px-3.5 text-sm text-body focus-ring'

  const save = () => notify(t('settings.saved'))

  const profileTab = (
    <div className="max-w-xl space-y-5">
      <div className="flex items-center gap-4">
        <Avatar name={name || '?'} size="xl" />
        <div>
          <p className="text-base font-semibold text-heading">{name}</p>
          <p className="text-sm text-muted">{user?.role}</p>
        </div>
      </div>
      <div>
        <label className="mb-1.5 block text-sm font-medium text-heading">{t('settings.profile.name')}</label>
        <input value={name} onChange={(e) => setName(e.target.value)} className={field} />
      </div>
      <div>
        <label className="mb-1.5 block text-sm font-medium text-heading">{t('settings.profile.email')}</label>
        <input value={email} onChange={(e) => setEmail(e.target.value)} className={field} />
      </div>
      <div>
        <label className="mb-1.5 block text-sm font-medium text-heading">{t('settings.profile.extension')}</label>
        <input value={extension} onChange={(e) => setExtension(e.target.value)} className={field} />
      </div>
      <button
        type="button"
        onClick={() => {
          updateProfile({ name, email, extension })
          save()
        }}
        className="rounded-lg bg-brand-500 px-5 py-2.5 text-sm font-medium text-white hover:bg-brand-600"
      >
        {t('common.save')}
      </button>
    </div>
  )

  const telephonyTab = (
    <div className="max-w-xl space-y-5">
      <div>
        <label className="mb-1.5 block text-sm font-medium text-heading">{t('settings.telephony.sipServer')}</label>
        <input defaultValue="sip.nimbuscall.com" className={field} />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="mb-1.5 block text-sm font-medium text-heading">{t('settings.telephony.extension')}</label>
          <input value={extension} onChange={(e) => setExtension(e.target.value)} className={field} />
        </div>
        <div>
          <label className="mb-1.5 block text-sm font-medium text-heading">{t('settings.telephony.codec')}</label>
          <select defaultValue="opus" className={field}>
            <option value="opus">Opus</option>
            <option value="g711">G.711</option>
            <option value="g729">G.729</option>
          </select>
        </div>
      </div>
      <ToggleRow label={t('settings.telephony.autoAnswer')} desc={t('settings.telephony.autoAnswerDesc')} checked={autoAnswer} onChange={setAutoAnswer} />
      <ToggleRow label={t('settings.telephony.recording')} desc={t('settings.telephony.recordingDesc')} checked={recording} onChange={setRecording} />
      <button type="button" onClick={save} className="rounded-lg bg-brand-500 px-5 py-2.5 text-sm font-medium text-white hover:bg-brand-600">
        {t('common.save')}
      </button>
    </div>
  )

  const queuesTab = (
    <div className="max-w-xl space-y-3">
      <p className="text-sm text-muted">{t('settings.queues.desc')}</p>
      {queues.map((q) => {
        const on = myQueues.includes(q.id)
        return (
          <div key={q.id} className="surface-card flex items-center justify-between rounded-xl border p-4">
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg text-white" style={{ backgroundColor: q.color }}>
                <IconBase name="headset" size={16} />
              </span>
              <div>
                <p className="text-sm font-medium text-heading">{q.name}</p>
                <p className="text-xs text-muted">{q.agents} {t('queues.agents').toLowerCase()}</p>
              </div>
            </div>
            <SwitchToggle
              checked={on}
              onChange={() => setMyQueues((prev) => (on ? prev.filter((id) => id !== q.id) : [...prev, q.id]))}
            />
          </div>
        )
      })}
    </div>
  )

  const notificationsTab = (
    <div className="max-w-xl space-y-5">
      <ToggleRow label={t('settings.notifications.queueAlerts')} desc={t('settings.notifications.queueAlertsDesc')} checked={queueAlerts} onChange={setQueueAlerts} />
      <ToggleRow label={t('settings.notifications.slaAlerts')} desc={t('settings.notifications.slaAlertsDesc')} checked={slaAlerts} onChange={setSlaAlerts} />
      <ToggleRow label={t('settings.notifications.campaignAlerts')} desc={t('settings.notifications.campaignAlertsDesc')} checked={campaignAlerts} onChange={setCampaignAlerts} />
      <button type="button" onClick={save} className="rounded-lg bg-brand-500 px-5 py-2.5 text-sm font-medium text-white hover:bg-brand-600">
        {t('common.save')}
      </button>
    </div>
  )

  return (
    <>
      <PageHeader title={t('settings.title')} subtitle={t('settings.subtitle')} />
      <div className="surface-card rounded-2xl border p-5 md:p-6">
        <Tabs
          value={tab}
          onChange={setTab}
          tabs={[
            { label: t('settings.tabs.profile'), icon: 'user', content: profileTab },
            { label: t('settings.tabs.telephony'), icon: 'headset', content: telephonyTab },
            { label: t('settings.tabs.queues'), icon: 'layers', content: queuesTab },
            { label: t('settings.tabs.notifications'), icon: 'bell', content: notificationsTab },
          ]}
        />
      </div>
    </>
  )
}

function ToggleRow({
  label,
  desc,
  checked,
  onChange,
}: {
  label: string
  desc: string
  checked: boolean
  onChange: (v: boolean) => void
}) {
  return (
    <div className="flex items-center justify-between gap-4">
      <div>
        <p className="text-sm font-medium text-heading">{label}</p>
        <p className="text-xs text-muted">{desc}</p>
      </div>
      <SwitchToggle checked={checked} onChange={onChange} />
    </div>
  )
}
