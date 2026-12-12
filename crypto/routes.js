const crypto = require('node:crypto');
const express = require('express');
const rateLimit = require('express-rate-limit');
const NodeCache = require('node-cache');

const { scrapeMarketDominance: scrape } = require('../scripts/new/crypto/others/market');
const { monitored } = require('../monitoring');

const router = express.Router();
const cache = new NodeCache({ stdTTL: 60, checkperiod: 120, useClones: false });
const CACHE_KEY = 'market-dominance';

const scrapeMarketDominance = monitored({
  id: 'crypto-market-dominance',
  name: 'Market Dominance',
  category: 'cryptocurrency',
  source: 'CoinGecko Global API',
  description: 'Global crypto market capitalisation, volume and asset dominance.',
  expectedIntervalMs: 60 * 1000,
  staleAfterMs: 5 * 60 * 1000,
  timeoutMs: 15000,
}, scrape);

router.use(rateLimit({
  windowMs: 60 * 1000,
  limit: 30,
  standardHeaders: true,
  legacyHeaders: false,
}));

function safeEqual(left, right) {
  const a = Buffer.from(String(left || ''), 'utf8');
  const b = Buffer.from(String(right || ''), 'utf8');
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

function authorize(req, res, next) {
  const expected = process.env.SCRAPER_API_KEY;

  if (!expected) {
    return res.status(503).json({
      success: false,
      error: 'Crypto API authentication is not configured',
      requestId: req.requestId,
    });
  }

  const authorization = req.get('authorization') || '';
  const bearer = authorization.match(/^Bearer\\s+(.+)$/i);
  const supplied = req.get('x-api-key') || (bearer && bearer[1]);

  if (!supplied || !safeEqual(supplied, expected)) {
    return res.status(401).json({
      success: false,
      error: 'Unauthorized',
      requestId: req.requestId,
    });
  }

  return next();
}

router.use(authorize);

router.get('/market-dominance', async (req, res, next) => {
  const cached = cache.get(CACHE_KEY);
  if (cached) {
    res.setHeader('X-Cache', 'HIT');
    return res.json({ success: true, data: cached });
  }

  try {
    const data = await scrapeMarketDominance();

    if (!data || data.code !== 'market-dominance' || !data.overview || !data.dominance) {
      const error = new Error('Market dominance scraper returned an invalid payload');
      error.status = 502;
      throw error;
    }

    cache.set(CACHE_KEY, data);
    res.setHeader('X-Cache', 'MISS');
    return res.json({ success: true, data });
  } catch (error) {
    return next(error);
  }
});

module.exports = router;
