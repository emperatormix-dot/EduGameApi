import { Link } from 'react-router-dom'

export default function ProfilePage({
  registeredUser,
  logoutUser,
  stats,
  userState,
  badges,
  weeklyActivity,
  weekDays,
  questsCompletedAll,
  claimDailyReward,
  dailyClaimed,
  completeQuest,
  completeLessonById,
  lessonRequirementsMet
}) {
  const quests = userState?.quests?.items || []
  const lessons = userState?.lessons || []
  const streak = userState?.streak || { current: 0, longest: 0 }
  const activity = weeklyActivity || {}

  return (
    <div className="page">
      <header className="hero hero-split">
        <div>
          <p className="eyebrow">EduGame Dashboard</p>
          <h1>Профиль {registeredUser?.name || 'Гость'}</h1>
          <p>Здесь собрана вся информация об аккаунте, прогрессе и активности.</p>
        </div>

        <div className="hero-card">
          <div className="hero-card-title">Навигация</div>
          <div className="top-nav">
            <Link to="/">Игры</Link>
            <Link to="/profile">Профиль</Link>
            <button className="secondary-button" onClick={logoutUser}>
              Выйти
            </button>
          </div>
        </div>
      </header>

      <section className="card">
        <div className="section-head">
          <h2>Профиль</h2>
          <span>Информация об аккаунте</span>
        </div>

        <div className="profile-modern">
          <div className="profile-avatar">
            {registeredUser?.name?.[0]?.toUpperCase() || '?'}
          </div>

          <div className="profile-info">
            <h3>{registeredUser?.name || 'Гость'}</h3>
            <p>Уровень {stats?.level ?? 1}</p>
            <p>{stats?.points ?? 0} очков</p>
          </div>

          <div className="profile-metrics">
            <div className="profile-metric">
              <span>Очки</span>
              <strong>{stats?.points ?? 0}</strong>
            </div>
            <div className="profile-metric">
              <span>Уровень</span>
              <strong>{stats?.level ?? 1}</strong>
            </div>
            <div className="profile-metric">
              <span>Уроки</span>
              <strong>{stats?.lessonsDone ?? 0}/{stats?.totalLessons ?? lessons.length}</strong>
            </div>
            <div className="profile-metric">
              <span>Квесты</span>
              <strong>{quests.filter(q => q.done).length}/{quests.length}</strong>
            </div>
            <div className="profile-metric">
              <span>Бейджи</span>
              <strong>{badges?.length ?? 0}</strong>
            </div>
            <div className="profile-metric">
              <span>Серия</span>
              <strong>{streak.current ?? 0}</strong>
            </div>
          </div>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2>Квесты дня</h2>
          <span>{quests.filter(q => q.done).length}/{quests.length} выполнено</span>
        </div>

        <div className="quests-list">
          {quests.length ? (
            quests.map((quest) => (
              <div className={`quest-item ${quest.done ? 'quest-done' : ''}`} key={quest.id}>
                <div className="quest-main">
                  <h3>{quest.title}</h3>
                  <p>{quest.description}</p>
                </div>
                <div className="quest-side">
                  <span>+{quest.reward} XP</span>
                  <button onClick={() => completeQuest(quest.id)} disabled={quest.done}>
                    {quest.done ? 'Выполнено' : 'Завершить'}
                  </button>
                </div>
              </div>
            ))
          ) : (
            <p>Квестов пока нет.</p>
          )}
        </div>

        <div className="quest-footer">
          <span>
            {questsCompletedAll ? `Бонус +20 XP получен` : 'Закрой все квесты, чтобы получить бонус'}
          </span>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2>Уроки</h2>
          <span>{lessons.filter(l => l.completed).length}/{lessons.length} завершено</span>
        </div>

        <div className="cards">
          {lessons.length ? (
            lessons.map((lesson) => {
              const checkpoints = lesson.checkpoints || []
              const completedCheckpoints = checkpoints.filter(cp => cp.done).length
              const checkpointsDone = checkpoints.every(cp => cp.done)
              const requirementReady = lessonRequirementsMet ? lessonRequirementsMet(lesson.id) : false
              const progress = lesson.completed
                ? 100
                : Math.round((completedCheckpoints / Math.max(checkpoints.length, 1)) * 100)

              return (
                <div className="lesson-card lesson-card-advanced" key={lesson.id}>
                  <div className="lesson-top">
                    <div>
                      <h3>{lesson.title}</h3>
                      <p>{lesson.description}</p>
                    </div>
                    <div className={`lesson-badge ${lesson.completed ? 'lesson-badge-done' : ''}`}>
                      {lesson.completed ? '✓' : `${progress}%`}
                    </div>
                  </div>

                  <div className="lesson-progress">
                    <div className="lesson-progress-fill" style={{ width: `${progress}%` }} />
                  </div>

                  <div className="lesson-checkpoints">
                    {checkpoints.map((cp) => (
                      <div className={`checkpoint-item ${cp.done ? 'checkpoint-done' : ''}`} key={cp.id}>
                        <span className="checkpoint-dot">{cp.done ? '✓' : '•'}</span>
                        <span>{cp.text}</span>
                      </div>
                    ))}
                  </div>

                  <div className="lesson-footer">
                    <div className="lesson-meta">
                      <span>
                        Статус:{' '}
                        {lesson.completed
                          ? 'Выполнен'
                          : requirementReady && checkpointsDone
                            ? 'Готов к завершению'
                            : 'Выполняется'}
                      </span>
                      <span>Награда: +{lesson.reward} очков</span>
                    </div>
                    <button
                      onClick={() => completeLessonById(lesson.id)}
                      disabled={lesson.completed || !requirementReady || !checkpointsDone}
                    >
                      {lesson.completed ? 'Пройдено' : 'Завершить урок'}
                    </button>
                  </div>
                </div>
              )
            })
          ) : (
            <p>Уроков пока нет.</p>
          )}
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2>Награда дня</h2>
          <span>{dailyClaimed ? 'Получена' : 'Доступна'}</span>
        </div>

        <p className="course-desc">Ежедневный бонус хранится отдельно для каждого пользователя.</p>

        <div className="daily-reward-row">
          <div className="daily-reward-badge">15 XP</div>
          <button onClick={claimDailyReward} disabled={dailyClaimed}>
            {dailyClaimed ? 'Уже забрано' : 'Забрать награду'}
          </button>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2>Серия дней</h2>
          <span>Longest {streak.longest}</span>
        </div>

        <div className="streak-main">
          <div className="streak-number">{streak.current}</div>
          <div>
            <p className="streak-label">дней подряд</p>
            <p className="streak-text">Это значение хранится только для текущего аккаунта.</p>
          </div>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2>Бейджи</h2>
          <span>{badges?.length ?? 0} открыто</span>
        </div>

        <div className="badge-grid">
          {badges?.length ? (
            badges.map((badge) => (
              <div className="badge-card active" key={badge.title}>
                <div className="badge-icon">★</div>
                <div>
                  <h3>{badge.title}</h3>
                  <p>{badge.text}</p>
                </div>
              </div>
            ))
          ) : (
            <p>Пока достижений нет.</p>
          )}
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2>Активность по дням</h2>
          <span>Последние 7 дней</span>
        </div>

        <div className="activity-table">
          <div className="activity-row activity-head">
            <span>Дата</span>
            <span>Награда</span>
            <span>Урок</span>
            <span>Игра</span>
          </div>

          {(weekDays || []).map((date) => {
            const row = activity[date] || {}
            return (
              <div className="activity-row" key={date}>
                <span>{date}</span>
                <span className={row.reward ? 'activity-on' : 'activity-off'}>{row.reward ? 'Да' : '—'}</span>
                <span className={row.lesson ? 'activity-on' : 'activity-off'}>{row.lesson ? 'Да' : '—'}</span>
                <span className={row.game ? 'activity-on' : 'activity-off'}>{row.game ? 'Да' : '—'}</span>
              </div>
            )
          })}
        </div>
      </section>
    </div>
  )
}