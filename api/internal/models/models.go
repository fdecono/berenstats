package models

import (
	"time"
)

// Team represents a football team
type Team struct {
	ID        int64     `db:"id" json:"id"`
	Name      string    `db:"name" json:"name"`
	CreatedAt time.Time `db:"created_at" json:"created_at"`
	UpdatedAt time.Time `db:"updated_at" json:"updated_at"`
}

// Player represents a team player
type Player struct {
	ID           int64      `db:"id" json:"id"`
	TeamID       *int64     `db:"team_id" json:"team_id,omitempty"`
	FirstName    string     `db:"first_name" json:"first_name"`
	LastName     string     `db:"last_name" json:"last_name"`
	JerseyNumber *int       `db:"jersey_number" json:"jersey_number,omitempty"`
	IsActive     bool       `db:"is_active" json:"is_active"`
	DateOfBirth  *time.Time `db:"date_of_birth" json:"date_of_birth,omitempty"`
	CreatedAt    time.Time  `db:"created_at" json:"created_at"`
	UpdatedAt    time.Time  `db:"updated_at" json:"updated_at"`
}

// Match represents a football match
type Match struct {
	ID         int64     `db:"id" json:"id"`
	HomeTeamID int64     `db:"home_team_id" json:"home_team_id"`
	AwayTeamID int64     `db:"away_team_id" json:"away_team_id"`
	Opponent   string    `db:"opponent" json:"opponent"`
	MatchDate  time.Time `db:"match_date" json:"match_date"`
	Season     string    `db:"season" json:"season"`
	Status     string    `db:"status" json:"status"` // scheduled, in_progress, completed, cancelled
	HomeScore  int       `db:"home_score" json:"home_score"`
	AwayScore  int       `db:"away_score" json:"away_score"`
	CreatedAt  time.Time `db:"created_at" json:"created_at"`
	UpdatedAt  time.Time `db:"updated_at" json:"updated_at"`
}

// MatchPlayer represents a player in a match roster
type MatchPlayer struct {
	MatchID  int64 `db:"match_id" json:"match_id"`
	PlayerID int64 `db:"player_id" json:"player_id"`
}

// MatchEvent represents an event during a match (goal, assist, card)
type MatchEvent struct {
	ID          int64     `db:"id" json:"id"`
	MatchID     int64     `db:"match_id" json:"match_id"`
	PlayerID    *int64    `db:"player_id" json:"player_id,omitempty"`
	EventType   string    `db:"event_type" json:"event_type"`           // goal, assist, yellow_card, red_card
	EventTime   *int      `db:"event_time" json:"event_time,omitempty"` // minute of the match
	GoalEventID *int64    `db:"goal_event_id" json:"goal_event_id,omitempty"` // assist → parent goal
	CreatedAt   time.Time `db:"created_at" json:"created_at"`
}

// MVPVote represents a vote for MVP of a match
type MVPVote struct {
	ID          int64     `db:"id" json:"id"`
	MatchID     int64     `db:"match_id" json:"match_id"`
	PlayerID    int64     `db:"player_id" json:"player_id"`
	VoterToken  string    `db:"voter_token" json:"voter_token"`
	CreatedAt   time.Time `db:"created_at" json:"created_at"`
}

// User represents an authenticated user
type User struct {
	ID         int64     `db:"id" json:"id"`
	GoogleID   string    `db:"google_id" json:"-"`
	Email      string    `db:"email" json:"email"`
	Name       string    `db:"name" json:"name"`
	PictureURL *string   `db:"picture_url" json:"picture_url,omitempty"`
	CreatedAt  time.Time `db:"created_at" json:"created_at"`
	UpdatedAt  time.Time `db:"updated_at" json:"updated_at"`
}

// PlayerStats represents aggregated stats for a player in a season
type PlayerStats struct {
	PlayerID      int64  `db:"player_id" json:"player_id"`
	FirstName     string `db:"first_name" json:"first_name"`
	LastName      string `db:"last_name" json:"last_name"`
	JerseyNumber  *int   `db:"jersey_number" json:"jersey_number"`
	IsActive      bool   `db:"is_active" json:"is_active"`
	Season        string `db:"season" json:"season"`
	MatchesPlayed int    `db:"matches_played" json:"matches_played"`
	Goals         int    `db:"goals" json:"goals"`
	Assists       int    `db:"assists" json:"assists"`
	YellowCards   int    `db:"yellow_cards" json:"yellow_cards"`
	RedCards      int    `db:"red_cards" json:"red_cards"`
	MVPPoints     int    `db:"mvp_points" json:"mvp_points"` // total votes received
	MVPWins       int    `db:"mvp_wins" json:"mvp_wins"`     // times player won match MVP
}

// ---- Request / Response types ----

type CreatePlayerRequest struct {
	FirstName    string `json:"first_name"`
	LastName     string `json:"last_name"`
	JerseyNumber *int   `json:"jersey_number,omitempty"`
}

type UpdatePlayerRequest struct {
	FirstName    *string `json:"first_name,omitempty"`
	LastName     *string `json:"last_name,omitempty"`
	JerseyNumber *int    `json:"jersey_number,omitempty"`
	IsActive     *bool   `json:"is_active,omitempty"`
}

type CreateMatchRequest struct {
	Opponent   string  `json:"opponent"`
	MatchDate  string  `json:"match_date"` // ISO 8601
	Season     string  `json:"season"`
	PlayerIDs  []int64 `json:"player_ids,omitempty"` // initial roster
}

type UpdateMatchRequest struct {
	Status    *string `json:"status,omitempty"`
	HomeScore *int    `json:"home_score,omitempty"`
	AwayScore *int    `json:"away_score,omitempty"`
}

type CreateMatchEventRequest struct {
	PlayerID    int64  `json:"player_id"`
	EventType   string `json:"event_type"` // goal, assist, yellow_card, red_card
	EventTime   *int   `json:"event_time,omitempty"`
	GoalEventID *int64 `json:"goal_event_id,omitempty"` // required when event_type == "assist"
}

type SetMatchRosterRequest struct {
	PlayerIDs []int64 `json:"player_ids"`
}

type SubmitMVPVoteRequest struct {
	PlayerID   int64  `json:"player_id"`
	VoterToken string `json:"voter_token"` // client-generated UUID; anonymous
}

type PaginatedResponse struct {
	Data       interface{} `json:"data"`
	Pagination Pagination  `json:"pagination"`
}

type Pagination struct {
	Page  int `json:"page"`
	Limit int `json:"limit"`
	Total int `json:"total"`
	Pages int `json:"pages"`
}
