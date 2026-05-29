import { useEffect, useMemo, useRef, useState } from 'react'

const OPTIONS = [
  { id: 'red', label: 'Красный', color: '#ef4444' },
  { id: 'blue', label: 'Синий', color: '#3b82f6' },
  { id: 'green', label: 'Зелёный', color: '#22c55e' },
  { id: 'yellow', label: 'Жёлтый', color: '#eab308' },
  { id: 'purple', label: 'Фиолетовый', color: '#a855f7' },
  { id: 'orange', label: 'Оранжевый', color: '#f97316' }
]

const START_LENGTH = 3
const MAX_ROUNDS_FOR_REWARD = 5

const shufflePick = () => OPTIONS[Math.floor(Math.random() * OPTIONS.length)].id
const makeSequence = (length) => Array.from({ length }, shufflePick)

export default function SequenceGame({ onReward }) {
  const [round, setRound] = useState(1)
  const [sequence, setSequence] = useState(() => makeSequence(START_LENGTH))
  const [userInput, setUserInput] = useState([])
  const [status, setStatus] = useState('watching')
  const [activeId, setActiveId] = useState(null)
  const [message, setMessage] = useState('Смотри внимательно и повтори последовательность.')
  const [showIndex, setShowIndex] = useState(0)

  const timersRef = useRef([])

  const clearTimers = () => {
    timersRef.current.forEach(clearTimeout)
    timersRef.current = []
  }

  const startRound = (nextRound, nextSequence) => {
    clearTimers()
    setRound(nextRound)
    setSequence(nextSequence)
    setUserInput([])
    setStatus('watching')
    setActiveId(null)
    setShowIndex(0)
    setMessage(`Раунд ${nextRound}. Смотри последовательность.`)
  }

  const resetGame = () => {
    startRound(1, makeSequence(START_LENGTH))
  }

  const nextRound = () => {
    const next = round + 1
    const nextSequence = makeSequence(START_LENGTH + round)
    startRound(next, nextSequence)
  }

  useEffect(() => {
    clearTimers()
    setStatus('watching')
    setUserInput([])
    setActiveId(null)
    setShowIndex(0)

    const showStep = (index) => {
      if (index >= sequence.length) {
        const doneTimer = setTimeout(() => {
          setStatus('playing')
          setMessage('Теперь повтори последовательность.')
          setActiveId(null)
        }, 500)
        timersRef.current.push(doneTimer)
        return
      }

      const onTimer = setTimeout(() => {
        setActiveId(sequence[index])

        const offTimer = setTimeout(() => {
          setActiveId(null)
          setShowIndex(index + 1)
          showStep(index + 1)
        }, 450)

        timersRef.current.push(offTimer)
      }, index === 0 ? 600 : 250)

      timersRef.current.push(onTimer)
    }

    const firstDelay = setTimeout(() => {
      showStep(0)
    }, 300)

    timersRef.current.push(firstDelay)

    return clearTimers
  }, [sequence])

  const handlePick = (id) => {
    if (status !== 'playing') return

    const nextInput = [...userInput, id]
    setUserInput(nextInput)
    setActiveId(id)

    const index = nextInput.length - 1
    if (sequence[index] !== id) {
      clearTimers()
      setStatus('failed')
      setMessage('Неверно. Нажми "Обновить" чтобы начать заново.')
      return
    }

    if (nextInput.length === sequence.length) {
      clearTimers()
      setStatus('passed')
      setMessage('Отлично! Переходим на следующий раунд.')
      const nextTimer = setTimeout(() => {
        if (round >= MAX_ROUNDS_FOR_REWARD) onReward?.(20)
        nextRound()
      }, 1000)
      timersRef.current.push(nextTimer)
    }
  }

  useEffect(() => clearTimers, [])

  const progressText = useMemo(() => {
    if (status === 'passed') return 'Верно!'
    if (status === 'failed') return 'Ошибка'
    return `${userInput.length}/${sequence.length}`
  }, [status, userInput.length, sequence.length])

  return (
    <div className="card">
      <div className="section-head">
        <div>
          <h2>Sequence Game</h2>
          <span>{message}</span>
        </div>

        <div className="top-nav">
          <span>Раунд: {round}</span>
          <span>Прогресс: {progressText}</span>
          <button type="button" onClick={resetGame}>
            Обновить
          </button>
        </div>
      </div>

      <div className="sequence-board">
        {OPTIONS.map((item) => {
          const isActive = activeId === item.id
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handlePick(item.id)}
              className={`sequence-tile ${isActive ? 'sequence-flash' : ''}`}
              style={{ '--tile': item.color }}
              disabled={status !== 'playing'}
            >
              {item.label}
            </button>
          )
        })}
      </div>

      <div className="sequence-panel">
        <p>Запомни и повтори последовательность из {sequence.length} шагов.</p>
        <p>Сейчас показано: {Math.min(showIndex, sequence.length)}/{sequence.length}</p>
        <p>
          Статус: {status === 'watching' ? 'Смотрим' : status === 'playing' ? 'Играем' : status === 'passed' ? 'Раунд пройден' : 'Ошибка'}
        </p>
      </div>
    </div>
  )
}