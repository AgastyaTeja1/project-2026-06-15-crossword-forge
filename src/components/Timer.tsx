import { useState, useEffect, useRef } from 'react'
import type { FC } from 'react'

interface TimerProps {
  isRunning: boolean
  reset: number
}

const Timer: FC<TimerProps> = ({ isRunning, reset }) => {
  const [elapsed, setElapsed] = useState(0)
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)

  useEffect(() => {
    setElapsed(0)
  }, [reset])

  useEffect(() => {
    if (intervalRef.current) clearInterval(intervalRef.current)
    if (isRunning) {
      intervalRef.current = setInterval(() => {
        setElapsed((e) => e + 1)
      }, 1000)
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current)
    }
  }, [isRunning])

  const minutes = Math.floor(elapsed / 60)
  const seconds = elapsed % 60
  const display = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`

  return (
    <div className="flex items-center gap-1.5 text-white/60">
      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
      <span className="font-mono text-sm font-medium tabular-nums">{display}</span>
    </div>
  )
}

export default Timer
