const { createClient } = require('redis');

const redis = createClient({
  url: `redis://${process.env.REDIS_HOST}:${process.env.REDIS_PORT || 6379}`,
});

redis.on('error', (err) => {
  console.error('Redis error', err);
});

async function connectRedis() {
  if (!redis.isOpen) {
    await redis.connect();
  }
}

async function healthCheck() {
  try {
    await connectRedis();
    const pong = await redis.ping();
    return pong === 'PONG';
  } catch {
    return false;
  }
}

module.exports = { redis, connectRedis, healthCheck };
