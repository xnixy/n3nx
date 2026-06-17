import { useEffect, useState } from 'react'

interface FutureClockProps {
  visible: boolean
}

export function FutureClock({ visible }: FutureClockProps) {
  const [time, setTime] = useState('')

  useEffect(() => {
    if (!visible) return

    const tick = () => {
      const now = new Date()
      const futureYear = 2197
      const offset = futureYear - now.getFullYear()
      const h = String(now.getHours()).padStart(2, '0')
      const m = String(now.getMinutes()).padStart(2, '0')
      const s = String(now.getSeconds()).padStart(2, '0')
      setTime(`${futureYear}.${now.getMonth() + 1}.${now.getDate()} // ${h}:${m}:${s} UTC+${offset}y`)
    }

    tick()
    const interval = setInterval(tick, 1000)
    return () => clearInterval(interval)
  }, [visible])

  if (!visible) return null

  return <div className="future-clock">{time}</div>
}
