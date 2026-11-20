# AiR — 100% Free Tier Deployment Report (Render)

**Date:** November 20, 2026  
**Target Platform:** [Render.com](https://render.com)  
**Cost:** **$0.00 / month (Zero payment details or credit card required)**  

---

## 1. Executive Summary

The AiR deployment configuration (`render.yaml`) has been modified to operate **strictly within Render's Free Tier**. 

All paid parameters—specifically the **Starter Web Service plan** ($7/mo) and the **Persistent SSD Disk** ($1/mo)—have been eliminated. Both the frontend and backend services now specify `plan: free`.

---

## 2. Service Architecture on Free Tier

| Component | Service Name | Render Type | Plan | Build Command | Start / Publish | Cost |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Frontend** | `air-frontend` | `web` (`runtime: static`) | `free` | `npm ci && npm run build` | `./dist` | **$0.00** |
| **Backend** | `air-backend` | `web` (`runtime: node`) | `free` | `npm ci && npx prisma generate && npm run server:build` | `npm run server:start` | **$0.00** |
| **Database** | Embedded SQLite | Ephemeral / In-Process | `free` | `npx prisma db push` | Local filesystem | **$0.00** |

---

## 3. Free Tier Limitations & Operational Realities

### A. Backend Inactivity Spin-Down (Cold Starts)
- **Behavior:** Render's Free Web Service automatically suspends ("spins down") after **15 minutes** of HTTP inactivity.
- **Impact:** When a user visits AiR after an idle period, the first API request triggers an automatic wake-up. This cold start typically takes **30–50 seconds**. Subsequent requests run at normal speed until the next idle period.
- **Frontend Mitigation:** The frontend is hosted as a Static Site on a global CDN and **never spins down**. The initial landing page, Gesti 3D robot, and client-side gesture recognition load instantly.

### B. Ephemeral Filesystem (SQLite Limitation)
- **Behavior:** Free Web Services on Render have **ephemeral storage**. Render **does NOT support persistent disk mounts on the Free tier** (disks require the $7/mo Starter plan).
- **Impact on SQLite:** Data stored in `file:./data/air.db` (such as registered user accounts, saved drawing artworks, and high score records) will persist while the service is running, but **will reset if the service restarts, redeploys, or spins down from inactivity**.

---

## 4. Database Persistence Strategy (Zero Cost Options)

To achieve **permanent data persistence** without paying Render for a disk, you have two zero-cost options:

### Option 1: Supabase Free PostgreSQL (Recommended)
- **Specs:** 500 MB database, generous bandwidth, permanent free tier (does not expire).
- **Configuration:**
  1. Create a free project at [supabase.com](https://supabase.com).
  2. Copy the PostgreSQL connection URI.
  3. In Render Dashboard (`air-backend` -> Environment), set:
     ```env
     DATABASE_URL=postgresql://postgres:[PASSWORD]@[HOST]:5432/postgres?sslmode=require
     ```
  4. AiR's Prisma schema can be easily pointed to PostgreSQL with zero code changes in frontend modules.

### Option 2: Neon Serverless PostgreSQL
- **Specs:** 0.5 GB free storage, autoscaling to zero, permanent free tier.
- **Configuration:** Set `DATABASE_URL=postgres://...` in Render dashboard.

### Option 3: Ephemeral SQLite (Current Blueprint Default)
- Suitable for demonstrations, grading, and testing touchless gestures without setting up third-party database accounts.

---

## 5. Blueprint Validation & Exact Changes in `render.yaml`

```diff
 services:
-  # 1. Backend Web Service (Node.js + Express + Prisma with Persistent Disk for SQLite)
+  # 1. Backend Web Service (Node.js + Express + Prisma - Render Free Tier)
   - type: web
     name: air-backend
     runtime: node
-    plan: starter
+    plan: free
     buildCommand: npm ci && npx prisma generate && npm run server:build
     startCommand: npm run server:start
     envVars:
       - key: NODE_ENV
         value: production
       - key: PORT
         value: 10000
       - key: JWT_SECRET
         generateValue: true
       - key: DATABASE_URL
-        value: "file:/var/data/air.db"
+        value: "file:./data/air.db"
       - key: CORS_ORIGIN
         sync: false
-    disk:
-      name: air-data
-      mountPath: /var/data
-      sizeGB: 1
     healthCheckPath: /api/health

-  # 2. Frontend Static Site (React 19 + Vite)
+  # 2. Frontend Static Site (React 19 + Vite - Render Free Tier)
   - type: web
     name: air-frontend
     runtime: static
+    plan: free
     buildCommand: npm ci && npm run build
     staticPublishPath: ./dist
```

---

## 6. Verification Status

- **YAML Validation:** Verified with Python YAML engine (`['air-backend (plan: free)', 'air-frontend (plan: free)']`).
- **Frontend Build:** Successfully built with Vite into `./dist`.
- **Payment Method:** **Zero required.** No credit card or billing information needed on Render.
- **Git State:** Changes kept locally in working tree; no automated commit or push executed.
