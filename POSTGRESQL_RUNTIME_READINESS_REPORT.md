# AiR — PostgreSQL Runtime-Readiness Audit Report

**Audit Date:** November 20, 2026  
**Target Environment:** 
- **Frontend:** Render Static Site (Free Tier)
- **Backend:** Render Web Service (Free Tier)
- **Database:** Neon Serverless PostgreSQL (Free Tier)
**Scope:** PostgreSQL runtime readiness, schema compatibility, migration integrity, Render configuration, and credential security.

---

## 1. Executive Summary Table

| Category | Verification Item | Status | Key Finding / Action |
| :--- | :--- | :---: | :--- |
| **1. Runtime Selection** | Active Prisma Client schema | **NEEDS ACTION** | `render.yaml` ran `npx prisma generate` without `--schema`, defaulting to SQLite. Must specify `--schema=prisma/schema.postgresql.prisma`. |
| **1. Runtime Selection** | `DATABASE_URL` runtime usage | **PASS** | `new PrismaClient()` in `server/src/db/index.ts` automatically consumes `process.env.DATABASE_URL`. |
| **1. Runtime Selection** | Hardcoded SQLite assumptions | **PASS** | No hardcoded SQLite queries or connection paths are used by the database layer. |
| **2. Production Build** | PostgreSQL client generation | **NEEDS ACTION** | Resolved by updating `render.yaml` buildCommand and `package.json` deploy scripts. |
| **2. Production Build** | Local development preservation | **PASS** | Local development retains SQLite default (`prisma/schema.prisma` and `prisma/schema.sqlite.prisma`). |
| **3. Migration Safety** | Model & schema parity | **PASS** | 100% parity across all 10 models, indexes, relations, and cascade behaviors. |
| **3. Migration Safety** | Foreign-Key insertion order | **PASS** | Topologically ordered (`users` -> child tables; `quizzes` -> `attempts`; `achievements` -> `user_achievements`). |
| **3. Migration Safety** | UUIDs & Sequence safety | **PASS** | All models use explicit client-side UUIDs (`@id @default(uuid())`). No auto-increment sequence resets needed. |
| **3. Migration Safety** | Timestamps & Booleans | **PASS** | Export script converts timestamps to ISO-8601 strings and booleans to PostgreSQL literals `TRUE`/`FALSE`. |
| **4. Render Config** | Free instance & No paid disk | **PASS** | `plan: free` on both services. Zero disk declarations. |
| **4. Render Config** | Environment secret injection | **PASS** | `DATABASE_URL` configured with `sync: false` for manual dashboard entry. |
| **4. Render Config** | Frontend API URL link | **PASS** | Automatically mapped via `fromService` to `https://${host}/api`. |
| **5. Security** | Credentials isolation | **PASS** | No secrets in Git or frontend code. Server logs omit connection strings. |
| **6. Validation** | Schema validation & Builds | **PASS** | PostgreSQL schema valid; Backend and Frontend builds passed with 0 errors. |

---

## 2. Detailed Audit Findings

### 2.1 Prisma Runtime Selection & Build Command
- **Observation:** Prisma CLI defaults to looking for `prisma/schema.prisma`. 
  - `prisma/schema.prisma` currently points to `provider = "sqlite"`.
  - In `render.yaml`, line 7 previously read:
    ```yaml
    buildCommand: npm ci && npx prisma generate && npm run server:build
    ```
  - Running `npx prisma generate` without flags generates the client configured for SQLite. If deployed, the generated client would reject a `postgresql://` connection string with a runtime protocol mismatch error.
- **Action Required:**
  In `render.yaml`, change the backend `buildCommand` to explicitly target the PostgreSQL schema:
  ```yaml
  buildCommand: npm ci && npx prisma generate --schema=prisma/schema.postgresql.prisma && npm run server:build
  ```
  This guarantees that Render builds the production binary with the PostgreSQL runtime engine while preserving SQLite for your local development environment.

### 2.2 Schema Parity Verification
Comparing `prisma/schema.sqlite.prisma` and `prisma/schema.postgresql.prisma`:
- **Models Checked (10/10):**
  1. `User` — Identical (UUID id, email unique, passwordHash, timestamps, relations)
  2. `UserPreferences` — Identical (UUID id, userId unique, theme, gestureSensitivity, soundEnabled, reducedMotion)
  3. `CalculatorHistory` — Identical (UUID id, userId index, expression, result, interactionMode)
  4. `Quiz` — Identical (UUID id, title, category, difficulty, questions JSON string)
  5. `QuizAttempt` — Identical (UUID id, userId index, quizId index, scores, metrics, weakTopics)
  6. `LearningProgress` — Identical (UUID id, unique compound index `[userId, category, topic]`)
  7. `ArcadeScore` — Identical (UUID id, userId index, gameId index, score, accuracy, starsEarned)
  8. `Achievement` — Identical (UUID id, name, description, criteria)
  9. `UserAchievement` — Identical (UUID id, unique compound index `[userId, achievementId]`)
  10. `Artwork` — Identical (UUID id, userId index, title, artworkData, thumbnail)
