# AiR Phase 6.6 — User Preferences, Calculator History and Artwork Persistence Documentation

## Overview
Phase 6.6 connects user-specific data persistence for AiR into the Prisma SQLite database, covering:
1. **User Preferences & Pastel Themes**
2. **Calculator History (All 4 Modes)**
3. **Gesture Drawing Artwork Persistence & Gallery Management**
4. **Security, Sanitization & Tenant Isolation**
5. **Guest Compatibility & Graceful Local Offline Fallbacks**

---

## 1. User Preferences and Themes (`server/src/modules/preferences.router.ts`)

### Endpoints
- `GET /api/preferences`: Loads preferences for the authenticated pilot (`req.user.id`) or guest query parameter with default fallback (`demo-user-1`).
- `PUT /api/preferences`: Updates user preferences with strict theme validation.
- `GET /api/preferences/:userId` & `PUT /api/preferences/:userId`: Backwards-compatible route parameters.

### Validation & Themes Supported
- Supported themes:
  - `blue` (Default white surface with soft blue accents)
  - `baby-pink` (Pastel Pink)
  - `pastel-yellow` (Pastel Yellow / Amber)
  - `pastel-green` (Pastel Green / Sage)
  - `pastel-red` (Pastel Coral / Rose)
- Rejects unapproved theme identifiers with `400 Bad Request`.
- Strict user data isolation: authenticated users can only read and mutate their own preferences.

### Frontend Integration
- [ThemeContext.tsx](file:///Users/pritha_banerjee/Desktop/AiR/src/context/ThemeContext.tsx): On initialization, synchronizes with `GET /api/preferences` and updates the backend asynchronously on `setTheme()`, preserving `localStorage` and `data-theme` DOM attributes.

---

## 2. Calculator History (`server/src/modules/calculator.router.ts`)

### Endpoints
- `GET /api/calculator/history`: Returns ordered calculation records for the user.
- `POST /api/calculator/history`: Records a completed calculation. Validates mode, trims expression/result, and stores with timestamp.
- `DELETE /api/calculator/history`: Clears the user's calculation history.

### Supported Modes
1. `finger` (Two-hand numeric count + left-hand operator recognition)
2. `voice` (Spatial speech recognition)
3. `combined` (Multimodal speech + gesture fusion)
4. `airwrite` (Continuous fingertip spatial calligraphy)

### Frontend Integration
- [CalculatorPage.tsx](file:///Users/pritha_banerjee/Desktop/AiR/src/pages/CalculatorPage.tsx):
  - Fetches remote history on mount via `GET /api/calculator/history`.
  - Automatically pushes completed calculations to `POST /api/calculator/history`.
  - Clears history via `DELETE /api/calculator/history` upon clearing.
  - Zero modifications to working two-hand recognition or left-hand-only operators.

---

## 3. Gesture Drawing Artwork Persistence (`server/src/modules/artwork.router.ts`)

### Endpoints
- `GET /api/artworks`: Lists all artworks belonging to the user.
- `GET /api/artworks/:id`: Retrieves an artwork by ID (enforcing user ownership).
- `POST /api/artworks`: Saves artwork with SVG script sanitization and payload limit checks (up to 8MB).
- `PUT /api/artworks/:id`: Updates title, stroke metadata, or SVG content (enforcing user ownership).
- `DELETE /api/artworks/:id`: Deletes artwork (enforcing user ownership).

### Security & Sanitization
- Server-side SVG sanitization strips `<script>` tags, inline event handlers (`onload`, `onerror`), and `javascript:` protocols.
- Verifies user ownership before updating or deleting artworks.

### Frontend Integration
- [drawingStorage.ts](file:///Users/pritha_banerjee/Desktop/AiR/src/lib/drawingStorage.ts) & [DrawingStudioPage.tsx](file:///Users/pritha_banerjee/Desktop/AiR/src/pages/DrawingStudioPage.tsx):
  - Bidirectionally synchronizes local storage with `GET /api/artworks` on mount and gallery toggle.
  - Saves new artworks directly to backend via `POST /api/artworks`.
  - Deletes artworks from backend on `deleteArtwork()`.

---

## 4. Verification & Testing Matrix

| Test Case | Method | Expected | Result |
|---|---|---|---|
| Default Preferences | `GET /api/preferences` | Returns default/current settings | Passed (`200 OK`) |
| Update Theme | `PUT /api/preferences` | Updates to `pastel-green` | Passed (`200 OK`) |
| Invalid Theme Check | `PUT /api/preferences` (`invalid-neon-purple`) | Returns error with supported list | Passed (`400 Bad Request`) |
| Calculator History POST | `POST /api/calculator/history` | Saves calculation for all 4 modes | Passed (`201 Created`) |
| Calculator History GET | `GET /api/calculator/history` | Returns sorted calculation records | Passed (`200 OK`) |
| Calculator History DELETE | `DELETE /api/calculator/history` | Clears user history | Passed (`200 OK`) |
| Artwork Save & Sanitization | `POST /api/artworks` | Strips `<script>` tags | Passed (`201 Created`, clean SVG) |
| Artwork Read by ID | `GET /api/artworks/:id` | Returns single artwork object | Passed (`200 OK`) |
| Artwork Update Title | `PUT /api/artworks/:id` | Renames artwork | Passed (`200 OK`) |
| Artwork Delete | `DELETE /api/artworks/:id` | Deletes artwork, subsequent 404 | Passed (`200 OK` then `404`) |
| Tenant Isolation (Theme) | User 1 (`baby-pink`) vs User 2 (`pastel-yellow`) | Independent preferences isolated | Passed (`200 OK`) |
| Tenant Isolation (Artworks) | User 2 attempting to view or delete User 1 artwork | Blocked / 404 forbidden | Passed (`404 Not Found / Unauthorized`) |
| Server TypeScript Check | `npx tsc --project server/tsconfig.json --noEmit` | Clean typecheck | Passed (0 errors) |
| Frontend TypeScript Check | `npx tsc --noEmit` | Clean typecheck | Passed (0 errors) |
| Production Build | `npm run build` | Bundle complete | Passed (`vite build` in 19.02s) |
