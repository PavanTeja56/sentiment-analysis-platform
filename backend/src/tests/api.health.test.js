const request = require('supertest');

// Mock db and redis clients BEFORE requiring app
jest.mock('../db/client', () => ({
  healthCheck: jest.fn().mockResolvedValue(true),
}));
jest.mock('../redis/client', () => ({
  healthCheck: jest.fn().mockResolvedValue(true),
}));

const { app } = require('../server');

describe('GET /api/health', () => {
  it('returns overall OK status', async () => {
    const res = await request(app).get('/api/health');

    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('status');
  });
});
