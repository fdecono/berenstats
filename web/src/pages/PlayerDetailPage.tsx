import { useState, useEffect, type FormEvent } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { getPlayer, getPlayerStats, updatePlayer, deletePlayer } from '../api/players'
import type { Player, PlayerStats } from '../api/players'
import { getSeasonOptions, DEFAULT_SEASON } from '../lib/seasons'
import Button from '../components/Button'
import Input from '../components/Input'

const ALL_SEASONS = ''
const SEASON_OPTIONS = [{ value: ALL_SEASONS, label: 'All seasons' }, ...getSeasonOptions(2).map(s => ({ value: s, label: s }))]

export default function PlayerDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const playerId = Number(id)

  const [player, setPlayer]       = useState<Player | null>(null)
  const [stats, setStats]         = useState<PlayerStats | null>(null)
  const [loading, setLoading]     = useState(true)
  const [error, setError]         = useState<string | null>(null)
  const [season, setSeason]       = useState(DEFAULT_SEASON)
  const [statsLoading, setStatsLoading] = useState(false)

  // Edit state
  const [editing, setEditing]         = useState(false)
  const [firstName, setFirstName]     = useState('')
  const [lastName, setLastName]       = useState('')
  const [jerseyNum, setJerseyNum]     = useState('')
  const [saving, setSaving]           = useState(false)
  const [saveError, setSaveError]     = useState<string | null>(null)
  const [showDelete, setShowDelete]   = useState(false)
  const [deleting, setDeleting]       = useState(false)

  useEffect(() => {
    if (!playerId) return
    setLoading(true)
    Promise.all([
      getPlayer(playerId),
      getPlayerStats(playerId, season),
    ])
      .then(([p, s]) => {
        setPlayer(p)
        setStats(s)
        setFirstName(p.first_name)
        setLastName(p.last_name)
        setJerseyNum(p.jersey_number != null ? String(p.jersey_number) : '')
      })
      .catch(() => setError('Could not load player'))
      .finally(() => setLoading(false))
  }, [playerId])

  // Reload stats when season changes (after initial load)
  useEffect(() => {
    if (!playerId || loading) return
    setStatsLoading(true)
    getPlayerStats(playerId, season)
      .then(setStats)
      .catch(() => {})
      .finally(() => setStatsLoading(false))
  }, [season])

  async function handleSave(e: FormEvent) {
    e.preventDefault()
    if (!firstName.trim()) { setSaveError('First name is required'); return }
    if (!lastName.trim())  { setSaveError('Last name is required');  return }
    setSaveError(null)
    setSaving(true)
    try {
      const updated = await updatePlayer(playerId, {
        first_name: firstName.trim(),
        last_name: lastName.trim(),
        jersey_number: jerseyNum ? Number(jerseyNum) : undefined,
      })
      setPlayer(updated)
      setEditing(false)
    } catch {
      setSaveError('Failed to save changes')
    } finally {
      setSaving(false)
    }
  }

  async function handleToggleActive() {
    if (!player) return
    try {
      const updated = await updatePlayer(playerId, { is_active: !player.is_active })
      setPlayer(updated)
    } catch {
      // silently ignore — button will snap back on next render
    }
  }

  async function handleDelete() {
    setDeleting(true)
    try {
      await deletePlayer(playerId)
      navigate('/team', { replace: true })
    } catch {
      setDeleting(false)
      setShowDelete(false)
    }
  }

  const initials = player
    ? `${player.first_name[0] ?? ''}${player.last_name[0] ?? ''}`.toUpperCase()
    : ''

  if (loading) {
    return (
      <>
        <div className="back-header">
          <button className="back-header__btn" aria-label="Go back" onClick={() => navigate(-1)}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M19 12H5M12 19l-7-7 7-7" />
            </svg>
          </button>
          <h1 className="back-header__title">Player</h1>
        </div>
        <div className="page" style={{ paddingTop: 'var(--space-4)' }}>
          <div className="skeleton-card" style={{ height: 120, borderRadius: 'var(--radius-xl)' }} />
          <div style={{ marginTop: 'var(--space-4)' }}>
            {[1, 2, 3, 4].map(i => (
              <div key={i} className="skeleton-card" style={{ height: 48, marginBottom: 'var(--space-2)' }} />
            ))}
          </div>
        </div>
      </>
    )
  }

  if (error || !player) {
    return (
      <>
        <div className="back-header">
          <button className="back-header__btn" aria-label="Go back" onClick={() => navigate(-1)}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M19 12H5M12 19l-7-7 7-7" />
            </svg>
          </button>
          <h1 className="back-header__title">Player</h1>
        </div>
        <div className="empty-state">
          <p className="empty-state__title">Player not found</p>
          <button className="btn btn--ghost btn--sm" onClick={() => navigate('/team')}>Back to team</button>
        </div>
      </>
    )
  }

  return (
    <>
      <div className="back-header">
        <button className="back-header__btn" aria-label="Go back" onClick={() => navigate(-1)}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M19 12H5M12 19l-7-7 7-7" />
          </svg>
        </button>
        <h1 className="back-header__title">
          {player.first_name} {player.last_name}
        </h1>
        <button
          className="back-header__action"
          onClick={() => setEditing(!editing)}
          aria-label={editing ? 'Cancel editing' : 'Edit player'}
        >
          {editing ? 'Cancel' : 'Edit'}
        </button>
      </div>

      <div className="page" style={{ paddingTop: 'var(--space-4)' }}>

        {/* Player avatar card */}
        {!editing && (
          <div className="player-detail-hero">
            <div className="player-card__avatar player-card__avatar--lg">{initials}</div>
            <div className="player-detail-hero__info">
              <h2 className="player-detail-hero__name">
                {player.first_name} {player.last_name}
              </h2>
              {player.jersey_number != null && (
                <span className="player-detail-hero__jersey">#{player.jersey_number}</span>
              )}
            </div>
            <button
              className={`active-toggle ${player.is_active ? 'active-toggle--active' : 'active-toggle--inactive'}`}
              onClick={handleToggleActive}
            >
              {player.is_active ? 'Active' : 'Inactive'}
            </button>
          </div>
        )}

        {/* Edit form */}
        {editing && (
          <form className="form" onSubmit={handleSave} noValidate>
            <Input
              label="First name"
              value={firstName}
              onChange={e => setFirstName(e.target.value)}
              autoCapitalize="words"
              required
            />
            <Input
              label="Last name"
              value={lastName}
              onChange={e => setLastName(e.target.value)}
              autoCapitalize="words"
              required
            />
            <Input
              label="Jersey number"
              type="number"
              inputMode="numeric"
              min="1"
              max="99"
              value={jerseyNum}
              onChange={e => setJerseyNum(e.target.value)}
              hint="Optional"
            />
            {saveError && (
              <p className="input-field__message input-field__message--error" role="alert">{saveError}</p>
            )}
            <div className="form__actions">
              <Button type="submit" fullWidth loading={saving}>Save changes</Button>
              <Button type="button" variant="ghost" fullWidth onClick={() => { setEditing(false); setSaveError(null) }}>
                Cancel
              </Button>
            </div>
          </form>
        )}

        {/* Season stats */}
        {!editing && (
          <div style={{ marginTop: 'var(--space-6)' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 'var(--space-3)' }}>
              <h3 style={{ fontSize: 'var(--text-base)', fontWeight: 'var(--font-semibold)', color: 'var(--color-text-primary)', margin: 0 }}>
                Season Stats
              </h3>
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
            {statsLoading ? (
              <div className="stats-grid">
                {[1, 2, 3, 4, 5, 6, 7].map(i => (
                  <div key={i} className="skeleton-card" style={{ height: 64 }} />
                ))}
              </div>
            ) : stats ? (
              <div className="stats-grid">
                <div className="stat-tile">
                  <span className="stat-tile__value">{stats.matches_played}</span>
                  <span className="stat-tile__label">Games</span>
                </div>
                <div className="stat-tile">
                  <span className="stat-tile__value">{stats.goals}</span>
                  <span className="stat-tile__label">Goals</span>
                </div>
                <div className="stat-tile">
                  <span className="stat-tile__value">{stats.assists}</span>
                  <span className="stat-tile__label">Assists</span>
                </div>
                <div className="stat-tile">
                  <span className="stat-tile__value">{stats.yellow_cards}</span>
                  <span className="stat-tile__label">🟨</span>
                </div>
                <div className="stat-tile">
                  <span className="stat-tile__value">{stats.red_cards}</span>
                  <span className="stat-tile__label">🟥</span>
                </div>
                <div className="stat-tile">
                  <span className="stat-tile__value">{stats.mvp_wins}</span>
                  <span className="stat-tile__label">MVP ⭐</span>
                </div>
                <div className="stat-tile">
                  <span className="stat-tile__value">{stats.mvp_points}</span>
                  <span className="stat-tile__label">MVP pts</span>
                </div>
              </div>
            ) : (
              <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-muted)' }}>
                No stats for this season.
              </p>
            )}
          </div>
        )}

        {/* Danger zone */}
        {!editing && (
          <div style={{ marginTop: 'var(--space-8)', borderTop: '1px solid var(--color-border)', paddingTop: 'var(--space-4)' }}>
            {!showDelete ? (
              <button
                className="btn btn--ghost btn--sm"
                style={{ color: 'var(--color-error, #ef4444)' }}
                onClick={() => setShowDelete(true)}
              >
                Delete player
              </button>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
                <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-muted)' }}>
                  This will permanently delete {player.first_name} and all their events. Are you sure?
                </p>
                <div style={{ display: 'flex', gap: 'var(--space-2)' }}>
                  <Button variant="ghost" size="sm" onClick={() => setShowDelete(false)}>Cancel</Button>
                  <button
                    className="btn btn--sm"
                    style={{ background: 'var(--color-error, #ef4444)', color: '#fff', border: 'none' }}
                    onClick={handleDelete}
                    disabled={deleting}
                  >
                    {deleting ? 'Deleting…' : 'Yes, delete'}
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

      </div>
    </>
  )
}
