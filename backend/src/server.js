require('dotenv').config();
const express = require('express');
const http = require('http');          
const cors = require('cors');

const { initDb } = require('./db/init');
const db = require('./db/client');
const redisClient = require('./redis/client');

const postsRouter = require('./routes/posts');
const statsRouter = require('./routes/stats');
const { setupSentimentWebSocket } = require('./ws/sentimentWs');  

const app = express();
app.use(cors());
app.use(express.json());

// REST routes
app.use('/api', postsRouter);
app.use('/api', statsRouter);

// startup tasks
if (process.env.NODE_ENV !== 'test') {
(async () => {
  try {
    await initDb();
    await redisClient.connectRedis();
    console.log('Startup: DB and Redis ready');
  } catch (err) {
    console.error('Startup error', err);
  }
})();
}

// health route 
app.get('/api/health', async (req, res) => {
  const now = new Date().toISOString();
  let dbOk = false;
  let redisOk = false;

  try {
    dbOk = await db.healthCheck();
  } catch (e) {
    console.error('DB health error', e);
  }

  try {
    redisOk = await redisClient.healthCheck();
  } catch (e) {
    console.error('Redis health error', e);
  }

  const status =
    dbOk && redisOk ? 'healthy' : dbOk || redisOk ? 'degraded' : 'unhealthy';

  res.status(status === 'healthy' ? 200 : 503).json({
    status,
    timestamp: now,
    services: {
      database: dbOk ? 'connected' : 'disconnected',
      redis: redisOk ? 'connected' : 'disconnected',
    },
    stats: {
      total_posts: 0,
      total_analyses: 0,
      recent_posts_1h: 0,
    },
  });
});


const PORT = process.env.BACKEND_PORT || 8000;
const server = http.createServer(app);

//  WebSocket endpoint
setupSentimentWebSocket(server);

// Only listen when not under tests
if (require.main === module) {
  server.listen(PORT, () => {
    console.log(`Backend listening on port ${PORT}`);
  });
}

module.exports = { app };