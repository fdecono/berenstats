import { api } from './client'

// ---- Types ----

export interface Player {
  id: number
  team_id: number | null
  first_name: string
  last_name: string
  jersey_number: number | null
  created_at: string
  updated_at: string
}

export interface PlayerListResponse {
  data: Player[]
  total: number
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
}

// ---- Helpers ----

export function playerName(p: Player) {
  return `${p.first_name} ${p.last_name}`
}

// ---- API functions ----

export function listPlayers(): Promise<PlayerListResponse> {
  return api.get<PlayerListResponse>('/players')
}

export function getPlayer(id: number): Promise<Player> {
  return api.get<Player>(`/players/${id}`)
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
