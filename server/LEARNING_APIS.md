# AiR — Learning Progress and Quiz Management APIs (Phase 6.4)

This document provides documentation for the **Phase 6.4** Learning Progress, Quiz Management, and Consolidated Learning Dashboard APIs.

---

## 1. Architecture & Design Principles

- **Zero Answer Leakage**: All quiz list endpoints (`GET /api/learning/quizzes`) and individual quiz endpoints (`GET /api/learning/quizzes/:id`) sanitize questions and strip `correctOptionIndex` prior to sending responses to the client, preventing browser inspection of answers.
- **Server-Side Answer Validation & Scoring**: The submission endpoint (`POST /api/learning/quizzes/:id/attempts`) receives only the user's selected answers (`userAnswers`), compares them against trusted server-side answer keys, computes score and percentage, aggregates weak topics, and persists the verified attempt.
- **Auto-Sync Learning Progress**: When a user completes a quiz, their `LearningProgress` status is automatically updated to `'completed'` (if percentage $\ge 70\%$) or `'in-progress'`, along with their latest score.
- **User Isolation with Guest Support**: Authenticated requests are scoped to `req.user.id`. Unauthenticated guest users fall back gracefully to `demo-user-1`, allowing instant offline practice without breaking database integrity.

---

## 2. API Endpoints Reference

### A. Quiz Management

#### 1. `GET /api/learning/quizzes`
- **Query Params**:
  - `category`: Filter by `cat`, `ssc`, `academic`, etc.
  - `difficulty`: Filter by `beginner`, `intermediate`, `advanced`.
- **Response**: List of sanitized quizzes (correct answers masked).

#### 2. `GET /api/learning/quizzes/:id`
- **Response**: Single sanitized quiz with options, explanations, and hints.

#### 3. `POST /api/learning/quizzes` (Create Quiz)
- **Body**:
  ```json
  {
    "title": "CAT Arithmetic Mastery",
    "category": "cat",
    "difficulty": "intermediate",
    "questions": [
      {
        "id": "q1",
        "question": "A vessel contains 60 litres of milk...",
        "options": ["36.4 litres", "38.4 litres", "40.2 litres", "42.0 litres"],
        "correctOptionIndex": 1,
        "explanation": "60 * (4/5)^2 = 38.4",
        "topic": "Ratios & Mixtures"
      }
    ]
  }
  ```

#### 4. `GET /api/learning/quizzes/:id/attempts`
- Returns past attempts for the specific quiz.

#### 5. `POST /api/learning/quizzes/:id/attempts` (Submit & Evaluate)
- **Body**:
  ```json
  {
    "userAnswers": {
      "q1": 1,
      "q2": 0
    },
    "timeSpentSeconds": 45
  }
  ```
- **Response (`201 Created`)**:
  ```json
  {
    "success": true,
    "data": {
      "attempt": {
        "id": "quiz-attempt-1795116551838",
        "score": 1,
        "total": 2,
        "percentage": 50,
        "weakTopics": ["Logarithms"]
      },
      "detailedReview": [
        {
          "questionId": "q1",
          "isCorrect": true,
          "correctOption": 1
        }
      ]
    }
  }
  ```

---

### B. Learning Progress APIs

#### 1. `GET /api/learning/progress` (or `/api/learning/progress/:category`)
- Returns the user's progress records across subjects and topics.

#### 2. `POST /api/learning/progress`
- Upserts a topic's completion status.
- **Body**:
  ```json
  {
    "category": "cat",
    "topic": "Percentages & Ratios",
    "completionStatus": "completed",
    "score": 95
  }
  ```

---

### C. Consolidated Learning Dashboard

#### `GET /api/learning/dashboard`
Consolidates real-time metrics for the authenticated user (or demo user):
```json
{
  "success": true,
  "data": {
    "totalQuizzesAttempted": 2,
    "averagePercentage": 75,
    "completedTopicsCount": 1,
    "inProgressTopicsCount": 0,
    "recentAttempts": [...],
    "strongestTopics": ["Coordinate Geometry"],
    "topicsToImprove": ["Logarithms"]
  }
}
```

---

## 3. Frontend Integration

- **`src/hooks/useLearningProgress.ts`**:
  - `recordQuizAttempt()` was updated to automatically and asynchronously synchronize completed attempts with `POST /api/learning/quizzes`.
  - Maintains `localStorage` caching so the user's progress works offline and instantly syncs when online.
