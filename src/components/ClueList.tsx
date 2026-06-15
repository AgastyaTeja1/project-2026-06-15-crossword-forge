import { useEffect, useRef } from 'react'
import type { FC } from 'react'
import type { Direction, PlacedWord } from '../types'

interface ClueListProps {
  acrossClues: PlacedWord[]
  downClues: PlacedWord[]
  selectedWordNumber: number | null
  selectedDirection: Direction
  onClueClick: (wordNumber: number, direction: Direction) => void
}

const ClueSection: FC<{
  title: string
  clues: PlacedWord[]
  direction: Direction
  selectedWordNumber: number | null
  selectedDirection: Direction
  onClueClick: (n: number, d: Direction) => void
}> = ({ title, clues, direction, selectedWordNumber, selectedDirection, onClueClick }) => {
  const activeRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (activeRef.current) {
      activeRef.current.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
    }
  }, [selectedWordNumber, selectedDirection])

  return (
    <div className="mb-4">
      <h3 className="text-xs font-semibold uppercase tracking-widest text-violet-400/80 mb-2 px-1">
        {title}
      </h3>
      <div className="space-y-0.5">
        {clues.map((pw) => {
          const isActive = selectedWordNumber === pw.number && selectedDirection === direction
          return (
            <button
              key={`${pw.number}-${direction}`}
              ref={isActive ? activeRef : undefined}
              onClick={() => onClueClick(pw.number, direction)}
              className={`w-full text-left px-2 py-1.5 rounded-lg text-sm transition-all duration-100
                ${
                  isActive
                    ? 'bg-violet-500/25 border border-violet-500/40 text-violet-100'
                    : 'text-white/60 hover:bg-white/5 hover:text-white/80 border border-transparent'
                }
              `}
            >
              <span className={`font-bold mr-1.5 ${isActive ? 'text-violet-300' : 'text-white/40'}`}>
                {pw.number}.
              </span>
              {pw.word.clue}
            </button>
          )
        })}
      </div>
    </div>
  )
}

const ClueList: FC<ClueListProps> = ({
  acrossClues,
  downClues,
  selectedWordNumber,
  selectedDirection,
  onClueClick,
}) => {
  return (
    <div className="h-full overflow-y-auto pr-1 scrollbar-thin">
      <ClueSection
        title="Across"
        clues={acrossClues}
        direction="across"
        selectedWordNumber={selectedWordNumber}
        selectedDirection={selectedDirection}
        onClueClick={onClueClick}
      />
      <ClueSection
        title="Down"
        clues={downClues}
        direction="down"
        selectedWordNumber={selectedWordNumber}
        selectedDirection={selectedDirection}
        onClueClick={onClueClick}
      />
    </div>
  )
}

export default ClueList
