import { useState, useEffect, useCallback } from 'react'
import { listMatches, type Match, type MatchStatus } from '../api/matches'

interface UseMatchesOptions {
  status?: MatchStatus
  season?: string
}

interface UseMatchesResult {
  matches: Match[]
  loading: boolean
  error: string | null
  refresh: () => void
}

export function useMatches(options: UseMatchesOptions = {}): UseMatchesResult {
  const [matches, setMatches] = useState<Match[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetch = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await listMatches({ status: options.status, season: options.season, limit: 50 })
      setMatches(res.data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load matches')
    } finally {
      setLoading(false)
    }
  }, [options.status, options.season])

  useEffect(() => { fetch() }, [fetch])

  return { matches, loading, error, refresh: fetch }
}
