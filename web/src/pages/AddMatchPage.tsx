import { useState, useEffect, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { createMatch } from '../api/matches'
import { listPlayers } from '../api/players'
import type { Player } from '../api/players'
import Input from '../components/Input'
import Button from '../components/Button'
import { getSeasonOptions, DEFAULT_SEASON } from '../lib/seasons'

const SEASON_OPTIONS = getSeasonOptions(2)

export default function AddMatchPage() {
  const navigate = useNavigate()

  const [opponent, setOpponent]     = useState('')
  const [matchDate, setMatchDate]   = useState('')
  const [matchTime, setMatchTime]   = useState('15:00')
  const [season, setSeason]         = useState(DEFAULT_SEASON)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError]           = useState<string | null>(null)

  // Roster selection
  const [allPlayers, setAllPlayers]       = useState<Player[]>([])
  const [selectedIds, setSelectedIds]     = useState<Set<number>>(new Set())
  const [playersLoading, setPlayersLoading] = useState(true)

  useEffect(() => {
    listPlayers()
      .then(res => {
        const active = res.data.filter(p => p.is_active)
        setAllPlayers(active)
        // Pre-select all active players
        setSelectedIds(new Set(active.map(p => p.id)))
      })
      .catch(() => { /* no players is fine */ })
      .finally(() => setPlayersLoading(false))
  }, [])

  function togglePlayer(id: number) {
    setSelectedIds(prev => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!opponent.trim()) { setError('Opponent name is required'); return }
    if (!matchDate)        { setError('Match date is required'); return }

    setError(null)
    setSubmitting(true)

    try {
      const match = await createMatch({
        opponent: opponent.trim(),
        match_date: `${matchDate}T${matchTime}:00`,
        season: season || DEFAULT_SEASON,
        player_ids: Array.from(selectedIds),
      })
      navigate(`/matches/${match.id}`, { replace: true })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create match')
      setSubmitting(false)
    }
  }

  return (
    <>
      <div className="back-header">
        <button className="back-header__btn" aria-label="Go back" onClick={() => navigate(-1)}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M19 12H5M12 19l-7-7 7-7" />
          </svg>
        </button>
        <h1 className="back-header__title">New Match</h1>
      </div>

      <form className="form" onSubmit={handleSubmit} noValidate>
        <Input
          label="Opponent"
          placeholder="e.g. FC Rivals"
          value={opponent}
          onChange={(e) => setOpponent(e.target.value)}
          autoCapitalize="words"
          autoComplete="off"
          required
        />
        <Input
          label="Date"
          type="date"
          value={matchDate}
          onChange={(e) => setMatchDate(e.target.value)}
          required
        />
        <Input
          label="Kick-off time"
          type="time"
          value={matchTime}
          onChange={(e) => setMatchTime(e.target.value)}
        />
        <div className="input-field">
          <span className="input-field__label">Season</span>
          <select
            className="player-select"
            value={season}
            onChange={e => setSeason(e.target.value)}
          >
            {SEASON_OPTIONS.map(s => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>

        {/* Roster picker */}
        {!playersLoading && allPlayers.length > 0 && (
          <div className="roster-picker">
            <div className="roster-picker__header">
              <span className="roster-picker__label">Roster</span>
              <span className="roster-picker__count">{selectedIds.size} / {allPlayers.length}</span>
            </div>
            <div className="roster-picker__grid">
              {allPlayers.map(p => {
                const selected = selectedIds.has(p.id)
                const initials = `${p.first_name[0] ?? ''}${p.last_name[0] ?? ''}`.toUpperCase()
                return (
                  <button
                    key={p.id}
                    type="button"
                    className={`roster-chip${selected ? ' roster-chip--selected' : ''}`}
                    onClick={() => togglePlayer(p.id)}
                    aria-pressed={selected}
                  >
                    <span className="roster-chip__avatar">{initials}</span>
                    <span className="roster-chip__name">
                      {p.first_name} {p.last_name}
                    </span>
                    {p.jersey_number != null && (
                      <span className="roster-chip__jersey">#{p.jersey_number}</span>
                    )}
                  </button>
                )
              })}
            </div>
          </div>
        )}

        {error && (
          <p className="input-field__message input-field__message--error" role="alert">{error}</p>
        )}

        <div className="form__actions">
          <Button type="submit" fullWidth loading={submitting}>Save Match</Button>
          <Button type="button" variant="ghost" fullWidth onClick={() => navigate(-1)}>Cancel</Button>
        </div>
      </form>
    </>
  )
}
