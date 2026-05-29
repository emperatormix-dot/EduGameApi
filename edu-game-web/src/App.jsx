import { useEffect, useMemo, useState } from 'react'
import './App.css'

import AuthModal from './AuthModal'
import Leaderboard from './Leaderboard'
import MemoryGame from './MemoryGame'
import SequenceGame from './SequenceGame'
import PairMatchGame from './PairMatchGame'
import ReactionGame from './ReactionGame'
import OddOneOutGame from './OddOneOutGame'

const GAMES = [
  { id: 'memory', label: 'Memory Game' },
  { id: 'sequence', label: 'Sequence Game' },
  { id: 'pair', label: 'Pair Match Game' },
  { id: 'reaction', label: 'Reaction Game' },
  { id: 'odd', label: 'Odd One Out' }
]

const API_BASE = 'http://localhost:5000/api'
const SESSION_KEY = 'app_session_user_v1'

const DEFAULT_LEADERBOARD = [
  { id: 1, name: 'Alex', points: 2450, games: 18, streak: 7 },
  { id: 2, name: 'Mira', points: 2310, games: 16, streak: 5 },
  { id: 3, name: 'Oleg', points: 2190, games: 15, streak: 4 },
  { id: 4, name: 'Nina', points: 2040, games: 14, streak: 3 },
  { id: 5, name: 'Artem', points: 1930, games: 13, streak: 2 }
]

