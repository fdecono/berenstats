package handlers

import (
	"encoding/json"
	"fmt"
	"math/rand"
	"net/http"
	"strconv"
	"strings"
	"time"

	"github.com/berenstats/api/internal/models"
	"github.com/go-chi/chi/v5"
)

// defaultTeamID is the seeded "Berenjeneitor" team — ID 1.
const defaultTeamID int64 = 1

const matchCols = `id, home_team_id, away_team_id, opponent,
	match_date, season, status, home_score, away_score,
	created_at, updated_at`

// recalculateHomeScore updates a match's home_score to match the count of goal events
func (h *Handler) recalculateHomeScore(matchID int64) error {
	_, err := h.db.Exec(`
		UPDATE matches
		SET home_score = (
			SELECT COUNT(*)
			FROM match_events
			WHERE match_id = $1 AND event_type = 'goal'
		)
		WHERE id = $1
	`, matchID)
	return err
}

// ListMatches GET /api/matches?status=&season=&page=&limit=
func (h *Handler) ListMatches(w http.ResponseWriter, r *http.Request) {
	q := r.URL.Query()

	page, _ := strconv.Atoi(q.Get("page"))
	if page < 1 {
		page = 1
	}
	limit, _ := strconv.Atoi(q.Get("limit"))
	if limit < 1 || limit > 100 {
		limit = 25
	}
	offset := (page - 1) * limit

	conditions := []string{"(home_team_id = $1 OR away_team_id = $1)"}
	args := []interface{}{defaultTeamID}
	idx := 2

	if s := q.Get("status"); s != "" {
		conditions = append(conditions, "status = $"+strconv.Itoa(idx))
		args = append(args, s)
		idx++
	}
	if s := q.Get("season"); s != "" {
		conditions = append(conditions, "season = $"+strconv.Itoa(idx))
		args = append(args, s)
		idx++
	}

	where := strings.Join(conditions, " AND ")

	var total int
	if err := h.db.QueryRowx("SELECT COUNT(*) FROM matches WHERE "+where, args...).Scan(&total); err != nil {
		h.Error(w, http.StatusInternalServerError, "Failed to count matches")
		return
	}

	listSQL := "SELECT " + matchCols + " FROM matches WHERE " + where +
		" ORDER BY match_date DESC LIMIT $" + strconv.Itoa(idx) + " OFFSET $" + strconv.Itoa(idx+1)
	args = append(args, limit, offset)

	var matches []models.Match
	if err := h.db.Select(&matches, listSQL, args...); err != nil {
		h.Error(w, http.StatusInternalServerError, "Failed to fetch matches")
		return
	}
	if matches == nil {
		matches = []models.Match{}
	}

	pages := total / limit
	if total%limit != 0 {
		pages++
	}
	h.JSON(w, http.StatusOK, models.PaginatedResponse{
		Data:       matches,
		Pagination: models.Pagination{Page: page, Limit: limit, Total: total, Pages: pages},
	})
}

// CreateMatch POST /api/matches
func (h *Handler) CreateMatch(w http.ResponseWriter, r *http.Request) {
	var req models.CreateMatchRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		h.Error(w, http.StatusBadRequest, "Invalid JSON")
		return
	}

	if strings.TrimSpace(req.Opponent) == "" {
		h.Error(w, http.StatusBadRequest, "opponent is required")
		return
	}
	if req.MatchDate == "" {
		h.Error(w, http.StatusBadRequest, "match_date is required")
		return
	}
	if req.Season == "" {
		h.Error(w, http.StatusBadRequest, "season is required")
		return
	}

	matchDate, err := time.Parse(time.RFC3339, req.MatchDate)
	if err != nil {
		matchDate, err = time.Parse("2006-01-02T15:04:05", req.MatchDate)
		if err != nil {
			matchDate, err = time.Parse("2006-01-02", req.MatchDate)
			if err != nil {
				h.Error(w, http.StatusBadRequest, "match_date must be ISO 8601 (e.g. 2026-04-11T15:00:00Z)")
				return
			}
		}
	}

	var match models.Match
	err = h.db.QueryRowx(`
		INSERT INTO matches (home_team_id, away_team_id, opponent, match_date, season, status, home_score, away_score)
		VALUES ($1, $1, $2, $3, $4, 'scheduled', 0, 0)
		RETURNING `+matchCols,
		defaultTeamID, strings.TrimSpace(req.Opponent), matchDate, req.Season,
	).StructScan(&match)
	if err != nil {
		h.Error(w, http.StatusInternalServerError, "Failed to create match: "+err.Error())
		return
	}

	// Insert roster players if provided
	if len(req.PlayerIDs) > 0 {
		for _, pid := range req.PlayerIDs {
			h.db.Exec(
				`INSERT INTO match_players (match_id, player_id) VALUES ($1, $2) ON CONFLICT DO NOTHING`,
				match.ID, pid,
			)
		}
	}

	h.JSON(w, http.StatusCreated, match)
}

