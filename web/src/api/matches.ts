import { api } from './client'
import type { Player } from './players'

// ---- Types ----

export type MatchStatus = 'scheduled' | 'in_progress' | 'completed' | 'cancelled'

export interface Match {
  id: number
  home_team_id: number
  away_team_id: number
  opponent: string
  match_date: string // ISO 8601
  season: string
  status: MatchStatus
  home_score: number
  away_score: number
  created_at: string
  updated_at: string
}

export interface MatchEvent {
  id: number
  match_id: number
  player_id: number | null
  event_type: 'goal' | 'assist' | 'yellow_card' | 'red_card'
  event_time: number | null
  goal_event_id?: number  // set on assist events — references the parent goal event
  created_at: string
}

export interface MVPVoteTally {
  player_id: number
  first_name: string
  last_name: string
  votes: number
}

export interface MVPVotesResponse {
  match_id: number
  tally: MVPVoteTally[]
  total_votes: number
}

export interface MVPVote {
  id: number
  match_id: number
  player_id: number
  voter_token: string
  created_at: string
}

export interface Pagination {
  page: number
  limit: number
  total: number
  pages: number
}

export interface MatchListResponse {
  data: Match[]
  pagination: Pagination
}

export interface MatchEventsResponse {
  match_id: number
  events: MatchEvent[]
}

export interface MatchRosterResponse {
  match_id: number
  players: Player[]
}

// ---- Request bodies ----

export interface CreateMatchBody {
  opponent: string
  match_date: string // ISO 8601
  season: string
  player_ids?: number[]
}

export interface UpdateMatchBody {
  status?: MatchStatus
  home_score?: number
  away_score?: number
}

export interface CreateMatchEventBody {
  player_id: number
  event_type: 'goal' | 'assist' | 'yellow_card' | 'red_card'
  event_time?: number
  goal_event_id?: number  // required when event_type === 'assist'
}

export interface SubmitMVPVoteBody {
  player_id: number
  voter_token: string // client-generated UUID, anonymous
}

// ---- API functions ----

export function listMatches(params?: {
  status?: MatchStatus
  season?: string
  page?: number
  limit?: number
}): Promise<MatchListResponse> {
  const q = new URLSearchParams()
  if (params?.status) q.set('status', params.status)
  if (params?.season) q.set('season', params.season)
  if (params?.page)   q.set('page', String(params.page))
  if (params?.limit)  q.set('limit', String(params.limit))
  const qs = q.toString()
  return api.get<MatchListResponse>(`/matches${qs ? '?' + qs : ''}`)
}

export function getMatch(id: number): Promise<Match> {
  return api.get<Match>(`/matches/${id}`)
}

export function createMatch(body: CreateMatchBody): Promise<Match> {
  return api.post<Match>('/matches', body)
}

export function updateMatch(id: number, body: UpdateMatchBody): Promise<Match> {
  return api.put<Match>(`/matches/${id}`, body)
}

export function deleteMatch(id: number): Promise<void> {
  return api.delete<void>(`/matches/${id}`)
}

export function getMatchEvents(id: number): Promise<MatchEventsResponse> {
  return api.get<MatchEventsResponse>(`/matches/${id}/events`)
}

export function createMatchEvent(id: number, body: CreateMatchEventBody): Promise<MatchEvent> {
  return api.post<MatchEvent>(`/matches/${id}/events`, body)
}

export function deleteMatchEvent(matchId: number, eventId: number): Promise<void> {
  return api.delete<void>(`/matches/${matchId}/events/${eventId}`)
}

export function getMatchRoster(id: number): Promise<MatchRosterResponse> {
  return api.get<MatchRosterResponse>(`/matches/${id}/roster`)
}

export function setMatchRoster(id: number, playerIds: number[]): Promise<MatchRosterResponse> {
  return api.put<MatchRosterResponse>(`/matches/${id}/roster`, { player_ids: playerIds })
}

export function getMVPVotes(id: number): Promise<MVPVotesResponse> {
  return api.get<MVPVotesResponse>(`/matches/${id}/mvp`)
}

export function submitMVPVote(id: number, body: SubmitMVPVoteBody): Promise<MVPVote> {
  return api.post<MVPVote>(`/matches/${id}/mvp`, body)
}
