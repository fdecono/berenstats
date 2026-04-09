package handlers

import (
	"encoding/json"
	"net/http"
	"strconv"
	"strings"

	"github.com/berenstats/api/internal/models"
	"github.com/go-chi/chi/v5"
)

const playerCols = `id, team_id, first_name, last_name, jersey_number, created_at, updated_at`

// ListPlayers GET /api/players
func (h *Handler) ListPlayers(w http.ResponseWriter, r *http.Request) {
	var players []models.Player
	if err := h.db.Select(&players,
		"SELECT "+playerCols+" FROM players WHERE team_id = $1 ORDER BY last_name ASC, first_name ASC",
		defaultTeamID,
	); err != nil {
		h.Error(w, http.StatusInternalServerError, "Failed to fetch players")
		return
	}
	if players == nil {
		players = []models.Player{}
	}
	h.JSON(w, http.StatusOK, map[string]interface{}{
		"data":  players,
		"total": len(players),
	})
}

// CreatePlayer POST /api/players
func (h *Handler) CreatePlayer(w http.ResponseWriter, r *http.Request) {
	var req models.CreatePlayerRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		h.Error(w, http.StatusBadRequest, "Invalid JSON")
		return
	}

	if strings.TrimSpace(req.FirstName) == "" {
		h.Error(w, http.StatusBadRequest, "first_name is required")
		return
	}
	if strings.TrimSpace(req.LastName) == "" {
		h.Error(w, http.StatusBadRequest, "last_name is required")
		return
	}

	teamID := defaultTeamID
	var player models.Player
	if err := h.db.QueryRowx(`
		INSERT INTO players (team_id, first_name, last_name, jersey_number)
		VALUES ($1, $2, $3, $4)
		RETURNING `+playerCols,
		teamID,
		strings.TrimSpace(req.FirstName),
		strings.TrimSpace(req.LastName),
		req.JerseyNumber,
	).StructScan(&player); err != nil {
		h.Error(w, http.StatusInternalServerError, "Failed to create player: "+err.Error())
		return
	}
	h.JSON(w, http.StatusCreated, player)
}

// GetPlayer GET /api/players/{id}
func (h *Handler) GetPlayer(w http.ResponseWriter, r *http.Request) {
	id, err := strconv.ParseInt(chi.URLParam(r, "id"), 10, 64)
	if err != nil {
		h.Error(w, http.StatusBadRequest, "Invalid player ID")
		return
	}

	var player models.Player
	if err := h.db.QueryRowx(
		"SELECT "+playerCols+" FROM players WHERE id = $1", id,
	).StructScan(&player); err != nil {
		h.Error(w, http.StatusNotFound, "Player not found")
		return
	}
	h.JSON(w, http.StatusOK, player)
}

// UpdatePlayer PUT /api/players/{id}
func (h *Handler) UpdatePlayer(w http.ResponseWriter, r *http.Request) {
	id, err := strconv.ParseInt(chi.URLParam(r, "id"), 10, 64)
	if err != nil {
		h.Error(w, http.StatusBadRequest, "Invalid player ID")
		return
	}

	var req models.UpdatePlayerRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		h.Error(w, http.StatusBadRequest, "Invalid JSON")
		return
	}

	sets := []string{"updated_at = NOW()"}
	args := []interface{}{}
	idx := 1

	if req.FirstName != nil {
		sets = append(sets, "first_name = $"+strconv.Itoa(idx))
		args = append(args, strings.TrimSpace(*req.FirstName))
		idx++
	}
	if req.LastName != nil {
		sets = append(sets, "last_name = $"+strconv.Itoa(idx))
		args = append(args, strings.TrimSpace(*req.LastName))
		idx++
	}
	if req.JerseyNumber != nil {
		sets = append(sets, "jersey_number = $"+strconv.Itoa(idx))
		args = append(args, *req.JerseyNumber)
		idx++
	}

	if len(sets) == 1 {
		h.Error(w, http.StatusBadRequest, "No fields to update")
		return
	}

	args = append(args, id)
	sql := "UPDATE players SET " + strings.Join(sets, ", ") +
		" WHERE id = $" + strconv.Itoa(idx) + " RETURNING " + playerCols

	var player models.Player
	if err := h.db.QueryRowx(sql, args...).StructScan(&player); err != nil {
		h.Error(w, http.StatusNotFound, "Player not found")
		return
	}
	h.JSON(w, http.StatusOK, player)
}

// DeletePlayer DELETE /api/players/{id}
func (h *Handler) DeletePlayer(w http.ResponseWriter, r *http.Request) {
	id, err := strconv.ParseInt(chi.URLParam(r, "id"), 10, 64)
	if err != nil {
		h.Error(w, http.StatusBadRequest, "Invalid player ID")
		return
	}

	res, err := h.db.Exec("DELETE FROM players WHERE id = $1", id)
	if err != nil {
		h.Error(w, http.StatusInternalServerError, "Failed to delete player")
		return
	}
	if rows, _ := res.RowsAffected(); rows == 0 {
		h.Error(w, http.StatusNotFound, "Player not found")
		return
	}
	w.WriteHeader(http.StatusNoContent)
}

// GetPlayerStats GET /api/players/{id}/stats
func (h *Handler) GetPlayerStats(w http.ResponseWriter, r *http.Request) {
	id, err := strconv.ParseInt(chi.URLParam(r, "id"), 10, 64)
	if err != nil {
		h.Error(w, http.StatusBadRequest, "Invalid player ID")
		return
	}

	season := r.URL.Query().Get("season")
	if season == "" {
		season = "2026"
	}

	// Try the materialized view first; fall back to zeros if not yet refreshed
	var stats models.PlayerStats
	err = h.db.QueryRowx(
		`SELECT player_id, first_name, last_name, season,
		        matches_played, goals, assists, yellow_cards, red_cards, mvp_points
		 FROM player_season_stats WHERE player_id = $1 AND season = $2`, id, season,
	).StructScan(&stats)
	if err != nil {
		// Return zeros — materialized view may not be refreshed yet
		var player models.Player
		if perr := h.db.QueryRowx("SELECT "+playerCols+" FROM players WHERE id = $1", id).StructScan(&player); perr != nil {
			h.Error(w, http.StatusNotFound, "Player not found")
			return
		}
		stats = models.PlayerStats{
			PlayerID:  player.ID,
			FirstName: player.FirstName,
			LastName:  player.LastName,
			Season:    season,
		}
	}
	h.JSON(w, http.StatusOK, stats)
}
