import { isCellKey, checkPuzzleComplete } from './crossword-generator'
import type { Cell, CrosswordPuzzle, Direction, GameState } from '../types'

export type GameAction =
  | { type: 'NEW_PUZZLE'; puzzle: CrosswordPuzzle }
  | { type: 'SELECT_CELL'; row: number; col: number }
  | { type: 'TOGGLE_DIRECTION' }
  | { type: 'TYPE_LETTER'; letter: string }
  | { type: 'DELETE_LETTER' }
  | { type: 'NAVIGATE'; dir: 'up' | 'down' | 'left' | 'right' | 'next' | 'prev' }
  | { type: 'CHECK_WORD' }
  | { type: 'CHECK_PUZZLE' }
  | { type: 'REVEAL_LETTER' }
  | { type: 'REVEAL_WORD' }
  | { type: 'REVEAL_PUZZLE' }
  | { type: 'CLEAR_CHECKS' }

export const initialGameState: GameState = {
  puzzle: null,
  selectedCell: null,
  selectedDirection: 'across',
  selectedWordNumber: null,
  revealedCells: new Set(),
  incorrectCells: new Set(),
  checkedCells: new Set(),
  isComplete: false,
  isTimerRunning: false,
}

function getWordNumber(cell: Cell, direction: Direction): number | null {
  return direction === 'across' ? cell.acrossWord : cell.downWord
}

function getOtherDirection(dir: Direction): Direction {
  return dir === 'across' ? 'down' : 'across'
}

function nextCellInWord(
  grid: Cell[][],
  row: number,
  col: number,
  direction: Direction
): { row: number; col: number } | null {
  const rows = grid.length
  const cols = grid[0]?.length ?? 0
  let r = row + (direction === 'down' ? 1 : 0)
  let c = col + (direction === 'across' ? 1 : 0)
  if (r >= rows || c >= cols) return null
  if (grid[r][c].isBlack) return null
  return { row: r, col: c }
}

function prevCellInWord(
  grid: Cell[][],
  row: number,
  col: number,
  direction: Direction
): { row: number; col: number } | null {
  const r = row - (direction === 'down' ? 1 : 0)
  const c = col - (direction === 'across' ? 1 : 0)
  if (r < 0 || c < 0) return null
  if (grid[r][c].isBlack) return null
  return { row: r, col: c }
}

function moveInGrid(
  grid: Cell[][],
  row: number,
  col: number,
  navDir: 'up' | 'down' | 'left' | 'right'
): { row: number; col: number } | null {
  const rows = grid.length
  const cols = grid[0]?.length ?? 0
  const dr = navDir === 'up' ? -1 : navDir === 'down' ? 1 : 0
  const dc = navDir === 'left' ? -1 : navDir === 'right' ? 1 : 0
  let r = row + dr
  let c = col + dc
  while (r >= 0 && r < rows && c >= 0 && c < cols) {
    if (!grid[r][c].isBlack) return { row: r, col: c }
    r += dr
    c += dc
  }
  return null
}

function updateCellLetter(
  puzzle: CrosswordPuzzle,
  row: number,
  col: number,
  letter: string
): CrosswordPuzzle {
  const newGrid = puzzle.grid.map((r, ri) =>
    r.map((cell, ci) => {
      if (ri === row && ci === col) {
        return { ...cell, userLetter: letter }
      }
      return cell
    })
  )
  return { ...puzzle, grid: newGrid }
}

function revealCells(
  puzzle: CrosswordPuzzle,
  cells: Array<{ row: number; col: number }>,
  revealed: Set<string>
): { puzzle: CrosswordPuzzle; revealed: Set<string> } {
  let newPuzzle = puzzle
  const newRevealed = new Set(revealed)
  for (const { row, col } of cells) {
    const cell = puzzle.grid[row][col]
    if (!cell.isBlack && cell.letter) {
      newPuzzle = updateCellLetter(newPuzzle, row, col, cell.letter)
      newRevealed.add(isCellKey(row, col))
    }
  }
  return { puzzle: newPuzzle, revealed: newRevealed }
}

function getWordCells(
  puzzle: CrosswordPuzzle,
  wordNumber: number,
  direction: Direction
): Array<{ row: number; col: number }> {
  const pw = puzzle.placedWords.find((w) => w.number === wordNumber && w.direction === direction)
  if (!pw) return []
  const cells: Array<{ row: number; col: number }> = []
  for (let i = 0; i < pw.word.text.length; i++) {
    cells.push({
      row: pw.row + (direction === 'down' ? i : 0),
      col: pw.col + (direction === 'across' ? i : 0),
    })
  }
  return cells
}

