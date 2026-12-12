require('express-async-errors');
require('dotenv').config();

const crypto = require('node:crypto');
const http = require('node:http');
const express = require('express');
const morgan = require('morgan');
const cors = require('cors');
const path = require('node:path');
const favicon = require('serve-favicon');

const app = express();
const server = http.createServer(app);
const PORT = Number(process.env.PORT || 9000);
const NODE_ENV = process.env.NODE_ENV || 'development';
const IS_PRODUCTION = NODE_ENV === 'production';
const BODY_LIMIT = process.env.REQUEST_BODY_LIMIT || '1mb';
const FRONTEND_ORIGINS = (process.env.FRONTEND_ORIGINS || '')
  .split(',')
  .map((origin) => origin.trim().replace(/\/$/, ''))
  .filter(Boolean);

app.disable('x-powered-by');
app.set('trust proxy', process.env.TRUST_PROXY === 'true' ? 1 : false);

app.use((req, res, next) => {
  req.requestId = req.get('x-request-id') || crypto.randomUUID();
  res.setHeader('X-Request-Id', req.requestId);
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'no-referrer');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  res.setHeader('Cache-Control', 'no-store');
  if (IS_PRODUCTION) {
    res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  }
  next();
});

app.use(cors({
  origin(origin, callback) {
    if (!origin) return callback(null, true);
    if (!IS_PRODUCTION && FRONTEND_ORIGINS.length === 0) return callback(null, true);
    if (FRONTEND_ORIGINS.includes(origin.replace(/\/$/, ''))) return callback(null, true);
    return callback(new Error('Origin is not allowed by CORS'));
  },
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'x-api-key', 'x-monitoring-key', 'x-request-id'],
  exposedHeaders: ['X-Request-Id', 'RateLimit-Limit', 'RateLimit-Remaining', 'RateLimit-Reset', 'X-Cache'],
  credentials: false,
  maxAge: 600,
}));

app.use(express.json({ limit: BODY_LIMIT, strict: true }));
app.use(express.urlencoded({ extended: false, limit: BODY_LIMIT }));
app.use(morgan(IS_PRODUCTION ? 'combined' : 'dev', {
  skip: (req) => req.path === '/healthz' || req.path === '/readyz',
}));

const faviconPath = path.join(__dirname, 'public', 'favicon.ico');
try {
  app.use(favicon(faviconPath));
} catch (error) {
  console.warn('[startup] Favicon unavailable; continuing without it:', error.message);
}

app.get('/healthz', (req, res) => {
  res.status(200).json({
    success: true,
    status: 'ok',
    service: '28-scraper',
    timestamp: new Date().toISOString(),
    uptimeSeconds: Math.floor(process.uptime()),
  });
});

let isReady = true;
app.get('/readyz', (req, res) => {
  res.status(isReady ? 200 : 503).json({
    success: isReady,
    status: isReady ? 'ready' : 'shutting_down',
  });
});

// Public market-data routes are protected with SCRAPER_API_KEY.
app.use('/api/crypto', require('./crypto/routes'));

// Monitoring endpoints expose operational details and are protected separately.
app.use('/api/monitoring', require('./monitoring/routes'));

const JOB_MODULES = [
  './jobs/forex.job',
  './jobs/interbank.job',
  './jobs/commodities.job',
  './jobs/crypto.job',
  './jobs/indice.job',
  './jobs/stocks/caps',
  './jobs/stocks/base',
  './jobs/marketStatus.job',
];

let jobsStarted = false;
function startAllJobs() {
  if (jobsStarted) return;
  if (process.env.RUN_SCRAPER_JOBS === 'false') {
    console.info('[jobs] Scheduler disabled by RUN_SCRAPER_JOBS=false');
    return;
  }

  console.info('[jobs] Loading scheduled market-data collectors');
  const loaded = [];
  for (const modulePath of JOB_MODULES) {
    try {
      const task = require(modulePath);
      loaded.push(modulePath);
      if (task && typeof task.start === 'function') task.start();
    } catch (error) {
      console.error('[jobs] Failed to load %s: %s', modulePath, error.message);
      throw error;
    }
  }
  jobsStarted = true;
  console.info('[jobs] Loaded %d/%d collector modules', loaded.length, JOB_MODULES.length);
}

app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: 'Route not found',
    requestId: req.requestId,
  });
});

app.use((error, req, res, next) => {
  if (res.headersSent) return next(error);
  const status = Number.isInteger(error.status) && error.status >= 400 && error.status <= 599
    ? error.status
    : error.type === 'entity.too.large' ? 413 : 500;

  if (status >= 500) {
    console.error('[http] Request failed', {
      requestId: req.requestId,
      method: req.method,
      path: req.path,
      error: error.message,
    });
  }

  return res.status(status).json({
    success: false,
    error: IS_PRODUCTION && status >= 500 ? 'Internal server error' : error.message,
    requestId: req.requestId,
  });
});

let shuttingDown = false;
function shutdown(signal) {
  if (shuttingDown) return;
  shuttingDown = true;
  isReady = false;
  console.info('[shutdown] Received %s; draining HTTP server', signal);

  const forceExit = setTimeout(() => {
    console.error('[shutdown] Graceful shutdown timed out');
    process.exit(1);
  }, Number(process.env.SHUTDOWN_TIMEOUT_MS || 25000));
  forceExit.unref();

  server.close((error) => {
    clearTimeout(forceExit);
    if (error) {
      console.error('[shutdown] HTTP server close failed:', error.message);
      process.exitCode = 1;
    }
    console.info('[shutdown] HTTP server stopped');
    process.exit();
  });
}

if (require.main === module) {
  server.listen(PORT, '0.0.0.0', () => {
    console.info('[startup] 28-scraper listening on port %d (%s)', PORT, NODE_ENV);
    try {
      startAllJobs();
    } catch (error) {
      console.error('[startup] Collector initialization failed:', error.message);
      process.exitCode = 1;
      server.close(() => process.exit(1));
    }
  });

  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));
}

module.exports = { app, server, startAllJobs };
