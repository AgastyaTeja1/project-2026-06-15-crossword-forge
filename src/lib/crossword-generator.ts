import type { Cell, CrosswordPuzzle, Direction, PlacedWord, WordEntry } from '../types'

const VIRTUAL_SIZE = 25

interface VCell {
  letter: string
  isAcross: boolean
  isDown: boolean
}

type VGrid = (VCell | null)[][]

interface Placement {
  row: number
  col: number
  direction: Direction
  wordIdx: number
  letterIdx: number
  intersections: number
}

function createVGrid(): VGrid {
  return Array.from({ length: VIRTUAL_SIZE }, () => Array(VIRTUAL_SIZE).fill(null))
}

function placeOnVGrid(grid: VGrid, word: string, row: number, col: number, dir: Direction): void {
  const dr = dir === 'down' ? 1 : 0
  const dc = dir === 'across' ? 1 : 0
  for (let i = 0; i < word.length; i++) {
    const r = row + dr * i
    const c = col + dc * i
    const existing = grid[r][c]
    grid[r][c] = {
      letter: word[i],
      isAcross: existing ? existing.isAcross || dir === 'across' : dir === 'across',
      isDown: existing ? existing.isDown || dir === 'down' : dir === 'down',
    }
  }
}

function canPlace(
  grid: VGrid,
  word: string,
  row: number,
  col: number,
  dir: Direction
): { ok: boolean; intersections: number } {
  const dr = dir === 'down' ? 1 : 0
  const dc = dir === 'across' ? 1 : 0
  const endRow = row + dr * (word.length - 1)
  const endCol = col + dc * (word.length - 1)

  // Keep a 1-cell border from the edge
  if (row < 1 || col < 1 || endRow >= VIRTUAL_SIZE - 1 || endCol >= VIRTUAL_SIZE - 1) {
    return { ok: false, intersections: 0 }
  }

  // No letter directly before the start of the word
  if (grid[row - dr][col - dc] !== null) return { ok: false, intersections: 0 }
  // No letter directly after the end of the word
  if (grid[endRow + dr][endCol + dc] !== null) return { ok: false, intersections: 0 }

  let intersections = 0

  for (let i = 0; i < word.length; i++) {
    const r = row + dr * i
    const c = col + dc * i
    const cell = grid[r][c]
    const ch = word[i]

    if (cell === null) {
      // Empty cell: check no perpendicular neighbours (would create unintended words)
      if (dir === 'across') {
        if (
          (r > 0 && grid[r - 1][c] !== null) ||
          (r < VIRTUAL_SIZE - 1 && grid[r + 1][c] !== null)
        ) {
          return { ok: false, intersections: 0 }
        }
      } else {
        if (
          (c > 0 && grid[r][c - 1] !== null) ||
          (c < VIRTUAL_SIZE - 1 && grid[r][c + 1] !== null)
        ) {
          return { ok: false, intersections: 0 }
        }
      }
    } else {
      // Occupied cell: must match and not double-use same direction
      if (cell.letter !== ch) return { ok: false, intersections: 0 }
      if (dir === 'across' && cell.isAcross) return { ok: false, intersections: 0 }
      if (dir === 'down' && cell.isDown) return { ok: false, intersections: 0 }
      intersections++
    }
  }

  return { ok: intersections > 0, intersections }
}

function findPlacements(
  grid: VGrid,
  word: string,
  placed: Array<{ word: string; row: number; col: number; dir: Direction }>
): Placement[] {
  const candidates: Placement[] = []

  for (let pi = 0; pi < placed.length; pi++) {
    const p = placed[pi]
    const pDir = p.dir
    const newDir: Direction = pDir === 'across' ? 'down' : 'across'

    for (let wi = 0; wi < word.length; wi++) {
      for (let pj = 0; pj < p.word.length; pj++) {
        if (word[wi] !== p.word[pj]) continue

        let row: number, col: number
        if (pDir === 'across') {
          // placed word goes left→right; new word goes top→bottom
          col = p.col + pj
          row = p.row - wi
        } else {
          // placed word goes top→bottom; new word goes left→right
          row = p.row + pj
          col = p.col - wi
        }

        const result = canPlace(grid, word, row, col, newDir)
        if (result.ok) {
          candidates.push({ row, col, direction: newDir, wordIdx: pi, letterIdx: wi, intersections: result.intersections })
        }
      }
    }
  }

  return candidates
}

function compactGrid(
  vgrid: VGrid,
  vPlaced: Array<{ word: WordEntry; row: number; col: number; dir: Direction }>
): { grid: (string | null)[][]; placed: typeof vPlaced; rowOffset: number; colOffset: number } {
  let minR = VIRTUAL_SIZE,
    maxR = 0,
    minC = VIRTUAL_SIZE,
    maxC = 0

  for (let r = 0; r < VIRTUAL_SIZE; r++) {
    for (let c = 0; c < VIRTUAL_SIZE; c++) {
      if (vgrid[r][c] !== null) {
        minR = Math.min(minR, r)
        maxR = Math.max(maxR, r)
        minC = Math.min(minC, c)
        maxC = Math.max(maxC, c)
      }
    }
  }

  const rows = maxR - minR + 1
  const cols = maxC - minC + 1
  const grid: (string | null)[][] = Array.from({ length: rows }, (_, r) =>
    Array.from({ length: cols }, (_, c) => vgrid[minR + r][minC + c]?.letter ?? null)
  )

  const placed = vPlaced.map((p) => ({
    ...p,
    row: p.row - minR,
    col: p.col - minC,
  }))

  return { grid, placed, rowOffset: minR, colOffset: minC }
}