function loadSessionUser() {
  try {
    const raw = localStorage.getItem(SESSION_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

function saveSessionUser(user) {
  localStorage.setItem(SESSION_KEY, JSON.stringify(user))
}

function clearSessionUser() {
  localStorage.removeItem(SESSION_KEY)
}

async function apiGet(path) {
  const response = await fetch(`${API_BASE}${path}`, {
    method: 'GET',
    headers: { 'Content-Type': 'application/json' }
  })

  const data = await response.json().catch(() => null)

  if (!response.ok) {
    throw new Error(data?.message || 'Request failed')
  }

  return data
}

async function apiPut(path, body) {
  const response = await fetch(`${API_BASE}${path}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  })

  const data = await response.json().catch(() => null)

  if (!response.ok) {
    throw new Error(data?.message || 'Request failed')
  }

  return data
}

export default function App() {
  const [activeGame, setActiveGame] = useState('memory')
  const [activePage, setActivePage] = useState('home')
  const [authOpen, setAuthOpen] = useState(false)
  const [activeUser, setActiveUser] = useState(() => loadSessionUser())
  const [points, setPoints] = useState(() => Number(loadSessionUser()?.points ?? 0))
  const [dailyRewardClaimed, setDailyRewardClaimed] = useState(false)
  const [leaderboardPlayers, setLeaderboardPlayers] = useState(DEFAULT_LEADERBOARD)

  useEffect(() => {
    const loadCurrentUser = async () => {
      const session = loadSessionUser()
      if (!session) return

      try {
        const me = await apiGet('/auth/me')
        const nextUser = {
          ...session,
          ...me,
          points: Number(me.points ?? me.Points ?? session.points ?? 0)
        }
        setActiveUser(nextUser)
        setPoints(nextUser.points)
        saveSessionUser(nextUser)
      } catch {
        setActiveUser(session)
        setPoints(Number(session.points ?? 0))
      }
    }

    loadCurrentUser()
  }, [])

  useEffect(() => {
    const loadLeaderboard = async () => {
      try {
        const data = await apiGet('/users/leaderboard')
        if (Array.isArray(data) && data.length) {
          setLeaderboardPlayers(data)
        }
      } catch {
        setLeaderboardPlayers(DEFAULT_LEADERBOARD)
      }
    }

    loadLeaderboard()
  }, [points, activeUser])

  const refreshLeaderboard = async () => {
    try {
      const data = await apiGet('/users/leaderboard')
      if (Array.isArray(data) && data.length) {
        setLeaderboardPlayers(data)
      }
    } catch {
      setLeaderboardPlayers(DEFAULT_LEADERBOARD)
    }
  }

  const handleReward = async (value = 20) => {
    const currentUser = activeUser
    const nextPoints = points + value

    setPoints(nextPoints)

    if (!currentUser) return

    const updatedUser = { ...currentUser, points: nextPoints }
    setActiveUser(updatedUser)
    saveSessionUser(updatedUser)

    try {
      const saved = await apiPut(`/users/${currentUser.id}/points`, {
        points: nextPoints,
        level: updatedUser.level,
        streak: updatedUser.streak
      })

      const normalizedUser = {
        ...updatedUser,
        points: Number(saved.points ?? saved.Points ?? nextPoints),
        level: Number(saved.level ?? saved.Level ?? updatedUser.level ?? 1),
        streak: Number(saved.streak ?? saved.Streak ?? updatedUser.streak ?? 0)
      }

      setActiveUser(normalizedUser)
      setPoints(normalizedUser.points)
      saveSessionUser(normalizedUser)
      await refreshLeaderboard()
    } catch (error) {
      console.error('Failed to update points:', error)
    }
  }

  const openAuth = () => setAuthOpen(true)
  const closeAuth = () => setAuthOpen(false)

  const handleAuth = async (user) => {
    const normalizedUser = {
      ...user,
      points: Number(user.points ?? 0)
    }

    setActiveUser(normalizedUser)
    setPoints(normalizedUser.points)
    saveSessionUser(normalizedUser)
    setDailyRewardClaimed(false)
    setActivePage('home')
    setAuthOpen(false)
    await refreshLeaderboard()
  }

  const switchUser = () => {
    clearSessionUser()
    setActiveUser(null)
    setPoints(0)
    setDailyRewardClaimed(false)
    setAuthOpen(true)
    setActivePage('home')
  }

  const claimDailyReward = () => {
    if (dailyRewardClaimed) return
    setDailyRewardClaimed(true)
    handleReward(50)
  }

  const renderGame = () => {
    if (activeGame === 'memory') return <MemoryGame onReward={handleReward} />
    if (activeGame === 'sequence') return <SequenceGame onReward={handleReward} />
    if (activeGame === 'pair') return <PairMatchGame onReward={handleReward} />
    if (activeGame === 'reaction') return <ReactionGame onReward={handleReward} />
    if (activeGame === 'odd') return <OddOneOutGame onReward={handleReward} />
    return null
  }

  const profile = useMemo(() => {
    const name = activeUser?.name ?? 'Player'
    const level = Math.max(1, Math.floor(points / 120))
    const wins = Math.max(0, Math.floor(points / 35))
    const streak = activeUser?.streak ?? Math.min(7, Math.max(1, (points % 9) + 1))

    return { name, level, wins, streak }
  }, [activeUser, points])

  const profileBadges = [
    { title: 'Win Streak', value: `${profile.streak} days`, tone: 'primary' },
    { title: 'Games Won', value: profile.wins, tone: 'success' },
    { title: 'Level', value: profile.level, tone: 'warning' },
    { title: 'Total Points', value: points, tone: 'blue' }
  ]

  const weeklyStreak = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day, index) => ({
    day,
    active: index < Math.min(profile.streak, 7)
  }))

  const appLeaderboard = [...leaderboardPlayers]
    .map((player, index) => ({
      id: player.id ?? index,
      name: player.name ?? 'Player',
      points: Number(player.points ?? player.Points ?? 0),
      games: player.games ?? 12 + index * 2,
      streak: player.streak ?? Math.min(7, 2 + index),
      level: player.level ?? 1
    }))
    .sort((a, b) => b.points - a.points)

  if (activePage === 'profile') {
    return (
      <div className="app-shell">
        <header className="app-header">
          <div>
            <div className="eyebrow">Profile</div>
            <h1>{profile.name}</h1>
            <p>Твой личный центр прогресса, наград и ежедневной активности.</p>
          </div>

          <div className="header-actions">
            <div className="header-stats">
              <div className="header-stat">
                <span>Points</span>
                <strong>{points}</strong>
              </div>
              <div className="header-stat">
                <span>Level</span>
                <strong>{profile.level}</strong>
              </div>
            </div>

            <div className="top-nav">
              <button type="button" onClick={() => setActivePage('home')}>
                Back to games
              </button>
              <button type="button" onClick={switchUser}>
                Switch user
              </button>
            </div>
          </div>
        </header>

        <section className="profile-hero card">
          <div className="profile-avatar profile-avatar-large">
            {profile.name
              .split(' ')
              .map((part) => part[0])
              .join('')}
          </div>

          <div className="profile-hero-info">
            <h2>{profile.name}</h2>
            <p>Level {profile.level} • {profile.wins} wins • {profile.streak} day streak</p>
            <div className="profile-mini-row">
              <span>Current rank: Pro</span>
              <span>Next reward in 2 games</span>
            </div>
          </div>

          <div className="profile-progress">
            <div className="progress-head">
              <span>Level progress</span>
              <strong>68%</strong>
            </div>
            <div className="progress-bar">
              <div className="progress-fill" style={{ width: '68%' }} />
            </div>
            <small>Earn more points to unlock the next badge tier.</small>
          </div>
        </section>

        <section className="profile-grid">
          <div className="profile-section card">
            <div className="section-head">
              <div>
                <h2>Achievements</h2>
                <span>Твои бейджи и достижения</span>
              </div>
            </div>

            <div className="badge-grid">
              {profileBadges.map((badge) => (
                <div key={badge.title} className={`badge-card badge-${badge.tone}`}>
                  <span className="badge-icon">★</span>
                  <div>
                    <h3>{badge.title}</h3>
                    <p>{badge.value}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="profile-section card">
            <div className="section-head">
              <div>
                <h2>Daily reward</h2>
                <span>Забирай награду один раз в день</span>
              </div>
            </div>

            <div className="daily-reward-box">
              <div className="daily-reward-row">
                <div>
                  <h3>{dailyRewardClaimed ? 'Reward claimed' : '50 bonus points'}</h3>
                  <p>{dailyRewardClaimed ? 'Ты уже получил награду сегодня.' : 'Нажми кнопку и получи бонус за вход.'}</p>
                </div>
                <button type="button" onClick={claimDailyReward} disabled={dailyRewardClaimed}>
                  {dailyRewardClaimed ? 'Collected' : 'Claim reward'}
                </button>
              </div>

              <div className="reward-calendar">
                {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day, index) => (
                  <div key={day} className={`reward-day ${index === 6 ? 'reward-day-today' : ''} ${index < 4 || (index === 4 && dailyRewardClaimed) ? 'reward-day-done' : ''}`}>
                    <span>{day}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="profile-section card">
            <div className="section-head">
              <div>
                <h2>Streak</h2>
                <span>Активность по дням недели</span>
              </div>
            </div>

            <div className="streak-grid">
              {weeklyStreak.map((item) => (
                <div key={item.day} className={`streak-day ${item.active ? 'streak-day-active' : ''}`}>
                  <strong>{item.day}</strong>
                  <span>{item.active ? 'On' : 'Off'}</span>
                </div>
              ))}
            </div>

            <div className="streak-note">
              <p>Ты уже держишь серию в {profile.streak} дней. Не пропусти следующий вход, чтобы не потерять прогресс.</p>
            </div>
          </div>

          <div className="profile-section card">
            <div className="section-head">
              <div>
                <h2>Next milestone</h2>
                <span>Что ещё можно открыть</span>
              </div>
            </div>

            <div className="milestone-box">
              <h3>Unlock “Gold Trainer” badge</h3>
              <p>Осталось заработать 260 points и пройти ещё 2 игры без ошибки.</p>
              <div className="progress-bar">
                <div className="progress-fill" style={{ width: '72%' }} />
              </div>
            </div>
          </div>
        </section>

        <AuthModal open={authOpen} onClose={closeAuth} onAuth={handleAuth} />
      </div>
    )
  }

  return (
    <div className="app-shell">
      <header className="app-header">
        <div>
          <div className="eyebrow">Game Dashboard</div>
          <h1>Training Arena</h1>
          <p>Выбирай игру, зарабатывай очки и поднимайся в лидерборде.</p>
        </div>

        <div className="header-actions">
          <div className="header-stats">
            <div className="header-stat">
              <span>Points</span>
              <strong>{points}</strong>
            </div>
            <div className="header-stat">
              <span>Level</span>
              <strong>{profile.level}</strong>
            </div>
          </div>

          <div className="top-nav">
            <button type="button" onClick={() => setActivePage('profile')}>
              Profile
            </button>
            <button type="button" onClick={switchUser}>
              Switch user
            </button>
          </div>
        </div>
      </header>

      <nav className="game-tabs card">
        {GAMES.map((game) => (
          <button
            key={game.id}
            type="button"
            className={activeGame === game.id ? 'tab-active' : ''}
            onClick={() => setActiveGame(game.id)}
          >
            {game.label}
          </button>
        ))}
      </nav>

      <main className="layout-grid">
        <div className="main-column">{renderGame()}</div>

        <aside className="side-column">
          <Leaderboard
            players={appLeaderboard}
            title="Leaderboard"
            subtitle="Top players this week"
          />
        </aside>
      </main>

      <AuthModal open={authOpen} onClose={closeAuth} onAuth={handleAuth} />
    </div>
  )
}