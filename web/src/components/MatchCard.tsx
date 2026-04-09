import { Link } from 'react-router-dom'
import type { Match } from '../api/matches'
import Badge from './Badge'
import type { BadgeVariant } from './Badge'
import { TEAM_NAME } from '../config'

function statusBadge(status: Match['status']): { variant: BadgeVariant; label: string } {
  switch (status) {
    case 'scheduled':   return { variant: 'info', label: 'Upcoming' }
    case 'in_progress': return { variant: 'warning', label: 'Live' }
    case 'completed':   return { variant: 'success', label: 'FT' }
    case 'cancelled':   return { variant: 'error', label: 'Cancelled' }
  }
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' })
}

function formatTime(iso: string): string {
  return new Date(iso).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })
}

interface MatchCardProps {
  match: Match
}

export default function MatchCard({ match }: MatchCardProps) {
  const { variant, label } = statusBadge(match.status)
  const isCompleted = match.status === 'completed'

  return (
    <Link to={`/matches/${match.id}`} className="match-card" aria-label={`vs ${match.opponent} — ${label}`}>
      <div className="match-card__meta">
        <span className="match-card__date">{formatDate(match.match_date)}</span>
        <Badge variant={variant}>{label}</Badge>
      </div>
      <div className="match-card__teams">
        <span className="match-card__team-name">{TEAM_NAME}</span>
        <div className="match-card__score">
          {isCompleted
            ? <span className="match-card__score-value">{match.home_score} – {match.away_score}</span>
            : <span className="match-card__score-time">{formatTime(match.match_date)}</span>
          }
        </div>
        <span className="match-card__team-name match-card__team-name--right">{match.opponent}</span>
      </div>
    </Link>
  )
}
