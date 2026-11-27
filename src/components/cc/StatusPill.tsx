import { useTranslation } from 'react-i18next'
import type { CallStatus } from '@/data/types'
import Badge from '@/components/ui/Badge'

type Color = 'brand' | 'success' | 'warning' | 'error' | 'gray'

const COLOR: Record<CallStatus, Color> = {
  ringing: 'warning',
  'in-progress': 'brand',
  completed: 'success',
  abandoned: 'error',
  missed: 'gray',
}

export default function StatusPill({ status }: { status: CallStatus }) {
  const { t } = useTranslation()
  return (
    <Badge color={COLOR[status]} dot>
      {t(`callStatus.${status}`)}
    </Badge>
  )
}