function checkCells(
  puzzle: CrosswordPuzzle,
  cells: Array<{ row: number; col: number }>,
  checked: Set<string>,
  incorrect: Set<string>
): { checked: Set<string>; incorrect: Set<string> } {
  const newChecked = new Set(checked)
  const newIncorrect = new Set(incorrect)
  for (const { row, col } of cells) {
    const cell = puzzle.grid[row][col]
    if (cell.isBlack || !cell.userLetter) continue
    const key = isCellKey(row, col)
    newChecked.add(key)
    if (cell.userLetter !== cell.letter) {
      newIncorrect.add(key)
    } else {
      newIncorrect.delete(key)
    }
  }
  return { checked: newChecked, incorrect: newIncorrect }
}

function getAllNonBlackCells(puzzle: CrosswordPuzzle): Array<{ row: number; col: number }> {
  const cells: Array<{ row: number; col: number }> = []
  for (let r = 0; r < puzzle.rows; r++) {
    for (let c = 0; c < puzzle.cols; c++) {
      if (!puzzle.grid[r][c].isBlack) cells.push({ row: r, col: c })
    }
  }
  return cells
}

export function gameReducer(state: GameState, action: GameAction): GameState {
  switch (action.type) {
    case 'NEW_PUZZLE': {
      return {
        ...initialGameState,
        puzzle: action.puzzle,
        isTimerRunning: true,
      }
    }

    case 'SELECT_CELL': {
      if (!state.puzzle) return state
      const cell = state.puzzle.grid[action.row]?.[action.col]
      if (!cell || cell.isBlack) return state

      // If clicking the already-selected cell, toggle direction
      const isAlreadySelected =
        state.selectedCell?.row === action.row && state.selectedCell?.col === action.col
      let dir = state.selectedDirection
      if (isAlreadySelected) {
        // Toggle only if the cell belongs to both directions
        const hasAcross = cell.acrossWord !== null
        const hasDown = cell.downWord !== null
        if (hasAcross && hasDown) {
          dir = getOtherDirection(dir)
        }
      } else {
        // Pick the direction this cell belongs to (prefer current direction)
        const hasCurrentDir = getWordNumber(cell, dir) !== null
        if (!hasCurrentDir) {
          dir = getOtherDirection(dir)
        }
      }

      const wordNum = getWordNumber(cell, dir)
      return {
        ...state,
        selectedCell: { row: action.row, col: action.col },
        selectedDirection: dir,
        selectedWordNumber: wordNum,
        checkedCells: new Set(),
        incorrectCells: new Set(),
      }
    }

    case 'TOGGLE_DIRECTION': {
      if (!state.puzzle || !state.selectedCell) return state
      const cell = state.puzzle.grid[state.selectedCell.row][state.selectedCell.col]
      const newDir = getOtherDirection(state.selectedDirection)
      const hasNewDir = getWordNumber(cell, newDir) !== null
      if (!hasNewDir) return state
      return {
        ...state,
        selectedDirection: newDir,
        selectedWordNumber: getWordNumber(cell, newDir),
      }
    }

    case 'TYPE_LETTER': {
      if (!state.puzzle || !state.selectedCell) return state
      const { row, col } = state.selectedCell
      const key = isCellKey(row, col)

      // Don't overwrite revealed cells
      if (state.revealedCells.has(key)) {
        // Still advance cursor
        const next = nextCellInWord(state.puzzle.grid, row, col, state.selectedDirection)
        if (!next) return state
        const nextCell = state.puzzle.grid[next.row][next.col]
        return {
          ...state,
          selectedCell: next,
          selectedWordNumber: getWordNumber(nextCell, state.selectedDirection),
          checkedCells: new Set(),
          incorrectCells: new Set(),
        }
      }

      const newPuzzle = updateCellLetter(state.puzzle, row, col, action.letter)
      // Clear check status for this cell
      const newChecked = new Set(state.checkedCells)
      const newIncorrect = new Set(state.incorrectCells)
      newChecked.delete(key)
      newIncorrect.delete(key)

      // Advance cursor
      const next = nextCellInWord(newPuzzle.grid, row, col, state.selectedDirection)
      const newSelected = next ?? state.selectedCell
      const newSelectedCell = newPuzzle.grid[newSelected.row][newSelected.col]

      const isComplete = checkPuzzleComplete(newPuzzle)

      return {
        ...state,
        puzzle: newPuzzle,
        selectedCell: newSelected,
        selectedWordNumber: getWordNumber(newSelectedCell, state.selectedDirection),
        checkedCells: newChecked,
        incorrectCells: newIncorrect,
        isComplete,
        isTimerRunning: isComplete ? false : state.isTimerRunning,
      }
    }

    case 'DELETE_LETTER': {
      if (!state.puzzle || !state.selectedCell) return state
      const { row, col } = state.selectedCell
      const key = isCellKey(row, col)
      if (state.revealedCells.has(key)) return state

      const currentCell = state.puzzle.grid[row][col]
      let targetRow = row
      let targetCol = col

      // If current cell is empty, move back and delete
      if (!currentCell.userLetter) {
        const prev = prevCellInWord(state.puzzle.grid, row, col, state.selectedDirection)
        if (!prev) return state
        if (state.revealedCells.has(isCellKey(prev.row, prev.col))) return state
        targetRow = prev.row
        targetCol = prev.col
      }

      const newPuzzle = updateCellLetter(state.puzzle, targetRow, targetCol, '')
      const newChecked = new Set(state.checkedCells)
      const newIncorrect = new Set(state.incorrectCells)
      newChecked.delete(isCellKey(targetRow, targetCol))
      newIncorrect.delete(isCellKey(targetRow, targetCol))

      const targetCell = newPuzzle.grid[targetRow][targetCol]

      return {
        ...state,
        puzzle: newPuzzle,
        selectedCell: { row: targetRow, col: targetCol },
        selectedWordNumber: getWordNumber(targetCell, state.selectedDirection),
        checkedCells: newChecked,
        incorrectCells: newIncorrect,
      }
    }

    case 'NAVIGATE': {
      if (!state.puzzle || !state.selectedCell) return state
      const { row, col } = state.selectedCell

      if (action.dir === 'next' || action.dir === 'prev') {
        const next = nextCellInWord(state.puzzle.grid, row, col, state.selectedDirection)
        const prev = prevCellInWord(state.puzzle.grid, row, col, state.selectedDirection)
        const target = action.dir === 'next' ? next : prev
        if (!target) return state
        const cell = state.puzzle.grid[target.row][target.col]
        return {
          ...state,
          selectedCell: target,
          selectedWordNumber: getWordNumber(cell, state.selectedDirection),
        }
      }

      const target = moveInGrid(state.puzzle.grid, row, col, action.dir)
      if (!target) return state

      // Update direction based on nav key
      let newDir = state.selectedDirection
      if (action.dir === 'left' || action.dir === 'right') newDir = 'across'
      if (action.dir === 'up' || action.dir === 'down') newDir = 'down'

      const cell = state.puzzle.grid[target.row][target.col]
      const hasNewDir = getWordNumber(cell, newDir) !== null
      if (!hasNewDir) newDir = getOtherDirection(newDir)

      return {
        ...state,
        selectedCell: target,
        selectedDirection: newDir,
        selectedWordNumber: getWordNumber(cell, newDir),
      }
    }

    case 'CHECK_WORD': {
      if (!state.puzzle || !state.selectedCell) return state
      const cell = state.puzzle.grid[state.selectedCell.row][state.selectedCell.col]
      const wordNum = getWordNumber(cell, state.selectedDirection)
      if (wordNum === null) return state
      const cells = getWordCells(state.puzzle, wordNum, state.selectedDirection)
      const { checked, incorrect } = checkCells(state.puzzle, cells, state.checkedCells, state.incorrectCells)
      return { ...state, checkedCells: checked, incorrectCells: incorrect }
    }

    case 'CHECK_PUZZLE': {
      if (!state.puzzle) return state
      const cells = getAllNonBlackCells(state.puzzle)
      const { checked, incorrect } = checkCells(state.puzzle, cells, state.checkedCells, state.incorrectCells)
      return { ...state, checkedCells: checked, incorrectCells: incorrect }
    }

    case 'REVEAL_LETTER': {
      if (!state.puzzle || !state.selectedCell) return state
      const { row, col } = state.selectedCell
      const { puzzle, revealed } = revealCells(state.puzzle, [{ row, col }], state.revealedCells)
      const isComplete = checkPuzzleComplete(puzzle)
      return {
        ...state,
        puzzle,
        revealedCells: revealed,
        isComplete,
        isTimerRunning: isComplete ? false : state.isTimerRunning,
      }
    }

    case 'REVEAL_WORD': {
      if (!state.puzzle || !state.selectedCell) return state
      const cell = state.puzzle.grid[state.selectedCell.row][state.selectedCell.col]
      const wordNum = getWordNumber(cell, state.selectedDirection)
      if (wordNum === null) return state
      const cells = getWordCells(state.puzzle, wordNum, state.selectedDirection)
      const { puzzle, revealed } = revealCells(state.puzzle, cells, state.revealedCells)
      const isComplete = checkPuzzleComplete(puzzle)
      return {
        ...state,
        puzzle,
        revealedCells: revealed,
        isComplete,
        isTimerRunning: isComplete ? false : state.isTimerRunning,
      }
    }

    case 'REVEAL_PUZZLE': {
      if (!state.puzzle) return state
      const cells = getAllNonBlackCells(state.puzzle)
      const { puzzle, revealed } = revealCells(state.puzzle, cells, state.revealedCells)
      return {
        ...state,
        puzzle,
        revealedCells: revealed,
        isComplete: true,
        isTimerRunning: false,
      }
    }

    case 'CLEAR_CHECKS': {
      return { ...state, checkedCells: new Set(), incorrectCells: new Set() }
    }

    default:
      return state
  }
}
