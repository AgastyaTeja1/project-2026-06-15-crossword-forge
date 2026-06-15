import { motion, AnimatePresence } from 'framer-motion'
import type { FC } from 'react'

interface CompletionModalProps {
  isVisible: boolean
  wordCount: number
  onNewPuzzle: () => void
  onShare: () => void
}

const CompletionModal: FC<CompletionModalProps> = ({ isVisible, wordCount, onNewPuzzle, onShare }) => {
  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <motion.div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={onNewPuzzle}
          />
          <motion.div
            className="relative z-10 w-full max-w-sm rounded-2xl border border-white/20 bg-slate-900/90 backdrop-blur-xl p-8 text-center shadow-2xl"
            initial={{ scale: 0.5, opacity: 0, y: 40 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.8, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 300, damping: 25 }}
          >
            {/* Celebration */}
            <motion.div
              className="text-6xl mb-4"
              animate={{ rotate: [0, -10, 10, -10, 10, 0], scale: [1, 1.2, 1] }}
              transition={{ duration: 0.6, delay: 0.2 }}
            >
              🎉
            </motion.div>

            <motion.h2
              className="text-2xl font-bold bg-gradient-to-r from-violet-300 to-purple-400 bg-clip-text text-transparent mb-2"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
            >
              Puzzle Complete!
            </motion.h2>

            <motion.p
              className="text-white/50 text-sm mb-6"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.4 }}
            >
              You solved all {wordCount} words!
            </motion.p>

            {/* Stars */}
            <motion.div
              className="flex justify-center gap-2 mb-6"
              initial={{ opacity: 0, scale: 0.5 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.5, type: 'spring' }}
            >
              {[0, 1, 2].map((i) => (
                <motion.span
                  key={i}
                  className="text-2xl"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.5 + i * 0.1 }}
                >
                  ⭐
                </motion.span>
              ))}
            </motion.div>

            <div className="space-y-2">
              <motion.button
                onClick={onShare}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.97 }}
                className="w-full py-2.5 rounded-xl text-sm font-semibold text-white
                  border border-violet-500/50 bg-violet-500/20
                  hover:bg-violet-500/30 transition-all"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6 }}
              >
                Share This Puzzle
              </motion.button>
              <motion.button
                onClick={onNewPuzzle}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.97 }}
                className="w-full py-2.5 rounded-xl text-sm font-semibold text-white
                  bg-gradient-to-r from-violet-600 to-purple-600
                  shadow-lg shadow-violet-500/30 hover:from-violet-500 hover:to-purple-500
                  transition-all"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.65 }}
              >
                Play Another
              </motion.button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

export default CompletionModal
