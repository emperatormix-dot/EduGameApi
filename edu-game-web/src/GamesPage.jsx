import { Link } from 'react-router-dom'
import MemoryGame from './MemoryGame'
import SequenceGame from './SequenceGame'
import PairMatchGame from './PairMatchGame'

export default function GamesPage({
  registeredUser,
  logoutUser,
  leaderboardTop10,
  gameReward,
  sequenceGameReward
}) {
  return (
    <div className="page">
      <header className="hero hero-split">
        <div>
          <p className="eyebrow">EduGame Dashboard</p>
          <h1>Панель пользователя {registeredUser?.name || 'Гость'}</h1>
          <p>Здесь находятся игры и лидерборд.</p>
        </div>

        <div className="hero-card">
          <div className="hero-card-title">Навигация</div>
          <div className="top-nav">
            <Link to="/profile">Профиль</Link>
            <button className="secondary-button" onClick={logoutUser}>
              Выйти
            </button>
          </div>
        </div>
      </header>

      <section className="card">
        <div className="section-head">
          <h2>Игры</h2>
          <span>Основная страница</span>
        </div>

        <MemoryGame onReward={gameReward} />

        <div style={{ height: '16px' }} />

        <SequenceGame onReward={sequenceGameReward} />

        <div style={{ height: '16px' }} />

        <PairMatchGame onReward={gameReward} />
      </section>

      <section className="card">
        <div className="section-head">
          <h2>Лидерборд</h2>
          <span>Топ 10</span>
        </div>

        <div className="leaderboard-list">
          {leaderboardTop10?.length ? (
            leaderboardTop10.map((user, index) => (
              <div className="leader-row" key={user.id ?? `${user.name}-${index}`}>
                <div className="rank">#{index + 1}</div>
                <div className="leader-info">
                  <h3>{user.name}</h3>
                  <p>{user.points} очков • уровень {user.level}</p>
                </div>
              </div>
            ))
          ) : (
            <p>Пока пользователей нет</p>
          )}
        </div>
      </section>
    </div>
  )
}