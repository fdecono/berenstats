import { api } from './client'

// ---- Types ----

export interface Player {
  id: number
  team_id: number | null
  first_name: string
  last_name: string
  jersey_number: number | null
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface PlayerStats {
  player_id: number
  first_name: string
  last_name: string
  jersey_number: number | null
  is_active: boolean
  season: string
  matches_played: number
  goals: number
  assists: number
  yellow_cards: number
  red_cards: number
  mvp_points: number // total votes received
  mvp_wins: number   // times player won match MVP
}

export interface PlayerListResponse {
  data: Player[]
  total: number
}

export interface LeaderboardResponse {
  data: PlayerStats[]
  season: string
}

// ---- Request bodies ----

export interface CreatePlayerBody {
  first_name: string
  last_name: string
  jersey_number?: number
}

export interface UpdatePlayerBody {
  first_name?: string
  last_name?: string
  jersey_number?: number
  is_active?: boolean
}

// ---- Helpers ----

export function playerName(p: Pick<Player, 'first_name' | 'last_name'>) {
  return `${p.first_name} ${p.last_name}`
}

// ---- API functions ----

export function listPlayers(): Promise<PlayerListResponse> {
  return api.get<PlayerListResponse>('/players')
}

export function getPlayer(id: number): Promise<Player> {
  return api.get<Player>(`/players/${id}`)
}

export function getPlayerStats(id: number, season?: string): Promise<PlayerStats> {
  const q = season ? `?season=${season}` : ''
  return api.get<PlayerStats>(`/players/${id}/stats${q}`)
}

export function createPlayer(body: CreatePlayerBody): Promise<Player> {
  return api.post<Player>('/players', body)
}

export function updatePlayer(id: number, body: UpdatePlayerBody): Promise<Player> {
  return api.put<Player>(`/players/${id}`, body)
}

export function deletePlayer(id: number): Promise<void> {
  return api.delete<void>(`/players/${id}`)
}

export function getLeaderboard(season?: string): Promise<LeaderboardResponse> {
  const q = season ? `?season=${season}` : ''
  return api.get<LeaderboardResponse>(`/stats/leaderboard${q}`)
}
