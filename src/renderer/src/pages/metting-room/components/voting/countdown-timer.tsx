import { useEffect, useMemo, useState } from "react"

interface CountdownTimerProps {
  startDate: Date | string
  durationMinutes: number
  onExpire?: () => void
}

function formatTime(ms: number) {
  if (ms <= 0) return "00:00"

  const totalSeconds = Math.floor(ms / 1000)
  const minutes = Math.floor(totalSeconds / 60)
  const seconds = totalSeconds % 60

  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`
}

// parse UTC date từ backend
function parseUTC(date: string | Date) {
  if (date instanceof Date) return date

  let fixed = date

  // cắt microseconds -> milliseconds
  fixed = fixed.replace(/\.(\d{3})\d+/, ".$1")

  // nếu chưa có timezone thì thêm Z (UTC)
  if (!fixed.endsWith("Z")) {
    fixed += "Z"
  }

  return new Date(fixed)
}

export default function CountdownTimer({
  startDate,
  durationMinutes,
  onExpire,
}: CountdownTimerProps) {

  const endTime = useMemo(() => {
    const start = parseUTC(startDate).getTime()
    return start + durationMinutes * 60 * 1000
  }, [startDate, durationMinutes])

  const [remaining, setRemaining] = useState(() =>
    Math.max(endTime - Date.now(), 0)
  )

  useEffect(() => {
    const interval = setInterval(() => {
      const timeLeft = Math.max(endTime - Date.now(), 0)
      setRemaining(timeLeft)

      if (timeLeft === 0) {
        clearInterval(interval)
        onExpire?.()
      }
    }, 1000)

    return () => clearInterval(interval)
  }, [endTime, onExpire])

  return <span>{formatTime(remaining)}</span>
}