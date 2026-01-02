// backend/src/tests/db.client.test.js
jest.mock('pg', () => {
  return {
    Pool: jest.fn().mockImplementation(() => ({
      query: jest.fn().mockResolvedValue({ rows: [{ ok: 1 }] }),
    })),
  };
});

const db = require('../db/client');

describe('db client healthCheck', () => {
  it('returns true when DB query succeeds', async () => {
    const ok = await db.healthCheck();
    expect(ok).toBe(true);
  });
});
