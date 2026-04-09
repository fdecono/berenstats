import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { createMatch } from '../api/matches'
import Input from '../components/Input'
import Button from '../components/Button'

const CURRENT_SEASON = new Date().getFullYear().toString()

export default function AddMatchPage() {
  const navigate = useNavigate()

  const [opponent, setOpponent] = useState('')
  const [matchDate, setMatchDate] = useState('')
  const [matchTime, setMatchTime] = useState('15:00')
  const [season, setSeason] = useState(CURRENT_SEASON)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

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
        season: season || CURRENT_SEASON,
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
        <Input
          label="Season"
          placeholder={CURRENT_SEASON}
          value={season}
          onChange={(e) => setSeason(e.target.value)}
          hint="e.g. 2026 or 2025-2026"
        />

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
