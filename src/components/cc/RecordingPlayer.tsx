import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { formatDuration } from '@/lib/format'
import IconBase from '@/components/ui/IconBase'

interface Props {
  /** total recording length in seconds (mock) */
  duration: number
}

// Deterministic faux waveform bars.
const BARS = Array.from({ length: 48 }, (_, i) => 25 + Math.round(Math.abs(Math.sin(i * 1.7) * 70)))

/** Non-functional mock recording player: waveform + play/seek bar. */
export default function RecordingPlayer({ duration }: Props) {
  const { t } = useTranslation()
  const [playing, setPlaying] = useState(false)
  const [pos, setPos] = useState(0)
  const ref = useRef<number | null>(null)

  useEffect(() => {
    if (!playing) return
    ref.current = window.setInterval(() => {
      setPos((p) => {
        if (p >= duration) {
          setPlaying(false)
          return duration
        }
        return p + 1
      })
    }, 250)
    return () => {
      if (ref.current) clearInterval(ref.current)
    }
  }, [playing, duration])

  const progress = duration ? (pos / duration) * 100 : 0

  return (
    <div className="surface-card rounded-xl border p-4">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => {
            if (pos >= duration) setPos(0)
            setPlaying((s) => !s)
          }}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-500 text-white transition hover:bg-brand-600"
          aria-label={t('calls.playRecording')}
        >
          <IconBase name={playing ? 'pause' : 'play'} size={18} />
        </button>

        <div
          className="relative flex h-10 flex-1 items-center gap-[2px] overflow-hidden"
          role="slider"
          aria-valuenow={Math.round(progress)}
          onClick={(e) => {
            const rect = e.currentTarget.getBoundingClientRect()
            const ratio = (e.clientX - rect.left) / rect.width
            setPos(Math.round(ratio * duration))
          }}
        >
          {BARS.map((h, i) => {
            const active = (i / BARS.length) * 100 <= progress
            return (
              <span
                key={i}
                className={`w-full rounded-full ${active ? 'bg-brand-500' : 'bg-gray-200 dark:bg-gray-700'}`}
                style={{ height: `${h}%` }}
              />
            )
          })}
        </div>

        <span className="shrink-0 font-mono text-xs text-muted">
          {formatDuration(pos)} / {formatDuration(duration)}
        </span>
      </div>
    </div>
  )
}
