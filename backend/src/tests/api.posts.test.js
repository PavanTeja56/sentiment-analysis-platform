jest.mock('pg', () => {
  const mockQuery = jest.fn().mockResolvedValue({
    rows: [
      {
        post_id: 'id1',
        source: 'twitter',
        content: 'hello',
        author: 'user123',
        created_at: new Date().toISOString(),
        sentiment_label: 'positive',
        emotion: 'joy',
        confidence_score: 0.9,
      },
    ],
  });

  const mockConnect = jest.fn().mockResolvedValue({
    query: mockQuery,
    release: jest.fn(),
  });

  return {
    Pool: jest.fn().mockImplementation(() => ({
      connect: mockConnect,
    })),
  };
});
const request = require('supertest');
const { app } = require('../server');

describe('GET /api/posts', () => {
  it('returns paginated posts', async () => {
    const res = await request(app).get('/api/posts?page=1&pageSize=5');

    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.items)).toBe(true);
    expect(res.body.pagination.page).toBe(1);
    expect(res.body.pagination.pageSize).toBe(5);
  });

  it('handles missing query params with defaults', async () => {
    const res = await request(app).get('/api/posts'); // no page or pageSize

    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.items)).toBe(true);
    expect(res.body.pagination).toHaveProperty('page');
    expect(res.body.pagination).toHaveProperty('pageSize');
  });

  it('supports custom pageSize (current impl uses query value)', async () => {
  const res = await request(app).get('/api/posts?page=1&pageSize=1');

  expect(res.status).toBe(200);
  expect(Array.isArray(res.body.items)).toBe(true);
  // Route now respects pageSize query, so it should be 1
  expect(res.body.pagination.pageSize).toBe(1);
});

});
