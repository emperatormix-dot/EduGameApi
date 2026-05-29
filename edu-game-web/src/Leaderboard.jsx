export default function Leaderboard({
  players = [],
  title = 'Leaderboard',
  subtitle = 'Top players this week'
}) {
  const sortedPlayers = [...players].sort(
    (a, b) => Number(b.points ?? 0) - Number(a.points ?? 0)
  )

  return (
    <section className="leaderboard-card">
      <div className="leaderboard-header">
        <div>
          <h3>{title}</h3>
          <span>{subtitle}</span>
        </div>
      </div>

      <div className="leaderboard-list">
        {sortedPlayers.map((player, index) => {
          const rank = index + 1
          const rowClass =
            rank === 1
              ? 'leaderboard-row leaderboard-row-top'
              : rank === 2
                ? 'leaderboard-row leaderboard-row-second'
                : rank === 3
                  ? 'leaderboard-row leaderboard-row-third'
                  : 'leaderboard-row'

          return (
            <div key={player.id ?? `${player.name}-${rank}`} className={rowClass}>
              <div className="leaderboard-rank">{rank}</div>

              <div className="leaderboard-player">
                <strong>{player.name}</strong>
                <small>
                  {player.games ?? 0} games • {player.streak ?? 0} day streak
                </small>
              </div>

              <div className="leaderboard-score">{Number(player.points ?? 0)} pts</div>

              <div className="leaderboard-badge">
                {rank === 1 ? 'Gold' : rank === 2 ? 'Silver' : rank === 3 ? 'Bronze' : 'Rising'}
              </div>
            </div>
          )
        })}
      </div>
    </section>
  )
}