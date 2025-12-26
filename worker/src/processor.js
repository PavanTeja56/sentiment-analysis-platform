const { createClient } = require('redis');
const { SentimentAnalyzer } = require('./sentimentAnalyzer');
const { savePostAndAnalysis } = require('./db');

const STREAM_NAME = process.env.REDIS_STREAM_NAME || 'sentiment_stream';
const GROUP_NAME = process.env.REDIS_CONSUMER_GROUP || 'sentiment_group';
const CONSUMER_NAME = process.env.WORKER_NAME || 'worker-1';

async function ensureGroup(redis) {
  try {
    await redis.xGroupCreate(STREAM_NAME, GROUP_NAME, '0', { MKSTREAM: true });
    console.log('Created consumer group', GROUP_NAME);
  } catch (err) {
    if (!String(err.message).includes('BUSYGROUP')) {
      console.error('xGroupCreate error', err);
    }
  }
}

// message is already an object from node-redis
function parseMessage(message) {
  return message;
}

async function processMessage(redis, id, message, analyzer) {
  const post = parseMessage(message);
  console.log('Raw post fields:', Object.keys(post));
  console.log('post.content:', post.content);

  const text = post.content || post.body || post.text || '';

  if (!text) {
    console.warn('Skipping message with no text', post);
    await redis.xAck(STREAM_NAME, GROUP_NAME, id);
    return;
  }

  const analysis = await analyzer.analyzeSingle(text, {
    model_type: 'local',
  });

  await savePostAndAnalysis(post, analysis);
  await redis.xAck(STREAM_NAME, GROUP_NAME, id);
}

async function startWorker() {
  const redis = createClient({
    url: `redis://${process.env.REDIS_HOST || 'redis'}:${process.env.REDIS_PORT || 6379}`,
  });

  redis.on('error', (err) => console.error('Worker Redis error', err));

  await redis.connect();
  await ensureGroup(redis);

  const analyzer = new SentimentAnalyzer({ modelType: 'local' });

  console.log('Worker started, waiting for messages...');

  while (true) {
    const streams = await redis.xReadGroup(
      GROUP_NAME,
      CONSUMER_NAME,
      { key: STREAM_NAME, id: '>' },
      { COUNT: 10, BLOCK: 5000 },
    );

    if (!streams) continue;

    for (const stream of streams) {
      for (const message of stream.messages) {
        try {
          await processMessage(redis, message.id, message.message, analyzer);
        } catch (err) {
          console.error('Failed to process message', message.id, err);
        }
      }
    }
  }
}

module.exports = { startWorker };
