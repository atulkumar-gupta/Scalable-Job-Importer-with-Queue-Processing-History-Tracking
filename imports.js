const express = require('express');
const router = express.Router();
const ImportLog = require('../models/ImportLog');
const { fetchAndEnqueue } = require('../services/fetchAndEnqueue');

router.post('/trigger', async (req, res) => {
  const { feedUrl } = req.body;
  if (!feedUrl) return res.status(400).json({ message: 'feedUrl required' });
  try {
    const stats = await fetchAndEnqueue(feedUrl, feedUrl);
    res.json({ ok: true, stats });
  } catch (err) {
    console.error(err);
    res.status(500).json({ ok: false, message: err.message });
  }
});

router.get('/logs', async (req, res) => {
  const logs = await ImportLog.find({}).sort({ timestamp: -1 }).limit(200);
  res.json(logs);
});

module.exports = router;
