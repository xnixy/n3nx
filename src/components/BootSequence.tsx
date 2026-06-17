import { motion, AnimatePresence } from 'framer-motion'
import { useEffect, useState } from 'react'

interface BootSequenceProps {
  onComplete: () => void
  reducedMotion: boolean
}

const LINES = [
  'initializing temporal uplink...',
  'syncing chronometer...',
  'decrypting future signal...',
  'carrier lock: N3NX',
  'materializing...',
]

export function BootSequence({ onComplete, reducedMotion }: BootSequenceProps) {
  const [lineIndex, setLineIndex] = useState(0)
  const [year, setYear] = useState(2026)
  const [progress, setProgress] = useState(0)
  const [glitch, setGlitch] = useState(false)
  const [visible, setVisible] = useState(true)

  useEffect(() => {
    if (reducedMotion) {
      onComplete()
      return
    }

    const yearInterval = setInterval(() => {
      setYear((y) => {
        if (y >= 2197) return 2197
        return y + Math.floor(Math.random() * 40 + 8)
      })
    }, 60)

    const lineInterval = setInterval(() => {
      setLineIndex((i) => Math.min(i + 1, LINES.length - 1))
    }, 480)

    const progressInterval = setInterval(() => {
      setProgress((p) => {
        if (p >= 100) return 100
        const jump = Math.random() > 0.7 ? Math.random() * 25 : Math.random() * 8
        return Math.min(p + jump, 100)
      })
    }, 80)

    const glitchTimeout = setTimeout(() => setGlitch(true), 1800)
    const glitchOff = setTimeout(() => setGlitch(false), 2100)

    const completeTimeout = setTimeout(() => {
      setVisible(false)
      setTimeout(onComplete, 600)
    }, 3200)

    return () => {
      clearInterval(yearInterval)
      clearInterval(lineInterval)
      clearInterval(progressInterval)
      clearTimeout(glitchTimeout)
      clearTimeout(glitchOff)
      clearTimeout(completeTimeout)
    }
  }, [onComplete, reducedMotion])

  if (reducedMotion) return null

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, filter: 'blur(8px)' }}
          transition={{ duration: 0.5 }}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 50,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: 'var(--void)',
          }}
        >
          <div
            style={{
              width: 'min(420px, 88vw)',
              fontFamily: 'var(--mono)',
              fontSize: '13px',
              letterSpacing: '0.06em',
            }}
          >
            <div
              style={{
                color: 'var(--text-dim)',
                marginBottom: '24px',
                fontSize: '11px',
              }}
            >
              TEMPORAL_UPLINK // {year}
            </div>

            <div
              className={glitch ? 'boot-glitch' : ''}
              style={{ minHeight: '22px', marginBottom: '8px', color: 'var(--accent)' }}
            >
              &gt; {LINES[lineIndex]}
              <span className="boot-cursor">_</span>
            </div>

            <div
              style={{
                marginTop: '28px',
                height: '2px',
                background: 'rgba(0, 240, 255, 0.1)',
                position: 'relative',
                overflow: 'hidden',
              }}
            >
              <motion.div
                animate={{ width: `${progress}%` }}
                transition={{ duration: 0.1 }}
                style={{
                  height: '100%',
                  background: 'linear-gradient(90deg, transparent, var(--accent), transparent)',
                  boxShadow: '0 0 12px var(--accent-glow)',
                }}
              />
            </div>

            <div
              style={{
                marginTop: '8px',
                fontSize: '10px',
                color: 'var(--text-dim)',
                textAlign: 'right',
              }}
            >
              {Math.floor(progress)}% // t+{(year - 2026).toFixed(0)}y
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