// GetMatch GET /api/matches/{id}
func (h *Handler) GetMatch(w http.ResponseWriter, r *http.Request) {
	id, err := strconv.ParseInt(chi.URLParam(r, "id"), 10, 64)
	if err != nil {
		h.Error(w, http.StatusBadRequest, "Invalid match ID")
		return
	}

	var match models.Match
	if err := h.db.QueryRowx("SELECT "+matchCols+" FROM matches WHERE id = $1", id).StructScan(&match); err != nil {
		h.Error(w, http.StatusNotFound, "Match not found")
		return
	}
	h.JSON(w, http.StatusOK, match)
}

// UpdateMatch PUT /api/matches/{id}  — partial: status, home_score, away_score
func (h *Handler) UpdateMatch(w http.ResponseWriter, r *http.Request) {
	id, err := strconv.ParseInt(chi.URLParam(r, "id"), 10, 64)
	if err != nil {
		h.Error(w, http.StatusBadRequest, "Invalid match ID")
		return
	}

	var req models.UpdateMatchRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		h.Error(w, http.StatusBadRequest, "Invalid JSON")
		return
	}

	sets := []string{"updated_at = NOW()"}
	args := []interface{}{}
	idx := 1

	if req.Status != nil {
		valid := map[string]bool{"scheduled": true, "in_progress": true, "completed": true, "cancelled": true}
		if !valid[*req.Status] {
			h.Error(w, http.StatusBadRequest, "status must be: scheduled, in_progress, completed, or cancelled")
			return
		}
		sets = append(sets, "status = $"+strconv.Itoa(idx))
		args = append(args, *req.Status)
		idx++

		// Refresh materialized view when status changes (especially on complete).
	}
	// home_score is auto-calculated from goal events — not user-editable
	if req.AwayScore != nil {
		sets = append(sets, "away_score = $"+strconv.Itoa(idx))
		args = append(args, *req.AwayScore)
		idx++
	}

	if len(sets) == 1 {
		h.Error(w, http.StatusBadRequest, "No fields to update")
		return
	}

	args = append(args, id)
	sql := "UPDATE matches SET " + strings.Join(sets, ", ") +
		" WHERE id = $" + strconv.Itoa(idx) + " RETURNING " + matchCols

	var match models.Match
	if err := h.db.QueryRowx(sql, args...).StructScan(&match); err != nil {
		h.Error(w, http.StatusNotFound, "Match not found")
		return
	}

	// Refresh synchronously so stats are consistent before responding.
	h.db.Exec(`REFRESH MATERIALIZED VIEW player_season_stats`) //nolint:errcheck

	h.JSON(w, http.StatusOK, match)
}

// DeleteMatch DELETE /api/matches/{id}
func (h *Handler) DeleteMatch(w http.ResponseWriter, r *http.Request) {
	id, err := strconv.ParseInt(chi.URLParam(r, "id"), 10, 64)
	if err != nil {
		h.Error(w, http.StatusBadRequest, "Invalid match ID")
		return
	}

	res, err := h.db.Exec("DELETE FROM matches WHERE id = $1", id)
	if err != nil {
		h.Error(w, http.StatusInternalServerError, "Failed to delete match")
		return
	}
	if rows, _ := res.RowsAffected(); rows == 0 {
		h.Error(w, http.StatusNotFound, "Match not found")
		return
	}
	w.WriteHeader(http.StatusNoContent)
}

// GetMatchEvents GET /api/matches/{id}/events
func (h *Handler) GetMatchEvents(w http.ResponseWriter, r *http.Request) {
	id, err := strconv.ParseInt(chi.URLParam(r, "id"), 10, 64)
	if err != nil {
		h.Error(w, http.StatusBadRequest, "Invalid match ID")
		return
	}

	var events []models.MatchEvent
	if err := h.db.Select(&events,
		`SELECT id, match_id, player_id, event_type, goal_event_id, created_at
		 FROM match_events WHERE match_id = $1 ORDER BY created_at ASC`, id,
	); err != nil {
		h.Error(w, http.StatusInternalServerError, "Failed to fetch events")
		return
	}
	if events == nil {
		events = []models.MatchEvent{}
	}
	h.JSON(w, http.StatusOK, map[string]interface{}{"match_id": id, "events": events})
}

