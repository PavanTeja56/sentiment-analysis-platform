# Architecture

This document explains how the sentiment monitoring platform is structured: what components exist, how they talk to each other, and why certain design decisions were made.

---

## 1. System diagram

High-level view (text diagram):

Client (browser, React)
        |
        v
Frontend (React dashboard)
        |
        v
Backend (Node.js / Express + WebSocket)
        |            \
        |             \--> Redis (caching / health)
        v
PostgreSQL (posts + analyses)
        ^
        |
FastAPI ML Service (Groq LLM: sentiment + emotion)

Data flow summary:

1. Social posts are ingested into the backend.
2. Backend calls the FastAPI ML service (which calls the Groq LLM) to analyze text.
3. Results are stored in PostgreSQL.
4. Backend exposes REST endpoints and a WebSocket to the React dashboard.
5. Dashboard shows aggregates, charts, and a live feed of posts.

---

## 2. Components

### 2.1 Backend (Node.js / Express)

**`src/server.js`**

- Creates an Express `app` and wraps it in an HTTP server.
- Applies middleware:
  - CORS
  - JSON body parsing
- Mounts routers:
  - `app.use('/api', postsRouter);`
  - `app.use('/api', statsRouter);`
- Exposes a health endpoint (`/api/health`) that checks DB and Redis.
- Initializes DB schema and Redis connections at startup (skipped when `NODE_ENV=test`).
- Attaches the WebSocket server via `setupSentimentWebSocket(server)`.
- Starts listening on `BACKEND_PORT` when run directly; when imported by tests, only exports `app`.

**`src/routes/posts.js`**

- Route: `GET /api/posts`
- Responsibilities:
  - Parse `page` and `pageSize` query params with sane bounds.
  - Query PostgreSQL (`social_media_posts` joined with `sentiment_analysis`) for a page of posts.
  - Return objects shaped like:
    - `{ postId, source, content, author, createdAt, sentimentLabel, emotion, confidenceScore }`
  - Include pagination metadata:
    - `{ page, pageSize, totalItems, totalPages }`
- In test mode (`NODE_ENV=test`), short-circuits to return a stub response so Jest/Supertest can run without a real DB.

**`src/routes/stats.js`**

- Route: `GET /api/stats/summary`
- Responsibilities:
  - Aggregate sentiment counts by `sentiment_label`.
  - Aggregate emotion counts by `emotion`.
  - Count distinct posts analyzed.
  - Return:
    - `totalPosts`
    - `sentiments: [{ sentimentLabel, count }]`
    - `emotions: [{ emotion, count }]`
- In test mode, returns a small fixed object (zero counts) rather than hitting Postgres.

**`src/routes/health.js` or inline health handler**

- Route: `GET /api/health`
- Uses:
  - `db.healthCheck()`
  - `redisClient.healthCheck()`
- Returns:
  - Overall status: `healthy`, `degraded`, or `unhealthy`
  - Per-service status for DB and Redis
  - A timestamp and simple numeric stats placeholders

**`src/db/client.js` and `src/db/init.js`**

- Wrap the `pg` `Pool` and provide `query` helpers.
- `init.js` executes `init.sql` to create tables and indices.
- In test mode, `initDb` becomes a no-op to avoid modifying or requiring a real DB.

**`src/redis/client.js` and `src/redis/cache.js`**

- Manage Redis connections.
- Provide helpers like `getJson` and `setJson` for caching structured data (e.g., cached stats or alerts).

**`src/services/sentimentService.js`**

- Handles communication with the ML service.
- Typical behavior:
  - `POST` text to the ML endpoints (URL from `ML_SERVICE_URL`).
  - Receive sentiment and emotion JSON from the ML service.
  - Normalize to `{ sentimentLabel, emotion, confidenceScore }` and return this to ingestion logic.
- In unit tests, the HTTP client is mocked so no real ML calls are made.

**`src/ws/sentimentWs.js`**

- Attaches a WebSocket server to the HTTP server.
- Tracks connected dashboard clients.
- Sends messages:
  - `connected` upon subscription.
  - `new_post` when new posts arrive.
  - `metrics_update` when aggregate sentiment/emotion stats change.
- Enables the React dashboard to update in real time without polling REST endpoints.

---

## 3. ML service (FastAPI + Groq LLM)

Although in a separate folder, it is a core part of the architecture.

- Implemented with FastAPI (`main.py`).
- Exposes an HTTP API:
  - `POST /analyze` – returns sentiment for a given text.
  - `POST /emotion` – returns emotion for a given text.
- Input format (both routes):
  - `{ "text": "some post content" }`