function buildPuzzle(
  grid: (string | null)[][],
  placed: Array<{ word: WordEntry; row: number; col: number; dir: Direction }>
): CrosswordPuzzle {
  const rows = grid.length
  const cols = grid[0]?.length ?? 0

  // Assign clue numbers: scan top→bottom, left→right
  const numGrid: (number | null)[][] = Array.from({ length: rows }, () =>
    Array(cols).fill(null)
  )
  let clueNum = 1

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (grid[r][c] === null) continue

      const startsAcross =
        (c === 0 || grid[r][c - 1] === null) && c + 1 < cols && grid[r][c + 1] !== null
      const startsDown =
        (r === 0 || grid[r - 1]?.[c] === null) && r + 1 < rows && grid[r + 1]?.[c] !== null

      if (startsAcross || startsDown) {
        numGrid[r][c] = clueNum++
      }
    }
  }

  // Map placed words to their clue numbers
  const placedWords: PlacedWord[] = placed.map((p) => {
    const num = numGrid[p.row][p.col] ?? 0
    return {
      word: p.word,
      row: p.row,
      col: p.col,
      direction: p.dir,
      number: num,
    }
  })

  // Build cell grid with across/down membership
  // First pass: map word numbers to placed word info
  const acrossWordAt: Map<string, number> = new Map()
  const downWordAt: Map<string, number> = new Map()

  for (const pw of placedWords) {
    const dr = pw.direction === 'down' ? 1 : 0
    const dc = pw.direction === 'across' ? 1 : 0
    for (let i = 0; i < pw.word.text.length; i++) {
      const r = pw.row + dr * i
      const c = pw.col + dc * i
      const key = `${r},${c}`
      if (pw.direction === 'across') {
        acrossWordAt.set(key, pw.number)
      } else {
        downWordAt.set(key, pw.number)
      }
    }
  }

  const cells: Cell[][] = Array.from({ length: rows }, (_, r) =>
    Array.from({ length: cols }, (_, c) => {
      const letter = grid[r][c]
      const key = `${r},${c}`
      return {
        letter: letter,
        userLetter: '',
        isBlack: letter === null,
        number: numGrid[r][c] ?? null,
        acrossWord: acrossWordAt.get(key) ?? null,
        downWord: downWordAt.get(key) ?? null,
      }
    })
  )

  const acrossClues = placedWords.filter((w) => w.direction === 'across').sort((a, b) => a.number - b.number)
  const downClues = placedWords.filter((w) => w.direction === 'down').sort((a, b) => a.number - b.number)

  return { grid: cells, placedWords, rows, cols, acrossClues, downClues }
}

export function generateCrossword(words: WordEntry[], maxWords: number = 10): CrosswordPuzzle | null {
  if (words.length === 0) return null

  const sorted = [...words].sort((a, b) => b.text.length - a.text.length).slice(0, maxWords)
  const vgrid = createVGrid()
  const vPlaced: Array<{ word: WordEntry; row: number; col: number; dir: Direction }> = []
  const placedMeta: Array<{ word: string; row: number; col: number; dir: Direction }> = []

  // Place first word horizontally in the centre
  const first = sorted[0]
  const startRow = Math.floor(VIRTUAL_SIZE / 2)
  const startCol = Math.floor((VIRTUAL_SIZE - first.text.length) / 2)
  placeOnVGrid(vgrid, first.text, startRow, startCol, 'across')
  vPlaced.push({ word: first, row: startRow, col: startCol, dir: 'across' })
  placedMeta.push({ word: first.text, row: startRow, col: startCol, dir: 'across' })

  // Greedily place remaining words
  for (let i = 1; i < sorted.length; i++) {
    const entry = sorted[i]
    const candidates = findPlacements(vgrid, entry.text, placedMeta)
    if (candidates.length === 0) continue

    // Pick placement with the most intersections (stable sort by intersections desc)
    candidates.sort((a, b) => b.intersections - a.intersections)
    const best = candidates[0]

    placeOnVGrid(vgrid, entry.text, best.row, best.col, best.direction)
    vPlaced.push({ word: entry, row: best.row, col: best.col, dir: best.direction })
    placedMeta.push({ word: entry.text, row: best.row, col: best.col, dir: best.direction })
  }

  if (vPlaced.length < 2) return null

  const { grid, placed } = compactGrid(vgrid, vPlaced)
  return buildPuzzle(grid, placed)
}

export function isCellKey(row: number, col: number): string {
  return `${row},${col}`
}

export function checkPuzzleComplete(puzzle: CrosswordPuzzle): boolean {
  for (const row of puzzle.grid) {
    for (const cell of row) {
      if (cell.isBlack) continue
      if (cell.userLetter !== cell.letter) return false
    }
  }
  return true
}
