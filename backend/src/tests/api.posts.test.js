// backend/src/tests/api.posts.test.js
const request = require('supertest');
const { app } = require('../server');

describe('GET /api/posts', () => {
  it('returns paginated posts', async () => {
    const res = await request(app).get('/api/posts?page=1&pageSize=5');

    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.items)).toBe(true);
    expect(res.body.pagination.page).toBe(1);
  });
});
