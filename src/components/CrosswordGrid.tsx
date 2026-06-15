import { useCallback, useEffect, useRef } from 'react'
import type { FC } from 'react'
import type { Cell, CrosswordPuzzle, Direction } from '../types'
import { isCellKey } from '../lib/crossword-generator'

interface CrosswordGridProps {
  puzzle: CrosswordPuzzle
  selectedCell: { row: number; col: number } | null
  selectedDirection: Direction
  selectedWordNumber: number | null
  revealedCells: Set<string>
  incorrectCells: Set<string>
  checkedCells: Set<string>
  onCellClick: (row: number, col: number) => void
  onKeyDown: (e: KeyboardEvent) => void
}

function getCellBg(
  cell: Cell,
  isSelected: boolean,
  isHighlighted: boolean,
  key: string,
  revealedCells: Set<string>,
  incorrectCells: Set<string>,
  checkedCells: Set<string>
): string {
  if (cell.isBlack) return 'bg-slate-800'
  if (isSelected) return 'bg-violet-500'
  if (revealedCells.has(key)) return 'bg-blue-900/60'
  if (checkedCells.has(key)) {
    if (incorrectCells.has(key)) return 'bg-red-900/60'
    if (cell.userLetter) return 'bg-green-900/60'
  }
  if (isHighlighted) return 'bg-violet-900/50'
  return 'bg-slate-900/80'
}

function getCellTextColor(
  cell: Cell,
  isSelected: boolean,
  key: string,
  revealedCells: Set<string>,
  incorrectCells: Set<string>,
  checkedCells: Set<string>
): string {
  if (isSelected) return 'text-white'
  if (revealedCells.has(key)) return 'text-blue-300'
  if (checkedCells.has(key)) {
    if (incorrectCells.has(key)) return 'text-red-300'
    if (cell.userLetter) return 'text-green-300'
  }
  return 'text-white/90'
}

const CrosswordGrid: FC<CrosswordGridProps> = ({
  puzzle,
  selectedCell,
  selectedDirection,
  selectedWordNumber,
  revealedCells,
  incorrectCells,
  checkedCells,
  onCellClick,
  onKeyDown,
}) => {
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = containerRef.current
    if (!el) return
    const handler = (e: KeyboardEvent) => onKeyDown(e)
    el.addEventListener('keydown', handler)
    return () => el.removeEventListener('keydown', handler)
  }, [onKeyDown])

  useEffect(() => {
    containerRef.current?.focus()
  }, [puzzle])

  const isInSelectedWord = useCallback(
    (row: number, col: number): boolean => {
      if (selectedWordNumber === null) return false
      const cell = puzzle.grid[row][col]
      if (cell.isBlack) return false
      return selectedDirection === 'across'
        ? cell.acrossWord === selectedWordNumber
        : cell.downWord === selectedWordNumber
    },
    [puzzle, selectedWordNumber, selectedDirection]
  )

  const CELL_SIZE = Math.min(36, Math.floor(Math.min(
    (typeof window !== 'undefined' ? window.innerWidth - 40 : 400) / puzzle.cols,
    320 / puzzle.cols
  )))

  return (
    <div
      ref={containerRef}
      tabIndex={0}
      className="outline-none focus:ring-2 focus:ring-violet-500/30 rounded-xl p-1"
      style={{ width: 'fit-content' }}
    >
      <div
        className="grid gap-px"
        style={{
          gridTemplateColumns: `repeat(${puzzle.cols}, ${CELL_SIZE}px)`,
          gridTemplateRows: `repeat(${puzzle.rows}, ${CELL_SIZE}px)`,
        }}
      >
        {puzzle.grid.map((row, ri) =>
          row.map((cell, ci) => {
            const key = isCellKey(ri, ci)
            const isSelected = selectedCell?.row === ri && selectedCell?.col === ci
            const isHighlighted = isInSelectedWord(ri, ci)

            return (
              <div
                key={key}
                className={`relative flex items-center justify-center cursor-pointer select-none transition-colors duration-100
                  ${cell.isBlack ? '' : 'border border-white/20 hover:border-violet-400/40'}
                  ${getCellBg(cell, isSelected, isHighlighted, key, revealedCells, incorrectCells, checkedCells)}
                  ${cell.isBlack ? 'rounded-sm' : 'rounded-sm'}
                `}
                style={{ width: CELL_SIZE, height: CELL_SIZE }}
                onClick={() => !cell.isBlack && onCellClick(ri, ci)}
              >
                {cell.number !== null && (
                  <span
                    className="absolute top-0 left-0.5 leading-none text-white/60"
                    style={{ fontSize: Math.max(7, CELL_SIZE * 0.22) }}
                  >
                    {cell.number}
                  </span>
                )}
                {!cell.isBlack && (
                  <span
                    className={`font-bold uppercase leading-none ${getCellTextColor(cell, isSelected, key, revealedCells, incorrectCells, checkedCells)}`}
                    style={{ fontSize: Math.max(12, CELL_SIZE * 0.52) }}
                  >
                    {cell.userLetter}
                  </span>
                )}
              </div>
            )
          })
        )}
      </div>
    </div>
  )
}

export default CrosswordGrid
