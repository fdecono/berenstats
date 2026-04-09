import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useMatches } from '../hooks/useMatches'
import MatchCard from '../components/MatchCard'
import type { MatchStatus } from '../api/matches'

const STATUS_TABS: { label: string; value: MatchStatus | undefined }[] = [
  { label: 'All', value: undefined },
  { label: 'Upcoming', value: 'scheduled' },
  { label: 'Results', value: 'completed' },
]

export default function MatchesPage() {
  const navigate = useNavigate()
  const [activeStatus, setActiveStatus] = useState<MatchStatus | undefined>(undefined)
  const { matches, loading, error, refresh } = useMatches({ status: activeStatus })

  return (
    <div className="page">
      {/* Header */}
      <div className="page__header">
        <h1 className="page__title">Matches</h1>
      </div>

      {/* Status filter tabs */}
      <div className="tab-bar" role="tablist" aria-label="Filter matches">
        {STATUS_TABS.map((tab) => (
          <button
            key={tab.label}
            role="tab"
            aria-selected={activeStatus === tab.value}
            className={`tab-bar__tab${activeStatus === tab.value ? ' tab-bar__tab--active' : ''}`}
            onClick={() => setActiveStatus(tab.value)}
          >
            {tab.label}
          </button>
        ))}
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

      {!loading && !error && matches.length === 0 && (
        <div className="empty-state">
          <svg className="empty-state__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} aria-hidden="true">
            <circle cx="12" cy="12" r="10" />
            <path strokeLinecap="round" d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20M2 12h20" />
          </svg>
          <p className="empty-state__title">No matches yet</p>
          <p className="empty-state__text">Tap + to log your first match.</p>
        </div>
      )}

      {!loading && !error && matches.length > 0 && (
        <div className="list">
          {matches.map((match) => (
            <MatchCard key={match.id} match={match} />
          ))}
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
