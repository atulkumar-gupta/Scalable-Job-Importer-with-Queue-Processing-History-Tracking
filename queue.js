const { Queue } = require('bullmq');
const IORedis = require('ioredis');
const connection = new IORedis({
  host: process.env.REDIS_HOST || '127.0.0.1',
  port: Number(process.env.REDIS_PORT) || 6379,
  password: process.env.REDIS_PASSWORD || undefined
});
const jobQueue = new Queue('job-import-queue', { connection, prefix: process.env.BULL_PREFIX || 'arthajobs' });
module.exports = { jobQueue, connection };
