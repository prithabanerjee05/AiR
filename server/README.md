# AiR — Backend Architecture, Database & Authentication Guide

This document outlines the backend architecture, Prisma SQLite database schema, and JWT HTTP-only cookie authentication for the AiR (AI in Reality) platform established through **Phase 6.1, 6.2, and 6.3**.

---

## 1. Authentication Architecture

- **Session Strategy**: **Secure HTTP-only cookies** (`air_session`) with JSON Web Tokens (JWT).
- **Security Protections**:
  - `httpOnly: true`: Prevents client-side script and XSS extraction of session tokens.
  - `SameSite: 'lax'` (or `'strict'` in production): Protects against cross-site request forgery (CSRF).
  - `credentials: 'include'`: Automatically transmitted with all API calls via `src/lib/apiClient.ts`.
  - **No Plaintext Passwords**: Uses `bcryptjs` (10 salt rounds) for password hashing.
  - **Generic Error Responses**: Rejects invalid logins with `"Invalid email or password."` to prevent user enumeration.
  - **Safe Serialization**: Responses omit `passwordHash` and private session tokens.

---

## 2. Authentication API Endpoints

### `POST /api/auth/register`
Creates a new user account with default preferences and issues an HTTP-only session cookie.
- **Request Body**:
  ```json
  {
    "name": "Alice Explorer",
    "email": "alice@air.spatial",
    "password": "SuperSecretPassword123"
  }
  ```
- **Validation**:
  - Name, email, password required.
  - Strict regex email validation.
  - Password minimum 8 characters.
  - Duplicate emails rejected with `409 Conflict`.
- **Response**: `201 Created` with safe User object.

### `POST /api/auth/login`
Validates credentials, issues JWT in `Set-Cookie: air_session=...`.
- **Request Body**:
  ```json
  {
    "email": "alice@air.spatial",
    "password": "SuperSecretPassword123"
  }
  ```
- **Response**: `200 OK` with safe User object.

### `POST /api/auth/logout`
Clears the `air_session` cookie immediately.
- **Response**: `200 OK` `{ "success": true, "message": "Logged out successfully." }`.

### `GET /api/auth/me`
Protected endpoint (`requireAuth`). Returns current user session details.
- **Response**: `200 OK` with `{ id, name, email }`.
- **Unauthenticated**: `401 Unauthorized` `{ "error": "Authentication required. Please sign in." }`.

### `PUT /api/auth/profile`
Protected endpoint. Updates display name.
- **Request Body**: `{ "name": "Alice Updated" }`.

### `POST /api/auth/change-password`
Protected endpoint. Validates existing password before updating to new hash.
- **Request Body**:
  ```json
  {
    "currentPassword": "SuperSecretPassword123",
    "newPassword": "NewStrongPassword456"
  }
  ```

---

## 3. User Data Ownership & Isolation

- **Verified Session Ownership**: All user-specific routers ([`calculator.router.ts`](file:///Users/pritha_banerjee/Desktop/AiR/server/src/modules/calculator.router.ts), [`preferences.router.ts`](file:///Users/pritha_banerjee/Desktop/AiR/server/src/modules/preferences.router.ts), [`artwork.router.ts`](file:///Users/pritha_banerjee/Desktop/AiR/server/src/modules/artwork.router.ts), [`learning.router.ts`](file:///Users/pritha_banerjee/Desktop/AiR/server/src/modules/learning.router.ts)) use `optionalAuth` / `requireAuth`.
- **Automatic Scoping**: When an authenticated user creates or queries records, the system binds `userId = req.user.id`. The frontend cannot spoof another user's `userId`.
- **Guest / Demo User Compatibility**: If an unauthenticated guest uses the app, queries fallback to `demo-user-1`, preserving all development workflows and offline capabilities without data corruption.

---

## 4. Frontend Integration

1. **`src/lib/apiClient.ts`**:
   - Updated to include `credentials: 'include'` on all `fetch` requests.
2. **`src/context/AuthContext.tsx`**:
   - `useAuth()` hook provides `user`, `isAuthenticated`, `isLoading`, `login()`, `register()`, and `logout()`.
   - On load, executes `GET /api/auth/me` to restore active cookie sessions.
3. **`src/components/auth/AuthModal.tsx`**:
   - Minimalist modal with Sign In / Register toggle, input validation, and feedback notifications.
4. **`src/components/layout/DashboardHeader.tsx`**:
   - Displays a sleek user pill (`Alice Explorer`) with a sign-out button when logged in, or a `"Sign In"` button when unauthenticated.

---

## 5. Verification Commands

```bash
# 1. Register a user
curl -i -X POST http://localhost:5001/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name": "Alice", "email": "alice@air.spatial", "password": "SuperSecretPassword123"}'

# 2. Login & save cookie
curl -i -c cookie.txt -X POST http://localhost:5001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email": "alice@air.spatial", "password": "SuperSecretPassword123"}'

# 3. Retrieve authenticated profile
curl -i -b cookie.txt http://localhost:5001/api/auth/me

# 4. Insert isolated calculation record
curl -b cookie.txt -X POST http://localhost:5001/api/calculator/history \
  -H "Content-Type: application/json" \
  -d '{"expression": "42 * 2", "result": "84", "mode": "voice"}'

# 5. Logout
curl -i -b cookie.txt -X POST http://localhost:5001/api/auth/logout
```
