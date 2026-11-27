import { useEffect, useState } from 'react'
import { formatDuration } from '@/lib/format'

interface Props {
  /** unix ms the call connected */
  since: number
  /** pause the ticking (e.g. on hold) */
  paused?: boolean
  className?: string
}

/** Live, ticking call duration display. */
export default function CallTimer({ since, paused = false, className }: Props) {
  const [now, setNow] = useState(Date.now())

  useEffect(() => {
    if (paused) return
    const id = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(id)
  }, [paused])

  const seconds = Math.max(0, Math.round((now - since) / 1000))
  return <span className={className}>{formatDuration(seconds)}</span>
}
