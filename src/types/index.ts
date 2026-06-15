export type Direction = 'across' | 'down'

export interface WordEntry {
  text: string
  clue: string
  category: string
}

export interface PlacedWord {
  word: WordEntry
  row: number
  col: number
  direction: Direction
  number: number
}

export interface Cell {
  letter: string | null
  userLetter: string
  isBlack: boolean
  number: number | null
  acrossWord: number | null
  downWord: number | null
}

export interface CrosswordPuzzle {
  grid: Cell[][]
  placedWords: PlacedWord[]
  rows: number
  cols: number
  acrossClues: PlacedWord[]
  downClues: PlacedWord[]
}

export type CellKey = string

export interface GameState {
  puzzle: CrosswordPuzzle | null
  selectedCell: { row: number; col: number } | null
  selectedDirection: Direction
  selectedWordNumber: number | null
  revealedCells: Set<CellKey>
  incorrectCells: Set<CellKey>
  checkedCells: Set<CellKey>
  isComplete: boolean
  isTimerRunning: boolean
}

export type Category = 'animals' | 'science' | 'geography' | 'food' | 'tech' | 'custom'

export interface WordPack {
  category: Category
  name: string
  emoji: string
  words: WordEntry[]
}

export type Difficulty = 'easy' | 'medium' | 'hard'

export interface DifficultyConfig {
  label: string
  wordCount: number
}

export const DIFFICULTY_CONFIG: Record<Difficulty, DifficultyConfig> = {
  easy: { label: 'Easy', wordCount: 6 },
  medium: { label: 'Medium', wordCount: 10 },
  hard: { label: 'Hard', wordCount: 14 },
}
