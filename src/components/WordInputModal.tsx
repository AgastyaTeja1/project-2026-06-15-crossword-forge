import { useState } from 'react'
import type { FC, ChangeEvent } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import type { WordEntry } from '../types'

interface WordInputModalProps {
  isVisible: boolean
  onConfirm: (words: WordEntry[]) => void
  onClose: () => void
}

const EMPTY_ROW = { text: '', clue: '' }
const MAX_ROWS = 15

const WordInputModal: FC<WordInputModalProps> = ({ isVisible, onConfirm, onClose }) => {
  const [rows, setRows] = useState<Array<{ text: string; clue: string }>>(
    Array.from({ length: 6 }, () => ({ ...EMPTY_ROW }))
  )
  const [error, setError] = useState('')

  const updateRow = (i: number, field: 'text' | 'clue', value: string) => {
    setRows((prev) => prev.map((r, idx) => (idx === i ? { ...r, [field]: value } : r)))
    setError('')
  }

  const addRow = () => {
    if (rows.length < MAX_ROWS) setRows((prev) => [...prev, { ...EMPTY_ROW }])
  }

  const removeRow = (i: number) => {
    setRows((prev) => prev.filter((_, idx) => idx !== i))
  }

  const handleConfirm = () => {
    const valid = rows
      .filter((r) => r.text.trim() && r.clue.trim())
      .map((r) => ({
        text: r.text.trim().toUpperCase().replace(/[^A-Z]/g, ''),
        clue: r.clue.trim(),
        category: 'custom',
      }))
      .filter((r) => r.text.length >= 3)

    if (valid.length < 2) {
      setError('Please enter at least 2 words (minimum 3 letters each) with clues.')
      return
    }

    onConfirm(valid)
    onClose()
  }

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <motion.div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
          <motion.div
            className="relative z-10 w-full max-w-lg rounded-2xl border border-white/20 bg-slate-900/95 backdrop-blur-xl p-6 shadow-2xl"
            initial={{ scale: 0.9, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 300, damping: 25 }}
          >
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-white">Custom Word List</h2>
              <button
                onClick={onClose}
                className="text-white/40 hover:text-white/70 transition-colors p-1"
              >
                ✕
              </button>
            </div>

            <p className="text-sm text-white/50 mb-4">
              Enter words (3+ letters) and clues. Minimum 2 words required.
            </p>

            <div className="max-h-72 overflow-y-auto space-y-2 mb-4 pr-1">
              {rows.map((row, i) => (
                <div key={i} className="flex gap-2 items-start">
                  <input
                    type="text"
                    placeholder="WORD"
                    value={row.text}
                    onChange={(e: ChangeEvent<HTMLInputElement>) =>
                      updateRow(i, 'text', e.target.value.toUpperCase())
                    }
                    maxLength={12}
                    className="w-24 px-2 py-1.5 rounded-lg bg-white/10 border border-white/20 text-white text-sm font-mono placeholder-white/30 focus:outline-none focus:border-violet-500/60"
                  />
                  <input
                    type="text"
                    placeholder="Clue for this word..."
                    value={row.clue}
                    onChange={(e: ChangeEvent<HTMLInputElement>) => updateRow(i, 'clue', e.target.value)}
                    className="flex-1 px-2 py-1.5 rounded-lg bg-white/10 border border-white/20 text-white text-sm placeholder-white/30 focus:outline-none focus:border-violet-500/60"
                  />
                  {rows.length > 2 && (
                    <button
                      onClick={() => removeRow(i)}
                      className="text-white/30 hover:text-red-400 transition-colors mt-1.5"
                    >
                      ✕
                    </button>
                  )}
                </div>
              ))}
            </div>

            {rows.length < MAX_ROWS && (
              <button
                onClick={addRow}
                className="w-full py-1.5 rounded-lg border border-dashed border-white/20 text-white/40 text-sm hover:border-violet-500/40 hover:text-violet-400/60 transition-all mb-4"
              >
                + Add word
              </button>
            )}

            {error && <p className="text-red-400 text-sm mb-3">{error}</p>}

            <div className="flex gap-2">
              <button
                onClick={onClose}
                className="flex-1 py-2 rounded-xl text-sm font-medium text-white/60 border border-white/15 hover:bg-white/5 transition-all"
              >
                Cancel
              </button>
              <motion.button
                onClick={handleConfirm}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.97 }}
                className="flex-1 py-2 rounded-xl text-sm font-semibold text-white
                  bg-gradient-to-r from-violet-600 to-purple-600
                  shadow-lg shadow-violet-500/30 transition-all"
              >
                Generate Puzzle
              </motion.button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

export default WordInputModal
