import { useState, useEffect, useCallback } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { getMatch, getMatchEvents, updateMatch, deleteMatch, createMatchEvent } from '../api/matches'
import type { Match, MatchEvent } from '../api/matches'
import { listPlayers } from '../api/players'
import type { Player } from '../api/players'
import Badge from '../components/Badge'
import Button from '../components/Button'
import type { BadgeVariant } from '../components/Badge'
import { TEAM_NAME } from '../config'

// ---- Helpers ----

function statusBadge(status: Match['status']): { variant: BadgeVariant; label: string } {
  switch (status) {
    case 'scheduled':   return { variant: 'info',    label: 'Upcoming' }
    case 'in_progress': return { variant: 'warning', label: 'Live' }
    case 'completed':   return { variant: 'success', label: 'Full time' }
    case 'cancelled':   return { variant: 'error',   label: 'Cancelled' }
  }
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
}
function formatTime(iso: string) {
  return new Date(iso).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })
}

const EVENT_ICONS: Record<string, string> = {
  goal: '⚽', assist: '🅰️', yellow_card: '🟨', red_card: '🟥',
}

type EventTypeOption = 'goal' | 'yellow_card' | 'red_card'

const EVENT_TYPE_OPTIONS: { type: EventTypeOption; icon: string; label: string }[] = [
  { type: 'goal',        icon: '⚽', label: 'Goal' },
  { type: 'yellow_card', icon: '🟨', label: 'Yellow' },
  { type: 'red_card',    icon: '🟥', label: 'Red' },
]

const BackBtn = ({ onClick }: { onClick: () => void }) => (
  <button className="back-header__btn" onClick={onClick} aria-label="Go back">
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M19 12H5M12 19l-7-7 7-7" />
    </svg>
  </button>
)

// ---- Main component ----

