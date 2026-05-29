import { useMemo, useState } from 'react'

const ROUNDS = [
  {
    prompt: 'Найди лишний элемент',
    items: ['Apple', 'Banana', 'Orange', 'Car'],
    oddIndex: 3,
    hint: 'Один из предметов не фрукт.',
    reward: 25
  },
  {
    prompt: 'Найди лишний элемент',
    items: ['Cat', 'Dog', 'Rabbit', 'Plane'],
    oddIndex: 3,
    hint: 'Один из предметов не животное.',
    reward: 25
  },
  {
    prompt: 'Найди лишний элемент',
    items: ['Blue', 'Red', 'Green', 'Chair'],
    oddIndex: 3,
    hint: 'Один из предметов не цвет.',
    reward: 30
  },
  {
    prompt: 'Найди лишний элемент',
    items: ['2', '4', '6', '9'],
    oddIndex: 3,
    hint: 'Одна из цифр нечетная.',
    reward: 30
  },
  {
    prompt: 'Найди лишний элемент',
    items: ['Circle', 'Square', 'Triangle', 'Apple'],
    oddIndex: 3,
    hint: 'Один из предметов не фигура.',
    reward: 30
  }
]

function shuffle(array) {
  const copy = [...array]
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}

export default function OddOneOutGame({ onReward }) {
  const [roundIndex, setRoundIndex] = useState(0)
  const [selected, setSelected] = useState(null)
  const [feedback, setFeedback] = useState('Нажми Start и найди лишний элемент.')
  const [score, setScore] = useState(0)
  const [locked, setLocked] = useState(false)

  const round = useMemo(() => {
    const base = ROUNDS[roundIndex % ROUNDS.length]
    const items = base.items.map((item, index) => ({
      label: item,
      isOdd: index === base.oddIndex,
      id: `${base.prompt}-${item}-${index}`
    }))

    return {
      ...base,
      items: shuffle(items)
    }
  }, [roundIndex])

  const startNextRound = () => {
    setSelected(null)
    setLocked(false)
    setFeedback('Выбирай лишний элемент.')
    setRoundIndex((prev) => prev + 1)
  }

  const handlePick = (item) => {
    if (locked) return
    setSelected(item.id)

    if (item.isOdd) {
      setLocked(true)
      setScore((prev) => prev + 1)
      onReward?.(item.reward ?? round.reward)
      setFeedback(`Верно! +${item.reward ?? round.reward} points`)
      return
    }

    setLocked(true)
    setFeedback('Неверно. Попробуй следующий раунд.')
  }

  const resetGame = () => {
    setRoundIndex(0)
    setSelected(null)
    setLocked(false)
    setScore(0)
    setFeedback('Нажми Start и найди лишний элемент.')
  }

  return (
    <section className="card odd-game">
      <div className="section-head">
        <div>
          <h2>Odd One Out</h2>
          <span>Найди элемент, который не подходит к остальным</span>
        </div>
      </div>

      <div className="odd-panel">
        <p className="odd-prompt">{round.prompt}</p>
        <p className="odd-hint">{round.hint}</p>

        <div className="odd-grid">
          {round.items.map((item) => {
            const isSelected = selected === item.id
            const className = [
              'odd-card',
              isSelected ? 'odd-card-selected' : '',
              locked && item.isOdd ? 'odd-card-correct' : '',
              locked && isSelected && !item.isOdd ? 'odd-card-wrong' : ''
            ]
              .filter(Boolean)
              .join(' ')

            return (
              <button
                key={item.id}
                type="button"
                className={className}
                onClick={() => handlePick(item)}
                disabled={locked && selected !== item.id}
              >
                {item.label}
              </button>
            )
          })}
        </div>

        <div className="odd-feedback">
          <strong>{feedback}</strong>
          <span>Score: {score}</span>
        </div>

        <div className="reaction-actions odd-actions">
          <button type="button" onClick={startNextRound}>
            Next round
          </button>
          <button type="button" onClick={resetGame}>
            Reset
          </button>
        </div>
      </div>
    </section>
  )
}