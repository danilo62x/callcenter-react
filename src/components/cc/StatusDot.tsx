import type { AgentStatus } from '@/data/types'

interface Props {
  status: AgentStatus
  size?: 'sm' | 'md'
  /** pulse for the live "on-call" state */
  pulse?: boolean
}

const COLOR: Record<AgentStatus, string> = {
  available: 'bg-success-500',
  'on-call': 'bg-brand-500',
  paused: 'bg-warning-500',
  offline: 'bg-gray-400',
}

export default function StatusDot({ status, size = 'md', pulse = true }: Props) {
  const dim = size === 'sm' ? 'h-2 w-2' : 'h-2.5 w-2.5'
  const live = pulse && status === 'on-call'
  return (
    <span className={`relative inline-flex ${dim}`}>
      {live && (
        <span className={`absolute inline-flex h-full w-full animate-ping rounded-full opacity-75 ${COLOR[status]}`} />
      )}
      <span className={`relative inline-flex rounded-full ${dim} ${COLOR[status]}`} />
    </span>
  )
}
