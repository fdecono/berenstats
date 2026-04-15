import { useState, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { useMatches } from '../hooks/useMatches'
import MatchCard from '../components/MatchCard'
import { getSeasonOptions, DEFAULT_SEASON } from '../lib/seasons'

const ALL_SEASONS = ''
const SEASON_OPTIONS = [{ value: ALL_SEASONS, label: 'All seasons' }, ...getSeasonOptions(2).map(s => ({ value: s, label: s }))]

export default function MatchesPage() {
  const navigate = useNavigate()
  const { matches, loading, error, refresh } = useMatches({})
  const [season, setSeason] = useState(ALL_SEASONS)

  const filtered = useMemo(() => {
    if (!season) return matches
    return matches.filter(m => m.season === season)
  }, [matches, season])

  return (
    <div className="page">
      {/* Header */}
      <div className="page__header">
        <h1 className="page__title">Matches</h1>
        <select
          className="player-select"
          style={{ width: 'auto', fontSize: 'var(--text-sm)', padding: '4px 28px 4px 10px' }}
          value={season}
          onChange={e => setSeason(e.target.value)}
        >
          {SEASON_OPTIONS.map(s => (
            <option key={s.value || 'all'} value={s.value}>{s.label}</option>
          ))}
        </select>
      </div>

      {/* Content */}
      {loading && (
        <div className="list">
          {[1, 2, 3].map((i) => (
            <div key={i} className="skeleton-card" aria-hidden="true" />
          ))}
        </div>
      )}

      {!loading && error && (
        <div className="empty-state">
          <svg className="empty-state__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} aria-hidden="true">
            <circle cx="12" cy="12" r="10" />
            <path strokeLinecap="round" d="M12 8v4M12 16h.01" />
          </svg>
          <p className="empty-state__title">Couldn't load matches</p>
          <p className="empty-state__text">{error}</p>
          <button className="btn btn--ghost btn--sm" onClick={refresh} style={{ marginTop: 8 }}>
            Try again
          </button>
        </div>
      )}

      {!loading && !error && matches.length === 0 && filtered.length === 0 && (
        <div className="empty-state">
          <svg className="empty-state__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} aria-hidden="true">
            <circle cx="12" cy="12" r="10" />
            <path strokeLinecap="round" d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20M2 12h20" />
          </svg>
          <p className="empty-state__title">No matches yet</p>
          <p className="empty-state__text">Tap + to log your first match.</p>
        </div>
      )}

      {!loading && !error && filtered.length > 0 && (
        <div className="list">
          {filtered.map((match) => (
            <MatchCard key={match.id} match={match} />
          ))}
        </div>
      )}

      {!loading && !error && matches.length > 0 && filtered.length === 0 && (
        <div className="empty-state">
          <p className="empty-state__title">No matches in {season}</p>
          <button className="btn btn--ghost btn--sm" onClick={() => setSeason(ALL_SEASONS)} style={{ marginTop: 8 }}>
            Show all seasons
          </button>
        </div>
      )}

      {/* FAB */}
      <button
        className="fab"
        aria-label="Add match"
        onClick={() => navigate('/matches/new')}
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M12 5v14M5 12h14" />
        </svg>
      </button>
    </div>
  )
}
