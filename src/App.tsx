import { useReducer, useCallback, useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import type { Category, Difficulty, WordEntry } from './types'
import { DIFFICULTY_CONFIG } from './types'
import { gameReducer, initialGameState } from './lib/game-reducer'
import { generateCrossword } from './lib/crossword-generator'
import { getWordPack, shuffleWords } from './lib/word-database'
import { getShareUrl, getPuzzleFromUrl } from './lib/share'
import Header from './components/Header'
import Timer from './components/Timer'
import CrosswordGrid from './components/CrosswordGrid'
import ClueList from './components/ClueList'
import GameControls from './components/GameControls'
import CompletionModal from './components/CompletionModal'
import WordInputModal from './components/WordInputModal'

export default function App() {
  const [state, dispatch] = useReducer(gameReducer, initialGameState)
  const [category, setCategory] = useState<Category>('animals')
  const [difficulty, setDifficulty] = useState<Difficulty>('medium')
  const [timerReset, setTimerReset] = useState(0)
  const [showWordModal, setShowWordModal] = useState(false)
  const [shareToast, setShareToast] = useState(false)
  const [customWords, setCustomWords] = useState<WordEntry[]>([])
  const [isGenerating, setIsGenerating] = useState(false)
  const [genError, setGenError] = useState('')
  const currentWordsRef = useRef<WordEntry[]>([])
  const currentCategoryRef = useRef<string>('animals')

  // Load puzzle from URL on mount
  useEffect(() => {
    const shared = getPuzzleFromUrl()
    if (shared) {
      const puzzle = generateCrossword(shared.words, DIFFICULTY_CONFIG.medium.wordCount)
      if (puzzle) {
        dispatch({ type: 'NEW_PUZZLE', puzzle })
        currentWordsRef.current = shared.words
        currentCategoryRef.current = shared.category
        setTimerReset((n) => n + 1)
      }
    }
  }, [])

  const startNewPuzzle = useCallback(
    (wordList?: WordEntry[], cat?: string) => {
      setGenError('')
      setIsGenerating(true)
      setTimeout(() => {
        try {
          const words = wordList ?? (category === 'custom' ? customWords : (getWordPack(category)?.words ?? []))
          const shuffled = shuffleWords(words)
          const maxWords = DIFFICULTY_CONFIG[difficulty].wordCount
          const puzzle = generateCrossword(shuffled, maxWords)
          if (!puzzle) {
            setGenError('Could not generate a crossword with these words. Try different words or fewer words.')
            setIsGenerating(false)
            return
          }
          dispatch({ type: 'NEW_PUZZLE', puzzle })
          currentWordsRef.current = shuffled.slice(0, maxWords)
          currentCategoryRef.current = cat ?? category
          setTimerReset((n) => n + 1)
        } catch (e) {
          setGenError('Generation failed. Please try again.')
        }
        setIsGenerating(false)
      }, 50)
    },
    [category, difficulty, customWords]
  )

  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (!state.puzzle || state.isComplete) return

      const letter = e.key.toUpperCase()

      if (e.key === ' ' || e.key === 'Tab') {
        e.preventDefault()
        dispatch({ type: 'NAVIGATE', dir: e.shiftKey ? 'prev' : 'next' })
        return
      }

      if (e.key === 'Backspace' || e.key === 'Delete') {
        e.preventDefault()
        dispatch({ type: 'DELETE_LETTER' })
        return
      }

      if (e.key === 'ArrowLeft') { e.preventDefault(); dispatch({ type: 'NAVIGATE', dir: 'left' }); return }
      if (e.key === 'ArrowRight') { e.preventDefault(); dispatch({ type: 'NAVIGATE', dir: 'right' }); return }
      if (e.key === 'ArrowUp') { e.preventDefault(); dispatch({ type: 'NAVIGATE', dir: 'up' }); return }
      if (e.key === 'ArrowDown') { e.preventDefault(); dispatch({ type: 'NAVIGATE', dir: 'down' }); return }

      if (/^[A-Z]$/.test(letter) && e.key.length === 1) {
        dispatch({ type: 'TYPE_LETTER', letter })
        return
      }
    },
    [state.puzzle, state.isComplete]
  )

  const handleCellClick = useCallback((row: number, col: number) => {
    dispatch({ type: 'SELECT_CELL', row, col })
  }, [])

  const handleClueClick = useCallback((wordNumber: number, direction: 'across' | 'down') => {
    if (!state.puzzle) return
    const pw = state.puzzle.placedWords.find(
      (p) => p.number === wordNumber && p.direction === direction
    )
    if (!pw) return
    dispatch({ type: 'SELECT_CELL', row: pw.row, col: pw.col })
    // Force direction
    const cell = state.puzzle.grid[pw.row][pw.col]
    if (
      (direction === 'across' && cell.acrossWord === wordNumber) ||
      (direction === 'down' && cell.downWord === wordNumber)
    ) {
      // direction is already set by SELECT_CELL logic, but we want to ensure it
    }
  }, [state.puzzle])

  const handleShare = useCallback(async () => {
    const words = currentWordsRef.current
    if (!words.length) return
    try {
      const url = getShareUrl(words, currentCategoryRef.current)
      await navigator.clipboard.writeText(url)
      setShareToast(true)
      setTimeout(() => setShareToast(false), 2500)
    } catch {
      // fallback: alert
      alert(getShareUrl(words, currentCategoryRef.current))
    }
  }, [])

  const handleCustomWords = useCallback((words: WordEntry[]) => {
    setCustomWords(words)
    setCategory('custom')
    startNewPuzzle(words, 'custom')
  }, [startNewPuzzle])

  return (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col" style={{
      backgroundImage: 'radial-gradient(ellipse at 20% 20%, rgba(139,92,246,0.08) 0%, transparent 60%), radial-gradient(ellipse at 80% 80%, rgba(168,85,247,0.06) 0%, transparent 60%)'
    }}>
      <Header
        onShare={handleShare}
        onInfo={() => {}}
        shareAvailable={!!state.puzzle}
      />

      <main className="flex-1 flex flex-col lg:flex-row gap-4 p-4 max-w-7xl mx-auto w-full">
        {/* Left sidebar - controls */}
        <motion.aside
          className="lg:w-64 xl:w-72 flex-shrink-0"
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.4 }}
        >
          <div className="rounded-2xl border border-white/10 bg-white/5 backdrop-blur-md p-4 h-full">
            <GameControls
              category={category}
              difficulty={difficulty}
              onCategoryChange={setCategory}
              onDifficultyChange={setDifficulty}
              onNewPuzzle={() => startNewPuzzle()}
              onCheck={(scope) => {
                if (scope === 'word') dispatch({ type: 'CHECK_WORD' })
                else dispatch({ type: 'CHECK_PUZZLE' })
              }}
              onReveal={(scope) => {
                if (scope === 'letter') dispatch({ type: 'REVEAL_LETTER' })
                else if (scope === 'word') dispatch({ type: 'REVEAL_WORD' })
                else dispatch({ type: 'REVEAL_PUZZLE' })
              }}
              onCustomWords={() => setShowWordModal(true)}
              hasPuzzle={!!state.puzzle}
              isComplete={state.isComplete}
            />
          </div>
        </motion.aside>

        {/* Center - grid */}
        <motion.section
          className="flex-1 flex flex-col items-center justify-start gap-4"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.1 }}
        >
          {/* Timer bar */}
          {state.puzzle && (
            <div className="w-full flex items-center justify-between px-4 py-2 rounded-xl border border-white/10 bg-white/5 backdrop-blur-sm">
              <Timer isRunning={state.isTimerRunning} reset={timerReset} />
              <div className="flex items-center gap-3">
                <span className="text-xs text-white/40">
                  {state.puzzle.placedWords.length} words
                </span>
                {state.isComplete && (
                  <span className="text-xs font-semibold text-green-400">✓ Complete!</span>
                )}
              </div>
            </div>
          )}

          {/* Crossword grid */}
          <div className="flex-1 flex items-start justify-center w-full">
            <AnimatePresence mode="wait">
              {state.puzzle ? (
                <motion.div
                  key="puzzle"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.3 }}
                  className="rounded-2xl border border-white/10 bg-slate-950/80 backdrop-blur-sm p-4 shadow-2xl"
                >
                  <CrosswordGrid
                    puzzle={state.puzzle}
                    selectedCell={state.selectedCell}
                    selectedDirection={state.selectedDirection}
                    selectedWordNumber={state.selectedWordNumber}
                    revealedCells={state.revealedCells}
                    incorrectCells={state.incorrectCells}
                    checkedCells={state.checkedCells}
                    onCellClick={handleCellClick}
                    onKeyDown={handleKeyDown}
                  />
                </motion.div>
              ) : isGenerating ? (
                <motion.div
                  key="loading"
                  className="flex flex-col items-center gap-4 text-white/40 py-20"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                >
                  <motion.div
                    className="w-10 h-10 rounded-full border-2 border-violet-500/50 border-t-violet-500"
                    animate={{ rotate: 360 }}
                    transition={{ duration: 0.8, repeat: Infinity, ease: 'linear' }}
                  />
                  <p className="text-sm">Generating puzzle…</p>
                </motion.div>
              ) : (
                <motion.div
                  key="empty"
                  className="flex flex-col items-center gap-4 text-center py-20 max-w-xs"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                >
                  <div className="w-16 h-16 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-3xl mb-2">
                    ✦
                  </div>
                  <h2 className="text-xl font-bold text-white/80">Crossword Forge</h2>
                  <p className="text-sm text-white/40">
                    Pick a topic and difficulty, then click <strong className="text-violet-400">Start Puzzle</strong> to generate your crossword.
                  </p>
                  {genError && (
                    <p className="text-sm text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2">
                      {genError}
                    </p>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.section>

        {/* Right sidebar - clues */}
        {state.puzzle && (
          <motion.aside
            className="lg:w-64 xl:w-72 flex-shrink-0"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.4, delay: 0.15 }}
          >
            <div className="rounded-2xl border border-white/10 bg-white/5 backdrop-blur-md p-4 lg:h-full max-h-96 lg:max-h-none overflow-hidden flex flex-col">
              <h3 className="text-xs font-semibold uppercase tracking-widest text-white/40 mb-3">Clues</h3>
              <ClueList
                acrossClues={state.puzzle.acrossClues}
                downClues={state.puzzle.downClues}
                selectedWordNumber={state.selectedWordNumber}
                selectedDirection={state.selectedDirection}
                onClueClick={handleClueClick}
              />
            </div>
          </motion.aside>
        )}
      </main>

      {/* Modals */}
      <CompletionModal
        isVisible={state.isComplete}
        wordCount={state.puzzle?.placedWords.length ?? 0}
        onNewPuzzle={() => startNewPuzzle()}
        onShare={handleShare}
      />

      <WordInputModal
        isVisible={showWordModal}
        onConfirm={handleCustomWords}
        onClose={() => setShowWordModal(false)}
      />

      {/* Share toast */}
      <AnimatePresence>
        {shareToast && (
          <motion.div
            className="fixed bottom-6 left-1/2 -translate-x-1/2 px-4 py-2.5 rounded-xl bg-slate-800 border border-white/20 text-sm text-white shadow-xl z-50"
            initial={{ opacity: 0, y: 20, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.9 }}
          >
            ✓ Puzzle link copied to clipboard!
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