// CreateMatchEvent POST /api/matches/{id}/events
func (h *Handler) CreateMatchEvent(w http.ResponseWriter, r *http.Request) {
	matchID, err := strconv.ParseInt(chi.URLParam(r, "id"), 10, 64)
	if err != nil {
		h.Error(w, http.StatusBadRequest, "Invalid match ID")
		return
	}

	var req models.CreateMatchEventRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		h.Error(w, http.StatusBadRequest, "Invalid JSON")
		return
	}

	valid := map[string]bool{"goal": true, "assist": true, "yellow_card": true, "red_card": true}
	if !valid[req.EventType] {
		h.Error(w, http.StatusBadRequest, "event_type must be: goal, assist, yellow_card, or red_card")
		return
	}
	if req.EventType == "assist" && req.GoalEventID == nil {
		h.Error(w, http.StatusBadRequest, "goal_event_id is required for assist events")
		return
	}

	var event models.MatchEvent
	if err := h.db.QueryRowx(
		`INSERT INTO match_events (match_id, player_id, event_type, goal_event_id)
		 VALUES ($1, $2, $3, $4)
		 RETURNING id, match_id, player_id, event_type, goal_event_id, created_at`,
		matchID, req.PlayerID, req.EventType, req.GoalEventID,
	).StructScan(&event); err != nil {
		h.Error(w, http.StatusInternalServerError, "Failed to create event: "+err.Error())
		return
	}

	// Recalculate home_score if this was a goal event
	if req.EventType == "goal" {
		if err := h.recalculateHomeScore(matchID); err != nil {
			// Log but don't fail — event was created successfully
			fmt.Printf("Warning: failed to recalculate home_score for match %d: %v\n", matchID, err)
		}
	}

	// Refresh stats view synchronously so the leaderboard is up to date
	// the moment the client receives this response and navigates to /stats.
	// Non-concurrent is fine: for a ~10-player team this completes in <10ms.
	h.db.Exec(`REFRESH MATERIALIZED VIEW player_season_stats`) //nolint:errcheck

	h.JSON(w, http.StatusCreated, event)
}

// DeleteMatchEvent DELETE /api/matches/{matchId}/events/{eventId}
func (h *Handler) DeleteMatchEvent(w http.ResponseWriter, r *http.Request) {
	matchID, err := strconv.ParseInt(chi.URLParam(r, "id"), 10, 64)
	if err != nil {
		h.Error(w, http.StatusBadRequest, "Invalid match ID")
		return
	}
	eventID, err := strconv.ParseInt(chi.URLParam(r, "eventId"), 10, 64)
	if err != nil {
		h.Error(w, http.StatusBadRequest, "Invalid event ID")
		return
	}

	// Delete the event (and any linked assists via CASCADE)
	res, err := h.db.Exec("DELETE FROM match_events WHERE id = $1 AND match_id = $2", eventID, matchID)
	if err != nil {
		h.Error(w, http.StatusInternalServerError, "Failed to delete event")
		return
	}
	if rows, _ := res.RowsAffected(); rows == 0 {
		h.Error(w, http.StatusNotFound, "Event not found")
		return
	}

	// Recalculate home_score (in case a goal was deleted)
	if err := h.recalculateHomeScore(matchID); err != nil {
		fmt.Printf("Warning: failed to recalculate home_score for match %d: %v\n", matchID, err)
	}

	// Refresh stats view synchronously
	h.db.Exec(`REFRESH MATERIALIZED VIEW player_season_stats`) //nolint:errcheck

	w.WriteHeader(http.StatusNoContent)
}

// GetMatchRoster GET /api/matches/{id}/roster
func (h *Handler) GetMatchRoster(w http.ResponseWriter, r *http.Request) {
	matchID, err := strconv.ParseInt(chi.URLParam(r, "id"), 10, 64)
	if err != nil {
		h.Error(w, http.StatusBadRequest, "Invalid match ID")
		return
	}

	var players []models.Player
	if err := h.db.Select(&players,
		`SELECT p.id, p.team_id, p.first_name, p.last_name, p.jersey_number, p.is_active, p.created_at, p.updated_at
		 FROM players p
		 JOIN match_players mp ON mp.player_id = p.id
		 WHERE mp.match_id = $1
		 ORDER BY p.last_name ASC, p.first_name ASC`,
		matchID,
	); err != nil {
		h.Error(w, http.StatusInternalServerError, "Failed to fetch roster")
		return
	}
	if players == nil {
		players = []models.Player{}
	}
	h.JSON(w, http.StatusOK, map[string]interface{}{"match_id": matchID, "players": players})
}

