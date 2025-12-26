require('dotenv').config();
const { Pool } = require('pg');
const { WebSocket } = require('ws'); // client, not server

const pool = new Pool({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT || 5432),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
});

const CHECK_INTERVAL_MS = 60_000; // every 1 minute
const WINDOW_MINUTES = 5;
const NEGATIVE_RATIO_THRESHOLD = 0.6;
const MIN_POSTS_THRESHOLD = 20;

let ws = null;

function connectWebSocket() {
  const url = process.env.ALERT_WS_URL || 'ws://localhost:9000/ws/sentiment';
  ws = new WebSocket(url);

  ws.on('open', () => {
    console.log('AlertService connected to WebSocket for alerts');
  });

  ws.on('error', (err) => {
    console.error('AlertService WebSocket error', err);
  });

  ws.on('close', () => {
    console.log('AlertService WebSocket closed, will retry in 5s');
    setTimeout(connectWebSocket, 5000);
  });
}

async function checkWindowAndMaybeAlert() {
  const client = await pool.connect();
  try {
    const now = new Date();
    const windowEnd = now.toISOString();
    const windowStart = new Date(now.getTime() - WINDOW_MINUTES * 60_000).toISOString();

    const result = await client.query(
      `
      SELECT
        SUM(CASE WHEN sentiment_label = 'negative' THEN 1 ELSE 0 END) AS negative_count,
        SUM(CASE WHEN sentiment_label = 'positive' THEN 1 ELSE 0 END) AS positive_count,
        COUNT(*) AS total_posts
      FROM sentiment_analysis
      WHERE created_at BETWEEN $1 AND $2
      `,
      [windowStart, windowEnd]
    );

    const row = result.rows[0];
    const negativeCount = Number(row.negative_count || 0);
    const positiveCount = Number(row.positive_count || 0);
    const totalPosts = Number(row.total_posts || 0);

    if (totalPosts < MIN_POSTS_THRESHOLD) {
      return;
    }

    const negativeRatio = totalPosts === 0 ? 0 : negativeCount / totalPosts;

    if (negativeRatio < NEGATIVE_RATIO_THRESHOLD) {
      return;
    }

    const insertRes = await client.query(
      `
      INSERT INTO sentiment_alerts
        (window_start, window_end, negative_ratio, negative_count, positive_count, total_posts)
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING id
      `,
      [windowStart, windowEnd, negativeRatio, negativeCount, positiveCount, totalPosts]
    );

    const alertId = insertRes.rows[0].id;

    if (ws && ws.readyState === WebSocket.OPEN) {
      const payload = {
        type: 'alert',
        alertId,
        windowStart,
        windowEnd,
        negativeRatio,
        negativeCount,
        positiveCount,
        totalPosts,
      };
      ws.send(JSON.stringify(payload));
    }

    console.log(
      'Created sentiment alert',
      alertId,
      'negativeRatio=',
      negativeRatio.toFixed(2),
      'totalPosts=',
      totalPosts
    );
  } catch (err) {
    console.error('AlertService check error', err);
  } finally {
    client.release();
  }
}

async function start() {
  console.log('AlertService starting...');
  connectWebSocket();
  setInterval(checkWindowAndMaybeAlert, CHECK_INTERVAL_MS);
}

start().catch((err) => {
  console.error('AlertService fatal error', err);
  process.exit(1);
});
