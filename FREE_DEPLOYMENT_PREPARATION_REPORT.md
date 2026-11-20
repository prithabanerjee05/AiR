# AiR — 100% Free Architecture Deployment Preparation Report

**Date:** November 20, 2026  
**Target Environment:** 
- **Frontend:** Render Static Site (Free Tier)
- **Backend:** Render Web Service (Free Tier)
- **Database:** Neon Serverless PostgreSQL (Free Tier)
**Total Monthly Cost:** **$0.00 / month (Strictly Free, No Credit Card / Payment Required)**

---

## 1. Executive Summary

This report documents the completed preparation of **AiR (AI in Reality)** for a production deployment operating on a **strictly free tier architecture**.

The configuration eliminates all Render paid resources (such as persistent SSD disks and paid compute plans) and prepares a cloud-native, serverless PostgreSQL database hosted on **Neon Free Tier**.

All existing user data, drawing vectors, calculator histories, learning progress, quiz attempts, and arcade scores from the local SQLite database have been preserved and prepared for migration without destructive operations.

---

## 2. Free Tier Architecture Overview

```mermaid
flowchart TD
    Client["Browser (Spatial Touchless UI)"]
    CDN["Render CDN (Static Site) - Free\n(air-frontend)"]
    API["Render Web Service (Node.js) - Free\n(air-backend)"]
    Neon["Neon PostgreSQL - Free Tier\n(Serverless DB + Connection Pooling)"]

    Client -->|HTTPS (Port 443)| CDN
    Client -->|REST / JWT / JSON| API
    API -->|Pooled Connection / SSL| Neon
```

| Component | Provider & Tier | Specifications | Cost |
| :--- | :--- | :--- | :--- |
| **Frontend** | Render Static Site | Global CDN, SSL, Instant Cache, Camera/Mic Headers | **$0.00** |
| **Backend** | Render Web Service | Free Plan (0.1 CPU, 512 MB RAM), Node.js 22, Express 5 | **$0.00** |
| **Database** | Neon PostgreSQL | 0.5 GB Storage, Autoscaling, Built-in Connection Pooler (PgBouncer) | **$0.00** |
| **Storage / Disk** | None | Ephemeral files on Render, persistent records on Neon | **$0.00** |

---

## 3. Files Created & Modified

1. **`render.yaml`** *(Updated)*:
   - Configured `air-backend` to `plan: free`.
   - Set `DATABASE_URL` with `sync: false` to securely inject Neon's pooled connection string from the Render Dashboard.
   - Removed paid disk blocks (`disk: name: air-data`).
   - Configured `air-frontend` to `type: web`, `runtime: static`, `plan: free`.

2. **`prisma/schema.postgresql.prisma`** *(Created)*:
   - Identical model structure, indexes, relations, and cascade behaviors mapped to PostgreSQL.
   - Validated against Prisma CLI with zero errors.

3. **`prisma/schema.sqlite.prisma`** *(Created Backup)*:
   - Exact backup of the original SQLite schema to preserve local development without disturbance.

4. **`data/neon_seed.sql`** *(Generated Safe Migration Script)*:
   - Extracted 57 records from `data/air.db` into sequential `INSERT ... ON CONFLICT DO NOTHING` statements with valid ISO-8601 timestamps and boolean values.

5. **`scripts/export-sqlite-to-neon.js`** *(Created)*:
   - Reusable ETL script to re-export data from SQLite to PostgreSQL whenever needed.

---

## 4. Neon PostgreSQL Setup Instructions (Zero Cost)

Follow these steps to create your free database without entering any payment info:

