require('dotenv').config();
const { createClient } = require('redis');
const { v4: uuidv4 } = require('uuid');

const STREAM_NAME = process.env.REDIS_STREAM_NAME || 'sentiment_stream';
const POSTS_PER_MINUTE = Number(process.env.POSTS_PER_MINUTE || 60);

class DataIngester {
  constructor(redisClient, streamName, postsPerMinute = 60) {
    this.redis = redisClient;
    this.streamName = streamName;
    this.postsPerMinute = postsPerMinute;
  }

  generatePost() {
    const now = new Date().toISOString();

    const sources = ['reddit', 'twitter', 'facebook'];
    const authors = ['user123', 'crypto_ninja', 'movie_buff', 'tech_guru'];
    const products = ['iPhone 16', 'Tesla Model 3', 'ChatGPT', 'Netflix', 'Amazon Prime'];

    const positiveTemplates = [
      'I absolutely love {product}!',
      'This is amazing!',
      '{product} exceeded my expectations!',
    ];
    const negativeTemplates = [
      'Very disappointed with {product}',
      'Terrible experience',
      'Would not recommend {product}',
    ];
    const neutralTemplates = [
      'Just tried {product} today.',
      'Received {product} today.',
      'Using {product} for the first time.',
    ];

    const rand = Math.random();
    let templateList;

    if (rand < 0.4) templateList = positiveTemplates;
    else if (rand < 0.7) templateList = neutralTemplates;
    else templateList = negativeTemplates;

    const product = products[Math.floor(Math.random() * products.length)];
    let contentTemplate = templateList[Math.floor(Math.random() * templateList.length)];
    const content = contentTemplate.replace('{product}', product);

    return {
      post_id: `post_${uuidv4()}`,
      source: sources[Math.floor(Math.random() * sources.length)],
      content,
      author: authors[Math.floor(Math.random() * authors.length)],
      created_at: now,
    };
  }

  async publishPost(postData) {
    try {
      const fields = {
        post_id: postData.post_id,
        source: postData.source,
        content: postData.content,
        author: postData.author,
        created_at: postData.created_at,
      };

      const id = await this.redis.xAdd(this.streamName, '*', fields);
      console.log(`Published post ${postData.post_id} with ID ${id}`);
      return true;
    } catch (err) {
      console.error('Failed to publish post', err);
      return false;
    }
  }

  async start(durationSeconds = null) {
    console.log(
      `Starting DataIngester to stream to ${this.streamName} at ${this.postsPerMinute} posts/min`,
    );

    const intervalMs = Math.round(60000 / this.postsPerMinute);
    const startTime = Date.now();

    while (true) {
      if (durationSeconds && Date.now() - startTime > durationSeconds * 1000) {
        console.log('DataIngester duration complete, stopping.');
        break;
      }

      const post = this.generatePost();
      await this.publishPost(post);

      await new Promise((resolve) => setTimeout(resolve, intervalMs));
    }
  }
}

(async () => {
  const client = createClient({
    url: `redis://${process.env.REDIS_HOST || 'redis'}:${process.env.REDIS_PORT || 6379}`,
  });

  client.on('error', (err) => {
    console.error('Redis error in ingester', err);
  });

  try {
    await client.connect();
    console.log('Ingester connected to Redis');

    const ingester = new DataIngester(client, STREAM_NAME, POSTS_PER_MINUTE);
    await ingester.start();
  } catch (err) {
    console.error('Ingester failed to start', err);
    process.exit(1);
  }
})();
