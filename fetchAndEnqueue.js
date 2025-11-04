const axios = require('axios');
const xml2js = require('xml2js');
const { jobQueue } = require('../queue/queue');
const ImportLog = require('../models/ImportLog');
const parser = new xml2js.Parser({ explicitArray: false, mergeAttrs: true });

function normalize(feedJson) {
  const items = (feedJson.rss && feedJson.rss.channel && feedJson.rss.channel.item) || (feedJson.feed && feedJson.feed.entry) || [];
  if (!items) return [];
  return Array.isArray(items) ? items : [items];
}

async function fetchAndEnqueue(feedUrl, fileName = feedUrl) {
  const res = await axios.get(feedUrl, { timeout: 20000 });
  const json = await parser.parseStringPromise(res.data);
  const items = normalize(json);
  const enqueued = [];
  for (const it of items) {
    const payload = {
      externalId: (it.guid && it.guid._) || it.id || (it.link && (it.link._ || it.link)) || (it.title && it.title.substring(0,40)),
      title: it.title && (it.title._ || it.title) || '',
      company: it['dc:creator'] || '',
      location: it.location || '',
      description: it.description && (it.description._ || it.description) || it.summary || '',
      url: (it.link && (it.link._ || it.link)) || '',
      postedAt: it.pubDate ? new Date(it.pubDate) : undefined,
      raw: it,
      sourceFeed: fileName
    };
    try {
      await jobQueue.add('saveJob', payload, { removeOnComplete: true, attempts: 3, backoff: { type: 'exponential', delay: 5000 } });
      enqueued.push(payload);
    } catch (e) {
      console.error('enqueue error', e.message);
    }
  }
  await ImportLog.create({ fileName, totalFetched: items.length, totalEnqueued: enqueued.length });
  return { totalFetched: items.length, enqueued: enqueued.length };
}

module.exports = { fetchAndEnqueue };
