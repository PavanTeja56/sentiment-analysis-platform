const { Pool } = require('pg');

const pool = new Pool({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT || 5432),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
});

async function savePostAndAnalysis(post, analysis) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    await client.query(
      `INSERT INTO social_media_posts (post_id, source, content, author, created_at)
       VALUES ($1, $2, $3, $4, $5)
       ON CONFLICT (post_id) DO NOTHING`,
      [
        post.post_id,
        post.source,
        post.content,
        post.author,
        post.created_at,
      ],
    );

    await client.query(
      `INSERT INTO sentiment_analysis
       (post_id, model_name, sentiment_label, confidence_score, emotion)
       VALUES ($1, $2, $3, $4, $5)`,
      [
        post.post_id,
        analysis.model_name,
        analysis.sentiment_label,
        analysis.confidence_score,
        analysis.emotion,
      ],
    );

    await client.query('COMMIT');
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

module.exports = { savePostAndAnalysis };
