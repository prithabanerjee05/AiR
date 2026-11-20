# AiR Production Deployment Guide

## 1. Project Architecture Overview
**AiR (AI in Reality)** is a touchless spatial computing platform featuring:
- **Client (Frontend)**: React 19, TypeScript, Vite, Tailwind CSS, Three.js / React Three Fiber, MediaPipe Vision Tasks (Hand Landmarker).
- **Server (Backend)**: Node.js (v20+), Express 4/5, TypeScript, Prisma ORM, bcryptjs, jsonwebtoken, cookie-parser.
- **Database**: SQLite via Prisma ORM for single-node / container persistence (with straightforward PostgreSQL path for distributed multi-node deployments).

---

## 2. Prerequisites
- **Node.js**: `v20.x` or later (LTS recommended)
- **NPM**: `v10.x` or later
- **SSL / HTTPS Certificate**: Mandatory for production browser webcam access via `navigator.mediaDevices.getUserMedia`.
- **Persistent Disk Storage**: Required if running SQLite (`data/air.db`) to ensure calculations, artworks, quizzes, and arcade scores persist across container restarts.

---

## 3. Environment Variable Reference

| Variable | Target | Description | Example (Production) |
|---|---|---|---|
| `NODE_ENV` | Backend | Runtime mode | `production` |
| `PORT` | Backend | HTTP listening port | `5001` |
| `CORS_ORIGIN` | Backend | Whitelist of frontend domains | `https://air.domain.com` |
| `JWT_SECRET` | Backend | Cryptographic secret for signing tokens | `openssl rand -base64 32` |
| `DATABASE_URL` | Backend | Prisma database connection string | `"file:../data/air.db"` |
| `VITE_API_BASE_URL` | Frontend | Public API endpoint for frontend | `https://api.domain.com/api` |

---

## 4. Production Build & Deployment Steps

### Step 4.1: Install Dependencies
```bash
npm ci --omit=dev  # for production runner, OR
npm ci             # for build stage
```

### Step 4.2: Build Frontend Bundle
```bash
npm run build
```
Generates static assets in `dist/`. Deploy to CDN, Nginx, Cloudflare Pages, Vercel, or serve via reverse proxy.

### Step 4.3: Build Backend Application
```bash
npm run server:build
```
Compiles TypeScript backend into vanilla ES2022 JavaScript in `server/dist/`.

### Step 4.4: Prepare Database & Run Migrations
```bash
npx prisma generate
npx prisma db push --skip-generate
# Optional: Seed system achievements & demo data
npm run prisma:seed
```

### Step 4.5: Start Production Backend
```bash
# Using native Node.js (no development runtime tools)
npm run server:start
```
Or via process managers such as PM2 / Docker:
```bash
pm2 start server/dist/server.js --name air-backend -i max
```

---

## 5. Hosting Architecture Recommendations

### Option A: Single VM / Docker Container with Persistent Volume (Recommended for SQLite)
- **Host**: DigitalOcean Droplet, AWS EC2, Railway with Volume, or Render with Disk.
- **Reverse Proxy**: Nginx or Caddy terminating SSL/TLS (HTTPS) and routing:
  - `/` -> static frontend `dist/`
  - `/api` -> Node.js service on `localhost:5001`
- **Persistent Volume**: Mount `/data` to preserve `air.db`.

### Option B: Cloud-Native Decoupled (Vercel/Cloudflare Pages + Railway/Fly.io + Managed PostgreSQL)
- **Frontend**: Cloudflare Pages / Vercel with custom domain and automatic SSL.
- **Backend**: Container on Railway, Fly.io, or AWS ECS.
- **Database**: Managed PostgreSQL (Supabase, Neon, or AWS RDS). Set `DATABASE_URL` in backend environment and run `npx prisma db push`.

---

## 6. HTTPS & Camera Security Requirements
> [!IMPORTANT]
> Modern browsers (`Chrome`, `Safari`, `Firefox`, `Edge`) **strictly require an HTTPS connection** to grant access to webcam hardware (`navigator.mediaDevices.getUserMedia`). Deployments on raw HTTP will fail camera initialization.

---

## 7. Health Checks & Monitoring
- **Health Endpoint**: `GET /api/health`
- **Expected Status**: HTTP 200
```json
{
  "success": true,
  "data": {
    "status": "operational",
    "environment": "production",
    "database": "connected",
    "engine": "sqlite (prisma)",
    "version": "1.0.0"
  }
}
```

---

## 8. Rollback & Recovery Considerations
- **SQLite Database Backups**: Schedule regular automated snapshots of `data/air.db`.
- **Zero-Downtime Rollbacks**: Deploy via container tags (`air:v0.1.0`). If an issue occurs, revert the container image or redirect the reverse proxy upstream.
