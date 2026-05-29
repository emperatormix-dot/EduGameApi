import { useMemo, useState } from 'react'

const PAIRS = [
  { id: 1, left: 'Apple', right: 'Red', hint: 'fruit' },
  { id: 2, left: 'Banana', right: 'Yellow', hint: 'fruit' },
  { id: 3, left: 'Grapes', right: 'Purple', hint: 'fruit' },
  { id: 4, left: 'Orange', right: 'Orange', hint: 'color' },
  { id: 5, left: 'Sun', right: 'Day', hint: 'time' },
  { id: 6, left: 'Moon', right: 'Night', hint: 'time' },
]

const shuffle = (arr) => [...arr].sort(() => Math.random() - 0.5)

const makeBoard = () => ({
  left: shuffle(PAIRS.map((p) => ({ id: p.id, text: p.left, pairId: p.id, hint: p.hint }))),
  right: shuffle(PAIRS.map((p) => ({ id: p.id, text: p.right, pairId: p.id, hint: p.hint }))),
})

export default function PairMatchGame({ onReward }) {
  const [board, setBoard] = useState(() => makeBoard())
  const [selectedLeft, setSelectedLeft] = useState(null)
  const [selectedRight, setSelectedRight] = useState(null)
  const [matchedIds, setMatchedIds] = useState([])
  const [attempts, setAttempts] = useState(0)
  const [message, setMessage] = useState('Выбери элемент слева и затем подходящий справа.')
  const [locked, setLocked] = useState(false)

  const resetGame = () => {
    setBoard(makeBoard())
    setSelectedLeft(null)
    setSelectedRight(null)
    setMatchedIds([])
    setAttempts(0)
    setLocked(false)
    setMessage('Игра перезапущена. Начинай заново.')
  }

  const allMatched = matchedIds.length === PAIRS.length

  const handleLeftClick = (item) => {
    if (locked || matchedIds.includes(item.pairId)) return
    setSelectedLeft(item)
    setMessage(`Слева выбрано: ${item.text}. Теперь выбери пару справа.`)
  }

  const handleRightClick = (item) => {
    if (locked || matchedIds.includes(item.pairId) || !selectedLeft) return

    setSelectedRight(item)
    setLocked(true)
    setAttempts((a) => a + 1)

    const isMatch = selectedLeft.pairId === item.pairId

    if (isMatch) {
      setMessage(`Верно: ${selectedLeft.text} — ${item.text}`)
      setTimeout(() => {
        setMatchedIds((prev) => {
          const next = [...prev, item.pairId]
          if (next.length === PAIRS.length) {
            onReward?.(20)
          }
          return next
        })
        setSelectedLeft(null)
        setSelectedRight(null)
        setLocked(false)
      }, 500)
    } else {
      setMessage(`Неверно: ${selectedLeft.text} не подходит к ${item.text}`)
      setTimeout(() => {
        setSelectedLeft(null)
        setSelectedRight(null)
        setLocked(false)
      }, 800)
    }
  }

  const leftItems = board.left
  const rightItems = board.right

  const completedCount = matchedIds.length

  return (
    <div className="card">
      <div className="section-head">
        <div>
          <h2>Pair Match Game</h2>
          <span>{message}</span>
        </div>

        <div className="top-nav">
          <span>Пары: {completedCount}/{PAIRS.length}</span>
          <span>Попытки: {attempts}</span>
          <button type="button" onClick={resetGame}>
            Обновить
          </button>
        </div>
      </div>

      <div className="pair-match-layout">
        <div className="pair-column">
          <h3>Слева</h3>
          <div className="pair-list">
            {leftItems.map((item) => {
              const isMatched = matchedIds.includes(item.pairId)
              const isSelected = selectedLeft?.id === item.id
              return (
                <button
                  key={item.id}
                  type="button"
                  className={`pair-item ${isMatched ? 'pair-item-matched' : ''} ${isSelected ? 'pair-item-selected' : ''}`}
                  onClick={() => handleLeftClick(item)}
                  disabled={isMatched || locked}
                >
                  <span>{item.text}</span>
                  <small>{item.hint}</small>
                </button>
              )
            })}
          </div>
        </div>

        <div className="pair-column">
          <h3>Справа</h3>
          <div className="pair-list">
            {rightItems.map((item) => {
              const isMatched = matchedIds.includes(item.pairId)
              const isSelected = selectedRight?.id === item.id
              return (
                <button
                  key={item.id}
                  type="button"
                  className={`pair-item pair-item-right ${isMatched ? 'pair-item-matched' : ''} ${isSelected ? 'pair-item-selected' : ''}`}
                  onClick={() => handleRightClick(item)}
                  disabled={isMatched || locked || !selectedLeft}
                >
                  <span>{item.text}</span>
                  <small>{item.hint}</small>
                </button>
              )
            })}
          </div>
        </div>
      </div>

      <div className="pair-footer">
        <p>{allMatched ? 'Все пары собраны!' : 'Собери все логические пары.'}</p>
      </div>
    </div>
  )
}