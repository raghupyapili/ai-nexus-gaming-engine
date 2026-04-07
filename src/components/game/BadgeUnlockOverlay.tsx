import { useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useUIStore } from '../../store'
import { RARITY_META } from '../../lib/constants'

export default function BadgeUnlockOverlay() {
  const { pendingBadges, popBadge } = useUIStore()
  const badge = pendingBadges[0]

  useEffect(() => {
    if (!badge) return
    const t = setTimeout(popBadge, 4000)
    return () => clearTimeout(t)
  }, [badge, popBadge])

  return (
    <AnimatePresence>
      {badge && (
        <motion.div
          key={badge.id}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center"
        >
          <div className="absolute inset-0 bg-black/80 backdrop-blur-md" onClick={popBadge} />
          <motion.div
            initial={{ scale: 0, rotate: -180 }}
            animate={{ scale: 1, rotate: 0 }}
            exit={{ scale: 0 }}
            transition={{ type: 'spring', stiffness: 200, damping: 15 }}
            className="relative flex flex-col items-center gap-6 p-10 rounded-3xl border"
            style={{
              background: `radial-gradient(circle at 50% 30%, ${badge.glowColor}20, #0d1117)`,
              borderColor: `${badge.glowColor}60`,
              boxShadow: `0 0 60px ${badge.glowColor}40, 0 0 120px ${badge.glowColor}20`,
            }}
          >
            {/* Rings */}
            <div className="absolute inset-0 rounded-3xl" style={{
              background: `radial-gradient(circle, transparent 40%, ${badge.glowColor}10 100%)`
            }} />

            <div className="text-sm font-display tracking-widest text-gray-300 uppercase">
              Badge Unlocked!
            </div>

            <motion.div
              animate={{ scale: [1, 1.1, 1] }}
              transition={{ repeat: Infinity, duration: 2 }}
              className="text-8xl"
              style={{ filter: `drop-shadow(0 0 20px ${badge.glowColor})` }}
            >
              {badge.icon}
            </motion.div>

            <div className="text-center">
              <div
                className="text-3xl font-display font-bold mb-2"
                style={{ color: badge.glowColor, textShadow: `0 0 20px ${badge.glowColor}` }}
              >
                {badge.name}
              </div>
              <div className="text-gray-300 text-sm mb-3">{badge.description}</div>
              <div
                className="text-xs font-mono px-3 py-1 rounded-full border inline-block"
                style={{
                  color: RARITY_META[badge.rarity as keyof typeof RARITY_META]?.color,
                  borderColor: `${RARITY_META[badge.rarity as keyof typeof RARITY_META]?.color}50`,
                  background: `${RARITY_META[badge.rarity as keyof typeof RARITY_META]?.color}10`,
                }}
              >
                {badge.rarity.toUpperCase()} • +{badge.xpBonus} XP
              </div>
            </div>

            <button
              onClick={popBadge}
              className="text-xs text-gray-500 font-mono hover:text-gray-300 cursor-pointer"
            >
              Click to continue
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
