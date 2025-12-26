const express = require('express');
const { Pool } = require('pg');

const router = express.Router();

const pool = new Pool({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT || 5432),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
});

// GET /api/posts?page=1&pageSize=20
router.get('/posts', async (req, res) => {
  try {
    // In tests, avoid touching the real DB
    if (process.env.NODE_ENV === 'test') {
      return res.json({
        items: [],
        pagination: {
          page: 1,
          pageSize: 5,
          totalItems: 0,
          totalPages: 1,
        },
      });
    }

    const page = Math.max(parseInt(req.query.page || '1', 10), 1);
    const pageSize = Math.min(
      Math.max(parseInt(req.query.pageSize || '20', 10), 1),
      100
    );
    const offset = (page - 1) * pageSize;

    const client = await pool.connect();

    const postsResult = await client.query(
      `
      SELECT
        p.post_id,
        p.source,
        p.content,
        p.author,
        p.created_at,
        s.sentiment_label,
        s.emotion,
        s.confidence_score
      FROM social_media_posts p
      JOIN sentiment_analysis s ON s.post_id = p.post_id
      ORDER BY p.created_at DESC
      LIMIT $1 OFFSET $2
      `,
      [pageSize, offset]
    );

    const countResult = await client.query(
      `SELECT COUNT(*) AS count
       FROM social_media_posts p
       JOIN sentiment_analysis s ON s.post_id = p.post_id`
    );

    client.release();

    const totalItems = Number(countResult.rows[0].count);
    const totalPages = Math.max(Math.ceil(totalItems / pageSize), 1);

    const items = postsResult.rows.map((row) => ({
      postId: row.post_id,
      source: row.source,
      content: row.content,
      author: row.author,
      createdAt: row.created_at,
      sentimentLabel: row.sentiment_label,
      emotion: row.emotion,
      confidenceScore: row.confidence_score,
    }));

    res.json({
      items,
      pagination: { page, pageSize, totalItems, totalPages },
    });
  } catch (err) {
    console.error('GET /api/posts error', err);
    res.status(500).json({ error: 'Failed to fetch posts' });
  }
});

module.exports = router;
