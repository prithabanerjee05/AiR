# AiR Phase 6.5 — Learning Arcade Scores, Achievements & Rewards System Documentation

## Overview
Phase 6.5 delivers backend persistence, achievement evaluation, and rewards management for the **Interactive Learning Arcade**, supporting all 8 educational games:
1. **Math Blaster** (2D Rapid Arithmetic)
2. **Space Quest 3D** (3D Orbital Planetary Navigator)
3. **Word Builder** (2D Lexical Anagram Foundry)
4. **Smart Sort** (2D Categorization & Taxonomy)
5. **Pattern Detective** (2D Logical Matrix & Number Sequences)
6. **Memory Match** (2D Spatial Working Memory)
7. **Science Lab 3D** (3D Interactive Physics & Chemistry Crucible)
8. **Knowledge Treasure Hunt 3D** (3D Multidisciplinary Expedition)

---

## 1. Data Models (`prisma/schema.prisma`)
- **`ArcadeScore`**: Tracks individual game plays (`userId`, `gameId`, `score`, `accuracy`, `starsEarned`, `completedAt`).
- **`Achievement`**: Master system definitions with criteria badges.
- **`UserAchievement`**: Unlocked badges with composite unique constraint `@@unique([userId, achievementId])` to ensure atomic awards and prevent duplicate achievement records.

---

## 2. API Endpoints

### Arcade Scores & Leaderboard
- `GET /api/learning/arcade/scores`: Returns recent arcade scores (filterable by `userId` and `gameId`).
- `GET /api/learning/arcade/scores/:gameId`: Returns score history for a specific game.
- `GET /api/learning/arcade/personal-bests`: Aggregates highest score, best accuracy, stars unlocked, times played, and last played timestamp per game.
- `GET /api/learning/arcade/leaderboard`: Returns top ranked scores (safe privacy-preserved fields: `rank`, `displayName`, `score`, `stars`, `gameId`, `date`).
- `GET /api/learning/arcade/dashboard`: Returns summary dashboard statistics (`totalGamesPlayed`, `totalScore`, `totalStarsEarned`, `personalBests`, `recentActivity`, `unlockedAchievementsCount`).
- `POST /api/learning/arcade/scores`: Submits a game run. Validates `gameId` in the 8 valid arcade IDs, clamps score ($\ge 0$), accuracy ($0-100\%$), and stars ($1-3$). Automatically runs the Server Achievement Engine and returns saved score plus newly awarded achievements.

### Achievements & Rewards
- `GET /api/learning/achievements`: Returns all system achievements, marked with `isEarned` and `earnedAt` when authenticated or scoped to a user.
- `GET /api/learning/achievements/mine`: Returns only the unlocked achievements of the requesting pilot.
- `GET /api/learning/achievements/:id`: Returns details of a specific achievement badge.

---

## 3. Server-Side Achievement Engine
The backend evaluates criteria rules atomically upon each score submission:
- `first-blood`: First completed educational arcade challenge.
- `sharpshooter`: 100% accuracy in Math Blaster or any arcade run.
- `cosmic-explorer`: Exploration of celestial bodies with $\ge 2$ stars in Space Quest 3D.
- `speed-demon`: Score of 500 or higher in any arcade challenge.
- `all-star`: 3 stars earned in an arcade challenge.
- `arcade-all-rounder`: Played at least 4 distinct arcade games.

---

## 4. Frontend Integration
- Updated [useArcadeProgress.ts](file:///Users/pritha_banerjee/Desktop/AiR/src/hooks/useArcadeProgress.ts):
  - Automatically loads personal bests and unlocked achievements from `/api/learning/arcade/personal-bests` and `/api/learning/achievements/mine` on mount.
  - Automatically syncs every completed game run to `POST /api/learning/arcade/scores` while maintaining immediate optimistic updates and offline `localStorage` fallback.
  - Retains all gesture, mouse, and keyboard interaction models without regressions.
