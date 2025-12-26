// const redisClient = require('../redis/client'); // same client you use for health

// const DEFAULT_TTL_SECONDS = 30; // you can tweak

// async function getJson(key) {
//   const raw = await redisClient.get(key);
//   if (!raw) return null;
//   try {
//     return JSON.parse(raw);
//   } catch (e) {
//     return null;
//   }
// }

// async function setJson(key, value, ttlSeconds = DEFAULT_TTL_SECONDS) {
//   const serialized = JSON.stringify(value);
//   await redisClient.set(key, serialized, {
//     EX: ttlSeconds,
//   });
// }

// module.exports = { getJson, setJson };
