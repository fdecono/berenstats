---
title: Architecture Overview
type: index
category: architecture
status: proposed
last-updated: 2026-04-06
---

# Architecture Overview

## Tech Stack
| Layer | Technology | Rationale |
|-------|------------|-----------|
| Frontend | React + Vite | Simple, fast, beautiful with component libraries |
| Backend | Go | Fast, simple APIs, good for solo dev |
| Database | PostgreSQL | Excellent for stats queries, relational data |
| Auth | Google OAuth | Easy for teammates, no password management |
| Deployment | AWS Lightsail | Cost-effective, user already has instance |

## Core Entities
- **Player** — name, active/inactive, team membership
- **Match** — date, opponent, score, season
- **Goal** — player, match, minute (optional)
- **Assist** — player, match, minute (optional)
- **Card** — player, match, type (yellow/red), minute (optional)
- **MVP Vote** — voter (player), voted_for (player), match, anonymous

## Key Patterns
[Populated after /blueprint foundation]

## Schema
[Populated after /blueprint foundation]

## Related Notes
- [[../product/_index|Product Overview]]
- [[../design/_index|Design System]]