1. Visit **[https://neon.tech](https://neon.tech)** and sign up for a **Free Account** (GitHub / Google login).
2. Click **Create Project**:
   - **Project Name:** `air-production`
   - **Database Name:** `neondb` (default)
   - **Region:** Choose the region closest to your Render service (e.g., `US East (Ohio)` or `Frankfurt`).
3. Under **Dashboard -> Connection Details**, locate your connection string.
4. Check the **Pooled connection** toggle (uses PgBouncer, port 6543 / `-pooler` hostname):
   ```text
   postgresql://[user]:[password]@[endpoint]-pooler.us-east-2.aws.neon.tech/neondb?sslmode=require
   ```
   > **Note on Connection Pooling:** Neon provides built-in PgBouncer pooling on the free tier. This prevents exhausting PostgreSQL connections when Render Web Services spin up or down.

---

## 5. Safe Database Migration Plan

We adhere strictly to non-destructive principles: the local SQLite database (`data/air.db`) remains completely untouched.

### Step-by-Step Data Migration

#### Step A: Initialize Schema on Neon
Run Prisma schema push against your Neon database from your machine (or via Render build):
```bash
DATABASE_URL="<NEON_POOLED_CONNECTION_STRING>" npx prisma db push --schema=prisma/schema.postgresql.prisma
```
*Result: Creates all 10 tables, unique indexes, foreign keys, and relations in PostgreSQL.*

#### Step B: Populate Existing Data
To migrate your existing 57 records (users, history, artworks, achievements):
- Open **Neon Console -> SQL Editor**.
- Copy the contents of `data/neon_seed.sql` and click **Run**.
- Or via terminal CLI:
  ```bash
  psql "<NEON_CONNECTION_STRING>" -f data/neon_seed.sql
  ```

### Data Inventory Verified in `data/neon_seed.sql`:
- **Users:** 5 accounts (including `pilot@air.spatial`, `alice@air.spatial`)
- **User Preferences:** 5 preference profiles (pastel themes, gesture sensitivity)
- **Calculator History:** 2 computation records
- **Quizzes:** 3 full quiz modules (CAT, SSC, Academic Math)
- **Quiz Attempts:** 4 completed attempt records
- **Learning Progress:** 2 topic completion tracking entries
- **Arcade Scores:** 19 game high scores and star ratings across 8 arcade games
- **Achievements:** 9 predefined spatial badge definitions
- **User Achievements:** 6 unlocked badges
- **Artworks:** 2 vector artworks with SVG stroke data

---

## 6. Render Environment Variables

When creating the Blueprint or Web Service on Render, ensure these environment variables are populated:

### Backend Service (`air-backend`)
| Variable | Value / Configuration | Purpose |
| :--- | :--- | :--- |
| `NODE_ENV` | `production` | Enables production optimizations |
| `PORT` | `10000` | Render standard port |
| `JWT_SECRET` | Auto-generated by Render (`generateValue: true`) | Signs session cookies / auth tokens |
| `DATABASE_URL` | `postgresql://...-pooler...neon.tech/neondb?sslmode=require` | Pooled Neon PostgreSQL connection string |
| `CORS_ORIGIN` | `https://air-frontend.onrender.com` *(or your custom domain)* | Restricts API access to your frontend |

### Frontend Service (`air-frontend`)
| Variable | Value / Configuration | Purpose |
| :--- | :--- | :--- |
| `VITE_API_BASE_URL` | Auto-linked via `fromService` to `https://${host}/api` | Points client API calls to live backend |

---

## 7. Limitations & Operational Considerations

1. **Render Free Tier Spin-Down (Cold Start)**:
   - Render's Free Web Service spins down after **15 minutes of inactivity**.
   - The first request after idle takes **30–50 seconds** to wake up.
   - **Frontend is unaffected**: As a Static Site hosted on Render's global CDN, the UI, Gesti 3D robot, and client-side hand tracking load instantly.
2. **Neon Free Tier Autosuspension**:
   - Neon serverless compute suspends after 5 minutes of zero traffic.
   - Neon resumes in **under 1 second** upon incoming query (negligible impact compared to Render's cold start).
   - Neon free tier allows up to 0.5 GB of data, which accommodates hundreds of thousands of AiR calculations, scores, and artworks.
3. **No Credit Card Required**:
   - Neither Render nor Neon requires entering payment details for their free tiers.

---

## 8. Verification Results

- **Prisma PostgreSQL Validation:** `npx prisma validate --schema=prisma/schema.postgresql.prisma` passed with exit code 0.
- **Prisma SQLite Validation:** `npx prisma validate --schema=prisma/schema.prisma` passed with exit code 0.
- **Backend TypeScript Compilation:** `npm run server:build` (`tsc --project server/tsconfig.json`) compiled cleanly with zero errors.
- **Frontend Production Build:** `tsc -b && vite build` built successfully in 7.23s.
- **Git Repository State:** No commits or pushes have been performed. All changes remain unstaged for your review.
