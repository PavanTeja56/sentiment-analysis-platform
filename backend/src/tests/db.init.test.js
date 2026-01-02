jest.mock('../db/client', () => ({
  query: jest.fn().mockResolvedValue({}),
}));

jest.mock('fs');
const fs = require('fs');
const { query } = require('../db/client');
const { initDb } = require('../db/init');

describe('initDb non-test env', () => {
  it('reads SQL and calls query', async () => {
    const oldEnv = process.env.NODE_ENV;
    process.env.NODE_ENV = 'development';

    fs.readFileSync.mockReturnValue('CREATE TABLE test();');

    await initDb();

    expect(fs.readFileSync).toHaveBeenCalled();
    expect(query).toHaveBeenCalledWith('CREATE TABLE test();');

    process.env.NODE_ENV = oldEnv;
  });
});
