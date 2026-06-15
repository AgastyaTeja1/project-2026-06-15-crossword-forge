import { describe, it, expect } from 'vitest'
import { WORD_PACKS, getWordPack, shuffleWords } from '../src/lib/word-database'

describe('WORD_PACKS', () => {
  it('has 5 built-in packs', () => {
    expect(WORD_PACKS.length).toBe(5)
  })

  it('each pack has required fields', () => {
    for (const pack of WORD_PACKS) {
      expect(pack.category).toBeTruthy()
      expect(pack.name).toBeTruthy()
      expect(pack.emoji).toBeTruthy()
      expect(Array.isArray(pack.words)).toBe(true)
    }
  })

  it('each pack has at least 10 words', () => {
    for (const pack of WORD_PACKS) {
      expect(pack.words.length).toBeGreaterThanOrEqual(10)
    }
  })

  it('all words are uppercase letters only', () => {
    for (const pack of WORD_PACKS) {
      for (const word of pack.words) {
        expect(word.text).toMatch(/^[A-Z]+$/)
      }
    }
  })

  it('all words have non-empty clues', () => {
    for (const pack of WORD_PACKS) {
      for (const word of pack.words) {
        expect(word.clue.trim().length).toBeGreaterThan(0)
      }
    }
  })

  it('all words are at least 4 characters long', () => {
    for (const pack of WORD_PACKS) {
      for (const word of pack.words) {
        expect(word.text.length).toBeGreaterThanOrEqual(4)
      }
    }
  })

  it('contains animals category', () => {
    const animals = WORD_PACKS.find((p) => p.category === 'animals')
    expect(animals).toBeDefined()
  })

  it('contains science category', () => {
    const science = WORD_PACKS.find((p) => p.category === 'science')
    expect(science).toBeDefined()
  })

  it('contains geography category', () => {
    const geo = WORD_PACKS.find((p) => p.category === 'geography')
    expect(geo).toBeDefined()
  })

  it('contains food category', () => {
    const food = WORD_PACKS.find((p) => p.category === 'food')
    expect(food).toBeDefined()
  })

  it('contains tech category', () => {
    const tech = WORD_PACKS.find((p) => p.category === 'tech')
    expect(tech).toBeDefined()
  })
})

describe('getWordPack', () => {
  it('returns the correct pack by category', () => {
    const pack = getWordPack('animals')
    expect(pack).toBeDefined()
    expect(pack!.category).toBe('animals')
  })

  it('returns undefined for unknown category', () => {
    const pack = getWordPack('unknown')
    expect(pack).toBeUndefined()
  })
})

describe('shuffleWords', () => {
  it('returns an array of the same length', () => {
    const pack = getWordPack('animals')!
    const shuffled = shuffleWords(pack.words)
    expect(shuffled.length).toBe(pack.words.length)
  })

  it('contains the same elements as the original', () => {
    const pack = getWordPack('science')!
    const shuffled = shuffleWords(pack.words)
    const originalTexts = new Set(pack.words.map((w) => w.text))
    for (const word of shuffled) {
      expect(originalTexts.has(word.text)).toBe(true)
    }
  })

  it('does not mutate the original array', () => {
    const pack = getWordPack('food')!
    const original = [...pack.words]
    shuffleWords(pack.words)
    expect(pack.words).toEqual(original)
  })
})
