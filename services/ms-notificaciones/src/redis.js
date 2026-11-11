const Redis = require('ioredis');

const redis = new Redis(process.env.REDIS_URL || 'redis://localhost:6379', {
  maxRetriesPerRequest: 3,
  retryStrategy: (times) => Math.min(times * 500, 5000),
});

redis.on('error', (err) => {
  process.stderr.write(`Redis error: ${err.message}\n`);
});

module.exports = redis;
