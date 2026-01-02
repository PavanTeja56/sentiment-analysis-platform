// src/tests/redis.client.test.js
jest.mock('redis', () => ({
  createClient: jest.fn(() => ({
    connect: jest.fn().mockResolvedValue(),
    on: jest.fn(),
    ping: jest.fn().mockResolvedValue('PONG'),
    isOpen: false,
  })),
}));

const { redis, connectRedis, healthCheck } = require('../redis/client');

describe('redis client', () => {
  it('creates and exposes a client', () => {
    expect(redis).toBeDefined();
  });

  it('can perform a health check', async () => {
    const ok = await healthCheck();
    expect(ok).toBe(true);
  });
});
