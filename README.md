# 28 Scraper

<p align="center">A production-ready market intelligence scraper service built with Node.js.</p>

The service collects, normalizes, and synchronizes financial market data from multiple sources, including forex, interbank rates, cryptocurrency, commodities, indices, and GSE stocks.

## Features

- Scheduled market-data collection
- Data normalization and API synchronization
- Historical price tracking
- Authenticated crypto market-data endpoint
- Scraper health monitoring and run history
- Request IDs, structured errors, CORS allowlisting, and graceful shutdown

## Installation

```bash
git clone https://github.com/latifiss/28-scraper.git
cd 28-scraper
npm install
```

Create a `.env` file and configure the required values:

```env
NODE_ENV=production
PORT=9000
FRONTEND_ORIGINS=https://28-markets.com,https://www.28-markets.com
API_BASE_URL=https://api.28-markets.com/api
COINGECKO_KEY=your-coingecko-demo-api-key
SCRAPER_API_KEY=replace-with-a-long-random-secret
SCRAPER_MONITORING_API_KEY=replace-with-another-long-random-secret
RUN_SCRAPER_JOBS=true
```

Run locally with `npm run dev`, or use `npm start` in production.

## Crypto market dominance API

### `GET /api/crypto/market-dominance`

Returns the latest global cryptocurrency market overview and market-cap dominance. The payload preserves the scraper structure:

- `code`, `name`, and `category`
- `overview`: total market cap and volume in USD, NGN, GHS, KES, UGX, XOF, XAF, and ZAR; 24-hour changes; active cryptocurrencies; markets
- `dominance`: BTC, ETH, USDT, USDC, BNB, and other-asset dominance percentages
- `last_updated`: ISO timestamp

Authentication is required. Send either an `x-api-key` header or a Bearer token:

```bash
curl https://YOUR_HOST/api/crypto/market-dominance \
  -H "x-api-key: YOUR_SCRAPER_API_KEY"
```

A successful response has the following envelope:

```json
{
  "success": true,
  "data": {
    "code": "market-dominance",
    "name": "Market Dominance",
    "category": "Cryptocurrency",
    "overview": {},
    "dominance": {},
    "last_updated": "2026-12-12T10:25:23.000Z"
  }
}
```

The endpoint caches successful responses in process memory for 60 seconds, returns `X-Cache: HIT` or `MISS`, and is rate limited to 30 requests per minute per client. A cache miss fetches fresh data from CoinGecko and records the run in scraper monitoring.

The route returns `401` for a missing/invalid key, `503` when API authentication is not configured, `429` when rate limited, and a request-ID-bearing error response if the upstream request fails.

## Health and monitoring

- `GET /healthz` - process liveness
- `GET /readyz` - readiness
- `/api/monitoring/*` - protected scraper health, run history, and metrics; requires `SCRAPER_MONITORING_API_KEY`

See [monitoring/README.md](./monitoring/README.md) for monitoring details.

## Project layout

```
28-scraper/
├── app.js
├── crypto/
│   └── routes.js
├── jobs/
├── monitoring/
├── scripts/
│   └── new/
│       └── crypto/
└── tests/
```

## License

ISC
