package handlers

import (
	"encoding/json"
	"fmt"
	"net/http"
	"strconv"
	"strings"
	"time"

	"github.com/berenstats/api/internal/models"
	"github.com/go-chi/chi/v5"
)

// defaultSeason returns "Apertura <currentYear>" as the fallback season
func defaultSeason() string {
	return fmt.Sprintf("Apertura %d", time.Now().Year())
}

const playerCols = `id, team_id, first_name, last_name, jersey_number, is_active, created_at, updated_at`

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
	if req.IsActive != nil {
		sets = append(sets, "is_active = $"+strconv.Itoa(idx))
		args = append(args, *req.IsActive)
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
	allSeasons := season == ""

	if !allSeasons && season == "" {
		season = defaultSeason()
	}

	var stats models.PlayerStats

	if allSeasons {
		// Aggregate stats across ALL seasons
		err = h.db.QueryRowx(`
			WITH vote_counts AS (
			    SELECT match_id, player_id, COUNT(*) AS cnt FROM mvp_votes GROUP BY match_id, player_id
			),
			mvp_winners AS (
			    SELECT vc.match_id, vc.player_id FROM vote_counts vc
			    JOIN (SELECT match_id, MAX(cnt) AS max_cnt FROM vote_counts GROUP BY match_id) mm
			      ON mm.match_id = vc.match_id AND vc.cnt = mm.max_cnt
			    WHERE vc.cnt > 0
			)
			SELECT
			    p.id            AS player_id,
			    p.first_name,
			    p.last_name,
			    p.jersey_number,
			    p.is_active,
			    'All'           AS season,
			    COUNT(DISTINCT e.match_id)                             AS matches_played,
			    COUNT(CASE WHEN e.event_type = 'goal'        THEN 1 END) AS goals,
			    COUNT(CASE WHEN e.event_type = 'assist'      THEN 1 END) AS assists,
			    COUNT(CASE WHEN e.event_type = 'yellow_card' THEN 1 END) AS yellow_cards,
			    COUNT(CASE WHEN e.event_type = 'red_card'    THEN 1 END) AS red_cards,
			    (SELECT COUNT(*) FROM mvp_votes mv2 WHERE mv2.player_id = p.id) AS mvp_points,
			    (SELECT COUNT(*) FROM mvp_winners mw WHERE mw.player_id = p.id) AS mvp_wins
			FROM players p
			LEFT JOIN match_events e  ON e.player_id = p.id
			WHERE p.id = $1
			GROUP BY p.id, p.first_name, p.last_name, p.jersey_number, p.is_active`,
			id,
		).StructScan(&stats)
	} else {
		// Try the materialized view first (join with players to get jersey_number)
		err = h.db.QueryRowx(
			`SELECT s.player_id, s.first_name, s.last_name, p.jersey_number, s.is_active, s.season,
			        s.matches_played, s.goals, s.assists, s.yellow_cards, s.red_cards, s.mvp_points, s.mvp_wins
			 FROM player_season_stats s
			 JOIN players p ON p.id = s.player_id
			 WHERE s.player_id = $1 AND s.season = $2`, id, season,
		).StructScan(&stats)

		if err != nil {
			// Materialized view not refreshed yet — run live query
			err = h.db.QueryRowx(`
				WITH vote_counts AS (
				    SELECT match_id, player_id, COUNT(*) AS cnt FROM mvp_votes GROUP BY match_id, player_id
				),
				mvp_winners AS (
				    SELECT vc.match_id, vc.player_id FROM vote_counts vc
				    JOIN (SELECT match_id, MAX(cnt) AS max_cnt FROM vote_counts GROUP BY match_id) mm
				      ON mm.match_id = vc.match_id AND vc.cnt = mm.max_cnt
				    WHERE vc.cnt > 0
				)
				SELECT
				    p.id            AS player_id,
				    p.first_name,
				    p.last_name,
				    p.jersey_number,
				    p.is_active,
				    $2              AS season,
				    COUNT(DISTINCT CASE WHEN m.season = $2 THEN e.match_id END)                AS matches_played,
				    COUNT(CASE WHEN e.event_type = 'goal'        AND m.season = $2 THEN 1 END) AS goals,
				    COUNT(CASE WHEN e.event_type = 'assist'      AND m.season = $2 THEN 1 END) AS assists,
				    COUNT(CASE WHEN e.event_type = 'yellow_card' AND m.season = $2 THEN 1 END) AS yellow_cards,
				    COUNT(CASE WHEN e.event_type = 'red_card'    AND m.season = $2 THEN 1 END) AS red_cards,
				    (SELECT COUNT(*) FROM mvp_votes mv2 JOIN matches mv2m ON mv2m.id = mv2.match_id AND mv2m.season = $2 WHERE mv2.player_id = p.id) AS mvp_points,
				    (SELECT COUNT(*) FROM mvp_winners mw JOIN matches mwm ON mwm.id = mw.match_id AND mwm.season = $2 WHERE mw.player_id = p.id)    AS mvp_wins
				FROM players p
				LEFT JOIN match_events e  ON e.player_id = p.id
				LEFT JOIN matches m       ON m.id = e.match_id
				WHERE p.id = $1
				GROUP BY p.id, p.first_name, p.last_name, p.jersey_number, p.is_active`,
				id, season,
			).StructScan(&stats)
		}
	}

	if err != nil {
		// Player exists but no stats at all — return zeros
		var player models.Player
		if perr := h.db.QueryRowx("SELECT "+playerCols+" FROM players WHERE id = $1", id).StructScan(&player); perr != nil {
			h.Error(w, http.StatusNotFound, "Player not found")
			return
		}
		seasonLabel := season
		if allSeasons {
			seasonLabel = "All"
		}
		stats = models.PlayerStats{
			PlayerID:     player.ID,
			FirstName:    player.FirstName,
			LastName:     player.LastName,
			JerseyNumber: player.JerseyNumber,
			IsActive:     player.IsActive,
			Season:       seasonLabel,
		}
	}
	h.JSON(w, http.StatusOK, stats)
}