- Output formats:
  - Sentiment:
    - `{ "sentiment_label": "negative|neutral|positive", "confidence_score": 0–1, "model_name": "<groq-model>" }`
  - Emotion:
    - `{ "emotion": "joy|anger|sadness|fear|neutral", "confidence_score": 0–1, "model_name": "<groq-model>" }`
- Internally calls the Groq LLM API:
  - Uses `GROQ_API_KEY` and `GROQ_MODEL` environment variables.
  - Sends a structured prompt that instructs the model to return strict JSON.
  - Parses the JSON response and normalizes fields before returning to the backend.
- The Node backend treats this service as a black-box dependency, accessed via `ML_SERVICE_URL`.

---

## 4. Frontend (React dashboard)

**Dashboard page**

- On initial load:
  - Calls `GET /api/stats/summary` to get aggregate metrics.
  - Calls `GET /api/posts?page=1&pageSize=10` to get a page of posts.
- Then connects to the WebSocket endpoint:
  - Shows status (e.g., “WebSocket: connected”).
  - Listens for `new_post` and `metrics_update` events to update UI in real time.

**Key components**

- `MetricCard`
  - Displays a single metric (title, main value, optional subtitle).
  - Used for:
    - Total posts
    - Negative / neutral / positive counts
    - Neutral emotion / joy counts

- `SentimentChart`
  - Recharts bar chart.
  - Input: `stats.sentiments`.
  - X-axis: `sentimentLabel` (negative / neutral / positive).
  - Y-axis: `count`.

- `EmotionChart`
  - Recharts bar chart.
  - Input: `stats.emotions`.
  - X-axis: `emotion` (e.g., neutral, joy).
  - Y-axis: `count`.

- Live feed table
  - Columns: time, source, author, content, sentiment, emotion.
  - Data source: `GET /api/posts` plus (optionally) WebSocket `new_post` events.

---

## 5. Data flow

### 5.1 Ingestion and analysis

1. A new social media post is received (via an ingestion endpoint or background job).
2. Backend calls `analyzeText` in `sentimentService`:
   - Sends the text to the FastAPI ML service (which calls the Groq LLM).
   - Receives predicted `sentimentLabel`, `emotion`, and `confidenceScore`.
3. Backend writes:
   - Raw post into `social_media_posts`.
   - Analysis into `sentiment_analysis`.
4. Backend updates any cached aggregates (if cache is used) and may push:
   - `new_post` over WebSocket with the newly created item.
   - `metrics_update` if aggregate stats have changed.

### 5.2 Dashboard load and updates

1. User opens the React app in the browser.
2. Frontend calls:
   - `GET /api/stats/summary` → fills metric cards, charts.
   - `GET /api/posts` → populates the recent posts table.
3. Frontend opens a WebSocket connection.
4. On `new_post`, the dashboard prepends the post to the table.
5. On `metrics_update`, the dashboard updates stats and re-renders metric cards and charts.

### 5.3 Health and testing behavior

- `GET /api/health`:
  - Calls DB and Redis health checks.
  - Returns a 200 (healthy) or 503 (degraded/unhealthy) with details.
- When `NODE_ENV=test`:
  - DB/Redis initialization is skipped.
  - `/api/posts` and `/api/stats/summary` return stub data.
  - Jest + Supertest tests can run quickly without needing Postgres/Redis/ML.

---

## 6. Design decisions

1. **Separation of concerns**
   - Backend, ML service, and frontend are separate processes with clear boundaries.
   - Makes it easier to develop and deploy each part independently.

2. **PostgreSQL as system of record**
   - All posts and analyses are stored in relational tables.
   - Allows flexible querying (e.g., by time window, sentiment, or source).

3. **Redis for caching and responsiveness**
   - Designed to cache heavy aggregate queries or alert state.
   - Reduces repeated load on Postgres for dashboards that refresh frequently.

4. **WebSockets instead of polling**
   - Dashboard receives updates (`new_post`, `metrics_update`) in real time.
   - Avoids frequent polling and keeps user experience responsive.

5. **Test-friendly toggles (`NODE_ENV=test`)**
   - Routes provide stub responses when in test mode.
   - DB/Redis initialization is skipped for tests.
   - Jest + Supertest can achieve good coverage without complex test infrastructure.

6. **Simple, explicit APIs**
   - REST endpoints are small and focused (`/posts`, `/stats/summary`, `/health`).
   - Response shapes match the React components directly (no heavy client-side mapping).

7. **Hosted LLM for analysis**
   - The ML service uses Groq’s hosted LLM API, which avoids managing model weights and infrastructure.
   - The backend receives consistent JSON outputs for sentiment and emotion, simplifying integration with the DB and frontend.

---

This architecture balances clarity and extensibility: it is straightforward to reason about now and can grow later (more sources, more emotions, alert types, or time-series charts) without changing the core structure.
