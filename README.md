# 28 Scraper

Production-oriented market-data collection service for the **28 Markets** platform. It collects financial data from configured upstream sources and publishes normalized updates to the 28 Markets API.

## Responsibilities

- Foreign-exchange and interbank rates
- Commodities
- Cryptocurrency markets
- Global indices
- Ghana Stock Exchange live prices and company fundamentals
- Market status
- Operational scraper health, execution history and Prometheus metrics

## Runtime requirements

- Node.js 20.18.1 or newer
- npm
- Network access to the configured upstream data sources
- Access to the 28 Markets API
- Chromium dependencies for Puppeteer-based collectors (when those collectors are used)

## Local setup

```bash
npm ci
cp .env.example .env
npm run dev
```

Configure `API_BASE_URL` and `SCRAPER_MONITORING_API_KEY` in `.env`. Never commit real credentials or API keys.

## Commands

| Command | Purpose |
| --- | --- |
| `npm start` | Start the HTTP service and scheduled collectors |
| `npm run dev` | Start the service in development |
| `npm test` | Run automated tests |
| `npm run check` | Run syntax checks and automated tests |

## HTTP endpoints

| Endpoint | Purpose |
| --- | --- |
| `GET /healthz` | Lightweight process liveness probe |
| `GET /readyz` | Readiness probe; returns 503 during shutdown |
| `GET /api/monitoring/health` | Aggregated scraper health |
| `GET /api/monitoring/scrapers` | Registered scraper status and health scores |
| `GET /api/monitoring/scrapers/:id` | One scraper's status and metrics |
| `GET /api/monitoring/scrapers/:id/runs?limit=50` | Recent execution history |
| `GET /api/monitoring/runs?limit=50` | Recent execution history across scrapers |
| `GET /api/monitoring/metrics` | Prometheus text exposition format |

Monitoring endpoints require `x-monitoring-key` or `Authorization: Bearer <key>`. In production, they fail closed with HTTP 503 if `SCRAPER_MONITORING_API_KEY` is missing. Keep this key private. Prometheus must send the same credential when scraping the metrics endpoint.

## Monitoring

The monitor records real scraper executions, duration, result counts, failures, consecutive failures, freshness and recent run history. It instruments the forex, commodity, cryptocurrency, index, GSE fundamentals and GSE live-data source functions. It does not add extra upstream requests.

The JSONL history is stored in `SCRAPER_MONITORING_DIR` (default: `data/monitoring`). Use a persistent disk in production. The metrics endpoint exposes health state, health score, run totals by outcome, consecutive failures, last duration and last-run timestamp.

Health states are `healthy`, `degraded`, `unhealthy` and `unknown`. A scraper with no observed run is unknown; it is not reported as healthy.

## Production deployment

1. Set `NODE_ENV=production`.
2. Set `API_BASE_URL` to the correct API origin (include `/api`).
3. Set `FRONTEND_ORIGINS` to exact trusted origins, comma-separated.
4. Set a long random `SCRAPER_MONITORING_API_KEY`.
5. Configure `TRUST_PROXY=true` only when the service is behind a trusted reverse proxy that sets forwarding headers.
6. Run exactly one scheduler instance with `RUN_SCRAPER_JOBS=true`. Set it to `false` on HTTP-only replicas.
7. Persist `SCRAPER_MONITORING_DIR` on a durable volume if local run history must survive deployments.
8. Configure platform health checks to use `/healthz` and graceful termination with at least 25 seconds.
9. Monitor upstream API limits, scraping source terms, browser resource usage and data freshness.

### Scheduler topology warning

The current collectors use in-process cron schedules. Running multiple replicas with `RUN_SCRAPER_JOBS=true` will execute duplicate jobs and can write duplicate price-history records. Use one scheduler replica only. A distributed queue/lease with idempotent ingestion is the next architectural step before horizontal worker scaling.

## Reliability and data integrity

The collectors depend on external websites and APIs. A successful HTTP response does not guarantee that a scraped quote is correct. Validate source timestamps, currency/symbol identity, numeric ranges and market-session freshness before publishing critical prices. Preserve source provenance and avoid treating missing/zero values as real market prices.

The monitoring JSONL store is suitable for lightweight operational history on a single persistent filesystem, not as a multi-replica database. For durable production observability, export metrics/logs to a managed monitoring platform.

## Security

- CORS is restricted to configured origins.
- Monitoring routes require a secret in production and use constant-time token comparison.
- Request bodies are size-limited.
- Security response headers and request correlation IDs are enabled.
- Do not put secrets in source files, logs, or public environment variables.
- Keep upstream access compliant with provider terms and rate limits.
