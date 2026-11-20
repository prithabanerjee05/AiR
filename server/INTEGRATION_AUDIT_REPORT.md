# AiR Phase 6.7: Complete Frontend–Backend Integration Map & Audit

## 1. System Integration Architecture

AiR features a unified, reactive architecture bridging the React 19 frontend with Express, Prisma ORM, and SQLite.

```
┌────────────────────────────────────────────────────────────────────────┐
│                          AiR React 19 Client                           │
│  (Vite, TailwindCSS, Three.js / R3F, MediaPipe Hands, Web Speech API)  │
└───────────────────────────────────┬────────────────────────────────────┘
                                    │ HTTP / REST with Fetch API &
                                    │ Secure Session Cookies
                                    ▼
┌────────────────────────────────────────────────────────────────────────┐
│                        Express 4 Backend Router                        │
│ ┌───────────────┬────────────────┬───────────────┬───────────────────┐ │
│ │  Auth Router  │ Preferences    │  Calculator   │  Artwork Router   │ │
│ ├───────────────┼────────────────┼───────────────┼───────────────────┤ │
│ │  Learning     │ Arcade Scores  │ Achievements  │  Health & Diag    │ │
│ └───────────────┴────────────────┴───────────────┴───────────────────┘ │
└───────────────────────────────────┬────────────────────────────────────┘
                                    │ Type-Safe Queries
                                    ▼
┌────────────────────────────────────────────────────────────────────────┐
│                     Prisma ORM Database Service                        │
│  (Users, Preferences, History, Artworks, Quizzes, Progress, Arcade)    │
└───────────────────────────────────┬────────────────────────────────────┘
                                    │ Persistence
                                    ▼
┌────────────────────────────────────────────────────────────────────────┐
│                       data/air.db (SQLite)                             │
└────────────────────────────────────────────────────────────────────────┘
```

---

## 2. Integration Mapping by Module

### 2.1 Landing Page & Navigation
- **Frontend Route / File**: `src/pages/LandingPage.tsx`, `src/App.tsx`, `src/context/ThemeContext.tsx`
- **Backend Endpoints**: `GET /api/preferences`, `GET /api/auth/me`
- **Integration Behavior**:
  - Landing page loads cleanly without redundant network calls.
  - On mount, `ThemeContext` queries `/api/preferences` to hydrate saved pastel themes (`blue`, `baby-pink`, `pastel-yellow`, `pastel-green`, `pastel-red`).
  - Gracefully falls back to `localStorage` and default styles when backend is offline.

### 2.2 Mathematical Calculator
- **Frontend Route / File**: `src/pages/CalculatorPage.tsx`, `src/components/calculator/*`
- **Backend Endpoints**:
  - `GET /api/calculator/history`: Loads calculation session history on mount.
  - `POST /api/calculator/history`: Stores evaluated calculations for all 4 interaction modes (`finger`, `voice`, `combined`, `airwrite`).
  - `DELETE /api/calculator/history`: Clears personal calculation records.
- **Gesture Preservation**: Two-hand number recognition (both hands fists = 0, sum of extended fingers = 1..9) and left-hand operator gestures (`+`, `-`, `×`, `÷`) remain untouched and fully preserved.

### 2.3 Gesture Drawing Studio & Gallery
- **Frontend Route / File**: `src/pages/DrawingStudioPage.tsx`, `src/components/drawing/*`, `src/lib/drawingStorage.ts`
- **Backend Endpoints**:
  - `GET /api/artworks`: Synchronizes stored vector/raster artworks with the local archive.
  - `GET /api/artworks/:id`: Retrieves individual artwork details.
  - `POST /api/artworks`: Saves spatial sketches with server-side SVG sanitization and 8MB limit.
  - `PUT /api/artworks/:id`: Renames artworks.
  - `DELETE /api/artworks/:id`: Removes artwork records with tenant ownership verification.

### 2.4 Interactive Learning
- **Frontend Route / File**: `src/pages/LearningPage.tsx`, `src/hooks/useLearningProgress.ts`, `src/components/learning/*`
- **Backend Endpoints**:
  - `GET /api/learning/quizzes`: Returns sanitized question banks across Academic, CAT, and SSC CGL categories.
  - `GET /api/learning/quizzes/attempts`: Fetches user quiz attempt history.
  - `POST /api/learning/quizzes/attempts`: Stores completed mock test outcomes with score, accuracy, time spent, and weak topic diagnostics.
  - `GET /api/learning/progress`: Fetches syllabus topic completion status.
  - `POST /api/learning/progress`: Records topic completion and mastery scores.
  - `GET /api/learning/dashboard`: Consolidated analytics summary.

