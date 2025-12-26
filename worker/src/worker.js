require('dotenv').config();
const { startWorker } = require('./processor');

console.log('Worker service starting...');
startWorker().catch((err) => {
  console.error('Worker fatal error', err);
  process.exit(1);
});
