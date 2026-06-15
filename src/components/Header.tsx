import { motion } from 'framer-motion'
import type { FC } from 'react'

interface HeaderProps {
  onShare: () => void
  onInfo: () => void
  shareAvailable: boolean
}

const Header: FC<HeaderProps> = ({ onShare, shareAvailable }) => {
  return (
    <header className="w-full flex items-center justify-between px-4 py-3 backdrop-blur-md bg-white/5 border-b border-white/10">
      <motion.div
        className="flex items-center gap-2"
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center text-white font-bold text-sm shadow-lg shadow-violet-500/30">
          ✦
        </div>
        <div>
          <h1 className="text-lg font-bold bg-gradient-to-r from-violet-300 to-purple-400 bg-clip-text text-transparent leading-none">
            Crossword Forge
          </h1>
          <p className="text-xs text-white/40 leading-none mt-0.5">Build · Play · Share</p>
        </div>
      </motion.div>

      <motion.div
        className="flex items-center gap-2"
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.5 }}
      >
        {shareAvailable && (
          <button
            onClick={onShare}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-violet-500/20 border border-violet-500/30 text-violet-300 text-sm font-medium hover:bg-violet-500/30 active:scale-95 transition-all"
          >
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
            </svg>
            Share
          </button>
        )}
      </motion.div>
    </header>
  )
}

export default Header
