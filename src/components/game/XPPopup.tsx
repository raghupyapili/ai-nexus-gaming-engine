import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useUIStore } from '../../store'

export default function XPPopup() {
  const { pendingXP, clearXP } = useUIStore()
  const [show, setShow] = useState(false)

  useEffect(() => {
    if (pendingXP > 0) {
      setShow(true)
      const t = setTimeout(() => {
        setShow(false)
        clearXP()
      }, 2500)
      return () => clearTimeout(t)
    }
  }, [pendingXP, clearXP])

  return (
    <AnimatePresence>
      {show && pendingXP > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 0, scale: 0.5 }}
          animate={{ opacity: 1, y: -60, scale: 1 }}
          exit={{ opacity: 0, y: -120, scale: 0.8 }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
          className="fixed bottom-8 right-8 z-40 pointer-events-none"
        >
          <div
            className="font-display text-2xl font-bold px-6 py-3 rounded-xl border"
            style={{
              color: '#00ffff',
              borderColor: 'rgba(0,255,255,0.4)',
              background: 'rgba(0,0,0,0.8)',
              boxShadow: '0 0 20px rgba(0,255,255,0.4)',
              textShadow: '0 0 15px rgba(0,255,255,0.8)',
            }}
          >
            +{pendingXP} XP ⚡
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
