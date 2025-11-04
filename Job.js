const mongoose = require('mongoose');
const JobSchema = new mongoose.Schema({
  externalId: { type: String, index: true, unique: true, required: true },
  title: String,
  company: String,
  location: String,
  description: String,
  url: String,
  postedAt: Date,
  raw: mongoose.Schema.Types.Mixed,
  sourceFeed: String,
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});
JobSchema.pre('save', function(next){ this.updatedAt = Date.now(); next(); });
module.exports = mongoose.model('Job', JobSchema);
