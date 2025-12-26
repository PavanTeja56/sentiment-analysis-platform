const fs = require('fs');
const path = require('path');
const { query } = require('./client');

async function initDb() {
  // In tests, skip touching the real database
  if (process.env.NODE_ENV === 'test') {
    console.log('initDb skipped in test mode');
    return;
  }

  const sqlPath = path.join(__dirname, 'init.sql');
  const sql = fs.readFileSync(sqlPath, 'utf8');
  await query(sql);
  console.log('Database schema initialized');
}

module.exports = { initDb };
