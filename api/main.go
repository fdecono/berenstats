package main

import (
	"log"
	"net/http"
	"os"

	"github.com/berenstats/api/internal/config"
	"github.com/berenstats/api/internal/database"
	"github.com/berenstats/api/internal/handlers"
	"github.com/go-chi/chi/v5"
	"github.com/go-chi/chi/v5/middleware"
	"github.com/go-chi/cors"
	"github.com/joho/godotenv"
)

func main() {
	// Load environment variables
	if err := godotenv.Load(); err != nil {
		log.Println("No .env file found, using environment variables")
	}

	// Load configuration
	cfg := config.Load()

	// Initialize database
	db, err := database.Connect(cfg.DatabaseURL)
	if err != nil {
		log.Fatalf("Failed to connect to database: %v", err)
	}
	defer db.Close()

	// Initialize router
	r := chi.NewRouter()

	// Middleware
	r.Use(middleware.Logger)
	r.Use(middleware.Recoverer)
	r.Use(middleware.RequestID)
	r.Use(cors.Handler(cors.Options{
		AllowedOrigins:   []string{"http://localhost:5173", "https://berenstats.com"},
		AllowedMethods:   []string{"GET", "POST", "PUT", "DELETE", "OPTIONS"},
		AllowedHeaders:   []string{"Accept", "Authorization", "Content-Type", "X-Request-ID"},
		ExposedHeaders:   []string{"Link"},
		AllowCredentials: true,
		MaxAge:           300,
	}))

	// Initialize handlers
	h := handlers.New(db, cfg)

	// Routes
	r.Route("/api", func(r chi.Router) {
		// Health check
		r.Get("/health", h.HealthCheck)

		// Auth routes
		r.Route("/auth", func(r chi.Router) {
			r.Get("/google", h.GoogleLogin)
			r.Get("/google/callback", h.GoogleCallback)
			r.Post("/refresh", h.RefreshToken)
			r.Post("/logout", h.Logout)
		})

		// API routes (protected)
		r.Group(func(r chi.Router) {
			// TODO: Add auth middleware
			// r.Use(h.AuthMiddleware)

			// Players
			r.Route("/players", func(r chi.Router) {
				r.Get("/", h.ListPlayers)
				r.Post("/", h.CreatePlayer)
				r.Get("/{id}", h.GetPlayer)
				r.Put("/{id}", h.UpdatePlayer)
				r.Delete("/{id}", h.DeletePlayer)
				r.Get("/{id}/stats", h.GetPlayerStats)
			})

			// Matches
			r.Route("/matches", func(r chi.Router) {
				r.Get("/", h.ListMatches)
				r.Post("/", h.CreateMatch)
				r.Get("/{id}", h.GetMatch)
				r.Put("/{id}", h.UpdateMatch)
				r.Delete("/{id}", h.DeleteMatch)
				r.Get("/{id}/events", h.GetMatchEvents)
				r.Post("/{id}/events", h.CreateMatchEvent)
				r.Delete("/{id}/events/{eventId}", h.DeleteMatchEvent)
				r.Get("/{id}/roster", h.GetMatchRoster)
				r.Put("/{id}/roster", h.SetMatchRoster)
				r.Get("/{id}/mvp", h.GetMVPVotes)
				r.Post("/{id}/mvp", h.SubmitMVPVote)
			})

			// Teams
			r.Route("/teams", func(r chi.Router) {
				r.Get("/", h.ListTeams)
				r.Post("/", h.CreateTeam)
				r.Get("/{id}", h.GetTeam)
				r.Put("/{id}", h.UpdateTeam)
			})

			// Stats
			r.Get("/stats/leaderboard", h.GetLeaderboard)
		})
	})

	// Start server
	port := cfg.Port
	if port == "" {
		port = "8080"
	}

	log.Printf("Server starting on port %s", port)
	if err := http.ListenAndServe(":"+port, r); err != nil {
		log.Fatalf("Server failed to start: %v", err)
	}
}

func getEnv(key, fallback string) string {
	if value, ok := os.LookupEnv(key); ok {
		return value
	}
	return fallback
}
