import { describe, it, expect, beforeAll } from 'vitest'
import { encodePuzzle, decodePuzzle } from '../src/lib/share'
import type { WordEntry } from '../src/types'

// Provide btoa/atob in the jsdom environment (they are available globally)
beforeAll(() => {
  // jsdom provides window.location; ensure href is set for URL tests
  if (typeof window !== 'undefined') {
    Object.defineProperty(window, 'location', {
      value: { href: 'http://localhost:3000/' },
      writable: true,
    })
  }
})

const SAMPLE_WORDS: WordEntry[] = [
  { text: 'EAGLE', clue: 'Bird of prey with exceptional vision', category: 'animals' },
  { text: 'TIGER', clue: 'Striped Asian big cat', category: 'animals' },
  { text: 'WHALE', clue: 'Largest mammal on Earth', category: 'animals' },
]

describe('encodePuzzle', () => {
  it('returns a non-empty string', () => {
    const encoded = encodePuzzle(SAMPLE_WORDS, 'animals')
    expect(typeof encoded).toBe('string')
    expect(encoded.length).toBeGreaterThan(0)
  })

  it('produces URL-safe characters only', () => {
    const encoded = encodePuzzle(SAMPLE_WORDS, 'animals')
    expect(encoded).not.toContain('+')
    expect(encoded).not.toContain('/')
    expect(encoded).not.toContain('=')
  })

  it('produces consistent output for same input', () => {
    const a = encodePuzzle(SAMPLE_WORDS, 'animals')
    const b = encodePuzzle(SAMPLE_WORDS, 'animals')
    expect(a).toBe(b)
  })
})

describe('decodePuzzle', () => {
  it('round-trips with encodePuzzle', () => {
    const encoded = encodePuzzle(SAMPLE_WORDS, 'animals')
    const decoded = decodePuzzle(encoded)
    expect(decoded).not.toBeNull()
    expect(decoded!.words.length).toBe(SAMPLE_WORDS.length)
    expect(decoded!.words[0].text).toBe('EAGLE')
    expect(decoded!.words[0].clue).toBe('Bird of prey with exceptional vision')
    expect(decoded!.category).toBe('animals')
  })

  it('preserves all word fields', () => {
    const encoded = encodePuzzle(SAMPLE_WORDS, 'animals')
    const decoded = decodePuzzle(encoded)
    expect(decoded).not.toBeNull()
    for (let i = 0; i < SAMPLE_WORDS.length; i++) {
      expect(decoded!.words[i].text).toBe(SAMPLE_WORDS[i].text)
      expect(decoded!.words[i].clue).toBe(SAMPLE_WORDS[i].clue)
    }
  })

  it('returns null for empty string', () => {
    expect(decodePuzzle('')).toBeNull()
  })

  it('returns null for invalid base64', () => {
    expect(decodePuzzle('!@#$%^&*')).toBeNull()
  })

  it('returns null for valid base64 but invalid JSON', () => {
    const badBase64 = btoa('not-json').replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '')
    expect(decodePuzzle(badBase64)).toBeNull()
  })

  it('handles custom category', () => {
    const customWords: WordEntry[] = [
      { text: 'RUST', clue: 'Systems programming language', category: 'custom' },
    ]
    const encoded = encodePuzzle(customWords, 'custom')
    const decoded = decodePuzzle(encoded)
    expect(decoded).not.toBeNull()
    expect(decoded!.category).toBe('custom')
  })
})
