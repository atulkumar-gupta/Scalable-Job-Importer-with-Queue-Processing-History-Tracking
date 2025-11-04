const mongoose = require('mongoose');
const ImportLogSchema = new mongoose.Schema({
  fileName: String,
  timestamp: { type: Date, default: Date.now },
  totalFetched: Number,
  totalEnqueued: Number,
  failedJobs: [{ id: String, reason: String }]
});
module.exports = mongoose.model('ImportLog', ImportLogSchema);
