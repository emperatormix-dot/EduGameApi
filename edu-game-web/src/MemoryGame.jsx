import { useMemo, useState } from 'react'

const makeDeck = () => {
  const values = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H']
  const deck = values.flatMap((value, index) => ([
    { id: index * 2 + 1, value },
    { id: index * 2 + 2, value }
  ]))

  return deck.sort(() => Math.random() - 0.5)
}

export default function MemoryGame({ onReward }) {
  const [cards, setCards] = useState(() => makeDeck())
  const [opened, setOpened] = useState([])
  const [matched, setMatched] = useState([])
  const [moves, setMoves] = useState(0)

  const resetGame = () => {
    setCards(makeDeck())
    setOpened([])
    setMatched([])
    setMoves(0)
  }

  const openCard = (card) => {
    if (opened.length === 2) return
    if (opened.some(c => c.id === card.id)) return
    if (matched.includes(card.value)) return

    const nextOpened = [...opened, card]
    setOpened(nextOpened)

    if (nextOpened.length === 2) {
      setMoves(prev => prev + 1)

      const [first, second] = nextOpened
      if (first.value === second.value) {
        setTimeout(() => {
          setMatched(prev => {
            const next = [...prev, first.value]
            if (next.length === 8) onReward?.(20)
            return next
          })
          setOpened([])
        }, 400)
      } else {
        setTimeout(() => setOpened([]), 700)
      }
    }
  }

  const completed = matched.length === 8

  return (
    <div className="card">
      <div className="section-head">
        <h2>Memory Game</h2>
        <div className="top-nav">
          <span>{completed ? 'Пройдено' : `Пары: ${matched.length}/8`}</span>
          <span>Ходы: {moves}</span>
          <button onClick={resetGame} type="button">
            Обновить
          </button>
        </div>
      </div>

      <div className="memory-grid">
        {cards.map((card) => {
          const isOpen = opened.some(c => c.id === card.id)
          const isMatched = matched.includes(card.value)

          return (
            <button
              key={card.id}
              onClick={() => openCard(card)}
              disabled={isMatched}
              className={`memory-card ${isOpen || isMatched ? 'memory-card-open' : ''}`}
            >
              {isOpen || isMatched ? card.value : '?'}
            </button>
          )
        })}
      </div>
    </div>
  )
}