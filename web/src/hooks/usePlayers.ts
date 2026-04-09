import { useState, useEffect, useCallback } from 'react'
import { listPlayers, type Player } from '../api/players'

interface UsePlayersResult {
  players: Player[]
  loading: boolean
  error: string | null
  refresh: () => void
}

export function usePlayers(): UsePlayersResult {
  const [players, setPlayers] = useState<Player[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError]     = useState<string | null>(null)

  const fetch = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await listPlayers()
      setPlayers(res.data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load players')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { fetch() }, [fetch])

  return { players, loading, error, refresh: fetch }
}
