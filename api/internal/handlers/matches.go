package handlers

import (
	"encoding/json"
	"net/http"
	"strconv"
	"strings"
	"time"

	"github.com/berenstats/api/internal/models"
	"github.com/go-chi/chi/v5"
)

// defaultTeamID is the seeded "My Team" — ID 1.
const defaultTeamID int64 = 1

const matchCols = `id, home_team_id, away_team_id, opponent,
	match_date, season, status, home_score, away_score,
	created_at, updated_at`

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
	}
	if req.HomeScore != nil {
		sets = append(sets, "home_score = $"+strconv.Itoa(idx))
		args = append(args, *req.HomeScore)
		idx++
	}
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
		`SELECT id, match_id, player_id, event_type, event_time, goal_event_id, created_at
		 FROM match_events WHERE match_id = $1 ORDER BY event_time ASC NULLS LAST, created_at ASC`, id,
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
		`INSERT INTO match_events (match_id, player_id, event_type, event_time, goal_event_id)
		 VALUES ($1, $2, $3, $4, $5)
		 RETURNING id, match_id, player_id, event_type, event_time, goal_event_id, created_at`,
		matchID, req.PlayerID, req.EventType, req.EventTime, req.GoalEventID,
	).StructScan(&event); err != nil {
		h.Error(w, http.StatusInternalServerError, "Failed to create event: "+err.Error())
		return
	}
	h.JSON(w, http.StatusCreated, event)
}