export default function MatchDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const matchId = Number(id)

  // Match & events
  const [match, setMatch]   = useState<Match | null>(null)
  const [events, setEvents] = useState<MatchEvent[]>([])
  const [players, setPlayers] = useState<Player[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError]   = useState<string | null>(null)

  // Score editing
  const [editingScore, setEditingScore] = useState(false)
  const [homeScore, setHomeScore] = useState(0)
  const [awayScore, setAwayScore] = useState(0)
  const [savingScore, setSavingScore] = useState(false)

  // Event panel
  const [panelOpen, setPanelOpen]           = useState(false)
  const [eventType, setEventType]           = useState<EventTypeOption>('goal')
  const [goalPlayerId, setGoalPlayerId]     = useState<number | ''>('')
  const [addAssist, setAddAssist]           = useState(false)
  const [assistPlayerId, setAssistPlayerId] = useState<number | ''>('')
  const [eventMinute, setEventMinute]       = useState('')
  const [savingEvent, setSavingEvent]       = useState(false)
  const [eventError, setEventError]         = useState<string | null>(null)

  const loadEvents = useCallback(async () => {
    const resp = await getMatchEvents(matchId)
    setEvents(resp.events)
  }, [matchId])

  useEffect(() => {
    async function load() {
      setLoading(true); setError(null)
      try {
        const [m, evResp, pResp] = await Promise.all([
          getMatch(matchId),
          getMatchEvents(matchId),
          listPlayers(),
        ])
        setMatch(m)
        setHomeScore(m.home_score)
        setAwayScore(m.away_score)
        setEvents(evResp.events)
        setPlayers(pResp.data)
      } catch { setError('Match not found') }
      finally  { setLoading(false) }
    }
    load()
  }, [matchId])

  // ---- Score ----

  async function handleSaveResult() {
    if (!match) return
    setSavingScore(true)
    try {
      const updated = await updateMatch(matchId, { status: 'completed', home_score: homeScore, away_score: awayScore })
      setMatch(updated); setEditingScore(false)
    } finally { setSavingScore(false) }
  }

  // ---- Delete match ----

  async function handleDelete() {
    if (!confirm('Delete this match? This cannot be undone.')) return
    await deleteMatch(matchId)
    navigate('/matches', { replace: true })
  }

  // ---- Event panel ----

  function openPanel() {
    setEventType('goal')
    setGoalPlayerId('')
    setAddAssist(false)
    setAssistPlayerId('')
    setEventMinute('')
    setEventError(null)
    setPanelOpen(true)
  }

  function closePanel() {
    setPanelOpen(false)
  }

  function handleTypeChange(t: EventTypeOption) {
    setEventType(t)
    setGoalPlayerId('')
    setAddAssist(false)
    setAssistPlayerId('')
    setEventError(null)
  }

  async function handleSaveEvent() {
    if (!goalPlayerId) { setEventError('Select a player'); return }
    setEventError(null)
    setSavingEvent(true)
    try {
      const minute = eventMinute ? Number(eventMinute) : undefined

      // Create main event (goal or card)
      const createdEvent = await createMatchEvent(matchId, {
        player_id:  Number(goalPlayerId),
        event_type: eventType,
        event_time: minute,
      })

      // If goal + assist player chosen, create assist linked to goal
      if (eventType === 'goal' && addAssist && assistPlayerId) {
        await createMatchEvent(matchId, {
          player_id:    Number(assistPlayerId),
          event_type:   'assist',
          event_time:   minute,
          goal_event_id: createdEvent.id,
        })
      }

      await loadEvents()
      closePanel()
    } catch (err) {
      setEventError(err instanceof Error ? err.message : 'Failed to save event')
    } finally {
      setSavingEvent(false)
    }
  }

  // ---- Event display helpers ----

  const playerMap = new Map(players.map(p => [p.id, `${p.first_name} ${p.last_name}`]))
  function getPlayerName(pid: number | null) {
    if (pid == null) return 'Unknown'
    return playerMap.get(pid) ?? `Player #${pid}`
  }

  // Separate assists (they hang under their goal) from top-level events
  const assistsByGoal = new Map<number, MatchEvent[]>()
  const topLevelEvents: MatchEvent[] = []
  for (const ev of events) {
    if (ev.event_type === 'assist' && ev.goal_event_id != null) {
      const arr = assistsByGoal.get(ev.goal_event_id) ?? []
      arr.push(ev)
      assistsByGoal.set(ev.goal_event_id, arr)
    } else {
      topLevelEvents.push(ev)
    }
  }

  // ---- Loading / error states ----

  if (loading) return (
    <div className="page">
      <div className="back-header"><BackBtn onClick={() => navigate(-1)} /></div>
      <div style={{ padding: '0 var(--space-4)', display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
        <div className="skeleton-card" style={{ height: 160 }} aria-hidden="true" />
        <div className="skeleton-card" aria-hidden="true" />
        <div className="skeleton-card" aria-hidden="true" />
      </div>
    </div>
  )

  if (error || !match) return (
    <div className="page">
      <div className="back-header"><BackBtn onClick={() => navigate(-1)} /></div>
      <div className="empty-state">
        <p className="empty-state__title">{error ?? 'Match not found'}</p>
        <button className="btn btn--ghost btn--sm" onClick={() => navigate('/matches')}>Back to matches</button>
      </div>
    </div>
  )

  const { variant, label } = statusBadge(match.status)

  const scoreInput = (val: number, set: (n: number) => void) => (
    <input
      type="number" min="0" max="99" value={val}
      onChange={(e) => set(Number(e.target.value))}
      style={{ width: 52, textAlign: 'center', fontSize: 'var(--text-2xl)', fontWeight: 'var(--font-bold)', background: 'var(--color-bg-elevated-2)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-md)', color: 'var(--color-text-primary)', padding: '4px 8px' }}
    />
  )

  // ---- Render ----

  return (
    <div className="page">
      <div className="back-header">
        <BackBtn onClick={() => navigate(-1)} />
        <h1 className="back-header__title">vs {match.opponent}</h1>
      </div>

      {/* Score block */}
      <div style={{ padding: '0 var(--space-4)' }}>
        <div className="match-detail__score-block">
          <div className="match-detail__teams-row">
            <span className="match-detail__team-name">{TEAM_NAME}</span>
            <div>
              {editingScore ? (
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  {scoreInput(homeScore, setHomeScore)}
                  <span className="match-detail__score-separator">–</span>
                  {scoreInput(awayScore, setAwayScore)}
                </div>
              ) : (
                <span className="match-detail__score">
                  {match.home_score}<span className="match-detail__score-separator"> – </span>{match.away_score}
                </span>
              )}
            </div>
            <span className="match-detail__team-name match-detail__team-name--right">{match.opponent}</span>
          </div>
          <div className="match-detail__meta">
            <Badge variant={variant}>{label}</Badge>
            <span>{formatDate(match.match_date)}</span>
            <span>{formatTime(match.match_date)}</span>
          </div>
        </div>
      </div>

      {/* Score actions */}
      {match.status !== 'completed' && match.status !== 'cancelled' && (
        <div style={{ padding: '0 var(--space-4)', display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
          {editingScore ? (
            <>
              <Button fullWidth loading={savingScore} onClick={handleSaveResult}>Save result</Button>
              <Button variant="ghost" fullWidth onClick={() => setEditingScore(false)}>Cancel</Button>
            </>
          ) : (
            <Button variant="secondary" fullWidth onClick={() => setEditingScore(true)}>Log result / score</Button>
          )}
        </div>
      )}

      {/* Events */}
      <div className="section" style={{ padding: '0 var(--space-4)' }}>
        <h2 className="section__title">Events</h2>

        {topLevelEvents.length === 0 ? (
          <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-muted)' }}>
            No events recorded yet.
          </p>
        ) : (
          <div className="event-list">
            {topLevelEvents.map((ev) => (
              <div key={ev.id}>
                <div className="event-item">
                  <span className="event-item__minute">
                    {ev.event_time != null ? `${ev.event_time}'` : '–'}
                  </span>
                  <span className={`event-item__icon event-item__icon--${ev.event_type === 'yellow_card' ? 'yellow' : ev.event_type === 'red_card' ? 'red' : ev.event_type}`}>
                    {EVENT_ICONS[ev.event_type]}
                  </span>
                  <span className="event-item__player">{getPlayerName(ev.player_id)}</span>
                  <span className="event-item__type">
                    {ev.event_type === 'goal' ? 'Goal' : ev.event_type === 'yellow_card' ? 'Yellow' : 'Red'}
                  </span>
                </div>

                {/* Assists linked to this goal */}
                {assistsByGoal.get(ev.id)?.map((assist) => (
                  <div key={assist.id} className="event-item event-item--assist">
                    <span className="event-item__icon event-item__icon--assist" style={{ marginLeft: 'calc(32px + var(--space-3))' }}>
                      {EVENT_ICONS.assist}
                    </span>
                    <span className="event-item__player">{getPlayerName(assist.player_id)}</span>
                    <span className="event-item__type">Assist</span>
                  </div>
                ))}
              </div>
            ))}
          </div>
        )}

        {/* Add event button */}
        {players.length > 0 && (
          <button className="add-event-btn" onClick={openPanel} aria-label="Add match event">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M12 5v14M5 12h14" />
            </svg>
            Add event
          </button>
        )}

        {players.length === 0 && (
          <p style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)' }}>
            Add players to your team first to log events.
          </p>
        )}
      </div>

      {/* Danger zone */}
      <div style={{ padding: '0 var(--space-4) var(--space-4)' }}>
        <Button variant="danger" fullWidth onClick={handleDelete}>Delete Match</Button>
      </div>

      {/* Event Panel (Bottom Sheet) */}
      {panelOpen && (
        <>
          <div className="event-panel-overlay" onClick={closePanel} aria-hidden="true" />
          <div className="event-panel" role="dialog" aria-modal="true" aria-label="Add match event">
            <h2 className="event-panel__title">Add Event</h2>

            {/* Type selector */}
            <div className="event-type-toggle" role="group" aria-label="Event type">
              {EVENT_TYPE_OPTIONS.map(({ type, icon, label: lbl }) => (
                <button
                  key={type}
                  className={`event-type-btn${eventType === type ? ' event-type-btn--active' : ''}`}
                  onClick={() => handleTypeChange(type)}
                  aria-pressed={eventType === type}
                >
                  {icon} {lbl}
                </button>
              ))}
            </div>

            {/* Player select */}
            <div className="input-field">
              <span className="input-field__label">Player</span>
              <select
                className="player-select"
                value={goalPlayerId}
                onChange={(e) => setGoalPlayerId(e.target.value ? Number(e.target.value) : '')}
              >
                <option value="">Select player…</option>
                {players.map((p) => (
                  <option key={p.id} value={p.id}>{p.first_name} {p.last_name}</option>
                ))}
              </select>
            </div>

            {/* Minute */}
            <div className="input-field">
              <span className="input-field__label">Minute (optional)</span>
              <input
                type="number"
                min="1"
                max="120"
                className="input-field__input"
                placeholder="e.g. 45"
                value={eventMinute}
                onChange={(e) => setEventMinute(e.target.value)}
              />
            </div>

            {/* Assist toggle — only for goals */}
            {eventType === 'goal' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
                <label className="assist-toggle">
                  <input
                    type="checkbox"
                    checked={addAssist}
                    onChange={(e) => {
                      setAddAssist(e.target.checked)
                      if (!e.target.checked) setAssistPlayerId('')
                    }}
                  />
                  Add assist
                </label>

                {addAssist && (
                  <div className="input-field">
                    <span className="input-field__label">Assisting player</span>
                    <select
                      className="player-select"
                      value={assistPlayerId}
                      onChange={(e) => setAssistPlayerId(e.target.value ? Number(e.target.value) : '')}
                    >
                      <option value="">Select player…</option>
                      {players
                        .filter((p) => p.id !== Number(goalPlayerId))
                        .map((p) => (
                          <option key={p.id} value={p.id}>{p.first_name} {p.last_name}</option>
                        ))}
                    </select>
                  </div>
                )}
              </div>
            )}

            {eventError && (
              <p className="input-field__message input-field__message--error" role="alert">{eventError}</p>
            )}

            <div className="form__actions" style={{ paddingTop: 0 }}>
              <Button fullWidth loading={savingEvent} onClick={handleSaveEvent}>Save Event</Button>
              <Button variant="ghost" fullWidth onClick={closePanel}>Cancel</Button>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
