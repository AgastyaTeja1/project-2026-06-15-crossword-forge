import { motion } from 'framer-motion'
import type { FC } from 'react'
import type { Category, Difficulty } from '../types'
import { DIFFICULTY_CONFIG } from '../types'
import { WORD_PACKS } from '../lib/word-database'

interface GameControlsProps {
  category: Category
  difficulty: Difficulty
  onCategoryChange: (c: Category) => void
  onDifficultyChange: (d: Difficulty) => void
  onNewPuzzle: () => void
  onCheck: (scope: 'word' | 'puzzle') => void
  onReveal: (scope: 'letter' | 'word' | 'puzzle') => void
  onCustomWords: () => void
  hasPuzzle: boolean
  isComplete: boolean
}

const GameControls: FC<GameControlsProps> = ({
  category,
  difficulty,
  onCategoryChange,
  onDifficultyChange,
  onNewPuzzle,
  onCheck,
  onReveal,
  onCustomWords,
  hasPuzzle,
  isComplete,
}) => {
  const packs = WORD_PACKS
  const diffs = DIFFICULTY_CONFIG

  return (
    <div className="space-y-4">
      {/* Category Selector */}
      <div>
        <p className="text-xs text-white/40 uppercase tracking-widest mb-2">Topic</p>
        <div className="grid grid-cols-3 gap-1.5">
          {packs.map((pack) => (
            <button
              key={pack.category}
              onClick={() => onCategoryChange(pack.category as Category)}
              className={`px-2 py-2 rounded-lg text-xs font-medium transition-all duration-150 flex flex-col items-center gap-0.5
                ${
                  category === pack.category
                    ? 'bg-violet-500/30 border border-violet-500/50 text-violet-200'
                    : 'bg-white/5 border border-white/10 text-white/50 hover:bg-white/10 hover:text-white/70'
                }
              `}
            >
              <span className="text-base">{pack.emoji}</span>
              <span>{pack.name}</span>
            </button>
          ))}
          <button
            onClick={onCustomWords}
            className={`px-2 py-2 rounded-lg text-xs font-medium transition-all duration-150 flex flex-col items-center gap-0.5
              ${
                category === 'custom'
                  ? 'bg-violet-500/30 border border-violet-500/50 text-violet-200'
                  : 'bg-white/5 border border-white/10 text-white/50 hover:bg-white/10 hover:text-white/70'
              }
            `}
          >
            <span className="text-base">✏️</span>
            <span>Custom</span>
          </button>
        </div>
      </div>

      {/* Difficulty */}
      <div>
        <p className="text-xs text-white/40 uppercase tracking-widest mb-2">Difficulty</p>
        <div className="flex gap-1.5">
          {(Object.entries(diffs) as [Difficulty, typeof diffs.easy][]).map(([key, cfg]) => (
            <button
              key={key}
              onClick={() => onDifficultyChange(key)}
              className={`flex-1 py-1.5 rounded-lg text-xs font-medium transition-all duration-150
                ${
                  difficulty === key
                    ? 'bg-violet-500/30 border border-violet-500/50 text-violet-200'
                    : 'bg-white/5 border border-white/10 text-white/50 hover:bg-white/10'
                }
              `}
            >
              {cfg.label}
            </button>
          ))}
        </div>
      </div>

      {/* New Puzzle Button */}
      <motion.button
        onClick={onNewPuzzle}
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.97 }}
        className="w-full py-2.5 rounded-xl font-semibold text-sm text-white
          bg-gradient-to-r from-violet-600 to-purple-600
          shadow-lg shadow-violet-500/30
          hover:from-violet-500 hover:to-purple-500
          transition-all duration-150"
      >
        {hasPuzzle ? '↺ New Puzzle' : '▶ Start Puzzle'}
      </motion.button>

      {/* Actions */}
      {hasPuzzle && !isComplete && (
        <div className="space-y-1.5">
          <p className="text-xs text-white/40 uppercase tracking-widest">Actions</p>
          <div className="grid grid-cols-2 gap-1.5">
            <button
              onClick={() => onCheck('word')}
              className="py-1.5 rounded-lg text-xs font-medium bg-white/5 border border-white/10 text-white/60 hover:bg-white/10 hover:text-white/80 transition-all"
            >
              Check Word
            </button>
            <button
              onClick={() => onCheck('puzzle')}
              className="py-1.5 rounded-lg text-xs font-medium bg-white/5 border border-white/10 text-white/60 hover:bg-white/10 hover:text-white/80 transition-all"
            >
              Check All
            </button>
            <button
              onClick={() => onReveal('letter')}
              className="py-1.5 rounded-lg text-xs font-medium bg-amber-500/10 border border-amber-500/20 text-amber-400/70 hover:bg-amber-500/20 hover:text-amber-300 transition-all"
            >
              Reveal Letter
            </button>
            <button
              onClick={() => onReveal('word')}
              className="py-1.5 rounded-lg text-xs font-medium bg-amber-500/10 border border-amber-500/20 text-amber-400/70 hover:bg-amber-500/20 hover:text-amber-300 transition-all"
            >
              Reveal Word
            </button>
            <button
              onClick={() => onReveal('puzzle')}
              className="col-span-2 py-1.5 rounded-lg text-xs font-medium bg-orange-500/10 border border-orange-500/20 text-orange-400/70 hover:bg-orange-500/20 hover:text-orange-300 transition-all"
            >
              Reveal Puzzle (Give Up)
            </button>
          </div>
        </div>
      )}

      {/* Keyboard help */}
      <div className="rounded-xl bg-white/3 border border-white/8 p-3 space-y-1">
        <p className="text-xs text-white/40 uppercase tracking-widest mb-2">Controls</p>
        {[
          ['Click cell', 'Select / toggle direction'],
          ['Arrow keys', 'Move cursor'],
          ['Space / Tab', 'Next cell'],
          ['Backspace', 'Delete letter'],
        ].map(([key, desc]) => (
          <div key={key} className="flex items-center justify-between gap-2">
            <code className="text-xs bg-white/10 px-1.5 py-0.5 rounded text-white/60">{key}</code>
            <span className="text-xs text-white/40">{desc}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

export default GameControls
