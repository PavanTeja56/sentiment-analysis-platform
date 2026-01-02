// backend/src/tests/api.stats.test.js
const request = require('supertest');
const { app } = require('../server');

describe('GET /api/stats/summary', () => {
  it('returns stats summary', async () => {
    const res = await request(app).get('/api/stats/summary');

    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('totalPosts');
    expect(Array.isArray(res.body.sentiments)).toBe(true);
  });

  it('returns stats with totals and arrays', async () => {
    const res = await request(app).get('/api/stats/summary');

    expect(res.status).toBe(200);
    expect(typeof res.body.totalPosts).toBe('number');
    expect(Array.isArray(res.body.sentiments)).toBe(true);
    expect(Array.isArray(res.body.emotions)).toBe(true);
  });
});
