# Crossword Forge ✦

![TypeScript](https://img.shields.io/badge/TypeScript-5.4-3178C6?style=flat-square&logo=typescript&logoColor=white)
![React](https://img.shields.io/badge/React-18.3-61DAFB?style=flat-square&logo=react&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-5.2-646CFF?style=flat-square&logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-3.4-38B2AC?style=flat-square&logo=tailwindcss&logoColor=white)
![Framer Motion](https://img.shields.io/badge/Framer_Motion-11-FF0055?style=flat-square&logo=framer&logoColor=white)
![Tests](https://img.shields.io/badge/tests-38_passing-22C55E?style=flat-square)
![Docker](https://img.shields.io/badge/Docker-ready-2496ED?style=flat-square&logo=docker&logoColor=white)

**Generate and play beautiful crossword puzzles from any topic — automatic grid layout, interactive solving, hints, timer, and shareable URL.**

---

## Problem Statement

Crossword puzzles are a beloved brain exercise enjoyed by millions, but most digital crossword apps suffer from the same limitations: they only offer hand-curated puzzles, lack good mobile UX, and never let you play around your own word sets. Want to quiz your team on industry jargon? Drill vocabulary for a foreign language? Test someone's knowledge of a TV show's character names? You're out of luck.

Crossword Forge solves this by coupling a backtracking grid-placement algorithm with an interactive, keyboard-native puzzle player — all in the browser, no server required. Pick one of five themed word packs (Animals, Science, Geography, Food, Tech), dial up the difficulty, and get a freshly generated crossword in under a second. Or enter any words and clues you like for a fully custom puzzle.

Every generated puzzle is shareable via a URL-encoded link. The recipient opens the link and plays the exact same grid — no accounts, no login, no friction.

---

## Features

- **Automatic crossword generation** — greedy backtracking algorithm places up to 14 words onto an optimised grid with validated intersections
- **5 curated topic packs** — 15 words per category across Animals, Science, Geography, Food, and Tech
- **Custom word entry** — input any words (3–12 letters) and clues via modal form
- **Three difficulty levels** — Easy (6 words), Medium (10 words), Hard (14 words)
- **Full interactive solver** — click cells, type letters, navigate with arrow keys, toggle across/down direction
- **Check & Reveal** — verify a single word, check the whole puzzle, or reveal a letter / word / entire puzzle
- **URL-shareable puzzles** — generates a compact URL-safe base64 link anyone can open without an account
- **Completion celebration** — animated victory modal with star rating when all words are solved
- **Timer** — tracks elapsed time, pauses on completion
- **Glassmorphism dark UI** — frosted glass panels, gradient text, animated micro-interactions
- **Fully keyboard-navigable** — arrow keys, Tab, Backspace, letter keys all work as expected
- **Mobile-responsive** — 320 px to 4K, layout adapts from single-column to three-panel

---

## Tech Stack

| Technology | Purpose | Why chosen |
|---|---|---|
| **React 18** | UI component tree + state management | Hooks and `useReducer` fit the complex game state machine perfectly |
| **TypeScript (strict)** | End-to-end type safety | Catches grid coordinate bugs and reducer action mismatches at compile time |
| **Vite 5** | Build tool & dev server | Sub-second HMR; 1.8 s production builds |
| **Tailwind CSS 3** | Utility-first styling | Rapid glassmorphism and responsive layouts without custom CSS |
| **Framer Motion 11** | Animations | Declarative spring/tween animations for modals, grid entry, and toasts |
| **Vitest** | Unit testing | Same config as Vite; runs 38 tests in 1.3 s |
| **nginx** | Static file serving | Alpine-based, tiny image; serves SPA with correct cache headers |
| **Docker (multi-stage)** | Containerised deployment | Build artefact ~25 MB; one-command production launch |

---

## Architecture

```
Browser
│
├── App.tsx                  ← Root: useReducer game state, puzzle generation, routing
│   ├── Header               ← Logo, Share button
│   ├── GameControls         ← Category/difficulty picker, action buttons
│   │   └── WordInputModal   ← Custom word entry form
│   ├── Timer                ← Stopwatch (starts/stops with puzzle state)
│   ├── CrosswordGrid        ← Interactive cell grid (keyboard + click)
│   ├── ClueList             ← Across / Down clue panels (auto-scrolls to active)
│   └── CompletionModal      ← Animated win screen
│
└── lib/
    ├── crossword-generator  ← Word placement algorithm (pure functions, no side-effects)
    ├── game-reducer         ← Finite state machine (useReducer), all game logic
    ├── word-database        ← 75 curated words across 5 categories
    └── share                ← URL-safe base64 puzzle encode/decode
```

**Data flow:**

```
WordPack → shuffleWords → generateCrossword → CrosswordPuzzle
                                                     │
                              dispatch(NEW_PUZZLE) ──┤
                                                     │
                          gameReducer ←──── GameState
                              │
                 grid / clues / selections / revealed / checked
                              │
                     CrosswordGrid + ClueList
```

**Crossword generation algorithm:**

1. Sort words longest-first; take up to `maxWords`
2. Place the first word horizontally at grid centre (25 × 25 virtual canvas)
3. For each remaining word, enumerate all positions where its letters intersect an already-placed word at a perpendicular angle
4. Validate each candidate: letter conflicts, accidental word extensions, adjacency violations, bounds
5. Score candidates by intersection count; pick the highest
6. Compact the virtual grid to a tight bounding box
7. Scan top-left → bottom-right to assign sequential clue numbers
8. Build the typed `CrosswordPuzzle` with per-cell membership maps

---

## Project Structure

```
crossword-forge/
├── .env.example              # Documented environment variables
├── .gitignore
├── .prettierrc               # Prettier config (no semi, single quotes)
├── Dockerfile                # Multi-stage: node builder → nginx runner
├── docker-compose.dev.yml    # Dev with hot reload (port 5173)
├── docker-compose.yml        # Production (port 3000)
├── eslint.config.js          # ESLint 9 flat config + react-hooks + react-refresh
├── index.html                # Entry HTML with meta tags
├── nginx.conf                # SPA fallback, gzip, cache headers, security headers
├── package.json
├── postcss.config.js
├── tailwind.config.js        # Extended animations (shimmer, bounceIn, float)
├── tsconfig.json             # strict: true, noUnusedLocals, noUnusedParameters
├── tsconfig.node.json
├── vite.config.ts            # Vite + React plugin + Vitest config
│
├── src/
│   ├── App.tsx               # Root component, game orchestration
│   ├── index.css             # Tailwind base + custom scrollbar styles
│   ├── main.tsx              # React StrictMode entry
│   │
│   ├── types/
│   │   └── index.ts          # All shared types: Cell, PlacedWord, GameState, etc.
│   │
│   ├── lib/
│   │   ├── crossword-generator.ts  # Grid generation algorithm (pure TS)
│   │   ├── game-reducer.ts         # All game actions and state transitions
│   │   ├── share.ts                # URL-safe base64 encode/decode
│   │   └── word-database.ts        # 5 word packs, 15 words each
│   │
│   └── components/
│       ├── ClueList.tsx            # Across/Down clue panels with auto-scroll
│       ├── CompletionModal.tsx     # Animated win celebration modal
│       ├── CrosswordGrid.tsx       # Interactive grid with keyboard capture
│       ├── GameControls.tsx        # Sidebar: category, difficulty, actions
│       ├── Header.tsx              # App bar with logo and share button
│       ├── Timer.tsx               # MM:SS stopwatch
│       └── WordInputModal.tsx      # Custom word/clue entry form
│
└── tests/
    ├── crossword-generator.test.ts  # 13 tests: placement, numbering, validity
    ├── share.test.ts                # 9 tests: encode/decode round-trips
    ├── word-database.test.ts        # 16 tests: pack content, shuffle
    └── setup.ts                     # @testing-library/jest-dom setup
```

---

## Quick Start (Docker)

```bash
git clone https://github.com/AgastyaTeja1/project-2026-06-15-crossword-forge.git
cd project-2026-06-15-crossword-forge
cp .env.example .env
docker-compose up -d
```

Open **http://localhost:3000** — select a topic, click **Start Puzzle**, and solve!

---

## Local Dev Setup

### Prerequisites

- Node.js 20+
- npm 10+

### Install

```bash
npm install --legacy-peer-deps
```

### Run dev server

```bash
npm run dev
# → http://localhost:5173
```

### Build for production

```bash
npm run build
npm run preview    # serve the dist/ folder locally
```

### Run tests

```bash
npm test           # run once
npm run test:watch # watch mode
```

### Lint

```bash
npm run lint
npm run lint:fix
```

---

## Environment Variables

| Variable | Required | Default | Description | Example |
|---|---|---|---|---|
| *(none)* | — | — | The app is fully client-side with no required env vars | — |

Future optional variables (not yet wired):

| Variable | Required | Default | Description |
|---|---|---|---|
| `VITE_OPENAI_API_KEY` | No | — | Future: AI-generated clues from word list |

---

## API Documentation

Crossword Forge is a pure frontend SPA — there are no REST API endpoints. All logic runs in the browser.

**Share URL format:**

```
https://yourdomain.com/?puzzle=<base64-encoded-puzzle>
```

The `puzzle` query parameter contains a URL-safe base64 JSON blob:

```json
{
  "words": [
    { "t": "EAGLE", "c": "Bird of prey with exceptional vision" },
    { "t": "TIGER", "c": "Striped Asian big cat" }
  ],
  "category": "animals"
}
```

**Client-side functions (src/lib/share.ts):**

| Function | Signature | Description |
|---|---|---|
| `encodePuzzle` | `(words: WordEntry[], category: string) → string` | Encode puzzle to URL-safe base64 |
| `decodePuzzle` | `(encoded: string) → { words, category } \| null` | Decode; returns null on invalid input |
| `getShareUrl` | `(words: WordEntry[], category: string) → string` | Full URL with `?puzzle=...` param |
| `getPuzzleFromUrl` | `() → { words, category } \| null` | Extract puzzle from current URL |

---

## Database Schema

This is a frontend-only app with no persistent database. All data lives in browser memory. The word packs are static TypeScript constants in `src/lib/word-database.ts`.

**Word pack structure:**

```
WordPack
├── category: 'animals' | 'science' | 'geography' | 'food' | 'tech' | 'custom'
├── name: string
├── emoji: string
└── words: WordEntry[]
         ├── text: string       (uppercase, A-Z only, 4–9 letters)
         ├── clue: string       (non-empty)
         └── category: string

CrosswordPuzzle (runtime, in memory)
├── grid: Cell[][]
│        ├── letter: string | null  (null = black cell)
│        ├── userLetter: string     (what the player typed)
│        ├── isBlack: boolean
│        ├── number: number | null  (clue number, if start of word)
│        ├── acrossWord: number | null
│        └── downWord: number | null
├── placedWords: PlacedWord[]
│               ├── word: WordEntry
│               ├── row, col: number
│               ├── direction: 'across' | 'down'
│               └── number: number
├── rows, cols: number
├── acrossClues: PlacedWord[]
└── downClues: PlacedWord[]
```

---

## Deployment Guide

### Fly.io

```bash
fly launch --name crossword-forge
fly deploy
```

### Railway

1. Connect your GitHub repo in the Railway dashboard
2. Set build command: `npm install --legacy-peer-deps && npm run build`
3. Set start command: (use Docker — Railway detects the Dockerfile automatically)
4. Deploy → Railway assigns a `*.railway.app` URL

### DigitalOcean App Platform

1. Create an App → select your GitHub repo
2. Select **Dockerfile** as the build method
3. Set HTTP port to `80`
4. Deploy

### Self-hosted VPS

```bash
docker-compose up -d
# App is now at http://your-server:3000
# Add nginx/Caddy reverse proxy for HTTPS
```

### Vercel / Netlify (static)

```bash
npm run build
# Upload dist/ to Vercel or Netlify as a static site
# Set redirect rule: /* → /index.html (for SPA)
```

---

## Design System

### Color Palette

| Token | Value | Usage |
|---|---|---|
| Background | `#020617` (slate-950) | Page background |
| Surface | `rgba(255,255,255,0.05)` | Cards, sidebars |
| Border | `rgba(255,255,255,0.10)` | Card borders |
| Accent primary | `#7c3aed` (violet-600) | Buttons, selected cell |
| Accent highlight | `rgba(139,92,246,0.25)` | Highlighted word cells |
| Correct | `#16a34a` (green-700) / `#4ade80` text | Checked correct cells |
| Incorrect | `#991b1b` (red-800) / `#f87171` text | Checked wrong cells |
| Revealed | `#1e3a5f` / `#93c5fd` text | Hint-revealed cells |

### Typography

- **System font stack** for body text (SF Pro → Segoe UI → Roboto → Arial)
- **Monospace** for the timer and cell numbers
- **Gradient text** (`from-violet-300 to-purple-400`) for the logo

### Design Trends Implemented

1. **Glassmorphism** — `backdrop-blur-md bg-white/5 border border-white/10` on all panel cards
2. **Motion UI** — Framer Motion spring animations on modal entrance, grid appearance, completion celebration; staggered star animations
3. **Micro-interactions** — `active:scale-95 transition-all` on buttons; cell hover effects with border colour transition; `whileHover/whileTap` on primary actions
4. **Gradient accents** — gradient border glow on focused elements; gradient fill on primary button and logo text; radial gradient background blobs
5. **Skeleton / loading states** — spinning ring animation during puzzle generation

---

## Performance

- **Bundle size**: 297 kB JS (95 kB gzipped) including Framer Motion
- **Build time**: ~1.8 s (Vite with esbuild)
- **Generation time**: <1 ms for a 10-word crossword (pure JS algorithm, synchronous)
- **Rendering**: CSS Grid for the crossword — no canvas, so DOM diffing is minimal
- **No network requests** at runtime — fully offline-capable after first load
- **nginx gzip** enabled for JS, CSS, and other text assets
- **Immutable cache headers** on versioned JS/CSS assets (1-year expiry)
- **SPA fallback** in nginx handles client-side URL routing

---

## Security

- **No user data collected** — no cookies, no localStorage, no backend
- **Input sanitisation** — custom word input strips non-A-Z characters with `.replace(/[^A-Z]/g, '')`
- **URL decode safety** — `decodePuzzle` wraps all JSON.parse in try/catch; malformed or too-long payloads return null
- **nginx security headers**:
  - `X-Frame-Options: SAMEORIGIN`
  - `X-Content-Type-Options: nosniff`
  - `Referrer-Policy: strict-origin-when-cross-origin`
- **No eval, no dynamic imports, no external scripts** at runtime

---

## Known Limitations

- The greedy placement algorithm may not find intersections for all words, especially if word lists have few shared letters. The puzzle will include only the words that could be successfully placed (minimum 2).
- Very short words (3 letters) have fewer intersection opportunities and are more likely to be skipped.
- The share URL does not encode the player's in-progress answers — only the puzzle definition.
- No server-side persistence; refreshing the page resets the timer and answers.
- Puzzle generation is non-deterministic (random shuffle before placement) so the same word list may produce different grids on different runs.
- The custom word modal is limited to 15 words.

---

## Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feat/your-feature`
3. Make changes with full TypeScript types and tests
4. Run `npm test` and `npm run lint` — all must pass
5. Submit a PR with a clear description of the change

### Coding standards

- TypeScript strict mode — no `any`, no type assertions without comment
- Pure functions in `lib/` — no side-effects, easy to test
- React components with named exports and explicit prop interfaces
- Tailwind utilities only (no inline style except for dynamic values)
- Tests cover happy path + at least one error path per function

---

## License

MIT © 2026 Crossword Forge