### 2.5 Interactive Learning Arcade
- **Frontend Route / File**: `src/components/learning/arcade/LearningArcadeDashboard.tsx`, `src/hooks/useArcadeProgress.ts`, 8 Game Components
- **Games Fully Integrated**:
  1. *Math Blaster* (2D Arithmetic)
  2. *Space Quest 3D* (3D Orbital Solar System)
  3. *Word Builder* (2D Lexical Foundry)
  4. *Smart Sort* (2D Categorization)
  5. *Pattern Detective* (2D Logical Matrix)
  6. *Memory Match* (2D Working Memory)
  7. *Science Lab 3D* (3D Crucible Reactions)
  8. *Knowledge Treasure Hunt 3D* (3D Multidisciplinary Expedition)
- **Backend Endpoints**:
  - `POST /api/learning/arcade/scores`: Submits stats; triggers automatic server-side achievement awards.
  - `GET /api/learning/arcade/scores`: Recent score activity.
  - `GET /api/learning/arcade/personal-bests`: Personal records aggregated per game.
  - `GET /api/learning/arcade/leaderboard`: Privacy-preserved leaderboard rankings.
  - `GET /api/learning/achievements/mine`: User's unlocked achievement badges.
  - `GET /api/learning/arcade/dashboard`: Comprehensive arcade stats summary.

### 2.6 Authentication & User Isolation
- **Frontend Route / File**: `src/context/AuthContext.tsx`, `src/pages/AuthModal.tsx`
- **Backend Endpoints**:
  - `POST /api/auth/register`: Duplicate check, bcrypt hashing, cookie session.
  - `POST /api/auth/login`: Verification and HTTP-only cookie issuance.
  - `GET /api/auth/me`: Current session inspection.
  - `POST /api/auth/logout`: Clears session cookie.
- **Tenant Isolation**: All mutations and reads enforce `req.user.id` when authenticated; guests safely isolate to demo identifiers or local storage without cross-account data leaks.

---

## 3. Verification & Test Execution Matrix

| Domain | Test Scenario | Verified Status |
|---|---|---|
| **Health Check** | `GET /api/health` returns operational status & connected DB | **PASSED** (`200 OK`) |
| **Auth** | User Registration, Login, Session Cookie, Logout | **PASSED** (Full flow verified) |
| **User Isolation** | User 2 attempting to view or delete User 1 artwork/data | **PASSED** (`404 / Unauthorized`) |
| **Preferences** | Pastel theme update & persistence across restarts | **PASSED** (`200 OK`) |
| **Preferences** | Invalid theme identifier rejection | **PASSED** (`400 Bad Request`) |
| **Calculator** | History saving across all 4 modes (Finger, Voice, AirWrite, Combined) | **PASSED** (`201 Created`) |
| **Calculator** | History deletion and empty retrieval | **PASSED** (`200 OK`) |
| **Drawing** | Artwork save with SVG sanitization (script strip) | **PASSED** (`201 Created`) |
| **Drawing** | Title update and deletion with subsequent 404 | **PASSED** (`200 OK`, `404 Not Found`) |
| **Learning** | Quiz attempt submission and retrieval | **PASSED** (`201 Created`, `200 OK`) |
| **Learning** | Topic progress upsert and category query | **PASSED** (`200 OK`) |
| **Arcade** | Score submission and automatic badge awards | **PASSED** (`201 Created`, 4 badges unlocked) |
| **Arcade** | Idempotency / Duplicate achievement prevention | **PASSED** (No duplicates awarded) |
| **Arcade** | Personal bests and leaderboard calculation | **PASSED** (`200 OK`) |
| **Server Types** | `npx tsc --project server/tsconfig.json --noEmit` | **PASSED** (0 errors) |
| **Frontend Types** | `npx tsc --noEmit` | **PASSED** (0 errors) |
| **Production Build** | `npm run build` | **PASSED** (Built cleanly in 7.36s) |
