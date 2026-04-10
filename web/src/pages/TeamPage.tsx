import { useNavigate } from 'react-router-dom'
import { usePlayers } from '../hooks/usePlayers'
import PlayerCard from '../components/PlayerCard'

export default function TeamPage() {
  const navigate = useNavigate()
  const { players, loading, error, refresh } = usePlayers()

  return (
    <div className="page">
      <div className="page__header">
        <h1 className="page__title">Team</h1>
        {players.length > 0 && (
          <span style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-muted)' }}>
            {players.filter(p => p.is_active).length} active · {players.length} total
          </span>
        )}
      </div>

      {loading && (
        <div className="list">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="skeleton-card" style={{ height: 64 }} aria-hidden="true" />
          ))}
        </div>
      )}

      {!loading && error && (
        <div className="empty-state">
          <p className="empty-state__title">Couldn't load players</p>
          <p className="empty-state__text">{error}</p>
          <button className="btn btn--ghost btn--sm" onClick={refresh} style={{ marginTop: 8 }}>Try again</button>
        </div>
      )}

      {!loading && !error && players.length === 0 && (
        <div className="empty-state">
          <svg className="empty-state__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2M9 7a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
          </svg>
          <p className="empty-state__title">No players yet</p>
          <p className="empty-state__text">Tap + to add your first player.</p>
        </div>
      )}

      {!loading && !error && players.length > 0 && (
        <div className="list">
          {/* Active players first, then inactive */}
          {[...players].sort((a, b) => Number(b.is_active) - Number(a.is_active)).map((player) => (
            <PlayerCard
              key={player.id}
              player={player}
              onClick={() => navigate(`/team/${player.id}`)}
            />
          ))}
        </div>
      )}

      {/* FAB */}
      <button
        className="fab"
        aria-label="Add player"
        onClick={() => navigate('/team/new')}
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M12 5v14M5 12h14" />
        </svg>
      </button>
    </div>
  )
}
