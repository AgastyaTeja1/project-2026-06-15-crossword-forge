import type { WordEntry } from '../types'

interface ShareData {
  words: Array<{ t: string; c: string }>
  category: string
}

export function encodePuzzle(words: WordEntry[], category: string): string {
  const data: ShareData = {
    words: words.map((w) => ({ t: w.text, c: w.clue })),
    category,
  }
  const json = JSON.stringify(data)
  // URL-safe base64
  return btoa(unescape(encodeURIComponent(json)))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=/g, '')
}

export function decodePuzzle(encoded: string): { words: WordEntry[]; category: string } | null {
  try {
    const padded = encoded.replace(/-/g, '+').replace(/_/g, '/')
    const pad = padded.length % 4 === 0 ? '' : '='.repeat(4 - (padded.length % 4))
    const json = decodeURIComponent(escape(atob(padded + pad)))
    const data = JSON.parse(json) as ShareData
    if (!data.words || !Array.isArray(data.words)) return null
    return {
      words: data.words.map((w) => ({ text: w.t, clue: w.c, category: data.category || 'custom' })),
      category: data.category || 'custom',
    }
  } catch {
    return null
  }
}

export function getShareUrl(words: WordEntry[], category: string): string {
  const encoded = encodePuzzle(words, category)
  const url = new URL(window.location.href)
  url.searchParams.set('puzzle', encoded)
  return url.toString()
}

export function getPuzzleFromUrl(): { words: WordEntry[]; category: string } | null {
  try {
    const url = new URL(window.location.href)
    const encoded = url.searchParams.get('puzzle')
    if (!encoded) return null
    return decodePuzzle(encoded)
  } catch {
    return null
  }
}
