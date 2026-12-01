const crypto = require('node:crypto');
const express = require('express');
const rateLimit = require('express-rate-limit');
const monitor = require('./index');
const { renderMetrics } = require('./metrics');

const router = express.Router();

router.use(rateLimit({
  windowMs: 60 * 1000,
  limit: 60,
  standardHeaders: true,
  legacyHeaders: false,
}));

function safeEqual(left, right) {
  const a = Buffer.from(String(left || ''), 'utf8');
  const b = Buffer.from(String(right || ''), 'utf8');
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

function authorize(req, res, next) {
  const expected = process.env.SCRAPER_MONITORING_API_KEY;
  if (!expected) {
    if (process.env.NODE_ENV === 'production') {
      return res.status(503).json({
        success: false,
        error: 'Monitoring authentication is not configured',
      });
    }
    return next();
  }

  const authorization = req.get('authorization') || '';
  const bearer = authorization.match(/^Bearer\s+(.+)$/i);
  const supplied = req.get('x-monitoring-key') || (bearer && bearer[1]);

  if (!supplied || !safeEqual(supplied, expected)) {
    return res.status(401).json({ success: false, error: 'Unauthorized' });
  }
  return next();
}

router.use(authorize);

router.get('/metrics', (req, res) => {
  res.type('text/plain; version=0.0.4; charset=utf-8');
  res.send(renderMetrics(monitor.listScrapers()));
});

router.get('/health', async (req, res, next) => {
  try {
    const data = await monitor.getOverview();
    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
});

router.get('/scrapers', (req, res) => {
  const data = monitor.listScrapers();
  res.json({ success: true, count: data.length, data });
});

router.get('/scrapers/:id', (req, res) => {
  const data = monitor.getScraper(req.params.id);
  if (!data) {
    return res.status(404).json({
      success: false,
      error: 'Scraper not found',
      scraperId: req.params.id,
    });
  }
  return res.json({ success: true, data });
});

router.get('/scrapers/:id/runs', async (req, res, next) => {
  try {
    if (!monitor.getScraper(req.params.id)) {
      return res.status(404).json({ success: false, error: 'Scraper not found' });
    }
    const data = await monitor.getRuns(req.params.id, req.query.limit);
    return res.json({ success: true, count: data.length, data });
  } catch (error) {
    return next(error);
  }
});

router.get('/runs', async (req, res, next) => {
  try {
    const data = await monitor.getRuns(null, req.query.limit);
    return res.json({ success: true, count: data.length, data });
  } catch (error) {
    return next(error);
  }
});

module.exports = router;
