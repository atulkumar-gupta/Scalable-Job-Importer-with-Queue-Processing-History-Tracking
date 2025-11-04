const { Worker } = require('bullmq');
const { connection } = require('./queue');
const JobModel = require('../models/Job');
const concurrency = Number(process.env.WORKER_CONCURRENCY) || 3;
const worker = new Worker('job-import-queue', async job => {
  if (job.name === 'saveJob') {
    const data = job.data;
    try {
      const res = await JobModel.findOneAndUpdate(
        { externalId: data.externalId },
        { $set: { title: data.title, company: data.company, location: data.location, description: data.description, url: data.url, postedAt: data.postedAt, raw: data.raw, sourceFeed: data.sourceFeed }, $setOnInsert: { createdAt: new Date() } },
        { upsert: true, new: true }
      );
      return { status: 'ok', id: res._id };
    } catch (err) {
      throw new Error('DB_SAVE_ERROR: ' + (err.message || err.toString()));
    }
  }
}, { connection, concurrency });
worker.on('failed', (job, err) => { console.error('Job failed', job.id, job.name, err.message); });
worker.on('completed', job => { /* console.log('completed', job.id); */ });
module.exports = worker;
