package handlers

import (
	"encoding/json"
	"net/http"

	"github.com/berenstats/api/internal/config"
	"github.com/go-chi/chi/v5"
	"github.com/jmoiron/sqlx"
)

type Handler struct {
	db  *sqlx.DB
	cfg *config.Config
}

func New(db *sqlx.DB, cfg *config.Config) *Handler {
	return &Handler{db: db, cfg: cfg}
}

// ---- Response helpers ----

func (h *Handler) JSON(w http.ResponseWriter, status int, data interface{}) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	json.NewEncoder(w).Encode(data)
}

func (h *Handler) Error(w http.ResponseWriter, status int, message string) {
	h.JSON(w, status, map[string]interface{}{
		"error": map[string]string{"message": message},
	})
}

// ---- Health ----

func (h *Handler) HealthCheck(w http.ResponseWriter, r *http.Request) {
	h.JSON(w, http.StatusOK, map[string]string{"status": "ok", "service": "berenstats-api"})
}

// ---- Auth (stubs — implemented in 0.5) ----

func (h *Handler) GoogleLogin(w http.ResponseWriter, r *http.Request) {
	h.Error(w, http.StatusNotImplemented, "Google login not implemented")
}

func (h *Handler) GoogleCallback(w http.ResponseWriter, r *http.Request) {
	h.Error(w, http.StatusNotImplemented, "Google callback not implemented")
}

func (h *Handler) RefreshToken(w http.ResponseWriter, r *http.Request) {
	h.Error(w, http.StatusNotImplemented, "Token refresh not implemented")
}

func (h *Handler) Logout(w http.ResponseWriter, r *http.Request) {
	h.Error(w, http.StatusNotImplemented, "Logout not implemented")
}

// ---- MVP (stub — implemented in 0.11) ----

func (h *Handler) SubmitMVPVote(w http.ResponseWriter, r *http.Request) {
	h.Error(w, http.StatusNotImplemented, "MVP vote not implemented")
}

func (h *Handler) GetMVPResults(w http.ResponseWriter, r *http.Request) {
	h.JSON(w, http.StatusOK, map[string]interface{}{"match_id": chi.URLParam(r, "id"), "results": []interface{}{}})
}

// ---- Teams (stubs) ----

func (h *Handler) ListTeams(w http.ResponseWriter, r *http.Request) {
	h.JSON(w, http.StatusOK, map[string]interface{}{"data": []interface{}{}})
}

func (h *Handler) CreateTeam(w http.ResponseWriter, r *http.Request) {
	h.Error(w, http.StatusNotImplemented, "Create team not implemented")
}

func (h *Handler) GetTeam(w http.ResponseWriter, r *http.Request) {
	h.Error(w, http.StatusNotFound, "Team "+chi.URLParam(r, "id")+" not found")
}

func (h *Handler) UpdateTeam(w http.ResponseWriter, r *http.Request) {
	h.Error(w, http.StatusNotImplemented, "Update team not implemented")
}

// ---- Stats (stub — implemented in 0.10) ----

func (h *Handler) GetLeaderboard(w http.ResponseWriter, r *http.Request) {
	h.JSON(w, http.StatusOK, map[string]interface{}{
		"season":  "2026",
		"leaders": map[string]interface{}{"goals": []interface{}{}, "assists": []interface{}{}, "mvp_points": []interface{}{}},
	})
}
