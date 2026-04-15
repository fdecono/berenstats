import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { getLeaderboard } from '../api/players'
import type { PlayerStats } from '../api/players'
import { getSeasonOptions, DEFAULT_SEASON } from '../lib/seasons'

type SortKey = 'goals' | 'assists' | 'matches_played' | 'yellow_cards' | 'red_cards' | 'mvp_wins'

const SORT_OPTIONS: { key: SortKey; label: string; short: string }[] = [
  { key: 'goals',          label: 'Goals',    short: 'G' },
  { key: 'assists',        label: 'Assists',  short: 'A' },
  { key: 'matches_played', label: 'Games',    short: 'GP' },
  { key: 'mvp_wins',       label: 'MVP',      short: 'MVP' },
]

const ALL_SEASONS = ''
const SEASON_OPTIONS = [{ value: ALL_SEASONS, label: 'All seasons' }, ...getSeasonOptions(2).map(s => ({ value: s, label: s }))]

export default function StatsPage() {
  const navigate = useNavigate()
  const [stats, setStats]       = useState<PlayerStats[]>([])
  const [loading, setLoading]   = useState(true)
  const [error, setError]       = useState<string | null>(null)
  const [sortBy, setSortBy]     = useState<SortKey>('goals')
  const [season, setSeason]     = useState(DEFAULT_SEASON)
  const [showInactive, setShowInactive] = useState(false)

  useEffect(() => {
    setLoading(true)
    setError(null)
    getLeaderboard(season)
      .then(res => setStats(Array.isArray(res?.data) ? res.data : []))
      .catch(() => setError('Could not load stats'))
      .finally(() => setLoading(false))
  }, [season])

  const filtered = stats.filter(s => showInactive || s.is_active)
  const sorted = [...filtered].sort((a, b) => {
    const diff = (b[sortBy] as number) - (a[sortBy] as number)
    if (diff !== 0) return diff
    // Secondary: alphabetical
    return `${a.last_name} ${a.first_name}`.localeCompare(`${b.last_name} ${b.first_name}`)
  })

  return (
    <div className="page">
      <div className="page__header">
        <h1 className="page__title">Stats</h1>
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

      {/* Sort tabs */}
      <div className="tab-bar" style={{ marginBottom: 'var(--space-2)' }}>
        {SORT_OPTIONS.map(opt => (
          <button
            key={opt.key}
            className={`tab-bar__tab${sortBy === opt.key ? ' tab-bar__tab--active' : ''}`}
            onClick={() => setSortBy(opt.key)}
          >
            {opt.label}
          </button>
        ))}
      </div>

      {loading && (
        <div className="list">
          {[1, 2, 3, 4, 5].map(i => (
            <div key={i} className="skeleton-card" style={{ height: 56 }} aria-hidden="true" />
          ))}
        </div>
      )}

      {!loading && error && (
        <div className="empty-state">
          <p className="empty-state__title">Couldn't load stats</p>
          <p className="empty-state__text">{error}</p>
        </div>
      )}

      {!loading && !error && sorted.length === 0 && (
        <div className="empty-state">
          <svg className="empty-state__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" d="M18 20V10M12 20V4M6 20v-6" />
          </svg>
          <p className="empty-state__title">No stats yet</p>
          <p className="empty-state__text">Stats will appear after matches are logged and completed.</p>
        </div>
      )}

      {!loading && !error && sorted.length > 0 && (
        <>
          {/* Table header */}
          <div className="stats-table-header">
            <span className="stats-table-header__player">Player</span>
            <span className="stats-table-header__col" title="Games played">GP</span>
            <span className="stats-table-header__col" title="Goals">G</span>
            <span className="stats-table-header__col" title="Assists">A</span>
            <span className="stats-table-header__col" title="Yellow cards">🟨</span>
            <span className="stats-table-header__col" title="Red cards">🟥</span>
            <span className="stats-table-header__col" title="MVP wins">⭐</span>
          </div>

          <div className="list">
            {sorted.map((s, i) => {
              const initials = `${s.first_name[0] ?? ''}${s.last_name[0] ?? ''}`.toUpperCase()
              const isTop = i === 0 && (s[sortBy] as number) > 0
              return (
                <div
                  key={s.player_id}
                  className={`stats-row${isTop ? ' stats-row--top' : ''}${!s.is_active ? ' stats-row--inactive' : ''}`}
                  onClick={() => navigate(`/team/${s.player_id}`)}
                  style={{ cursor: 'pointer' }}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') navigate(`/team/${s.player_id}`) }}
                >
                  <div className="stats-row__player">
                    <div className="player-card__avatar player-card__avatar--sm">{initials}</div>
                    <span className="stats-row__name">
                      {s.first_name} {s.last_name}
                      {s.jersey_number != null && <span className="stats-row__jersey">#{s.jersey_number}</span>}
                    </span>
                    {!s.is_active && <span className="stats-row__inactive-badge">Inactive</span>}
                  </div>
                  <span className={`stats-row__col${sortBy === 'matches_played' ? ' stats-row__col--active' : ''}`}>{s.matches_played}</span>
                  <span className={`stats-row__col${sortBy === 'goals' ? ' stats-row__col--active' : ''}`}>{s.goals}</span>
                  <span className={`stats-row__col${sortBy === 'assists' ? ' stats-row__col--active' : ''}`}>{s.assists}</span>
                  <span className={`stats-row__col${sortBy === 'yellow_cards' ? ' stats-row__col--active' : ''}`}>{s.yellow_cards}</span>
                  <span className={`stats-row__col${sortBy === 'red_cards' ? ' stats-row__col--active' : ''}`}>{s.red_cards}</span>
                  <span className={`stats-row__col${sortBy === 'mvp_wins' ? ' stats-row__col--active' : ''}`}>{s.mvp_wins}</span>
                </div>
              )
            })}
          </div>

          {/* Toggle inactive */}
          <div style={{ padding: 'var(--space-3) 0', textAlign: 'center' }}>
            <button
              className="btn btn--ghost btn--sm"
              onClick={() => setShowInactive(!showInactive)}
            >
              {showInactive ? 'Hide inactive players' : 'Show inactive players'}
            </button>
          </div>
        </>
      )}
    </div>
  )
}