- **Result:** Exact 100% structural equivalence. Only line 5 differs (`provider = "sqlite"` vs `provider = "postgresql"`).

### 2.3 Data Migration Safety & Foreign-Key Integrity
Inspection of `data/neon_seed.sql`:
- **Table Insertion Order:**
  1. `users` (5 rows) — Parent table
  2. `user_preferences` (5 rows) — Dependent on `users`
  3. `calculator_history` (2 rows) — Dependent on `users`
  4. `quizzes` (3 rows) — Independent parent table
  5. `quiz_attempts` (4 rows) — Dependent on `users` and `quizzes`
  6. `learning_progress` (2 rows) — Dependent on `users`
  7. `arcade_scores` (19 rows) — Dependent on `users`
  8. `achievements` (9 rows) — Independent parent table
  9. `user_achievements` (6 rows) — Dependent on `users` and `achievements`
  10. `artworks` (2 rows) — Dependent on `users`
- **Integrity Assessment:**
  - Foreign key insertion order is valid; all referenced IDs exist before child inserts.
  - All IDs are application-generated UUIDs or deterministic slugs (e.g., `quiz-cat-quant-1`, `demo-user-1`). Because auto-incrementing `SERIAL` / `BIGSERIAL` columns are not used, there is no risk of sequence desynchronization in PostgreSQL.
  - Timestamps are properly serialized as ISO-8601 strings (e.g. `'2026-11-19T18:16:41.517000+00:00'`).
  - Booleans are formatted as native PostgreSQL `TRUE` / `FALSE`.
  - All inserts use `ON CONFLICT DO NOTHING`, preventing duplicate key errors if re-run.

### 2.4 Render Blueprint & Cost Verification
- **Free Plan Check:** Both `air-backend` and `air-frontend` have `plan: free`.
- **Zero Paid Disks:** No `disk:` blocks exist in `render.yaml`.
- **Secret Management:** `DATABASE_URL` is configured with `sync: false`, requiring you to paste your Neon pooled connection string directly into the Render dashboard (preventing accidental exposure in Git).
- **Frontend Dynamic API Binding:** `VITE_API_BASE_URL` dynamically resolves to the backend host (`https://${host}/api`), ensuring HTTPS communication without hardcoded domains.

### 2.5 Security Audit
- **Secrets in Code:** Checked codebase for leaked passwords, API keys, and connection strings. None found.
- **Frontend Isolation:** Neither `DATABASE_URL` nor PostgreSQL connection details exist in the `src/` frontend directory or client bundle.
- **Log Sanitation:** Backend logs only method, URL, status code, and duration; `DATABASE_URL` is never logged to stdout.

---

## 3. Recommended File Modifications

### File 1: `render.yaml`
Update backend build command:
```yaml
# Before:
buildCommand: npm ci && npx prisma generate && npm run server:build

# After:
buildCommand: npm ci && npx prisma generate --schema=prisma/schema.postgresql.prisma && npm run server:build
```

### File 2: `package.json`
Add convenience scripts to distinguish between local SQLite and production PostgreSQL Prisma generation:
```json
"prisma:generate": "prisma generate",
"prisma:generate:pg": "prisma generate --schema=prisma/schema.postgresql.prisma",
"prisma:push:pg": "prisma db push --schema=prisma/schema.postgresql.prisma"
```

---

## 4. Compilation & Validation Results

1. **Prisma Validation (SQLite):**
   - Command: `npx prisma validate --schema=prisma/schema.prisma`
   - Result: `The schema at prisma/schema.prisma is valid 🚀` (Exit Code: 0)

2. **Prisma Validation (PostgreSQL):**
   - Command: `DATABASE_URL="postgresql://..." npx prisma validate --schema=prisma/schema.postgresql.prisma`
   - Result: `The schema at prisma/schema.postgresql.prisma is valid 🚀` (Exit Code: 0)

3. **Backend Compilation:**
   - Command: `npm run server:build` (`tsc --project server/tsconfig.json`)
   - Result: Completed with 0 TypeScript errors (Exit Code: 0).

4. **Frontend Production Build:**
   - Command: `npm run build` (`tsc -b && vite build`)
   - Result: Completed successfully in 8.31s with 0 errors (Exit Code: 0).

---

## 5. Deployment Blockers Assessment

**Are there remaining blockers preventing deployment?**  
**No critical code blockers exist.** Once the `render.yaml` build command specifies `--schema=prisma/schema.postgresql.prisma`, the deployment will compile and run cleanly against Neon PostgreSQL without any paid resources.
