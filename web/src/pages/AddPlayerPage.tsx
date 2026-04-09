import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { createPlayer } from '../api/players'
import Input from '../components/Input'
import Button from '../components/Button'

export default function AddPlayerPage() {
  const navigate = useNavigate()

  const [firstName, setFirstName]       = useState('')
  const [lastName, setLastName]         = useState('')
  const [jerseyNumber, setJerseyNumber] = useState('')
  const [submitting, setSubmitting]     = useState(false)
  const [error, setError]               = useState<string | null>(null)

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!firstName.trim()) { setError('First name is required'); return }
    if (!lastName.trim())  { setError('Last name is required');  return }

    setError(null)
    setSubmitting(true)

    try {
      await createPlayer({
        first_name:    firstName.trim(),
        last_name:     lastName.trim(),
        jersey_number: jerseyNumber ? Number(jerseyNumber) : undefined,
      })
      navigate('/team', { replace: true })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to add player')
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
        <h1 className="back-header__title">Add Player</h1>
      </div>

      <form className="form" onSubmit={handleSubmit} noValidate>
        <Input
          label="First name"
          placeholder="e.g. Marcus"
          value={firstName}
          onChange={(e) => setFirstName(e.target.value)}
          autoCapitalize="words"
          autoComplete="given-name"
          required
        />
        <Input
          label="Last name"
          placeholder="e.g. Rashford"
          value={lastName}
          onChange={(e) => setLastName(e.target.value)}
          autoCapitalize="words"
          autoComplete="family-name"
          required
        />
        <Input
          label="Jersey number"
          placeholder="e.g. 10"
          type="number"
          inputMode="numeric"
          min="1"
          max="99"
          value={jerseyNumber}
          onChange={(e) => setJerseyNumber(e.target.value)}
          hint="Optional"
        />

        {error && (
          <p className="input-field__message input-field__message--error" role="alert">{error}</p>
        )}

        <div className="form__actions">
          <Button type="submit" fullWidth loading={submitting}>Add Player</Button>
          <Button type="button" variant="ghost" fullWidth onClick={() => navigate(-1)}>Cancel</Button>
        </div>
      </form>
    </>
  )
}
