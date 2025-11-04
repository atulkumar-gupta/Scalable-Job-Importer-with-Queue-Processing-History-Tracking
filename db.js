const mongoose = require('mongoose');
const url = process.env.MONGO_URI || 'mongodb://localhost:27017/arthadb';
async function connect() {
  await mongoose.connect(url, { useNewUrlParser: true, useUnifiedTopology: true });
  console.log('MongoDB connected');
}
module.exports = { connect };
