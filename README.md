# Build Real-Time Sentiment Analysis Platform with AI Models and Live Dashboard

This project is a full-stack sentiment analysis platform that ingests social-style text for sentiment and emotion classification, stores results in PostgreSQL, and streams real-time insights to a React dashboard over WebSockets.

## 1. Features

- Real-time sentiment and emotion analysis 
- REST API for posts, aggregate stats, and health checks  
- React dashboard with metric cards, sentiment chart, emotion chart, and live feed table  
- WebSocket channel for live updates of new posts and metrics  
- PostgreSQL for persistent storage of posts and analyses  
- Redis for caching / health and future aggregation performance  
- Docker-based local environment (backend, ML service, DB, Redis, frontend)  
- Jest + Supertest tests for core backend endpoints

## 2. Architecture Overview

The system has four main parts:  
1) Node.js/Express backend (REST + WebSocket)  
2) FastAPI ML service   
3) PostgreSQL + Redis data layer  
4) React dashboard that consumes REST + WebSocket.  

Data flows: ingestion → ML service  → DB → API/WebSocket → dashboard.  
See `ARCHITECTURE.md` for details.

## 3. Prerequisites

- Docker 20.10+ and Docker Compose 2.0+  
- At least 4 GB RAM  
- Open network ports:
  - `3000` – frontend
  - `8000` – backend API + WebSocket  


## 4. Quick Start
```
Clone repository
git clone <repo-url>
cd sentiment-platform
```


Copy environment template
```
cp .env.example .env
```

Edit .env file with your API keys
(set DB, Redis, and URLs)
```
nano .env
```

Start all services
```
docker-compose up -d
```

Wait for services to be healthy (30-60 seconds)
```
docker-compose ps
```

Access dashboard
Open http://localhost:3000 in browser

Stop services
```
docker-compose down
```

## 5. Configuration

All config is via environment variables (in `.env` and/or `docker-compose.yml`).

**Core**

- `NODE_ENV` – `development`, `production`, or `test`

**Backend (Node / Express)**

- `BACKEND_PORT` – default `8000`  
- `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME` – PostgreSQL connection  
- `REDIS_URL` – Redis connection string (e.g., `redis://redis:6379`)  
- `ML_SERVICE_URL` – URL of the ML service (e.g., `http://ml-service:8001` in Docker, `http://127.0.0.1:8001` locally)


**Frontend (React)**

- `REACT_APP_API_BASE_URL` – backend API base, e.g. `http://localhost:8000/api`  
- `REACT_APP_WS_URL` – WebSocket URL, e.g. `ws://localhost:8000/ws/sentiment`

**Testing behaviour**

- When `NODE_ENV=test`, backend skips DB/Redis init and key routes (`/api/posts`, `/api/stats/summary`) return stub data to allow fast Jest/Supertest runs without real services.

## 6. API Documentation

Base URL (backend): `http://localhost:8000/api`

**Posts**

- `GET /posts?page=&pageSize=`  
  Returns paginated posts.  

  Response shape:

{
"items": [
{
"postId": "...",
"source": "twitter",
"author": "user123",
"content": "text",
"createdAt": "2025-12-25T00:00:00.000Z",
"sentimentLabel": "positive",
"emotion": "joy",
"confidenceScore": 0.97
}
],
"pagination": {
"page": 1,
"pageSize": 10,
"totalItems": 100,
"totalPages": 10
}
}

**Stats**

- `GET /stats/summary`  

Response shape:

{
"totalPosts": 5843,
"sentiments": [
{ "sentimentLabel": "negative", "count": 1218 },
{ "sentimentLabel": "neutral", "count": 3069 },
{ "sentimentLabel": "positive", "count": 1556 }
],
"emotions": [
{ "emotion": "neutral", "count": 5139 },
{ "emotion": "joy", "count": 789 }
]
}


**Health**

- `GET /health`  
Returns overall status and DB/Redis health indicators.

**ML service (internal, called by backend)**

- `POST /analyze`  
Body: `{ "text": "I absolutely love this product" }`  
Response: `{ "sentiment_label", "confidence_score", "model_name" }`

- `POST /emotion`  
Body: `{ "text": "I am furious about this" }`  
Response: `{ "emotion", "confidence_score", "model_name" }`

**WebSocket**

- `ws://<BACKEND_HOST>:8000/ws/sentiment`  
Sends JSON messages:
- `connected` – initial handshake  
- `new_post` – new post payload  
- `metrics_update` – updated aggregate stats

## 7. Testing Instructions

Backend:

```
cd backend
```

Run tests
```
npm test
```

Watch mode
```
npm run test:watch
```

Coverage
```
npm run test:coverage
```

- Tests use Jest + Supertest.  
- `NODE_ENV=test` is set in scripts so startup skips real DB/Redis and routes use stub responses where necessary.


Frontend (if tests added):
```
cd frontend
npm test
```

You can also run manual end‑to‑end tests by:

1. Starting all services with Docker.  
2. Opening the dashboard at `http://localhost:3000`.  
3. Generating or seeding posts and watching charts/metrics update.

# Quick run project
In backend:
Run this to see containers:
```
docker-compose ps
```

Run this to start all containers:
```
docker-compose up --build
```

In frontend:

 Frontend Tailwind set up:
  ```
  npm install -D tailwindcss@3 postcss autoprefixer
  npx tailwindcss init -p
  ```
  Add these in index.css (in frontend):
  ```
  @tailwind base;
  @tailwind components;
  @tailwind utilities;
  ```
  
  Run this to start frontend:
  ```
  npm run dev
  ```

## 8. Troubleshooting

- **Dashboard stuck on “Loading…”**  
  - Check `docker-compose ps` and container logs.  
  - Ensure `REACT_APP_API_BASE_URL` and `REACT_APP_WS_URL` match backend host/port.

- **Backend DB connection errors**  
  - Verify DB env vars and that the Postgres container is healthy.  
  - For Docker, `DB_HOST` should match the DB service name.


- **WebSocket not connecting**  
  - Confirm backend is listening on `BACKEND_PORT` and that any reverse proxy exposes the WS endpoint.  
  - Check browser console for CORS/mixed‑content issues.

- **Tests complain about open handles**  
  - Ensure server `listen()` is only called when `require.main === module`, not when imported by tests.

## 9. Project Structure
```
├── backend/ # Node.js/Express + WebSocket
├── frontend/ # React + Tailwind dashboard ✨
│ ├── components/
│ │ ├── Dashboard.jsx
│ │ ├── MetricCard.jsx
│ │ ├── SentimentChart.jsx
│ │ └── EmotionChart.jsx
├── ml-service/ # FastAPI 
├── docker-compose.yml
├── .env.example
├── ARCHITECTURE.md
└── README.md
```


## 10. License

MIT License
Copyright (c) 2025 PavanTeja56