import type { Player } from '../api/players'

interface PlayerCardProps {
  player: Player
  onClick?: () => void
}

export default function PlayerCard({ player, onClick }: PlayerCardProps) {
  const initials = `${player.first_name[0] ?? ''}${player.last_name[0] ?? ''}`.toUpperCase()

  return (
    <div
      className={`player-card${onClick ? ' player-card--interactive' : ''}${!player.is_active ? ' player-card--inactive' : ''}`}
      onClick={onClick}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={onClick ? (e) => { if (e.key === 'Enter' || e.key === ' ') onClick() } : undefined}
      aria-label={`${player.first_name} ${player.last_name}${!player.is_active ? ' (inactive)' : ''}`}
    >
      <div className={`player-card__avatar${!player.is_active ? ' player-card__avatar--inactive' : ''}`}>
        {initials}
      </div>
      <div className="player-card__info">
        <span className="player-card__name">{player.first_name} {player.last_name}</span>
        {!player.is_active && (
          <span className="player-card__inactive-label">Inactive</span>
        )}
      </div>
      {player.jersey_number != null && (
        <span className="player-card__jersey">#{player.jersey_number}</span>
      )}
    </div>
  )
}