// GetLeaderboard GET /api/stats/leaderboard
func (h *Handler) GetLeaderboard(w http.ResponseWriter, r *http.Request) {
	season := r.URL.Query().Get("season")
	if season == "" {
		season = defaultSeason()
	}

	var stats []models.PlayerStats
	err := h.db.Select(&stats,
		`SELECT s.player_id, s.first_name, s.last_name, p.jersey_number, s.is_active, s.season,
		        s.matches_played, s.goals, s.assists, s.yellow_cards, s.red_cards, s.mvp_points, s.mvp_wins
		 FROM player_season_stats s
		 JOIN players p ON p.id = s.player_id
		 WHERE s.season = $1
		 ORDER BY s.goals DESC, s.assists DESC, s.last_name ASC`, season,
	)
	// Fall back to live query when mat view errors OR returns no rows.
	// The mat view only has rows for players who have events; this live query
	// returns ALL players (even with zero stats) and does NOT depend on
	// match_players, so stats appear even when no roster is set.
	if err != nil || len(stats) == 0 {
		rows, qerr := h.db.Queryx(`
			WITH vote_counts AS (
			    SELECT match_id, player_id, COUNT(*) AS cnt FROM mvp_votes GROUP BY match_id, player_id
			),
			mvp_winners AS (
			    SELECT vc.match_id, vc.player_id FROM vote_counts vc
			    JOIN (SELECT match_id, MAX(cnt) AS max_cnt FROM vote_counts GROUP BY match_id) mm
			      ON mm.match_id = vc.match_id AND vc.cnt = mm.max_cnt
			    WHERE vc.cnt > 0
			)
			SELECT
			    p.id            AS player_id,
			    p.first_name,
			    p.last_name,
			    p.jersey_number,
			    p.is_active,
			    $1              AS season,
			    COUNT(DISTINCT CASE WHEN m.season = $1 THEN e.match_id END)                AS matches_played,
			    COUNT(CASE WHEN e.event_type = 'goal'        AND m.season = $1 THEN 1 END) AS goals,
			    COUNT(CASE WHEN e.event_type = 'assist'      AND m.season = $1 THEN 1 END) AS assists,
			    COUNT(CASE WHEN e.event_type = 'yellow_card' AND m.season = $1 THEN 1 END) AS yellow_cards,
			    COUNT(CASE WHEN e.event_type = 'red_card'    AND m.season = $1 THEN 1 END) AS red_cards,
			    (SELECT COUNT(*) FROM mvp_votes mv2 JOIN matches mv2m ON mv2m.id = mv2.match_id AND mv2m.season = $1 WHERE mv2.player_id = p.id) AS mvp_points,
			    (SELECT COUNT(*) FROM mvp_winners mw JOIN matches mwm ON mwm.id = mw.match_id AND mwm.season = $1 WHERE mw.player_id = p.id)    AS mvp_wins
			FROM players p
			LEFT JOIN match_events e  ON e.player_id = p.id
			LEFT JOIN matches m       ON m.id = e.match_id
			WHERE p.team_id = $2
			GROUP BY p.id, p.first_name, p.last_name, p.jersey_number, p.is_active
			ORDER BY goals DESC, assists DESC, p.last_name ASC`,
			season, defaultTeamID,
		)
		if qerr != nil {
			h.Error(w, http.StatusInternalServerError, "Failed to fetch leaderboard")
			return
		}
		defer rows.Close()
		stats = []models.PlayerStats{}
		for rows.Next() {
			var s models.PlayerStats
			if scanErr := rows.StructScan(&s); scanErr != nil {
				continue
			}
			stats = append(stats, s)
		}
	}
	if stats == nil {
		stats = []models.PlayerStats{}
	}
	h.JSON(w, http.StatusOK, map[string]interface{}{
		"data":   stats,
		"season": season,
	})
}
