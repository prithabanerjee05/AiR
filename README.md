# AiR
Interact Beyond Touch. ✨ AiR is an AI-powered, touchless interaction platform that lets users calculate, draw, and learn using hand gestures, air-writing, and voice commands.
# AiR — Touchless Interaction Platform

**Interact with technology beyond touch.**

AiR is an interactive, gesture-driven platform designed to make digital experiences more intuitive and accessible through hand gestures, voice commands, and air writing.

By combining modern web technologies with real-time interaction, AiR transforms the way users perform calculations, create digital artwork, and explore interactive learning experiences — without relying entirely on traditional touch-based input.

---

## 🚀 Live Demo

Experience AiR directly through the deployed application.

| Service | Description | Link |
|---|---|---|
| **Frontend** | Live AiR web application | https://air-frontend-5wf3.onrender.com/ |
| **Backend** | Production API server | https://air-tf37.onrender.com |
| **API Health** | Backend and database health status | https://air-tf37.onrender.com/api/health |

**Deployment architecture:** Render (Frontend and Backend) + Neon PostgreSQL (Database).

---

## ✨ Key Features

AiR brings together three major interactive modules.

### 1. Mathematical Calculator

A touchless mathematical calculator that supports multiple ways of entering and solving expressions.

- **Finger Count Mode:** Enter numbers using hand gestures.
- **Voice Mode:** Interact with the calculator using voice input.
- **Combined Mode:** Combine gesture and voice-based input.
- **AirWrite Mode:** Write mathematical expressions in the air using your finger.
- Expression preview and correction before calculation.
- Undo and clear controls.
- Calculation history.

### 2. Gesture Drawing Studio

A creative digital canvas that allows users to draw and interact with artwork using hand movements.

- Draw using finger gestures.
- Create digital artwork without touching the screen.
- Interactive drawing controls and tools.
- Save and revisit creations through the artwork gallery.

### 3. Interactive Learning

An interactive educational environment that combines learning resources, quizzes, practice activities, and gesture-based interaction.

- Interactive lessons and quizzes.
- CAT and SSC CGL-oriented learning content.
- General academic learning.
- Gesture-controlled quiz interaction.
- Arcade-based educational games.
- Learning progress and performance tracking.

---

## 🤖 Meet Gesti

Gesti is AiR's interactive robotic mascot, designed to give the platform a distinctive identity.

It introduces users to the application through an expressive, animated interface and contributes to the overall interactive experience.

---

## 🛠️ Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React, TypeScript, Vite |
| Backend | Node.js, Express.js, TypeScript |
| Database | PostgreSQL |
| ORM | Prisma |
| Production Database Hosting | Neon |
| Frontend & Backend Hosting | Render |
| Interaction | Hand gesture recognition, voice input, air writing |

---

## 🏗️ System Architecture

AiR follows a frontend-backend architecture.

**Frontend**
- Provides the user interface and interactive modules.
- Handles user interactions, camera access, and input.
- Communicates with the backend through API requests.

**Backend**
- Provides REST API endpoints.
- Handles authentication and application data.
- Manages calculator history, user preferences, artwork, learning progress, and arcade scores.

**Database**
- PostgreSQL hosted on Neon.
- Prisma ORM for database operations.
- Supports persistent application data.

### Deployment Overview

```text
                 USER
                  |
                  v
          AiR Frontend
          React + Vite
             Render
                  |
                  | API Requests
                  v
          AiR Backend
          Node + Express
             Render
                  |
                  v
          Neon PostgreSQL
             Database
```

---

## 🎨 Design Philosophy

AiR follows a clean, minimal, and futuristic visual identity.

- White and soft pastel-inspired interfaces.
- Subtle blue accents and modern typography.
- Responsive layouts.
- Interactive visual elements.
- A consistent experience across application modules.

---

## 🔐 Production & Deployment

The production application is deployed using free-tier hosting services.

- **Render Static Site:** Frontend hosting.
- **Render Web Service:** Backend API hosting.
- **Neon PostgreSQL:** Cloud database hosting.
- **HTTPS:** Secure access for browser camera functionality.

The backend may sleep during periods of inactivity because it uses Render's free web service tier. Its first request after inactivity may take longer while the service wakes up.

---

## 💡 Project Vision

AiR explores a more natural way of interacting with digital environments.

Instead of depending exclusively on keyboards, mice, or touchscreens, the platform brings together gestures, voice, and spatial interaction to create engaging and intuitive experiences.

The long-term vision is to make touchless interaction a practical part of everyday digital experiences.

---

## 👩‍💻 Getting Started

To explore the deployed application, visit:

**https://air-frontend-5wf3.onrender.com/**

To work with the source code:

1. Clone the repository.
2. Install the project dependencies.
3. Configure the required environment variables using the provided example environment files.
4. Configure the database for your development environment.
5. Start the frontend and backend using the scripts defined in `package.json`.

Never commit `.env` files, database credentials, or private seed data to the repository.

---

## 📌 Project Status

**Status: Deployed and available online.**

AiR is an evolving project. Features, interactions, and learning experiences may continue to improve through future updates.

---

**AiR — Beyond Touch. Beyond Limits.**
