import { useTranslation } from 'react-i18next'
import type { CallDirection } from '@/data/types'
import IconBase from '@/components/ui/IconBase'

interface Props {
  direction: CallDirection
  withLabel?: boolean
  size?: number
}

export default function DirectionIcon({ direction, withLabel = false, size = 16 }: Props) {
  const { t } = useTranslation()
  const inbound = direction === 'inbound'
  return (
    <span className={`inline-flex items-center gap-1.5 ${inbound ? 'text-success-600 dark:text-success-500' : 'text-brand-600 dark:text-brand-400'}`}>
      <IconBase name={inbound ? 'phone-incoming' : 'phone-outgoing'} size={size} />
      {withLabel && <span className="text-sm">{t(`direction.${direction}`)}</span>}
    </span>
  )
}
