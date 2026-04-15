// Anonymous voter token — one per page session, no name required
const VOTER_TOKEN = crypto.randomUUID()

import { useState, useEffect, useCallback } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import {
  getMatch, getMatchEvents, updateMatch, deleteMatch, createMatchEvent, deleteMatchEvent,
  getMatchRoster, setMatchRoster, getMVPVotes, submitMVPVote,
} from '../api/matches'
import type { Match, MatchEvent, MVPVotesResponse } from '../api/matches'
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

  // Core data
  const [match, setMatch]     = useState<Match | null>(null)
  const [events, setEvents]   = useState<MatchEvent[]>([])
  const [roster, setRoster]   = useState<Player[]>([])      // match roster (playing)
  const [allPlayers, setAllPlayers] = useState<Player[]>([]) // for roster editing
  const [mvpData, setMvpData] = useState<MVPVotesResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError]     = useState<string | null>(null)

  // Score editing
  const [editingScore, setEditingScore] = useState(false)
  const [homeScore, setHomeScore]       = useState(0)
  const [awayScore, setAwayScore]       = useState(0)
  const [savingScore, setSavingScore]   = useState(false)

  // Event panel
  const [panelOpen, setPanelOpen]           = useState(false)
  const [eventType, setEventType]           = useState<EventTypeOption>('goal')
  const [goalPlayerId, setGoalPlayerId]     = useState<number | ''>('')
  const [addAssist, setAddAssist]           = useState(false)
  const [assistPlayerId, setAssistPlayerId] = useState<number | ''>('')
  const [eventMinute, setEventMinute]       = useState('')
  const [savingEvent, setSavingEvent]       = useState(false)
  const [eventError, setEventError]         = useState<string | null>(null)
  const [deletingEventId, setDeletingEventId] = useState<number | null>(null)

  // Roster editing
  const [rosterExpanded, setRosterExpanded]       = useState(false)
  const [editingRoster, setEditingRoster]       = useState(false)
  const [rosterSelectedIds, setRosterSelectedIds] = useState<Set<number>>(new Set())
  const [savingRoster, setSavingRoster]           = useState(false)
  const [rosterError, setRosterError]             = useState<string | null>(null)

  // MVP voting
  const [mvpPanelOpen, setMvpPanelOpen]   = useState(false)
  const [mvpPlayerId, setMvpPlayerId]     = useState<number | ''>('')
  const [submittingMvp, setSubmittingMvp] = useState(false)
  const [mvpError, setMvpError]           = useState<string | null>(null)

  const loadEvents = useCallback(async () => {
    const resp = await getMatchEvents(matchId)
    setEvents(resp.events)
  }, [matchId])

  const loadMvp = useCallback(async () => {
    try {
      const data = await getMVPVotes(matchId)
      setMvpData(data)
    } catch { /* non-critical */ }
  }, [matchId])

  useEffect(() => {
    async function load() {
      setLoading(true); setError(null)
      try {
        // Critical: match + events must succeed
        const [m, evResp] = await Promise.all([
          getMatch(matchId),
          getMatchEvents(matchId),
        ])
        setMatch(m)
        setHomeScore(m.home_score)
        setAwayScore(m.away_score)
        setEvents(evResp.events)

        // Non-critical: roster + players + MVP (best-effort)
        const [rosterResult, allResult] = await Promise.allSettled([
          getMatchRoster(matchId),
          listPlayers(),
        ])
        if (rosterResult.status === 'fulfilled') {
          setRoster(rosterResult.value.players)
          setRosterSelectedIds(new Set(rosterResult.value.players.map(p => p.id)))
        }
        if (allResult.status === 'fulfilled') {
          setAllPlayers(allResult.value.data)
        }

        if (m.status === 'completed') {
          getMVPVotes(matchId).then(setMvpData).catch(() => {})
        }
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
      setMatch(updated)
      setEditingScore(false)
      // Load MVP data now that match is complete
      loadMvp()
    } finally { setSavingScore(false) }
  }

  // ---- Delete match ----

  async function handleDelete() {
    if (!confirm('Delete this match? This cannot be undone.')) return
    await deleteMatch(matchId)
    navigate('/matches', { replace: true })
  }

  // ---- Roster editing ----

  function toggleRosterPlayer(id: number) {
    setRosterSelectedIds(prev => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  async function handleSaveRoster() {
    setRosterError(null)
    setSavingRoster(true)
    try {
      const resp = await setMatchRoster(matchId, Array.from(rosterSelectedIds))
      setRoster(resp.players)
      setEditingRoster(false)
    } catch (err) {
      setRosterError(err instanceof Error ? err.message : 'Failed to save roster')
    } finally {
      setSavingRoster(false)
    }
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

  function closePanel() { setPanelOpen(false) }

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

      const createdEvent = await createMatchEvent(matchId, {
        player_id:  Number(goalPlayerId),
        event_type: eventType,
        event_time: minute,
      })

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

  // ---- MVP voting ----

  async function handleSubmitMvp() {
    if (!mvpPlayerId) { setMvpError('Select a player'); return }
    setMvpError(null)
    setSubmittingMvp(true)
    try {
      await submitMVPVote(matchId, { voter_token: VOTER_TOKEN, player_id: Number(mvpPlayerId) })
      await loadMvp()
      setMvpPanelOpen(false)
      setMvpPlayerId('')
    } catch (err) {
      setMvpError(err instanceof Error ? err.message : 'Failed to submit vote')
    } finally {
      setSubmittingMvp(false)
    }
  }

  // ---- Delete event ----

  async function handleDeleteEvent(eventId: number) {
    if (!confirm('Delete this event?')) return
    setDeletingEventId(eventId)
    try {
      await deleteMatchEvent(matchId, eventId)
      await loadEvents()
    } catch {
      // silently ignore — user can retry
    } finally {
      setDeletingEventId(null)
    }
  }

  // ---- Display helpers ----

  const allPlayerMap = new Map(allPlayers.map(p => [p.id, `${p.first_name} ${p.last_name}`]))
  function getPlayerName(pid: number | null) {
    if (pid == null) return 'Unknown'
    return allPlayerMap.get(pid) ?? `Player #${pid}`
  }

  // Event grouping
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

  // The players available in the event picker = match roster (or all if no roster)
  const eventPlayers = roster.length > 0 ? roster : allPlayers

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

      {/* Roster */}
      <div className="section" style={{ padding: '0 var(--space-4)' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <button
            type="button"
            onClick={() => !editingRoster && setRosterExpanded(!rosterExpanded)}
            style={{
              display: 'flex', alignItems: 'center', gap: 'var(--space-2)',
              background: 'none', border: 'none', padding: 0, cursor: editingRoster ? 'default' : 'pointer',
              color: 'var(--color-text-primary)', fontSize: 'var(--text-base)', fontWeight: 'var(--font-semibold)',
            }}
            aria-expanded={rosterExpanded}
          >
            <svg
              width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor"
              strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"
              style={{ transform: rosterExpanded ? 'rotate(90deg)' : 'rotate(0deg)', transition: 'transform 0.15s ease' }}
              aria-hidden="true"
            >
              <path d="M9 18l6-6-6-6" />
            </svg>
            <span>
              Roster <span style={{ fontWeight: 'normal', color: 'var(--color-text-muted)', fontSize: 'var(--text-sm)' }}>
                ({roster.length > 0 ? roster.length : allPlayers.filter(p => p.is_active).length})
              </span>
            </span>
          </button>
          {rosterExpanded && (
            <button
              className="btn btn--ghost btn--sm"
              style={{ fontSize: 'var(--text-xs)', padding: '4px 8px' }}
              onClick={() => {
                setRosterError(null)
                if (editingRoster) {
                  setEditingRoster(false)
                } else {
                  // If no roster set yet, pre-select all active players
                  if (roster.length === 0 && allPlayers.length > 0) {
                    setRosterSelectedIds(new Set(allPlayers.filter(p => p.is_active).map(p => p.id)))
                  } else {
                    setRosterSelectedIds(new Set(roster.map(p => p.id)))
                  }
                  setEditingRoster(true)
                }
              }}
            >
              {editingRoster ? 'Cancel' : 'Edit'}
            </button>
          )}
        </div>

        {/* Collapsed summary */}
        {!rosterExpanded && !editingRoster && (
          <p style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)', marginTop: 'var(--space-1)', fontStyle: 'italic' }}>
            {roster.length === 0 ? 'All active players (default)' : `${roster.length} player${roster.length !== 1 ? 's' : ''} selected`}
          </p>
        )}

        {/* Expanded view */}
        {rosterExpanded && (
          <>
            {editingRoster ? (
              <div style={{ marginTop: 'var(--space-3)' }}>
                <div className="roster-picker__grid">
                  {allPlayers.map(p => {
                    const selected = rosterSelectedIds.has(p.id)
                    const initials = `${p.first_name[0] ?? ''}${p.last_name[0] ?? ''}`.toUpperCase()
                    return (
                      <button
                        key={p.id}
                        type="button"
                        className={`roster-chip${selected ? ' roster-chip--selected' : ''}`}
                        onClick={() => toggleRosterPlayer(p.id)}
                        aria-pressed={selected}
                      >
                        <span className="roster-chip__avatar">{initials}</span>
                        <span className="roster-chip__name">{p.first_name} {p.last_name}</span>
                        {p.jersey_number != null && <span className="roster-chip__jersey">#{p.jersey_number}</span>}
                      </button>
                    )
                  })}
                </div>
                {rosterError && (
                  <p className="input-field__message input-field__message--error" role="alert" style={{ marginTop: 'var(--space-2)' }}>
                    {rosterError}
                  </p>
                )}
                <div style={{ display: 'flex', gap: 'var(--space-2)', marginTop: 'var(--space-3)' }}>
                  <Button size="sm" loading={savingRoster} onClick={handleSaveRoster}>Save roster</Button>
                  <Button size="sm" variant="ghost" onClick={() => { setEditingRoster(false); setRosterError(null) }}>Cancel</Button>
                </div>
              </div>
            ) : (
              <div>
                {roster.length === 0 && (
                  <p style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)', marginTop: 'var(--space-2)', marginBottom: 'var(--space-2)', fontStyle: 'italic' }}>
                    All active players (default)
                  </p>
                )}
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-2)', marginTop: roster.length === 0 ? 0 : 'var(--space-3)' }}>
                  {(roster.length > 0 ? roster : allPlayers.filter(p => p.is_active)).map(p => {
                    const initials = `${p.first_name[0] ?? ''}${p.last_name[0] ?? ''}`.toUpperCase()
                    return (
                      <div key={p.id} className="roster-badge">
                        <span className="roster-badge__avatar">{initials}</span>
                        <span className="roster-badge__name">{p.first_name} {p.last_name}</span>
                      </div>
                    )
                  })}
                </div>
              </div>
            )}
          </>
        )}
      </div>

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
                  <button
                    className="event-item__delete"
                    onClick={() => handleDeleteEvent(ev.id)}
                    disabled={deletingEventId === ev.id}
                    aria-label="Delete event"
                  >
                    {deletingEventId === ev.id ? '…' : '×'}
                  </button>
                </div>

                {assistsByGoal.get(ev.id)?.map((assist) => (
                  <div key={assist.id} className="event-item event-item--assist">
                    <span className="event-item__icon event-item__icon--assist" style={{ marginLeft: 'calc(32px + var(--space-3))' }}>
                      {EVENT_ICONS.assist}
                    </span>
                    <span className="event-item__player">{getPlayerName(assist.player_id)}</span>
                    <span className="event-item__type">Assist</span>
                    <button
                      className="event-item__delete"
                      onClick={() => handleDeleteEvent(assist.id)}
                      disabled={deletingEventId === assist.id}
                      aria-label="Delete assist"
                    >
                      {deletingEventId === assist.id ? '…' : '×'}
                    </button>
                  </div>
                ))}
              </div>
            ))}
          </div>
        )}

        {eventPlayers.length > 0 && (
          <button className="add-event-btn" onClick={openPanel} aria-label="Add match event">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M12 5v14M5 12h14" />
            </svg>
            Add event
          </button>
        )}

        {allPlayers.length === 0 && (
          <p style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)' }}>
            Add players to your team first to log events.
          </p>
        )}
      </div>

      {/* MVP voting — only show for completed matches */}
      {match.status === 'completed' && (
        <div className="section" style={{ padding: '0 var(--space-4)' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <h2 className="section__title" style={{ marginBottom: 0 }}>⭐ MVP</h2>
            <button
              className="btn btn--ghost btn--sm"
              style={{ fontSize: 'var(--text-xs)', padding: '4px 8px' }}
              onClick={() => { setMvpPanelOpen(true); setMvpError(null) }}
            >
              Vote
            </button>
          </div>

          {mvpData && mvpData.tally.length > 0 ? (
            <div style={{ marginTop: 'var(--space-3)' }}>
              {mvpData.tally.map((t, i) => (
                <div key={t.player_id} className="mvp-row">
                  <span className="mvp-row__rank">{i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : `${i + 1}.`}</span>
                  <span className="mvp-row__name">{t.first_name} {t.last_name}</span>
                  <span className="mvp-row__votes">{t.votes} vote{t.votes !== 1 ? 's' : ''}</span>
                </div>
              ))}
              <p style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)', marginTop: 'var(--space-2)' }}>
                {mvpData.total_votes} vote{mvpData.total_votes !== 1 ? 's' : ''} total
              </p>
            </div>
          ) : (
            <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-muted)', marginTop: 'var(--space-2)' }}>
              No votes yet. Be the first!
            </p>
          )}
        </div>
      )}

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

            <div className="input-field">
              <span className="input-field__label">Player</span>
              <select
                className="player-select"
                value={goalPlayerId}
                onChange={(e) => setGoalPlayerId(e.target.value ? Number(e.target.value) : '')}
              >
                <option value="">Select player…</option>
                {eventPlayers.map((p) => (
                  <option key={p.id} value={p.id}>{p.first_name} {p.last_name}</option>
                ))}
              </select>
            </div>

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
                      {eventPlayers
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

      {/* MVP Vote Panel (Bottom Sheet) */}
      {mvpPanelOpen && (
        <>
          <div className="event-panel-overlay" onClick={() => setMvpPanelOpen(false)} aria-hidden="true" />
          <div className="event-panel" role="dialog" aria-modal="true" aria-label="Vote for MVP">
            <h2 className="event-panel__title">⭐ Vote for MVP</h2>

            <div className="input-field">
              <span className="input-field__label">Best player today</span>
              <select
                className="player-select"
                value={mvpPlayerId}
                onChange={e => setMvpPlayerId(e.target.value ? Number(e.target.value) : '')}
              >
                <option value="">Select player…</option>
                {(roster.length > 0 ? roster : allPlayers).map(p => (
                  <option key={p.id} value={p.id}>{p.first_name} {p.last_name}</option>
                ))}
              </select>
            </div>

            {mvpError && (
              <p className="input-field__message input-field__message--error" role="alert">{mvpError}</p>
            )}

            <div className="form__actions" style={{ paddingTop: 0 }}>
              <Button fullWidth loading={submittingMvp} onClick={handleSubmitMvp}>Submit vote</Button>
              <Button variant="ghost" fullWidth onClick={() => setMvpPanelOpen(false)}>Cancel</Button>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
