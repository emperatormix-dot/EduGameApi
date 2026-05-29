import { useEffect, useRef, useState } from 'react'

const WAIT_MIN = 1500
const WAIT_MAX = 4500
const GOOD_TIME = 450
const MID_TIME = 700

function randomDelay() {
  return Math.floor(WAIT_MIN + Math.random() * (WAIT_MAX - WAIT_MIN))
}

export default function ReactionGame({ onReward }) {
  const [phase, setPhase] = useState('idle')
  const [message, setMessage] = useState('Нажми Start и жди зелёный экран.')
  const [reactionTime, setReactionTime] = useState(null)
  const [bestTime, setBestTime] = useState(null)
  const timerRef = useRef(null)
  const startTimeRef = useRef(null)
  const readyTimeRef = useRef(null)

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current)
    }
  }, [])

  const clearTimer = () => {
    if (timerRef.current) {
      clearTimeout(timerRef.current)
      timerRef.current = null
    }
  }

  const startRound = () => {
    clearTimer()
    setPhase('waiting')
    setReactionTime(null)
    setMessage('Жди зелёный цвет. Не кликай раньше времени.')
    startTimeRef.current = performance.now()

    timerRef.current = setTimeout(() => {
      setPhase('ready')
      readyTimeRef.current = performance.now()
      setMessage('КЛИКАЙ СЕЙЧАС!')
    }, randomDelay())
  }

  const handleClick = () => {
    if (phase === 'idle') {
      startRound()
      return
    }

    if (phase === 'waiting') {
      clearTimer()
      setPhase('idle')
      setMessage('Слишком рано! Нажми Start и попробуй снова.')
      setReactionTime(null)
      return
    }

    if (phase === 'ready') {
      const time = Math.round(performance.now() - readyTimeRef.current)
      setReactionTime(time)
      setBestTime((prev) => (prev == null ? time : Math.min(prev, time)))
      setPhase('result')

      if (time <= GOOD_TIME) {
        onReward?.(35)
        setMessage(`Отлично! ${time} ms. +35 points`)
      } else if (time <= MID_TIME) {
        onReward?.(20)
        setMessage(`Неплохо! ${time} ms. +20 points`)
      } else {
        onReward?.(10)
        setMessage(`Можно быстрее. ${time} ms. +10 points`)
      }
      return
    }

    if (phase === 'result') {
      startRound()
    }
  }

  const resetGame = () => {
    clearTimer()
    setPhase('idle')
    setReactionTime(null)
    setMessage('Нажми Start и жди зелёный экран.')
  }

  return (
    <section className="game-card reaction-game">
      <div className="section-head">
        <div>
          <h2>Reaction Game</h2>
          <span>Проверь, насколько быстро ты реагируешь</span>
        </div>
      </div>

      <div
        className={`reaction-stage reaction-${phase}`}
        onClick={handleClick}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') handleClick()
        }}
      >
        <div className="reaction-center">
          <h3>{phase === 'idle' ? 'Start' : phase === 'waiting' ? 'Wait...' : phase === 'ready' ? 'Click!' : 'Again?'}</h3>
          <p>{message}</p>

          {reactionTime != null && (
            <div className="reaction-stats">
              <span>Reaction time: {reactionTime} ms</span>
              {bestTime != null && <span>Best: {bestTime} ms</span>}
            </div>
          )}

          <div className="reaction-actions">
            <button type="button" onClick={handleClick}>
              {phase === 'idle' ? 'Start' : phase === 'result' ? 'Play again' : 'Tap'}
            </button>
            <button type="button" onClick={resetGame}>
              Reset
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}