import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useState } from 'react'

const LINES = [
  'status: arrived from t+171',
  'mode: observe',
  'signal origin: unresolved',
  'nenx.net → forwarded',
  'you were expected',
]

interface StatusLineProps {
  visible: boolean
}

export function StatusLine({ visible }: StatusLineProps) {
  const [index, setIndex] = useState(0)

  useEffect(() => {
    if (!visible) return
    const interval = setInterval(() => {
      setIndex((i) => (i + 1) % LINES.length)
    }, 4000)
    return () => clearInterval(interval)
  }, [visible])

  if (!visible) return null

  return (
    <div className="status-line">
      <AnimatePresence mode="wait">
        <motion.span
          key={index}
          initial={{ opacity: 0, y: 8, filter: 'blur(4px)' }}
          animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
          exit={{ opacity: 0, y: -8, filter: 'blur(4px)' }}
          transition={{ duration: 0.5 }}
        >
          {LINES[index]}
        </motion.span>
      </AnimatePresence>
    </div>
  )
}