// SetMatchRoster PUT /api/matches/{id}/roster
func (h *Handler) SetMatchRoster(w http.ResponseWriter, r *http.Request) {
	matchID, err := strconv.ParseInt(chi.URLParam(r, "id"), 10, 64)
	if err != nil {
		h.Error(w, http.StatusBadRequest, "Invalid match ID")
		return
	}

	var req models.SetMatchRosterRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		h.Error(w, http.StatusBadRequest, "Invalid JSON")
		return
	}

	// Delete existing roster then insert new one in a transaction
	tx, err := h.db.Beginx()
	if err != nil {
		h.Error(w, http.StatusInternalServerError, "Failed to start transaction")
		return
	}
	defer tx.Rollback()

	if _, err := tx.Exec("DELETE FROM match_players WHERE match_id = $1", matchID); err != nil {
		h.Error(w, http.StatusInternalServerError, "Failed to clear roster")
		return
	}
	for _, pid := range req.PlayerIDs {
		if _, err := tx.Exec(
			`INSERT INTO match_players (match_id, player_id) VALUES ($1, $2) ON CONFLICT DO NOTHING`,
			matchID, pid,
		); err != nil {
			h.Error(w, http.StatusInternalServerError, "Failed to set roster")
			return
		}
	}
	if err := tx.Commit(); err != nil {
		h.Error(w, http.StatusInternalServerError, "Failed to commit roster")
		return
	}

	// Return updated roster
	var players []models.Player
	h.db.Select(&players,
		`SELECT p.id, p.team_id, p.first_name, p.last_name, p.jersey_number, p.is_active, p.created_at, p.updated_at
		 FROM players p
		 JOIN match_players mp ON mp.player_id = p.id
		 WHERE mp.match_id = $1
		 ORDER BY p.last_name ASC, p.first_name ASC`,
		matchID,
	)
	if players == nil {
		players = []models.Player{}
	}
	h.JSON(w, http.StatusOK, map[string]interface{}{"match_id": matchID, "players": players})
}

// GetMVPVotes GET /api/matches/{id}/mvp
func (h *Handler) GetMVPVotes(w http.ResponseWriter, r *http.Request) {
	matchID, err := strconv.ParseInt(chi.URLParam(r, "id"), 10, 64)
	if err != nil {
		h.Error(w, http.StatusBadRequest, "Invalid match ID")
		return
	}

	type VoteTally struct {
		PlayerID  int64  `db:"player_id" json:"player_id"`
		FirstName string `db:"first_name" json:"first_name"`
		LastName  string `db:"last_name" json:"last_name"`
		Votes     int    `db:"votes" json:"votes"`
	}

	var tally []VoteTally
	if err := h.db.Select(&tally,
		`SELECT v.player_id, p.first_name, p.last_name, COUNT(*) AS votes
		 FROM mvp_votes v
		 JOIN players p ON p.id = v.player_id
		 WHERE v.match_id = $1
		 GROUP BY v.player_id, p.first_name, p.last_name
		 ORDER BY votes DESC`, matchID,
	); err != nil {
		tally = []VoteTally{}
	}

	var totalVotes int
	h.db.QueryRowx("SELECT COUNT(*) FROM mvp_votes WHERE match_id = $1", matchID).Scan(&totalVotes)

	h.JSON(w, http.StatusOK, map[string]interface{}{
		"match_id":    matchID,
		"tally":       tally,
		"total_votes": totalVotes,
	})
}

// SubmitMVPVote POST /api/matches/{id}/mvp
func (h *Handler) SubmitMVPVote(w http.ResponseWriter, r *http.Request) {
	matchID, err := strconv.ParseInt(chi.URLParam(r, "id"), 10, 64)
	if err != nil {
		h.Error(w, http.StatusBadRequest, "Invalid match ID")
		return
	}

	var req models.SubmitMVPVoteRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		h.Error(w, http.StatusBadRequest, "Invalid JSON")
		return
	}
	if req.PlayerID == 0 {
		h.Error(w, http.StatusBadRequest, "player_id is required")
		return
	}
	// If no voter token provided, generate a random one (fully anonymous vote)
	voterToken := strings.TrimSpace(req.VoterToken)
	if voterToken == "" {
		voterToken = fmt.Sprintf("%x", rand.Int63())
	}

	var vote models.MVPVote
	err = h.db.QueryRowx(
		`INSERT INTO mvp_votes (match_id, player_id, voter_token)
		 VALUES ($1, $2, $3)
		 ON CONFLICT (match_id, voter_token) DO UPDATE SET player_id = EXCLUDED.player_id
		 RETURNING id, match_id, player_id, voter_token, created_at`,
		matchID, req.PlayerID, voterToken,
	).StructScan(&vote)
	if err != nil {
		h.Error(w, http.StatusInternalServerError, "Failed to submit vote: "+err.Error())
		return
	}
	h.JSON(w, http.StatusOK, vote)
}
